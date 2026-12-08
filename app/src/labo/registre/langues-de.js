// Labo de compréhension écrite en allemand (schéma : BRIEF-lecture-schema, un Labo par langue).
export default [
  {
    id: 'lng-de-lecture',
    titre: 'Labo : compréhension écrite (allemand)',
    emoji: '📖',
    resume: 'Textes A2, B1 et B2 avec questions, glossaire et justification.',
    matiere: 'langues-de',
    langue: 'de',
    dir: 'ltr',
    donnees: () => import('../data/lng-de-lecture.json'),
  },
]
