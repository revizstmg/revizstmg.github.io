// Questions « modèles » à chiffres tirés au hasard : de quoi s'entraîner sans fin sur une notion.
// Un modèle décrit une question avec des paramètres ({a}, {b}…) ; chaque tirage donne une nouvelle question, sa réponse, son indice et son corrigé.
//
//   { aide: 'taux',                       // id d'une entrée de fiche.aide du thème (la notion travaillée)
//     question: 'Le chiffre d’affaires passe de {a} € à {b} €. Quel est le taux d’évolution, en % ?',
//     params: { a: [80000, 90000, 100000], b: '{a}*1.15' },   // liste de valeurs, {min,max,pas}, ou expression sur les paramètres précédents
//     valide: '{b}-{a}',                 // (facultatif) expression qui doit être > 0 pour que le tirage soit gardé
//     reponse: '({b}-{a})/{a}*100',      // expression (opérateurs + - * / ^ et parenthèses, pas de fonctions)
//     decimales: 1, unite: '%',          // arrondi de la réponse (défaut 2) et unité affichée
//     indice: 'Taux = (valeur finale − valeur de départ) ÷ valeur de départ.',
//     explication: '({b} − {a}) ÷ {a} = {r} %.' }          // {r} = la réponse
import { evalExpr } from './jeuMaths.js'

const nbf = (n, d = 6) => (Number.isFinite(n) ? n.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/-/g, '−') : '')

// Remplace {nom} par la valeur d'un paramètre : en nombre « brut » dans une expression, en français dans un texte.
const brut = (txt, v) => String(txt).replace(/\{(\w+)\}/g, (m, k) => (k in v ? `(${Number(v[k].toFixed(9))})` : m))
const texte = (txt, v) => String(txt ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? nbf(v[k]) : k === 'nom' ? 'ta boutique' : m))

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
    if (m.valide) { const t = evalExpr(brut(m.valide, v)); if (t === null || !(t > 0)) continue }
    const brute = evalExpr(brut(m.reponse, v))
    if (brute === null || !Number.isFinite(brute)) continue
    const r = Number(brute.toFixed(d))
    const w = { ...v, r }
    return {
      type: 'saisie', perso, gain: 0, entrainement: true,
      question: texte(m.question, w), reponse: r, verif: brut(m.reponse, v), unite: m.unite, aide: m.aide,
      tolerance: m.tolerance ?? 0.5 * 10 ** -d + 1e-9,
      indice: texte(m.indice, w), explication: texte(m.explication, w),
    }
  }
  return null
}

// Une série d'entraînement sur les notions choisies : au plus `parNotion` questions par notion, mélangées.
export function serie(chapitre, ids, perso, { parNotion = 3, max = 9, rnd = Math.random } = {}) {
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
export function exercicesFiche(chapitre, perso, rnd = Math.random) {
  if (chapitre.exercices?.length) return chapitre.exercices
  const out = []
  for (const n of chapitre.notions || []) {
    for (const m of (n.modeles || []).slice(0, 3)) {
      const s = instancier(m, perso, rnd)
      if (s) out.push({ niveau: 1, enonce: s.question, corrige: `Réponse : ${nbf(s.reponse, 4)}${s.unite ? ` ${s.unite}` : ''}. ${s.explication}`, notion: n.titre })
    }
  }
  return out
}
