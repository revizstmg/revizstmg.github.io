import { accountCode, saveAccountCode } from './accountCode.js'
// Amis (demandes mutuelles) via Supabase. Modèle « code ami » : chaque élève
// a un code court à partager ; on envoie une demande à un code, l'ami
// l'accepte, puis chacun voit la progression de l'autre. Il faut un compte : la
// base ne montre une fiche qu'à son auteur et à ses amis, et ne trouve une fiche
// par son code que via la fonction revizstmg_trouver_ami (supabase/README.md).
import { SUPA_READY } from './supabase.js'
import { deviceId, isoWeekKey } from './leaderboard.js'
import { rest, enc, getJSON, send, rpc } from './reseau.js'
import { uuid } from './uuid.js'

export const FRIENDS_READY = SUPA_READY

// Code ami stable, stocké localement (6 caractères sans risque de confusion).
export function friendCode() {
  return accountCode('friend', () => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return Array.from(crypto.getRandomValues(new Uint8Array(6)), n => alphabet[n % alphabet.length]).join('')
  })
}
export function normFriendCode(s) {
  // « Code : ABC234 » collé depuis un message : on garde le dernier groupe de 6 qui a la forme d'un code.
  const texte = String(s || '').toUpperCase()
  const codes = texte.match(/(?<![A-Z0-9])[A-HJ-NP-Z2-9]{6}(?![A-Z0-9])/g)
  return codes?.length ? codes.find((c) => /\d/.test(c)) || codes.at(-1) : texte.replace(/[^A-Z0-9]/g, '').slice(0, 6)
}

// Publie / met à jour ma fiche pour que mes amis voient mes stats à jour.
export async function upsertMe({ name, photo, xp, streak, coursesWeek }) {
  const owner = deviceId()
  const row = {
    device_id: owner, code: friendCode(),
    name: String(name || '').slice(0, 40),
    photo: photo ? String(photo).slice(0, 40000) : null,
    xp: Math.max(0, Math.min(100000000, Math.round(xp || 0))),
    streak: Math.max(0, Math.min(100000, Math.round(streak || 0))),
    courses_week: Math.max(0, Math.min(1000, Math.round(coursesWeek || 0))),
    week: isoWeekKey(), updated_at: new Date().toISOString(),
  }
  const res = await send('POST', 'friend_user?on_conflict=device_id', [row], 'resolution=merge-duplicates,return=representation')
  // La base garde le premier code du compte : depuis un autre appareil, on
  // reprend ce code-là pour afficher le bon.
  const rows = await res.json().catch(() => [])
  const code = rows?.[0]?.code
  if (code && deviceId() === owner) saveAccountCode('friend', owner, code)
}

export async function findByCode(code) {
  const c = normFriendCode(code)
  if (c.length < 4) return null
  const rows = await rpc('revizstmg_trouver_ami', { p_code: c })
  return rows?.[0] || null
}

// Chiffres de la fiche, envoyés dès qu'ils changent (et non à la seule ouverture de la page Amis). PATCH : ne crée
// jamais de fiche à un élève qui n'utilise pas les amis.
export async function majFiche({ xp, streak, coursesWeek }) {
  await send('PATCH', `friend_user?device_id=eq.${enc(deviceId())}`, {
    xp: Math.max(0, Math.min(100000000, Math.round(xp || 0))),
    streak: Math.max(0, Math.min(100000, Math.round(streak || 0))),
    courses_week: Math.max(0, Math.min(1000, Math.round(coursesWeek || 0))),
    week: isoWeekKey(), updated_at: new Date().toISOString(),
  }, 'return=minimal')
}

// Envoie une demande. Retourne : 'sent' | 'self' | 'notfound' | 'exists' | 'accepted' | 'matched' (sa demande acceptée)
export async function sendRequest(code, myName) {
  const me = deviceId()
  const assertOwner = () => { if (deviceId() !== me) throw new Error('La session a changé. Reconnecte-toi.') }
  const target = await findByCode(code)
  assertOwner()
  if (!target) return 'notfound'
  if (target.device_id === deviceId()) return 'self'
  const existing = await getJSON(rest(`friend_request?select=id,status,from_device,to_device&or=(and(from_device.eq.${enc(me)},to_device.eq.${enc(target.device_id)}),and(from_device.eq.${enc(target.device_id)},to_device.eq.${enc(me)}))&limit=2`))
  assertOwner()
  if (existing.some(r => r.status === 'accepted')) return 'accepted'
  // Il m'avait déjà demandé : entrer son code vaut acceptation.
  const recue = existing.find(r => r.status === 'pending' && r.from_device === target.device_id)
  if (recue) { await respond(recue.id, true, target.device_id); return 'matched' }
  if (existing.some(r => r.status === 'pending')) return 'exists'
  // Un refus n’est pas une attente. Recréer la demande respecte aussi le
  // déclencheur qui réserve les changements de statut au destinataire.
  for (const row of existing) {
    assertOwner()
    await send('DELETE', `friend_request?id=eq.${enc(row.id)}&status=eq.declined`, null, 'return=minimal')
  }
  assertOwner()
  await send('POST', 'friend_request?on_conflict=from_device,to_device', [{
    from_device: me, from_name: String(myName || '').slice(0, 40), from_code: friendCode(),
    to_device: target.device_id, to_name: String(target.name || '').slice(0, 40), status: 'pending',
  }], 'resolution=merge-duplicates,return=minimal')
  return 'sent'
}

