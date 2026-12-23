// Calcul guidé générique : normalisation de ce que renvoie un générateur, et correction d'une saisie.
// Forme attendue d'un générateur (docs/LABO.md) :
//   { titre, consigne?, contexte: [{ libelle, valeur, unite? }],
//     lignes: [{ id, libelle, formule, reponse, unite, tolerance?, erreursClassiques?: [{ valeur, message, tolerance? }] }],
//     analyse?: { consigne?, propositions: [{ id, texte, vraie }], modele: { titre, texte } } }
// Les anciens noms du Labo de Gestion-Finance restent compris : label, attendu, pieges ({ valeur, message, tol }),
// chiffres (la formule avec les vrais chiffres) et calcul (la solution rédigée).
import { estJuste } from './saisie.js'

// Tolérance par défaut : ±1 pour un montant en euros, ±0,05 pour un pourcentage, ±0,01 sinon.
// Un petit montant (marge unitaire de 2 €, coût de 14,35 €) est corrigé plus finement : à un euro près, « 1 € »
// passerait pour « 2 € ». Au-dessus de 10 €, l'arrondi à l'euro d'un montant à décimales reste accepté.
export function toleranceParDefaut(unite, reponse) {
  if (unite === '%') return 0.05
  if (unite !== '€') return 0.01
  const r = Math.abs(reponse ?? 100)
  if (r >= 100) return 1
  return r >= 10 && !Number.isInteger(r) ? 0.5 : 0.01
}

export function normaliserLigne(l) {
  const unite = l.unite ?? ''
  const reponse = l.reponse ?? l.attendu
  const erreurs = l.erreursClassiques ?? (l.pieges || []).map((p) => ({ valeur: p.valeur, message: p.message, tolerance: p.tol }))
  return {
    id: l.id,
    libelle: l.libelle ?? l.label,
    formule: l.formule || '',
    chiffres: l.chiffres || '',
    solution: l.solution ?? l.calcul ?? l.formule ?? '',
    reponse,
    unite,
    entier: l.entier ?? unite === '€',
    tolerance: l.tolerance ?? toleranceParDefaut(unite, reponse),
    erreursClassiques: erreurs,
  }
}

export const normaliserCalcul = (e) => (e && Array.isArray(e.lignes) ? { ...e, lignes: e.lignes.map(normaliserLigne) } : e)

// Une ligne normalisée et un nombre saisi : { statut: 'juste' | 'faux', message? }.
export function corrigerLigne(ligne, valeur) {
  if (estJuste(valeur, ligne.reponse, ligne.unite, ligne.tolerance)) return { statut: 'juste' }
  const erreur = (ligne.erreursClassiques || []).find((x) => estJuste(valeur, x.valeur, ligne.unite, x.tolerance ?? ligne.tolerance))
  return erreur ? { statut: 'faux', message: erreur.message } : { statut: 'faux' }
}

// Texte de l'unité à côté de la consigne : (en €), (en %), (en km)…
export const libelleUnite = (unite) => (unite === '€' ? ' (en €)' : unite === '%' ? ' (en %)' : unite ? ` (en ${unite})` : '')

// Vérifie le contrat d'un résultat de générateur : liste de problèmes (vide si tout va bien). Utilisé par les tests.
export function verifierCalcul(e) {
  const pb = []
  if (!e || typeof e !== 'object') return ['résultat absent']
  const n = normaliserCalcul(e)
  if (!Array.isArray(n.lignes) || n.lignes.length < 1) return ['aucune ligne de calcul']
  const ids = new Set()
  for (const l of n.lignes) {
    if (!l.id || ids.has(l.id)) pb.push(`identifiant manquant ou répété : ${l.id}`)
    ids.add(l.id)
    if (!l.libelle) pb.push(`${l.id} : libellé vide`)
    if (!l.formule && !l.solution) pb.push(`${l.id} : ni formule ni solution`)
    if (!Number.isFinite(l.reponse)) pb.push(`${l.id} : réponse non numérique`)
    if (!Number.isFinite(l.tolerance) || l.tolerance < 0) pb.push(`${l.id} : tolérance invalide`)
    for (const x of l.erreursClassiques) if (!Number.isFinite(x.valeur) || !x.message) pb.push(`${l.id} : erreur classique incomplète`)
  }
  for (const c of n.contexte || []) if (!c.libelle || c.valeur === undefined || c.valeur === null || Number.isNaN(c.valeur)) pb.push(`contexte : « ${c.libelle} » sans valeur`)
  if (n.analyse) {
    const p = n.analyse.propositions || []
    if (p.length < 2 || !p.some((x) => x.vraie) || !p.some((x) => !x.vraie)) pb.push('analyse : il faut des phrases justes et des phrases fausses')
    if (!n.analyse.modele?.texte) pb.push('analyse : modèle absent')
  }
  return pb
}
