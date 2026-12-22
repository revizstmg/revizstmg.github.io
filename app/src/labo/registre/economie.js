// Labos riches de la matière « economie » : un tableau d'entrées (voir docs/LABO.md pour le schéma complet).
const MODULES = ['flashcards', 'qcm', 'vraiFaux', 'classer', 'cas']

export default [
  {
    id: 'eco-etat',
    titre: 'Labo : l’État dans l’économie',
    emoji: '🏛️',
    resume: 'Fonctions de Musgrave, défaillances du marché, déficit et dette, BCE et inflation.',
    matiere: 'economie',
    theme: 'eco-t6',
    sections: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    chapitre: 'L’intervention de l’État : fonctions, politiques et limites',
    modules: MODULES,
    donnees: () => import('../data/eco-etat.json'),
    cours: [
      { libelle: 'Fiche : les fonctions de l’État', idx: 4 },
      { libelle: 'Fiche : les défaillances du marché', idx: 5 },
      { libelle: 'Fiche : les politiques économiques', idx: 6 },
      { libelle: 'Fiche : déficit et dette', idx: 11 },
      { libelle: 'Fiche : l’inflation', idx: 10 },
    ],
  },
  {
    id: 'eco-emploi',
    titre: 'Labo : emploi et chômage',
    emoji: '💼',
    resume: 'Mesures du chômage, types de chômage, politiques de l’emploi et capital humain.',
    matiere: 'economie',
    theme: 'eco-t7',
    sections: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    chapitre: 'Le marché du travail : mesurer, expliquer et combattre le chômage',
    modules: MODULES,
    donnees: () => import('../data/eco-emploi.json'),
    cours: [
      { libelle: 'Fiche : mesurer le chômage', idx: 3 },
      { libelle: 'Fiche : les types de chômage', idx: 4 },
      { libelle: 'Fiche : les politiques de l’emploi', idx: 5 },
      { libelle: 'Fiche : les trois taux', idx: 9 },
    ],
  },
]
