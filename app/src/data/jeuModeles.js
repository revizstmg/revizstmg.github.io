// Questions « modèles » à chiffres tirés au hasard : de quoi s'entraîner sans fin sur une notion.
// Un modèle décrit une question avec des paramètres ({a}, {b}…) ; chaque tirage donne une nouvelle question, sa réponse, son indice et son corrigé.
//
//   { aide: 'taux',                       // id d'une entrée de fiche.aide du thème (la notion travaillée)
//     question: 'Le chiffre d’affaires passe de {a} € à {b} €. Quel est le taux d’évolution, en % ?',
//     params: { a: [80000, 90000, 100000], b: '{a}*1.15' },   // liste de valeurs, {min,max,pas}, ou expression sur les paramètres précédents
//     valide: '{b}-{a}',                 // (facultatif) expression (ou liste) qui doit être > 0 pour que le tirage soit gardé
//     reponse: '({b}-{a})/{a}*100',      // expression (opérateurs + - * / ^ et parenthèses, pas de fonctions)
//     decimales: 1, unite: '%',          // arrondi de la réponse (défaut 2) et unité affichée
//     indice: 'Taux = (valeur finale − valeur de départ) ÷ valeur de départ.',
//     explication: '({b} − {a}) ÷ {a} = {r} %.' }          // {r} = la réponse
import { evalExpr } from './jeuMaths.js'

const nbf = (n, d = 6) => (Number.isFinite(n) ? n.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/-/g, '−') : '')

// Remplace {nom} par la valeur d'un paramètre : en nombre « brut » dans une expression, en français dans un texte.
const brut = (txt, v) => String(txt).replace(/\{(\w+)\}/g, (m, k) => (k in v ? `(${Number(v[k].toFixed(9))})` : m))
// {nom:code} : dans un programme Python, le nombre s'écrit 1.05 ou 2000, jamais « 1,05 » ou « 2 000 » (ce serait une erreur).
const texte = (txt, v) => String(txt ?? '').replace(/\{(\w+)(:code)?\}/g, (m, k, code) => (k in v ? (code ? String(Number(v[k].toFixed(9))) : nbf(v[k])) : k === 'nom' ? 'ta boutique' : m))

// Un indice ne doit pas donner la réponse : si, une fois les valeurs du tirage écrites, l'indice contient la réponse (racines déjà isolées, équation déjà posée,
// calcul presque fait…), on garde la méthode mais avec les lettres du modèle à la place des valeurs (x − p = 0 ou x − q = 0).
const nombresDe = (t) => (String(t).match(/\d+(?:[\u00a0\u202f]\d{3})*(?:[.,]\d+)?/g) || []).map((x) => Number(x.replace(/[\u00a0\u202f]/g, '').replace(',', '.')))
export function indiceSobre(modele, w, reponse) {
  const complet = texte(modele.indice, w)
  if (!/\{\w+(:code)?\}/.test(String(modele.indice ?? ''))) return complet
  const r = Math.abs(reponse)
  if (!nombresDe(complet).some((x) => Math.abs(x - r) < 1e-9)) return complet
  return String(modele.indice).replace(/\{(\w+)(?::code)?\}/g, (m, k) => (k === 'r' ? 'le résultat' : k === 'nom' ? 'ta boutique' : k))
}

function tirer(spec, v, rnd) {
  if (Array.isArray(spec)) return spec[Math.floor(rnd() * spec.length)]
  if (typeof spec === 'string') return evalExpr(brut(spec, v))
  if (spec && typeof spec === 'object') {
    const pas = spec.pas || 1
    const n = Math.floor((spec.max - spec.min) / pas) + 1
    return Number((spec.min + Math.floor(rnd() * n) * pas).toFixed(9))
  }
  return Number(spec)
}

// Un tirage du modèle → une scène « saisie » prête à jouer (gain 0 : l'entraînement ne rapporte pas d'argent).
export function instancier(m, perso, rnd = Math.random) {
  const d = m.decimales ?? 2
  for (let essai = 0; essai < 60; essai++) {
    const v = {}
    let ok = true
    for (const [k, spec] of Object.entries(m.params || {})) {
      const x = tirer(spec, v, rnd)
      if (!Number.isFinite(x)) { ok = false; break }
      v[k] = x
    }
    if (!ok) continue
    if ([].concat(m.valide || []).some((c) => { const t = evalExpr(brut(c, v)); return t === null || !(t > 0) })) continue
    const brute = evalExpr(brut(m.reponse, v))
    if (brute === null || !Number.isFinite(brute)) continue
    const r = Number(brute.toFixed(d))
    const w = { ...v, r }
    return {
      type: 'saisie', perso, gain: 0, entrainement: true,
      question: texte(m.question, w), reponse: r, verif: brut(m.reponse, v), unite: m.unite, aide: m.aide,
      tolerance: m.tolerance ?? 0.5 * 10 ** -d + 1e-9,
      indice: indiceSobre(m, w, r), explication: texte(m.explication, w),
    }
  }
  return null
}

// Une série d'entraînement sur les notions choisies : au plus `parNotion` questions par notion, mélangées.
export function serie(chapitre, ids, perso, { parNotion = 4, max = 12, rnd = Math.random } = {}) {
  const out = []
  for (const n of (chapitre.notions || []).filter((x) => ids.includes(x.id))) {
    const modeles = [...(n.modeles || [])].sort(() => rnd() - 0.5)
    for (let k = 0; k < Math.min(parNotion, Math.max(modeles.length, 0)); k++) {
      const s = instancier(modeles[k], perso, rnd)
      if (s) out.push(s)
    }
  }
  out.sort(() => rnd() - 0.5)
  return out.slice(0, max)
}

// Fiche d'exercices d'un chapitre : les exercices écrits à la main s'il y en a, sinon des exercices tirés des modèles.
// `neutre` (fiche ouverte depuis le mode Réviser) : seulement des exercices de maths à chiffres tirés au hasard, sans le monde de l'entreprise.
export function exercicesFiche(chapitre, perso, rnd = Math.random, { neutre = false } = {}) {
  if (!neutre && chapitre.exercices?.length) return chapitre.exercices
  const out = []
  for (const n of chapitre.notions || []) {
    for (const m of (n.modeles || []).slice(0, 3)) {
      const s = instancier(m, perso, rnd)
      if (s) out.push({ niveau: 1, enonce: s.question, corrige: `Réponse : ${nbf(s.reponse, 4)}${s.unite ? ` ${s.unite}` : ''}. ${s.explication}`, notion: n.titre })
    }
  }
  return out
}

// Valider une notion = réussir OBJECTIF_NOTION questions dessus (questions du chapitre, séries « revoir », validation). L'argent n'arrive qu'à la validation.
export const OBJECTIF_NOTION = 6
export const primeNotion = (chapitre, n) => n.prime ?? Math.max(200, (chapitre.scenes || []).filter((s) => s.aide === n.id).reduce((a, s) => a + (s.gain || 0), 0))
export const cleNotion = (tid, partie) => `${tid}::${partie}`

// Une question tirée au hasard sur une notion (en évitant de répéter la précédente).
export function questionNotion(notion, perso, derniere = '', rnd = Math.random) {
  const modeles = [...(notion.modeles || [])]
  for (let i = 0; i < 8; i++) {
    const s = instancier(modeles[Math.floor(rnd() * modeles.length)], perso, rnd)
    if (s && s.question !== derniere) return s
  }
  for (const m of modeles) { const s = instancier(m, perso, rnd); if (s) return s } // dernier recours : le premier modèle qui marche
  return null
}