export async function incoming() {
  return getJSON(rest(`friend_request?select=id,from_device,from_name,from_code,created_at&to_device=eq.${enc(deviceId())}&status=eq.pending&order=created_at.desc&limit=100`))
}
export async function outgoing() {
  return getJSON(rest(`friend_request?select=id,to_device,to_name&from_device=eq.${enc(deviceId())}&status=eq.pending&order=created_at.desc&limit=100`))
}
export async function respond(id, accept, otherDevice) {
  const res = await send('PATCH', `friend_request?id=eq.${enc(id)}`, { status: accept ? 'accepted' : 'declined' }, 'return=representation')
  signalerReponse()
  const rows = await res.json().catch(() => null)
  if (accept && Array.isArray(rows) && !rows.length) throw new Error('demande_annulee')
  // Demandes croisées : la mienne, devenue inutile, ne reste pas « en attente ».
  if (accept && otherDevice) await send('DELETE', `friend_request?from_device=eq.${enc(deviceId())}&to_device=eq.${enc(otherDevice)}&status=eq.pending`, null, 'return=minimal').catch(() => {})
}
// Retirer une demande que j'ai envoyée et qui attend encore.
export async function cancelRequest(id) {
  await send('DELETE', `friend_request?id=eq.${enc(id)}&from_device=eq.${enc(deviceId())}&status=eq.pending`, null, 'return=minimal')
}
// La pastille se recompte après chaque réponse.
const signalerReponse = () => { if (typeof window !== 'undefined') window.dispatchEvent(new Event('stmg-amis')) }
// Demandes et défis qui attendent une réponse de ma part (pastille du menu).
export async function aTraiter(bloques = []) {
  const me = enc(deviceId())
  const [r, d] = await Promise.all([
    getJSON(rest(`friend_request?select=id,from_device&to_device=eq.${me}&status=eq.pending&limit=50`)),
    getJSON(rest(`friend_duel?select=id,a_device,b_device&or=(and(b_device.eq.${me},status.eq.pending),and(b_device.eq.${me},status.eq.live,b_done.is.false),and(a_device.eq.${me},status.eq.live,a_done.is.false))&limit=50`)),
  ])
  const non = new Set(bloques)
  return r.filter((x) => !non.has(x.from_device)).length + d.filter((x) => !non.has(x.a_device) && !non.has(x.b_device)).length
}

// Amis (relations acceptées) + leurs stats actuelles.
export async function fetchFriends() {
  const me = deviceId()
  const rows = await getJSON(rest(`friend_request?select=from_device,to_device&or=(from_device.eq.${enc(me)},to_device.eq.${enc(me)})&status=eq.accepted&limit=300`))
  const ids = [...new Set(rows.map((r) => (r.from_device === me ? r.to_device : r.from_device)))].filter(Boolean)
  if (!ids.length) return []
  const lots = []
  for (let i = 0; i < ids.length; i += 100) lots.push(ids.slice(i, i + 100))
  const users = (await Promise.all(lots.map((lot) => getJSON(rest(`friend_user?select=device_id,code,name,photo,xp,streak,courses_week,updated_at&device_id=in.(${lot.map(enc).join(',')})&limit=100`))))).flat()
  // Une série non mise à jour depuis plus de deux jours est perdue : ne pas l'afficher.
  return users.map((u) => (u.updated_at && Date.now() - new Date(u.updated_at) > 2 * 86400000 ? { ...u, streak: 0 } : u))
}
export async function removeFriend(otherDevice) {
  const me = deviceId()
  // Les duels non terminés avec cette personne s'arrêtent avec l'amitié.
  await send('DELETE', `friend_duel?or=(and(a_device.eq.${enc(me)},b_device.eq.${enc(otherDevice)}),and(a_device.eq.${enc(otherDevice)},b_device.eq.${enc(me)}))&status=neq.done`, null, 'return=minimal').catch(() => {})
  await send('DELETE', `friend_request?or=(and(from_device.eq.${enc(me)},to_device.eq.${enc(otherDevice)}),and(from_device.eq.${enc(otherDevice)},to_device.eq.${enc(me)}))`)
}

