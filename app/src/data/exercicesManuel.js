// Exercices des manuels de langues (resources/langues/<langue>.json), jouables sur le site.
// La numérotation et les corrigés sont ceux du PDF (scripts/guides-langues.mjs) :
// les leçons dans l'ordre, puis les bilans par unité.
import { answerMatchesLangue } from '../games/common.jsx'

export function ordonnerExercices(manuel) {
  const parLecon = new Map(manuel.lessons.map((l) => [l.id, manuel.exercises.filter((e) => e.lessonId === l.id)]))
  const unites = [...new Set(manuel.exercises.filter((e) => !e.lessonId).map((e) => e.unit))]
  const ordre = [
    ...manuel.lessons.flatMap((l) => parLecon.get(l.id)),
    ...unites.flatMap((u) => manuel.exercises.filter((e) => !e.lessonId && e.unit === u)),
  ]
  const numeros = new Map(ordre.map((e, i) => [e.id, i + 1]))
  const groupes = [
    ...manuel.lessons.map((l, i) => ({ id: l.id, lecon: i + 1, titre: l.title, exercices: parLecon.get(l.id) })),
    ...unites.map((u) => ({ id: `bilan-${u}`, lecon: 0, titre: u, exercices: manuel.exercises.filter((e) => !e.lessonId && e.unit === u) })),
  ].filter((g) => g.exercices.length)
  return { groupes, numeros, total: ordre.length }
}

// Une traduction ou une production admet plusieurs formulations justes (le PDF le dit) :
// l'élève compare alors avec le corrigé et s'évalue lui-même.
export const estLibre = (e) => e.type === 'production' || e.selfAssessment === true || /^\s*Traduis/i.test(e.prompt)

export const sorteExercice = (e) => (e.type === 'production' ? 'production' : e.type === 'qcm' ? 'qcm' : estLibre(e) ? 'traduction' : 'mini')

export function verifier(e, saisie) {
  if (e.type === 'qcm') return saisie === e.answer
  if (e.preserveDiacritics) {
    const vocalise = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim()
    return [e.answer, ...(e.alternatives || [])].some((a) => vocalise(saisie) === vocalise(a))
  }
  // « Donne le sens en français de… » : « famille » vaut « la famille ».
  if (e.type === 'lexique' && /en français/i.test(e.prompt)) {
    const nu = (s) => String(s ?? '').trim().replace(/^(?:l['’]\s*|(?:les?|la|une?|des|du)\s+)/i, '')
    return answerMatchesLangue(nu(saisie), nu(e.answer), (e.alternatives || []).map(nu))
  }
  return answerMatchesLangue(saisie, e.answer, e.alternatives || [])
}
