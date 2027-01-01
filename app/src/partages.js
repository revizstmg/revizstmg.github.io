// Cartes de Scroll envoyées entre amis (table revizstmg_partages). La base ne garde que la référence d'une carte du
// site, et n'accepte un envoi qu'entre amis (supabase/README.md).
import { rest, enc, getJSON, send } from './reseau.js'
import { getSession, isSignedIn } from './auth.js'

export const lienDeCarte = (ref) => `${window.location.origin}${window.location.pathname}#/scroll?voir=${encodeURIComponent(ref)}`

// 'envoye' | 'deja' (cette carte a déjà été envoyée à cet ami)
export async function envoyerCarte(ami, ref) {
  try { await send('POST', 'revizstmg_partages', [{ a: ami, carte: ref }], 'return=minimal'); return 'envoye' } catch (e) { if (e?.status === 409) return 'deja'; throw e }
}

let lu = { compte: null, quand: 0, liste: [] }
export async function cartesRecues(force = false) {
  const compte = getSession()?.user?.id
  if (!compte || !isSignedIn()) return []
  if (!force && lu.compte === compte && Date.now() - lu.quand < 60000) return lu.liste
  const liste = await getJSON(rest(`revizstmg_partages?select=id,de,carte,lu,le&a=eq.${enc(compte)}&order=le.desc&limit=50`))
  lu = { compte, quand: Date.now(), liste: Array.isArray(liste) ? liste : [] }
  return lu.liste
}
const prevenir = () => window.dispatchEvent(new Event('stmg-partages'))
export async function marquerLue(id) {
  lu = { ...lu, liste: lu.liste.map((x) => (x.id === id ? { ...x, lu: true } : x)) }
  prevenir()
  await send('PATCH', `revizstmg_partages?id=eq.${enc(id)}`, { lu: true }, 'return=minimal')
}
export async function retirerRecue(id) {
  await send('DELETE', `revizstmg_partages?id=eq.${enc(id)}`, null, 'return=minimal')
  lu = { ...lu, liste: lu.liste.filter((x) => x.id !== id) }
  prevenir()
}
