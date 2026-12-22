// Labos riches de la matière « management » : un tableau d'entrées (voir docs/LABO.md pour le schéma complet).
// L'ordre compte : pour une section partagée, le premier Labo est celui du chapitre (« mgmt-couts » n'apporte que ses épreuves).
const MODULES = ['flashcards', 'qcm', 'vraiFaux', 'classer', 'cas']

export default [
  {
    id: 'mgmt-valeur',
    titre: 'Labo : création de valeur, ressources et périmètre',
    emoji: '🎯',
    resume: 'Valeur ajoutée, chaîne de valeur, ressources, compétences distinctives et DAS.',
    matiere: 'management',
    theme: 'mgmt-t1',
    sections: [0, 1, 2],
    chapitre: 'La création de valeur : valeur ajoutée, ressources et périmètre d’activité',
    modules: MODULES,
    donnees: () => import('../data/mgmt-valeur.json'),
    cours: [
      { libelle: 'Fiche : la création de valeur', idx: 0 },
      { libelle: 'Fiche : ressources et compétences', idx: 1 },
      { libelle: 'Fiche : métier, mission et DAS', idx: 2 },
    ],
  },
  {
    id: 'mgmt-produire',
    titre: 'Labo : compétitivité, structures et production',
    emoji: '🏭',
    resume: 'Compétitivité, innovation, faire ou faire faire, structures, flux et qualité.',
    matiere: 'management',
    theme: 'mgmt-t1',
    sections: [3, 4, 5, 6, 7],
    chapitre: 'Être compétitif : coûts, différenciation, structure et production',
    modules: MODULES,
    donnees: () => import('../data/mgmt-produire.json'),
    cours: [
      { libelle: 'Fiche : la compétitivité', idx: 3 },
      { libelle: 'Fiche : produire durablement', idx: 4 },
      { libelle: 'Fiche : les structures', idx: 5 },
      { libelle: 'Fiche : organiser la production', idx: 6 },
    ],
  },
  {
    id: 'mgmt-couts',
    titre: 'Labo : contrôler les coûts',
    emoji: '🧮',
    resume: 'Deux épreuves notées sur 20, à chiffres neufs à chaque tirage : coûts spécifiques et coûts complets.',
    matiere: 'management',
    theme: 'mgmt-t1',
    sections: [3],
    chapitre: 'La compétitivité : prix ou hors-prix, coûts ou différenciation',
    modules: ['epreuve'],
    donnees: () => Promise.resolve({ default: { id: 'mgmt-couts' } }),
    epreuves: () => import('../data/mgmt-couts-epreuve.json'),
    cours: [{ libelle: 'Voir la fiche de cours', idx: 3 }],
  },
]
