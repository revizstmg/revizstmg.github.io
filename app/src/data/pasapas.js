// Matières dont les chapitres proposent le mode « Pas à pas » (le cours en petites étapes, avec « J'ai compris »).
// Pour l'étendre à une autre matière, ajouter son identifiant ici.
export const MATIERES_PAS_A_PAS = ['gestion-finance']
export const aPasAPas = (subjectId) => MATIERES_PAS_A_PAS.includes(subjectId)

// Progression d'un chapitre, gardée sur l'appareil par compte : { i: étape courante, aide: [étapes qui ont demandé de l'aide], fini: bool }.
const cle = (compte, chapitre) => `stmg_pas:${compte || 'local'}:${chapitre}`
export function lireProgression(compte, chapitre) {
  try {
    const v = JSON.parse(localStorage.getItem(cle(compte, chapitre)) || 'null')
    if (v && typeof v === 'object') return { i: Math.max(0, Number(v.i) || 0), aide: Array.isArray(v.aide) ? v.aide.filter(Number.isInteger) : [], fini: !!v.fini }
  } catch { /* stockage indisponible */ }
  return { i: 0, aide: [], fini: false }
}
export function ecrireProgression(compte, chapitre, p) {
  try { localStorage.setItem(cle(compte, chapitre), JSON.stringify(p)) } catch { /* stockage indisponible */ }
}
