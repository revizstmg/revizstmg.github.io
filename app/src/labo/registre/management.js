// Labos riches de la matière « management » : un tableau d'entrées (voir docs/LABO.md pour le schéma complet).
export default [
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
