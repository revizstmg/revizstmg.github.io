// La « partition » de la scène : où se trouve chaque objet à chaque étape du défilement.
// Aucun import de three ici : ce fichier se teste seul (tests/vitrine.test.js).
// Étapes : 0 ouverture, 1 le cours, 2 l'entraînement, 3 les progrès.
export const ETAPES = 4

export const borner = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const doux = (x) => { const t = borner(x); return t * t * (3 - 2 * t) }
// Arrivée avec un léger rebond : l'objet dépasse un peu sa place avant de s'y poser.
export const rebond = (x) => { const t = borner(x) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t }
// Arrivée « cinéma » : rapide puis très amortie.
export const arrivee = (x) => 1 - Math.pow(1 - borner(x), 4)

// Cadre de la composition entière : p = décalage du centre, s = échelle.
// « large » : le texte occupe une moitié de l'écran, la scène l'autre.
// « etroit » (téléphone) : la scène est en haut, le texte en bas.
export const CADRES = {
  large: [
    { p: [2.3, 0, 0], s: 0.93 },
    { p: [-2.5, 0.05, 0], s: 0.93 },
    { p: [2.3, 0, 0], s: 0.93 },
    { p: [-2.5, 0, 0], s: 0.93 },
  ],
  etroit: [
    { p: [0, 0, 0], s: 0.74 },
    { p: [0, 0, 0], s: 0.72 },
    { p: [0, 0, 0], s: 0.72 },
    { p: [0, 0, 0], s: 0.72 },
  ],
}
// En « étroit », la hauteur dépend de l'écran : le moteur la calcule.

// À l'étape 2, les cartes du quiz tournent sur trois places : à gauche, au centre (la question en cours), à droite.
export const PLACES = [
  { p: [-1.55, 0.3, -0.2], r: [-0.04, 0.34, 0.16], s: 0.86 },
  { p: [0.02, 0.52, 1.25], r: [-0.03, 0, 0], s: 1.24 },
  { p: [1.6, 0.3, -0.2], r: [-0.04, -0.34, -0.16], s: 0.86 },
]
export const placeCarte = (carte, question) => ((carte - question + 1) % 3 + 3) % 3

