// Vrais compteurs de Scroll : « j'aime », « enregistré », « partagé » (table revizstmg_reactions, supabase/README.md).
// La base compte une personne une seule fois, et ne dit jamais qui a réagi. Sans compte ou sans réseau : pas de chiffre.
import { useEffect, useRef, useState } from 'react'
import { enc, rpc, send } from './reseau.js'
import { getSession, isSignedIn } from './auth.js'

let compte = null
let totaux = new Map() // référence → { like: { n, moi }, garde, partage }
const demandes = new Set()
const moi = () => (isSignedIn() ? getSession()?.user?.id || null : null)
const auBonCompte = () => { const c = moi(); if (c !== compte) { compte = c; totaux = new Map(); demandes.clear() } return c }
const VIDE = { n: 0, moi: false }
const noterTotal = (ref, genre, oui) => {
  const t = totaux.get(ref)
  if (!t) return
  const x = t[genre] || VIDE
  if (x.moi !== oui) totaux.set(ref, { ...t, [genre]: { n: Math.max(0, x.n + (oui ? 1 : -1)), moi: oui } })
}

const prevenir = () => window.dispatchEvent(new Event('stmg-reactions'))
// Dit à la base qu'on aime (ou plus) cette carte. Le total change tout de suite ; un échec se rattrape à la prochaine lecture.
export async function reagir(ref, genre, oui) {
  const c = auBonCompte()
  if (!c) return
  noterTotal(ref, genre, oui); prevenir()
  try {
    if (oui) await send('POST', 'revizstmg_reactions', [{ carte: ref, genre }], 'return=minimal').catch((e) => { if (e?.status !== 409) throw e })
    else await send('DELETE', `revizstmg_reactions?compte=eq.${enc(c)}&carte=eq.${enc(ref)}&genre=eq.${genre}`, null, 'return=minimal')
  } catch { if (c === compte && genre !== 'partage') { noterTotal(ref, genre, !oui); prevenir() } }
}

async function lire(refs) {
  if (!auBonCompte()) return
  const neuves = refs.filter((r) => !demandes.has(r)).slice(0, 40)
  if (!neuves.length) return
  for (const r of neuves) demandes.add(r)
  const c = compte
  try {
    const lignes = await rpc('revizstmg_compteurs', { p_cartes: neuves })
    if (c !== compte || !Array.isArray(lignes)) return
    for (const r of neuves) totaux.set(r, {})
    for (const l of lignes) totaux.set(l.carte, { ...totaux.get(l.carte), [l.genre]: { n: Number(l.n) || 0, moi: !!l.moi } })
  } catch { for (const r of neuves) demandes.delete(r) }
}

// Totaux des cartes affichées. `a(ref, genre)` dit ce que l'élève a fait sur cet appareil : c'est lui qui fait foi,
// le total de la base est corrigé d'autant, et un « j'aime » mis hors ligne est envoyé au passage. Rien n'est retiré ici :
// cet appareil n'a peut-être pas encore reçu le « j'aime » fait sur un autre ; seul un geste de l'élève retire.
export function useCompteurs(refs, a) {
  const [, redessiner] = useState(0)
  const cle = refs.join(' ')
  const mien = useRef(a) // ce que l'élève a fait à l'instant, pas au moment de la demande
  mien.current = a
  useEffect(() => {
    let vivant = true
    const dessin = () => { if (vivant) redessiner((n) => n + 1) }
    window.addEventListener('stmg-reactions', dessin)
    const liste = cle ? cle.split(' ') : []
    const m = setTimeout(() => lire(liste).then(() => {
      if (!vivant) return
      for (const r of liste) for (const g of ['like', 'garde']) { const t = totaux.get(r); if (t && !t[g]?.moi && mien.current(r, g)) reagir(r, g, true) }
      dessin()
    }), 250)
    return () => { vivant = false; clearTimeout(m); window.removeEventListener('stmg-reactions', dessin) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle])
  return (ref, genre) => {
    const x = totaux.get(ref)?.[genre] || VIDE
    return genre === 'partage' ? x.n : Math.max(0, x.n - (x.moi ? 1 : 0)) + (moi() && a(ref, genre) ? 1 : 0)
  }
}
