// Labo de compréhension écrite : anglais.
export default [
  {
    id: 'lng-en-lecture',
    titre: 'Labo : compréhension écrite en anglais',
    emoji: '📖',
    resume: 'Textes originaux A2, B1 et B2 avec questions : idée générale, détails, vocabulaire, inférence, ordre.',
    langue: 'en',
    dir: 'ltr',
    donnees: () => import('../data/lng-en-lecture.json'),
  },
]