// Pour chaque objet : une pose par étape. p position, r rotation, s échelle.
// ordre : rang d'entrée en scène (secondes). mobile:false = absent de la version allégée.
export const OBJETS = {
  livre: { ordre: 0.1, poses: [
    { p: [0, -0.75, 0], r: [-0.82, -0.3, 0.1], s: 1.12 },
    { p: [0.05, -0.1, 0.7], r: [-0.42, 0.2, -0.03], s: 1.3 },
    { p: [0.1, -1.55, -1.6], r: [-1.08, 0.12, -0.04], s: 0.98 },
    { p: [0, -1.6, -1.2], r: [-1.12, -0.1, 0.02], s: 0.9 },
  ] },
  carte0: { ordre: 0.6, poses: [
    { p: [-1.32, 1.2, 0.35], r: [-0.05, 0.38, 0.16], s: 0.9 },
    { p: [-2.25, 1.75, -1.6], r: [0, 0.6, 0.2], s: 0.7 },
    { p: [0, 0.6, 0.6], r: [0, 0, 0], s: 1 },
    { p: [-2.6, 1.7, -2.2], r: [0, 0.6, 0.2], s: 0.62 },
  ] },
  carte1: { ordre: 0.72, poses: [
    { p: [0.12, 1.02, -0.75], r: [0.02, -0.06, 0.02], s: 0.92 },
    { p: [0.2, 2.2, -2.6], r: [0.1, -0.1, -0.06], s: 0.6 },
    { p: [0, 0.6, 0.6], r: [0, 0, 0], s: 1 },
    { p: [0.2, 2.9, -4], r: [0, 0, -0.05], s: 0.001 },
  ] },
  carte2: { ordre: 0.84, poses: [
    { p: [1.55, 1.1, 0.3], r: [-0.05, -0.42, -0.17], s: 0.9 },
    { p: [2.35, 1.6, -1.5], r: [0, -0.6, -0.2], s: 0.7 },
    { p: [0, 0.6, 0.6], r: [0, 0, 0], s: 1 },
    { p: [2.6, 1.8, -2.4], r: [0, -0.6, -0.2], s: 0.62 },
  ] },
  toque: { ordre: 1.15, poses: [
    { p: [0.16, 2.12, 0.1], r: [0.42, 0.5, -0.1], s: 0.86 },
    { p: [0.2, 2.1, -1.2], r: [0.4, 0.7, 0.08], s: 0.74 },
    { p: [0.05, 2.3, -0.8], r: [0.4, 0.4, 0], s: 0.66 },
    { p: [0, 2.12, 0.5], r: [0.34, 0.78, -0.1], s: 0.86 },
  ] },
  balance: { ordre: 1.2, poses: [
    { p: [-2.25, -0.45, 0.35], r: [0.08, 0.35, 0.03], s: 0.86 },
    { p: [-2.3, -1.55, 0.5], r: [0.1, 0.4, 0.03], s: 0.7 },
    { p: [-2.15, -1.55, 0.6], r: [0.1, 0.4, 0], s: 0.78 },
    { p: [-2.05, -1.45, 0.8], r: [0.1, 0.35, 0], s: 0.74 },
  ] },
  croissance: { ordre: 1.32, poses: [
    { p: [2.12, -0.85, 0.7], r: [0.14, -0.5, 0], s: 0.8 },
    { p: [2.15, -1.45, 0.6], r: [0.14, -0.6, 0], s: 0.74 },
    { p: [2.1, -1.5, 0.6], r: [0.14, -0.5, 0], s: 0.76 },
    { p: [1.98, -1.42, 0.8], r: [0.14, -0.5, 0], s: 0.74 },
  ] },
  pieces: { ordre: 1.44, poses: [
    { p: [1.25, -1.88, 1.35], r: [0.36, -0.3, 0.05], s: 0.8 },
    { p: [1.15, -2.02, 1.3], r: [0.36, -0.3, 0], s: 0.66 },
    { p: [0.95, -1.95, 1], r: [0.36, -0.3, 0], s: 0.72 },
    { p: [0.95, -1.85, 1.2], r: [0.36, -0.3, 0], s: 0.7 },
  ] },
  globe: { ordre: 1.56, poses: [
    { p: [-2.35, 0.62, -0.9], r: [0.1, 0, 0.12], s: 0.82 },
    { p: [-2.7, 0.5, -1.4], r: [0.1, 0, 0.12], s: 0.74 },
    { p: [-2.6, 1.7, -1.4], r: [0.1, 0, 0.12], s: 0.74 },
    { p: [-2.55, 0.15, -0.8], r: [0.1, 0, 0.12], s: 0.68 },
  ] },
  flamme: { ordre: 1.68, mobile: false, poses: [
    { p: [2.45, 0.42, -0.9], r: [0.2, -0.2, 0], s: 0.82 },
    { p: [2.55, -0.1, -2.2], r: [0.2, -0.2, 0], s: 0.74 },
    { p: [2.45, 1.8, -1.4], r: [0.2, -0.2, 0], s: 0.74 },
    { p: [2.3, 0.3, -1.4], r: [0.2, -0.2, 0], s: 0.68 },
  ] },
  cible: { ordre: 1.8, mobile: false, poses: [
    { p: [-1.2, -1.95, 1.3], r: [-0.12, 0.5, 0], s: 0.74 },
    { p: [-1.05, -2.05, 1.3], r: [-0.12, 0.45, 0], s: 0.64 },
    { p: [-0.85, -2, 1], r: [-0.12, 0.45, 0], s: 0.68 },
    { p: [-0.9, -1.9, 1.2], r: [-0.12, 0.45, 0], s: 0.68 },
  ] },
  // N'arrive qu'à la dernière étape : l'anneau de maîtrise, les barres et le badge.
  progres: { ordre: 0, poses: [
    { p: [0, 0.4, -5], r: [0, -0.8, 0], s: 0.001 },
    { p: [0, 0.4, -5], r: [0, -0.8, 0], s: 0.001 },
    { p: [0, 0.3, -3.4], r: [0, -0.7, 0], s: 0.001 },
    { p: [0, 0.62, 0.4], r: [0, 0.16, 0], s: 1.06 },
  ] },
}

const melanger = (a, b, t) => a + (b - a) * t

/** Pose d'une liste d'étapes pour un défilement t (0 à 3), écrite dans « sortie » pour ne rien allouer. */
export function poseA(poses, t, sortie = { p: [0, 0, 0], r: [0, 0, 0], s: 1 }) {
  const x = borner(t, 0, poses.length - 1)
  const i = Math.min(poses.length - 2, Math.floor(x))
  const a = poses[i], b = poses[i + 1], k = doux(x - i)
  for (let n = 0; n < 3; n++) {
    sortie.p[n] = melanger(a.p[n], b.p[n], k)
    if (a.r) sortie.r[n] = melanger(a.r[n], b.r[n], k)
  }
  sortie.s = melanger(a.s, b.s, k)
  return sortie
}

/**
 * Où en est la lecture ? sections : [{ haut, hauteur }] en pixels, ecran : hauteur visible.
 * Une section plus haute que l'écran se lit en entier avant que la scène ne change d'étape.
 * Renvoie l'étape (0 à 4, 4 = récit entièrement recouvert).
 */
export function etapeLue(defilement, sections, ecran) {
  for (let i = 0; i < sections.length; i++) {
    const fin = sections[i].haut + Math.max(0, sections[i].hauteur - ecran)
    if (defilement <= fin) return i
    if (defilement < fin + ecran) return i + (defilement - fin) / ecran
  }
  return sections.length
}
