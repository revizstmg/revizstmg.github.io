// Tirage des questions d'un QCM (ou des phrases d'un vrai/faux) : n éléments au hasard, en équilibrant les niveaux quand
// les éléments en portent (`niveau` de 1 à 4, facultatif : voir docs/LABO.md).
import { melanger } from './saisie.js'

export const TAILLES = [10, 20]

const niveauDe = (x) => { const n = Number(x?.niveau); return n >= 1 && n <= 4 && Number.isInteger(n) ? n : null }
export const aDesNiveaux = (liste) => liste.some((x) => niveauDe(x) !== null)

// Tailles proposées pour une liste de `total` éléments : 10 et 20 s'ils sont plus petits que le total, puis « toutes ».
export function taillesProposees(total) {
  return { nombres: TAILLES.filter((n) => n < total), total }
}

// n éléments tirés au hasard. Avec des niveaux : on pioche à tour de rôle dans chaque niveau présent (un élément sans niveau
// compte comme niveau 2), puis on mélange le tout. n ≥ longueur de la liste : toute la liste, mélangée.
export function tirer(liste, n, rng = Math.random) {
  const total = liste.length
  if (!(n < total)) return melanger(liste, rng)
  if (!aDesNiveaux(liste)) return melanger(liste, rng).slice(0, Math.max(0, n))
  const groupes = [1, 2, 3, 4].map((nv) => melanger(liste.filter((x) => (niveauDe(x) ?? 2) === nv), rng)).filter((g) => g.length)
  const pris = []
  while (pris.length < n && groupes.some((g) => g.length)) {
    for (const g of groupes) {
      if (pris.length >= n) break
      if (g.length) pris.push(g.shift())
    }
  }
  return melanger(pris, rng)
}

// Ordre aléatoire des choix d'une question : une permutation des indices d'origine.
export const ordreDesChoix = (nb, rng = Math.random) => melanger(Array.from({ length: nb }, (_, k) => k), rng)
// Une permutation enregistrée est-elle encore valable pour cette question ?
export const ordreValide = (ordre, nb) => Array.isArray(ordre) && ordre.length === nb && [...ordre].sort((a, b) => a - b).every((v, i) => v === i)
