// Suivi du Labo par compte : reprise des parties en cours, banque « À revoir » (erreurs par Labo et par item) et astuces déjà vues.
// Clé stmg_labo_suivi_v1 du stockage local, un objet par compte. Le stockage peut être indisponible ou corrompu :
// tout est dans un try/catch, avec une copie en mémoire (la session reste cohérente, un rechargement repart de zéro).
import { todayKey } from '../data/srs.js'

export const CLE_SUIVI = 'stmg_labo_suivi_v1'
// Répétition espacée simple : un item de la banque en sort après cette série de bonnes réponses.
export const SORTIE_BANQUE = 2
// Types d'items de la banque (le nom du module qui les pose).
export const TYPES_ERREUR = ['qcm', 'vf', 'flash', 'classer', 'lecture', 'epreuve', 'saisie', 'cas', 'pm']
const MAX_REPRISE = 20000 // octets : une reprise plus grosse est ignorée

const vide = () => ({ erreurs: {}, reprises: {}, astuces: {} })
let copie = {}

const objet = (v) => v && typeof v === 'object' && !Array.isArray(v)
const cleErreur = (type, id) => `${type}:${id}`

function proprete(s) {
  const erreurs = {}
  if (objet(s?.erreurs)) {
    for (const [labo, liste] of Object.entries(s.erreurs)) {
      if (!objet(liste)) continue
      const propre = {}
      for (const e of Object.values(liste)) {
        if (!objet(e) || !TYPES_ERREUR.includes(e.m) || typeof e.id !== 'string' || !e.id) continue
        propre[cleErreur(e.m, e.id)] = { m: e.m, id: e.id, suite: Math.max(0, Math.min(SORTIE_BANQUE - 1, Math.round(Number(e.suite) || 0))), vu: /^\d{4}-\d{2}-\d{2}$/.test(e.vu) ? e.vu : todayKey() }
      }
      if (Object.keys(propre).length) erreurs[labo] = propre
    }
  }
  const reprises = {}
  if (objet(s?.reprises)) {
    for (const [labo, modules] of Object.entries(s.reprises)) {
      if (!objet(modules)) continue
      const propre = {}
      for (const [m, v] of Object.entries(modules)) {
        let taille = Infinity
        try { taille = JSON.stringify(v).length } catch { /* valeur illisible */ }
        if (objet(v) && taille <= MAX_REPRISE) propre[m] = v
      }
      if (Object.keys(propre).length) reprises[labo] = propre
    }
  }
  const astuces = {}
  if (objet(s?.astuces)) for (const [k, v] of Object.entries(s.astuces)) if (v === true) astuces[k] = true
  return { erreurs, reprises, astuces }
}

function lireTout() {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_SUIVI) || 'null')
    if (objet(v)) return v
  } catch { /* stockage indisponible ou contenu illisible */ }
  return null
}

export function lireSuivi(compte) {
  const tout = lireTout()
  return proprete((tout && tout[compte]) || copie[compte] || vide())
}

export function ecrireSuivi(compte, suivi) {
  const propre = proprete(suivi)
  copie = { ...copie, [compte]: propre }
  try {
    const tout = lireTout() || {}
    localStorage.setItem(CLE_SUIVI, JSON.stringify({ ...tout, [compte]: propre }))
  } catch { /* stockage indisponible : la copie en mémoire suffit pour cette session */ }
  return propre
}

// Pour les tests : oublie la copie en mémoire.
export function oublierSuivi() { copie = {} }

// ---------- Banque « À revoir » ----------

