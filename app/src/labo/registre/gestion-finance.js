// Labos riches de la matière « gestion-finance ».
export default [
  {
    id: 'gf-sig-caf',
    titre: 'Labo : SIG, CAF et ratios',
    emoji: '🧪',
    resume: 'Escalier des SIG, flashcards, QCM, vrai/faux et calcul guidé sur une entreprise générée.',
    matiere: 'gestion-finance',
    theme: 'gf-t2',
    sections: [8, 9, 10, 15, 17], // sections du thème qui proposent ce Labo (onglet Exercices)
    chapitre: 'Mesurer la performance : profitabilité et rentabilité (SIG, CAF, ratios)',
    modules: ['escalier', 'flashcards', 'plusMoins', 'qcm', 'vraiFaux', 'calcul'],
    generateur: 'sigCaf',
    donnees: () => import('../data/gf-sig-caf.json'),
    // Premier lien : la fiche principale ; les autres sont secondaires.
    cours: [
      { libelle: 'Voir la fiche de cours', idx: 8 },
      { libelle: 'Fiche : la CAF', idx: 10 },
      { libelle: 'Méthode : les ratios', idx: 18 },
    ],
  },
]
