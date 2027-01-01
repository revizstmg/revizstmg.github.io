// Menu administrateur : la base décide qui y a droit (fonction revizstmg_est_admin, table privée des administrateurs).
// Ce fichier ne fait que montrer ou cacher le lien : un autre compte, même en tapant l'adresse /#/admin, reçoit
// « accès refusé » et ne voit aucune donnée.
import { useEffect, useState } from 'react'
import { authFetch, getSession } from './auth.js'
import { SUPA_URL } from './supabase.js'

// Réponse de la base gardée un jour sur l'appareil, pour ce compte seulement.
const CLE = 'stmg_admin_v1'
const UN_JOUR = 86400000
const memoire = (session) => {
  try {
    const m = JSON.parse(localStorage.getItem(CLE) || 'null')
    return m && session?.token && m.id === session.user?.id ? m : null
  } catch { return null }
}
export const estAdminProbable = (session = getSession()) => memoire(session)?.oui === true

// { oui, erreur } : interroge la base, sauf si la réponse du jour est connue (`relire` force la question).
export async function verifierAdmin({ relire = false } = {}) {
  const session = getSession()
  if (!session?.token || !session.user?.id) return { oui: false }
  const connu = memoire(session)
  if (!relire && connu && Date.now() - connu.le < UN_JOUR) return { oui: connu.oui }
  const r = await appelAdmin('revizstmg_est_admin')
  if (!r.ok && !r.refuse) return { oui: false, erreur: true }
  const oui = r.data === true
  try { localStorage.setItem(CLE, JSON.stringify({ id: session.user.id, oui, le: Date.now() })) } catch { /* stockage plein */ }
  return { oui }
}

// Pour les menus : vrai si ce compte est administrateur.
export function useAdmin() {
  const [oui, setOui] = useState(() => estAdminProbable())
  useEffect(() => {
    let vivant = true
    const verifier = () => { setOui(estAdminProbable()); verifierAdmin().then((r) => { if (vivant && !r.erreur) setOui(r.oui) }) }
    verifier()
    window.addEventListener('stmg-session-change', verifier)
    return () => { vivant = false; window.removeEventListener('stmg-session-change', verifier) }
  }, [])
  return oui
}

// Appelle une fonction de lecture. Renvoie { ok, data } ou { ok:false, refuse:true } si le compte n'est pas administrateur.
export async function appelAdmin(fonction, args = {}) {
  try {
    const res = await authFetch(`${SUPA_URL}/rest/v1/rpc/${fonction}`, { method: 'POST', body: JSON.stringify(args) })
    if (res.status === 401 || res.status === 403) return { ok: false, refuse: true }
    const texte = await res.text()
    let corps = null
    try { corps = texte ? JSON.parse(texte) : null } catch { /* réponse non JSON */ }
    if (!res.ok) return { ok: false, refuse: corps?.code === '42501' || /acces_refuse/.test(texte), erreur: corps?.message || `Erreur ${res.status}` }
    return { ok: true, data: corps }
  } catch (e) {
    return { ok: false, erreur: e?.message || 'Réseau indisponible' }
  }
}

// Les pages comptées « 3 min 20 s », « 1 h 05 ».
export function duree(secondes) {
  const s = Math.round(Number(secondes) || 0)
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`
}

export const dateFr = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

// Dernière utilisation du site : la plus récente entre la connexion du compte et l'enregistrement de sa progression
// (un élève reste connecté des semaines, la date de connexion seule serait trop ancienne).
export const derniereVisite = (c) => [c?.maj, c?.connexion].filter((x) => x && Number.isFinite(+new Date(x))).sort((a, b) => new Date(b) - new Date(a))[0] || null

export function ilYA(iso, maintenant = Date.now()) {
  const min = Math.max(0, Math.floor((maintenant - new Date(iso).getTime()) / 60000))
  if (min < 2) return 'à l’instant'
  if (min < 60) return `il y a ${min} min`
  if (min < 1440) return `il y a ${Math.floor(min / 60)} h`
  const j = Math.floor(min / 1440)
  return `il y a ${j} jour${j > 1 ? 's' : ''}`
}

const jourParis = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
// Comptes rangés du plus récent au plus ancien, par période (jours comptés à l'heure de Paris).
export function visitesRecentes(comptes, maintenant = Date.now()) {
  const ecart = (d) => Math.round((Date.parse(jourParis(maintenant)) - Date.parse(jourParis(d))) / 86400000)
  const groupes = [['Aujourd’hui', 0], ['Hier', 1], ['7 derniers jours', 7], ['30 derniers jours', 30], ['Plus ancien', Infinity]].map(([titre, max]) => ({ titre, max, comptes: [] }))
  const dates = (comptes || []).map((c) => ({ ...c, vu: derniereVisite(c) })).filter((c) => c.vu).sort((a, b) => new Date(b.vu) - new Date(a.vu))
  for (const c of dates) groupes.find((g) => ecart(c.vu) <= g.max).comptes.push(c)
  return groupes.filter((g) => g.comptes.length).map(({ titre, comptes: l }) => ({ titre, comptes: l }))
}
