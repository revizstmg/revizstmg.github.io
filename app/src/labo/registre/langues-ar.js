// Labo de compréhension écrite : arabe (RTL). Contrat : voir le schéma des Labos de lecture.
export default [
  {
    id: 'lng-ar-lecture',
    titre: 'Labo : compréhension écrite (arabe)',
    emoji: '📖',
    resume: '18 textes (A2, B1, B2) avec questions, vrai/faux justifié et ordre des événements.',
    matiere: 'langues',
    langue: 'ar',
    dir: 'rtl',
    donnees: () => import('../data/lng-ar-lecture.json'),
  },
]