// --- Duels de révision entre amis (synchrone) ------------------------------
// Modèle : j'envoie une INVITATION (les questions sont figées d'emblée pour
// que les deux jouent les mêmes) → l'ami ACCEPTE (le duel passe « live ») →
// chacun joue et soumet son score → quand les deux ont joué, c'est « terminé ».
// Personne ne joue avant l'acceptation.
export async function createDuelInvite({ friendDevice, friendName, label, questions, myName }) {
  // Identifiant choisi ici : si la réponse se perd en route, le second envoi ne crée pas un second duel.
  const id = uuid()
  const ligne = [{
    id,
    a_device: deviceId(), a_name: String(myName || '').slice(0, 40), a_code: friendCode(),
    b_device: friendDevice, b_name: String(friendName || '').slice(0, 40),
    theme_id: '', chapter_label: String(label || '').slice(0, 120),
    questions, a_score: 0, a_total: 0, a_done: false, b_done: false, status: 'pending',
  }]
  const envoyer = () => send('POST', 'friend_duel', ligne, 'return=minimal')
  try { await envoyer() } catch (e) {
    if (e?.status) throw e
    try { await envoyer() } catch (e2) { if (e2?.status !== 409) throw e2 }
  }
  return id
}
// Lecture d'un duel (pour le polling).
export async function getDuel(id) {
  const r = await getJSON(rest(`friend_duel?select=*&id=eq.${enc(id)}&limit=1`))
  return r[0] || null
}
// L'ami accepte l'invitation → le duel démarre (les deux peuvent jouer).
export async function acceptDuelInvite(id) {
  const res = await send('PATCH', `friend_duel?id=eq.${enc(id)}`, { status: 'live', updated_at: new Date().toISOString() }, 'return=representation')
  const rows = await res.json().catch(() => null)
  signalerReponse()
  if (Array.isArray(rows) && !rows.length) throw new Error('duel_annule')
}
// Je soumets mon score. Si les deux ont joué, le duel devient « terminé ».
export async function submitDuel(duel, points, correct) {
  const isA = duel.a_device === deviceId()
  const patch = isA ? { a_score: Math.round(points || 0), a_total: Math.round(correct || 0), a_done: true } : { b_score: Math.round(points || 0), b_total: Math.round(correct || 0), b_done: true }
  patch.updated_at = new Date().toISOString()
  let refus = null
  try { await send('PATCH', `friend_duel?id=eq.${enc(duel.id)}`, patch, 'return=minimal') } catch (e) { if (!e?.status || e.status >= 500) throw e; refus = e }
  const fresh = await getDuel(duel.id)
  // Refusé parce que ce score était déjà arrivé (réponse perdue la première fois) : tout va bien.
  if (refus && fresh && !(isA ? fresh.a_done : fresh.b_done)) throw refus
  signalerReponse()
  if (!fresh) throw new Error('duel_annule')
  return terminer(fresh)
}
// Les deux ont joué, mais la fin n'a pas été enregistrée (coupure entre les deux) : n'importe lequel des deux la termine.
async function terminer(d) {
  if (!d.a_done || !d.b_done || d.status === 'done') return d
  await send('PATCH', `friend_duel?id=eq.${enc(d.id)}`, { status: 'done', updated_at: new Date().toISOString() }, 'return=minimal').catch(() => {})
  return { ...d, status: 'done' }
}
// Annuler / refuser un duel : le supprime (l'invitation disparaît des deux côtés).
export async function cancelDuel(id) {
  // Un duel déjà terminé reste dans l'historique des deux amis.
  await send('DELETE', `friend_duel?id=eq.${enc(id)}&status=neq.done`)
  signalerReponse()
}
export const declineDuel = cancelDuel // alias (refuser une invitation reçue)

// Invitations reçues, en attente de mon acceptation.
export async function incomingDuels() {
  return getJSON(rest(`friend_duel?select=*&b_device=eq.${enc(deviceId())}&status=eq.pending&order=created_at.desc&limit=50`))
}
// Mes invitations envoyées, en attente que l'ami accepte (annulables).
export async function sentDuels() {
  return getJSON(rest(`friend_duel?select=id,b_name,chapter_label&a_device=eq.${enc(deviceId())}&status=eq.pending&order=created_at.desc&limit=50`))
}
// Duels acceptés (« live ») où je suis impliqué : à jouer ou en attente de l'autre.
export async function liveDuels() {
  const me = deviceId()
  const duels = await getJSON(rest(`friend_duel?select=*&or=(a_device.eq.${enc(me)},b_device.eq.${enc(me)})&status=eq.live&order=updated_at.desc&limit=50`))
  return Promise.all(duels.map(terminer))
}
export function myTurnToPlay(d, me = deviceId()) {
  return d.a_device === me ? !d.a_done : !d.b_done
}
// Historique des duels terminés (des deux côtés).
export async function duelHistory() {
  const me = deviceId()
  return getJSON(rest(`friend_duel?select=*&or=(a_device.eq.${enc(me)},b_device.eq.${enc(me)})&status=eq.done&order=updated_at.desc&limit=60`))
}
// Issue d'un duel terminé du point de vue de l'appareil courant.
export function duelOutcome(d, me = deviceId()) {
  const iAmA = d.a_device === me
  const mine = iAmA ? d.a_score : d.b_score
  const theirs = iAmA ? d.b_score : d.a_score
  const opp = iAmA ? d.b_name : d.a_name
  let result = 'draw'
  if (mine > theirs) result = 'win'
  else if (mine < theirs) result = 'loss'
  return { mine: mine ?? 0, theirs: theirs ?? 0, opp, result, iAmA }
}
