// RévizSTMG : abonnements Premium et Ultimate (Stripe Checkout, mode test d'abord).
//
// Une seule fonction, déployée SANS vérification JWT (le webhook Stripe n'en a pas) :
//  - requête avec l'en-tête « stripe-signature » → webhook Stripe, signature vérifiée ;
//  - sinon POST JSON { action } avec le jeton d'un compte connecté (vérifié ici
//    auprès de Supabase Auth, comme examen-blanc) :
//      etat      → mode (test / réel) et abonnement du compte
//      checkout  → { offre, periode, majeur: true } → URL de paiement Stripe
//      portail   → URL du portail client (changer de carte, résilier)
//
// Secrets (Supabase → Edge Functions → Secrets), jamais dans le dépôt :
//   STRIPE_SECRET_KEY (sk_test_… puis sk_live_…), STRIPE_WEBHOOK_SECRET (whsec_…),
//   SITE_URL (facultatif, défaut https://revizstmg.github.io).
// Sans STRIPE_SECRET_KEY, la fonction répond « not_configured » et le site cache les boutons.
import { OFFRES, OFFRE_GO, PERIODES, TARIFS_VERSION, STATUTS_ACTIFS, estActif, cleDePrix, ligneDepuisAbonnement, parametresCheckout, verifierSignature, ligneDuMode } from './logique.js'
import { obtenirPrixStripe } from './prix.js'

