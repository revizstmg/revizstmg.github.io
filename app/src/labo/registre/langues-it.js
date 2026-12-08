// Labo de compréhension écrite : italien (contenu : data/lng-it-lecture.json).
export default [
  {
    id: 'lng-it-lecture',
    titre: 'Labo : compréhension écrite en italien',
    emoji: '📖',
    resume: '18 textes originaux (A2, B1, B2) avec questions : QCM, vrai/faux justifié, vocabulaire, inférence, ordre.',
    matiere: 'langues',
    chapitre: 'Italien : compréhension écrite',
    type: 'lecture',
    langue: 'it',
    donnees: () => import('../data/lng-it-lecture.json'),
  },
]
