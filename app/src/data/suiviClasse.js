// Suivi d'une classe par le professeur : règles communes à l'accueil et au tableau de bord.
import { getLevel, subjectsForProf } from './tracks.js'
import { todayKey, daysBetween } from './srs.js'

export const INACTIF = 7 // jours sans activité avant de signaler un élève
export const joursInactif = (m, jour = todayKey()) => (m?.active_day ? Math.max(0, daysBetween(m.active_day, jour)) : 9999)
// Seule l'absence signale un élève « à relancer » : un élève actif qui débute a forcément une progression basse.
export const aRelancer = (m, jour) => joursInactif(m, jour) >= INACTIF

const score = (m, id) => Number(m?.subjects?.[id]) || 0
const avecCours = (track) => subjectsForProf(track).filter((s) => s && !s.comingSoon && s.chapters?.length)

const SPECIALITES = new Set(getLevel('terminale-stmg').specialties.map((s) => s.id))
const NIVEAUX = { 'premiere-stmg': avecCours({ level: 'premiere-stmg', specialty: null }), 'terminale-stmg': avecCours({ level: 'terminale-stmg', specialty: null }) }
const travaille = (m, matieres) => matieres.some((s) => score(m, s.id) > 0)

// Niveau de la classe. Celui du professeur ne suffit pas (un professeur de Terminale peut avoir une classe de Première).
// Chaque élève compte pour une voix ; la progression de Première reste enregistrée l'année suivante, donc un élève qui
// a commencé la Terminale compte en Terminale. À égalité, le niveau du professeur l'emporte.
function niveauClasse(eleves, track) {
  const voix = { 'premiere-stmg': 0, 'terminale-stmg': 0 }
  for (const m of eleves) {
    if (travaille(m, NIVEAUX['terminale-stmg'])) voix['terminale-stmg']++
    else if (travaille(m, NIVEAUX['premiere-stmg'])) voix['premiere-stmg']++
  }
  const autre = track?.level === 'premiere-stmg' ? 'terminale-stmg' : 'premiere-stmg'
  if (NIVEAUX[track?.level]) return voix[autre] > voix[track.level] ? autre : track.level
  if (!voix['premiere-stmg'] && !voix['terminale-stmg']) return null
  return voix['premiere-stmg'] > voix['terminale-stmg'] ? 'premiere-stmg' : 'terminale-stmg'
}

// Matières de la classe : toutes celles du tronc commun, et les spécialités qu'au moins un élève suit.
export function matieresClasse(eleves, track) {
  const niveau = niveauClasse(eleves, track)
  if (!niveau) return []
  const commence = eleves.some((m) => travaille(m, NIVEAUX[niveau]))
  return NIVEAUX[niveau].filter((s) => !commence || !SPECIALITES.has(s.id) || eleves.some((m) => score(m, s.id) > 0))
}

const moyenne = (valeurs) => (valeurs.length ? Math.round(valeurs.reduce((a, b) => a + b, 0) / valeurs.length) : null)
export const nbCommences = (eleves, id) => eleves.filter((m) => score(m, id) > 0).length

// Matières qui comptent dans les moyennes : celles que la classe travaille vraiment (au moins un tiers des élèves qui ont
// commencé). Sinon, une matière essayée par un seul élève ferait baisser tout le monde.
export function matieresTravaillees(eleves, matieres) {
  const actifs = eleves.filter((m) => travaille(m, matieres)).length
  return matieres.filter((s) => SPECIALITES.has(s.id) || nbCommences(eleves, s.id) * 3 >= actifs)
}
// Moyenne d'un élève : les matières travaillées par la classe (0 si l'élève ne les a pas commencées) et sa spécialité.
// La spécialité des autres ne le pénalise pas. null : rien commencé.
export function moyenneEleve(m, matieres, travaillees = matieres) {
  if (!travaille(m, matieres)) return null
  const comptees = travaillees.filter((s) => !SPECIALITES.has(s.id) || score(m, s.id) > 0)
  return moyenne(comptees.map((s) => score(m, s.id))) ?? 0
}
// Moyenne d'une matière chez les élèves qui l'ont commencée (à lire avec leur nombre).
export const moyenneMatiere = (eleves, id) => moyenne(eleves.map((m) => score(m, id)).filter((v) => v > 0)) ?? 0
export { moyenne }
