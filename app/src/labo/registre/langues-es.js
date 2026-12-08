// Labo « Compréhension écrite » en espagnol : 18 textes (A2, B1, B2) avec questions.
export default [
  {
    id: 'lng-es-lecture',
    titre: 'Labo : compréhension écrite, espagnol',
    emoji: '📖',
    resume: 'Textes en espagnol (A2, B1, B2) avec questions de compréhension.',
    langue: 'es',
    donnees: () => import('../data/lng-es-lecture.json'),
  },
]