const env = (k: string) => Deno.env.get(k) || ''
const URL_BASE = env('SUPABASE_URL')
const CLE_SERVICE = env('SUPABASE_SERVICE_ROLE_KEY')
const CLE_ANON = env('SUPABASE_ANON_KEY')
const STRIPE = env('STRIPE_SECRET_KEY')
const SECRET_WEBHOOK = env('STRIPE_WEBHOOK_SECRET')
const SITE = (env('SITE_URL') || 'https://revizstmg.github.io').replace(/\/$/, '')
const MODE_TEST = STRIPE.startsWith('sk_test_') || STRIPE.startsWith('rk_test_')

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, stripe-signature',
}
const json = (corps: unknown, status = 200) =>
  new Response(JSON.stringify(corps), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

async function stripe(chemin: string, methode = 'GET', corps?: URLSearchParams, entetes: Record<string, string> = {}) {
  const r = await fetch(`https://api.stripe.com${chemin}`, {
    method: methode,
    headers: { Authorization: `Bearer ${STRIPE}`, ...(corps ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}), ...entetes },
    body: corps,
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(`stripe_${r.status}:${data?.error?.code || data?.error?.type || 'erreur'}`)
  return data
}

async function base(chemin: string, init: RequestInit = {}) {
  const r = await fetch(`${URL_BASE}/rest/v1/${chemin}`, {
    ...init,
    headers: { apikey: CLE_SERVICE, Authorization: `Bearer ${CLE_SERVICE}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  })
  if (!r.ok) throw new Error(`base_${r.status}`)
  const t = await r.text()
  return t ? JSON.parse(t) : null
}

async function utilisateur(req: Request) {
  const jeton = req.headers.get('authorization') || ''
  if (!/^Bearer .{20,}/.test(jeton)) return null
  const r = await fetch(`${URL_BASE}/auth/v1/user`, { headers: { Authorization: jeton, apikey: CLE_ANON } })
  if (!r.ok) return null
  const u = await r.json().catch(() => null)
  if (!u?.id || u.is_anonymous) return null
  return u as { id: string; email?: string }
}

const ligneDuCompte = async (id: string) =>
  ((await base(`revizstmg_abonnements?user_id=eq.${encodeURIComponent(id)}&select=*`)) || [])[0] || null

async function enregistrer(ligne: Record<string, unknown>) {
  await base('revizstmg_abonnements?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(ligne),
  })
}

// Rembourse le premier paiement d'un abonnement résilié parce qu'il était en trop (second abonnement ou compte
// supprimé). Au mieux : sans paiement retrouvé ou en cas d'erreur, le journal demande une vérification manuelle.
async function rembourserPremierPaiement(subId: string): Promise<boolean> {
  try {
    const s = await stripe(`/v1/subscriptions/${encodeURIComponent(subId)}`)
    const facture = typeof s.latest_invoice === 'string' ? s.latest_invoice : s.latest_invoice?.id
    if (!facture) return false
    const f = await stripe(`/v1/invoices/${encodeURIComponent(facture)}?expand[]=payments`)
    // Versions récentes de Stripe : le paiement est dans la liste « payments » de la facture, plus à sa racine.
    const regle = (f.payments?.data || []).find((x: any) => x.status === 'paid')?.payment
    const idDe = (x: any) => typeof x === 'string' ? x : x?.id
    const paiement = idDe(regle?.payment_intent) || idDe(f.payment_intent)
    const charge = idDe(regle?.charge) || idDe(f.charge)
    if (!paiement && !charge) return false
    const p = new URLSearchParams(paiement ? { payment_intent: paiement } : { charge: charge as string })
    p.set('reason', 'duplicate')
    await stripe('/v1/refunds', 'POST', p, { 'Idempotency-Key': `rembourse-${subId}` })
    return true
  } catch { return false }
}

// Vrai si Stripe confirme que ce client a été supprimé. Une panne relance l'exception : Stripe rejouera l'événement.
async function clientSupprime(id: string): Promise<boolean> {
  try { return !!(await stripe(`/v1/customers/${encodeURIComponent(id)}`)).deleted } catch (e) {
    if (String((e as Error).message).includes('resource_missing')) return true
    throw e
  }
}

// ---- Webhook Stripe --------------------------------------------------------
async function webhook(req: Request) {
  const corps = await req.text()
  if (!SECRET_WEBHOOK || !(await verifierSignature(corps, req.headers.get('stripe-signature'), SECRET_WEBHOOK))) {
    return json({ error: 'signature_invalide' }, 400)
  }
  const evenement = JSON.parse(corps)
  // Un événement du mode opposé (test ou réel) n'est jamais appliqué : aucun abonnement de test en réel.
  if (evenement.livemode === MODE_TEST) return json({ recu: true, ignore: 'mode' })
  const type: string = evenement.type
  const obj = evenement.data?.object
  let sub: any = null
  let userId: string | null = null
  if (type === 'checkout.session.completed' && obj?.mode === 'subscription' && obj.subscription) {
    sub = await stripe(`/v1/subscriptions/${obj.subscription}?expand[]=items.data.price`)
    userId = obj.client_reference_id || sub.metadata?.user_id || null
  } else if (type.startsWith('customer.subscription.')) {
    userId = obj.metadata?.user_id || null
    if (!userId && typeof obj.customer === 'string') {
      const l = ((await base(`revizstmg_abonnements?stripe_customer_id=eq.${encodeURIComponent(obj.customer)}&select=user_id`)) || [])[0]
      userId = l?.user_id || null
    }
    // État actuel chez Stripe : les événements peuvent arriver dans le désordre.
    try { sub = await stripe(`/v1/subscriptions/${encodeURIComponent(obj.id)}?expand[]=items.data.price`) } catch { sub = obj }
  }
  if (sub && userId) {
    const ligne = ligneDepuisAbonnement(sub, userId, !evenement.livemode)
    if (ligne) {
      // Un autre abonnement encore actif est déjà enregistré : l'état d'un ancien ne l'écrase pas.
      const existante = await ligneDuCompte(userId)
      const autreActive = existante?.stripe_subscription_id && existante.stripe_subscription_id !== sub.id && STATUTS_ACTIFS.includes(existante.statut)
      if (autreActive && !STATUTS_ACTIFS.includes(sub.status)) return json({ recu: true, ignore: 'ancien_abonnement' })
      if (autreActive) {
        // Un second abonnement actif (deux onglets, session de paiement restée ouverte) ne remplace pas le
        // premier : sinon l'un resterait facturé sans être suivi. Le premier est vérifié chez Stripe (la ligne
        // pourrait être périmée) ; s'il est vraiment actif, le nouveau est résilié.
        let premierActif = false
        // Seul « introuvable » prouve que le premier n'existe plus ; toute autre erreur (délai, 5xx) relance
        // l'exception : réponse 500, Stripe rejoue l'événement, et on n'écrase jamais un abonnement encore facturé.
        try { premierActif = STATUTS_ACTIFS.includes((await stripe(`/v1/subscriptions/${encodeURIComponent(existante.stripe_subscription_id)}`)).status) } catch (e) {
          if (!String((e as Error).message).includes('resource_missing')) throw e
        }
        if (premierActif) {
          await stripe(`/v1/subscriptions/${encodeURIComponent(sub.id)}`, 'DELETE')
          const rembourse = await rembourserPremierPaiement(sub.id)
          console.warn(JSON.stringify({ event: 'abonnement_double_resilie', abonnement: sub.id, garde: existante.stripe_subscription_id, remboursement: rembourse ? 'fait' : 'a_verifier' }))
          return json({ recu: true, ignore: 'second_abonnement' })
        }
      }
      // Abonnement terminé : un client déjà supprimé chez Stripe n'est pas réenregistré, sinon l'élève ne
      // pourrait plus se réabonner (Stripe refuse un client supprimé).
      if (!STATUTS_ACTIFS.includes(sub.status) && ligne.stripe_customer_id && await clientSupprime(ligne.stripe_customer_id)) {
        ligne.stripe_customer_id = null
        ligne.stripe_subscription_id = null
      }
      try { await enregistrer(ligne) } catch (e) {
        // Compte supprimé et abonnement déjà terminé : rien à résilier, et surtout rien à rembourser.
        if ((e as Error).message === 'base_409' && !STATUTS_ACTIFS.includes(sub.status)) return json({ recu: true, ignore: 'compte_supprime' })
        // Compte supprimé entre-temps : on n'encaisse pas pour un compte qui n'existe plus.
        if ((e as Error).message === 'base_409') {
          try { await stripe(`/v1/subscriptions/${encodeURIComponent(sub.id)}`, 'DELETE') } catch { /* déjà résilié */ }
          const rembourse = await rembourserPremierPaiement(sub.id)
          console.warn(JSON.stringify({ event: 'compte_supprime_paiement', abonnement: sub.id, remboursement: rembourse ? 'fait' : 'a_verifier' }))
          return json({ recu: true, ignore: 'compte_supprime' })
        }
        throw e
      }
    }
  }
  return json({ recu: true })
}

// ---- Actions du site -------------------------------------------------------
async function action(req: Request) {
  if (!STRIPE) return json({ error: 'not_configured' }, 503)
  const u = await utilisateur(req)
  if (!u) return json({ error: 'login_required' }, 401)
  const corps = await req.json().catch(() => ({}))
  const brute = await ligneDuCompte(u.id)
  // Une ligne issue de l'autre mode (test ou réel) est ignorée : jamais d'abonnement de test en réel.
  const ligne = ligneDuMode(brute, MODE_TEST)
  const remise = brute && !ligne
    ? { statut: 'aucun', offre: null, periode: null, periode_fin: null, annulation_prevue: false, stripe_subscription_id: null }
    : {}

  if (corps.action === 'etat') {
    // Seulement ce que le site affiche : pas les identifiants Stripe.
    const { offre, periode, statut, periode_fin, annulation_prevue, mode_test } = ligne || {} as Record<string, unknown>
    // Compteurs d'utilisation de l'IA du compte (export RGPD « Télécharger mes données »).
    let usage: unknown[] = []
    try { usage = (await base(`revizstmg_ia_usage?user_id=eq.${encodeURIComponent(u.id)}&select=fonction,periode,n&order=periode.desc&limit=200`)) || [] } catch { usage = [] }
    return json({ mode: MODE_TEST ? 'test' : 'reel', abonnement: ligne ? { offre, periode, statut, periode_fin, annulation_prevue, mode_test, offert: !ligne.stripe_subscription_id } : null, usage })
  }

  // Client Stripe : créé une fois par compte, retenu en base.
  const clientStripe = async () => {
    const ancien = ligne?.stripe_customer_id as string | undefined
    if (ancien && !(await clientSupprime(ancien))) return ancien
    const p = new URLSearchParams()
    if (u.email) p.set('email', u.email)
    p.set('metadata[user_id]', u.id)
    // Clé d'idempotence : deux demandes simultanées ne créent pas deux clients.
    const c = await stripe('/v1/customers', 'POST', p, { 'Idempotency-Key': `cus-${u.id}-${MODE_TEST ? 'test' : 'reel'}${ancien ? `-${ancien}` : ''}` })
    await enregistrer({ user_id: u.id, stripe_customer_id: c.id, mode_test: MODE_TEST, ...remise, updated_at: new Date().toISOString() })
    return c.id as string
  }

  // Avant la suppression d'un compte : résilie tout de suite l'abonnement (sinon le prélèvement continuerait).
  if (corps.action === 'resilier') {
    // Tous les abonnements actifs du client chez Stripe, pas seulement celui retenu en base.
    const ids = new Set<string>()
    if (ligne?.stripe_subscription_id && STATUTS_ACTIFS.includes(ligne.statut)) ids.add(ligne.stripe_subscription_id as string)
    if (ligne?.stripe_customer_id) {
      const liste = await stripe(`/v1/subscriptions?customer=${encodeURIComponent(ligne.stripe_customer_id)}&status=all&limit=10`)
      for (const a of liste.data || []) if (STATUTS_ACTIFS.includes(a.status)) ids.add(a.id)
    }
    for (const id of ids) {
      try { await stripe(`/v1/subscriptions/${encodeURIComponent(id)}`, 'DELETE') } catch (e) {
        if (!String((e as Error).message).includes('resource_missing')) throw e
      }
    }
    // Compte supprimé : le client Stripe (adresse e-mail, identifiant du compte) l'est aussi ; Stripe garde
    // lui-même les factures qu'il doit conserver. Au mieux : un échec ne bloque pas la suppression du compte.
    if (ligne?.stripe_customer_id) {
      try {
        await stripe(`/v1/customers/${encodeURIComponent(ligne.stripe_customer_id)}`, 'DELETE')
        // Si la suppression du compte échoue ensuite, la ligne ne pointe plus vers un client disparu.
        try { await enregistrer({ user_id: u.id, stripe_customer_id: null, stripe_subscription_id: null, statut: 'aucun', offre: null, periode: null, periode_fin: null, annulation_prevue: false, updated_at: new Date().toISOString() }) } catch { /* la ligne part avec le compte */ }
      } catch { /* déjà supprimé */ }
    }
    return json(ids.size ? { ok: true } : { ok: true, aucun: true })
  }

  if (corps.action === 'checkout') {
    if (corps.majeur !== true) return json({ error: 'majeur_requis' }, 400)
    const cle = cleDePrix(corps.offre, corps.periode)
    if (!cle) return json({ error: 'offre_inconnue' }, 400)
    // estActif tient compte de la date de fin : une offre donnée et terminée n'empêche plus de s'abonner.
    if (estActif(ligne)) return json({ error: 'deja_abonne' }, 409)
    // Contrôle chez Stripe aussi : deux onglets ou un webhook en retard ne doivent pas doubler l'abonnement.
    if (ligne?.stripe_customer_id) {
      const existants = await stripe(`/v1/subscriptions?customer=${encodeURIComponent(ligne.stripe_customer_id)}&status=all&limit=10`)
      if ((existants.data || []).some((a: any) => STATUTS_ACTIFS.includes(a.status))) return json({ error: 'deja_abonne' }, 409)
    }
    let prixId: string
    try { prixId = await obtenirPrixStripe({ offre: corps.offre, periode: corps.periode, stripe }) }
    catch (e) {
      if (['prix_introuvable', 'prix_incoherent'].includes((e as Error).message)) return json({ error: 'prix_indisponible' }, 503)
      throw e
    }
    const session = await stripe('/v1/checkout/sessions', 'POST',
      parametresCheckout({ prixId, userId: u.id, clientId: await clientStripe(), siteUrl: SITE }))
    return json({ url: session.url })
  }

  if (corps.action === 'portail') {
    if (!ligne?.stripe_customer_id) return json({ error: 'aucun_abonnement' }, 404)
    const p = new URLSearchParams({ customer: ligne.stripe_customer_id, return_url: `${SITE}/#/offres` })
    const s = await stripe('/v1/billing_portal/sessions', 'POST', p)
    return json({ url: s.url })
  }
  return json({ error: 'action_inconnue' }, 400)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  if (req.method === 'GET' && new URL(req.url).searchParams.get('check') === 'tarifs') return json({
    version: TARIFS_VERSION, mode: !STRIPE ? 'non_configure' : MODE_TEST ? 'test' : 'reel',
    periodes: PERIODES, premium: { mensuel: OFFRES.premium.mensuel.centimes },
    ultimate: { mensuel: OFFRES.ultimate.mensuel.centimes }, go: OFFRE_GO,
  })
  if (req.method !== 'POST') return json({ error: 'methode' }, 405)
  try {
    return req.headers.get('stripe-signature') ? await webhook(req) : await action(req)
  } catch (e) {
    console.error('paiement', (e as Error).message)
    return json({ error: 'erreur_serveur' }, 500)
  }
})