// Note une réponse sur un item. Faux : l'item entre (ou reste) dans la banque, série remise à zéro.
// Juste : si l'item est dans la banque, sa série augmente ; à SORTIE_BANQUE bonnes réponses de suite, il en sort.
// Un item qui n'est pas dans la banque et qu'on réussit ne change rien (renvoie le même objet).
export function noterReponse(suivi, laboId, type, id, juste, jour = todayKey()) {
  const s = proprete(suivi)
  if (!TYPES_ERREUR.includes(type) || !id) return suivi
  const cle = cleErreur(type, id)
  const liste = { ...(s.erreurs[laboId] || {}) }
  if (!juste) {
    liste[cle] = { m: type, id, suite: 0, vu: jour }
  } else {
    const e = liste[cle]
    if (!e) return suivi
    if (e.suite + 1 >= SORTIE_BANQUE) delete liste[cle]
    else liste[cle] = { ...e, suite: e.suite + 1, vu: jour }
  }
  const erreurs = { ...s.erreurs, [laboId]: liste }
  if (!Object.keys(liste).length) delete erreurs[laboId]
  return { ...s, erreurs }
}

// Items à revoir d'un Labo : les plus anciens et les moins réussis d'abord.
export function erreursDuLabo(suivi, laboId) {
  return Object.values(suivi?.erreurs?.[laboId] || {}).sort((a, b) => a.suite - b.suite || a.vu.localeCompare(b.vu) || a.id.localeCompare(b.id))
}
export const nbErreurs = (suivi, laboId) => Object.keys(suivi?.erreurs?.[laboId] || {}).length

// [{ laboId, n }] pour tous les Labos qui ont des erreurs en attente.
export const labosAvecErreurs = (suivi) => Object.entries(suivi?.erreurs || {}).map(([laboId, l]) => ({ laboId, n: Object.keys(l).length })).filter((x) => x.n > 0)

// ---------- Reprise d'une partie ----------

// Une épreuve et un texte par reprise : en ouvrir un autre range la copie précédente sous « module:identifiant » au lieu de l'effacer.
const AUTRES_MAX = 6
const idReprise = (v) => v?.vid || v?.texteId || null
export function repriseDe(suivi, laboId, module, id = null) {
  const r = suivi?.reprises?.[laboId]
  return !id || idReprise(r?.[module]) === id ? r?.[module] || null : r?.[`${module}:${id}`] || null
}
// La copie du moment d'abord, puis les copies rangées, de la plus récente à la plus ancienne.
export function reprisesDe(suivi, laboId, module) {
  const r = suivi?.reprises?.[laboId] || {}
  return [r[module], ...Object.keys(r).filter((k) => k.startsWith(`${module}:`)).reverse().map((k) => r[k])].filter(Boolean)
}

export function garderReprise(suivi, laboId, module, valeur) {
  const s = proprete(suivi)
  const modules = { ...(s.reprises[laboId] || {}) }
  const avant = modules[module], id = idReprise(valeur)
  if (id && idReprise(avant) !== id) {
    delete modules[`${module}:${id}`]
    if (idReprise(avant) && avant.repondues !== 0) modules[`${module}:${idReprise(avant)}`] = avant
    const rangees = Object.keys(modules).filter((k) => k.startsWith(`${module}:`))
    for (const k of rangees.slice(0, Math.max(0, rangees.length - AUTRES_MAX))) delete modules[k]
  }
  return proprete({ ...s, reprises: { ...s.reprises, [laboId]: { ...modules, [module]: { ...valeur, maj: todayKey() } } } })
}

export function retirerReprise(suivi, laboId, module, id = null) {
  if (id && idReprise(suivi?.reprises?.[laboId]?.[module]) !== id) module = `${module}:${id}`
  const s = proprete(suivi)
  if (!s.reprises[laboId]?.[module]) return suivi
  const modules = { ...s.reprises[laboId] }
  delete modules[module]
  return proprete({ ...s, reprises: { ...s.reprises, [laboId]: modules } })
}

// ---------- Astuces ----------

export const astuceVue = (suivi, cle) => !!suivi?.astuces?.[cle]
export const voirAstuce = (suivi, cle) => (astuceVue(suivi, cle) ? suivi : proprete({ ...proprete(suivi), astuces: { ...proprete(suivi).astuces, [cle]: true } }))
