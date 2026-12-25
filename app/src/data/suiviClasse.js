// Suivi d'une classe par le professeur : règles communes à l'accueil et au tableau de bord.
import { subjectsForProf } from './tracks.js'
import { todayKey, daysBetween } from './srs.js'

export const INACTIF = 7 // jours sans activité avant de signaler un élève
export const joursInactif = (m, jour = todayKey()) => (m?.active_day ? Math.max(0, daysBetween(m.active_day, jour)) : 9999)
// Seule l'absence signale un élève « à relancer » : un élève actif qui débute a forcément une progression basse.
export const aRelancer = (m, jour) => joursInactif(m, jour) >= INACTIF

const score = (m, id) => Number(m?.subjects?.[id]) || 0
const avecCours = (track) => subjectsForProf(track).filter((s) => s && !s.comingSoon && s.chapters?.length)

// Matières de la classe. Le niveau du professeur ne suffit pas (un professeur de Terminale peut avoir une classe de
// Première) : on retient le niveau que ses élèves travaillent vraiment, puis les matières déjà commencées.
export function matieresClasse(eleves, track) {
  const parNiveau = ['premiere-stmg', 'terminale-stmg'].map((level) => {
    const matieres = avecCours({ level, specialty: null })
    return { level, matieres, poids: matieres.reduce((n, s) => n + eleves.filter((m) => score(m, s.id) > 0).length, 0) }
  })
  const duProf = parNiveau.find((n) => n.level === track?.level)
  const niveau = parNiveau.reduce((meilleur, n) => (n.poids > (meilleur?.poids || 0) ? n : meilleur), duProf?.poids ? duProf : null)
  if (!niveau) return track ? avecCours(track) : []
  return niveau.matieres.filter((s) => eleves.some((m) => score(m, s.id) > 0))
}

const moyenne = (valeurs) => (valeurs.length ? Math.round(valeurs.reduce((a, b) => a + b, 0) / valeurs.length) : null)
// Moyenne d'un élève sur les matières qu'il a commencées : une spécialité suivie par d'autres ne le pénalise pas. null : rien commencé.
export const moyenneEleve = (m, matieres) => moyenne(matieres.map((s) => score(m, s.id)).filter((v) => v > 0))
export const moyenneMatiere = (eleves, id) => moyenne(eleves.map((m) => score(m, id)).filter((v) => v > 0)) ?? 0
export { moyenne }
