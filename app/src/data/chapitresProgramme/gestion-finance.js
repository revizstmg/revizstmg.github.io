// Regroupement des sections de cours de Gestion-Finance en chapitres du programme.
// La page d'un thème affichait seulement 2 à 5 « chapitres » ouverts (catégorie « Le cours ») : les autres sections
// (SIG, CAF, ratios, seuil de rentabilité…) restaient cachées dans des catégories repliées. Ici, chaque section
// est rangée dans UN chapitre, tous visibles d'emblée, dans l'ordre d'apprentissage.
// `sections` = numéros (0, 1, 2…) des sections du thème, tels qu'ils figurent dans /chapter/<n>.
// Un test (tests/chapitres-programme.test.js) vérifie que chaque section est dans un chapitre, une seule fois.
// Ce fichier ne contient que les thèmes de gestion-finance : une matière = un fichier (voir index.js).
export default {
  'gf-t1': [
    { titre: 'Les règles comptables : image fidèle, plan comptable et partie double', sections: [1, 4, 19, 18, 6, 8, 9] },
    { titre: 'La TVA : collectée, déductible, à décaisser', sections: [0, 5, 3, 17, 21] },
    { titre: 'La facture, les règlements et les charges de personnel', sections: [10, 22, 11, 12, 20] },
    { titre: 'Immobilisations, amortissements, stocks et travaux d’inventaire', sections: [2, 14, 7, 23, 13, 15, 16] },
    { titre: 'Le système d’information comptable et le système d’information', sections: [24, 25] },
  ],
  'gf-t2': [
    { titre: 'L’équilibre financier : FRNG, BFR et trésorerie', sections: [0, 1, 2, 3, 4, 5, 7, 16] },
    { titre: 'Mesurer la performance : profitabilité et rentabilité (SIG, CAF, ratios)', sections: [8, 9, 10, 15, 17, 6, 11, 12, 18] },
    { titre: 'Financer l’entreprise et rester solvable', sections: [13, 14] },
  ],
  'gf-t3': [
    { titre: 'Charges, marges et seuil de rentabilité', sections: [1, 3, 0, 4, 5, 2, 7, 16, 17] },
    { titre: 'Coûts et aide à la décision', sections: [6, 8, 9, 10, 11, 18, 15] },
    { titre: 'Prévoir et contrôler : budgets, écarts et investissements', sections: [12, 13, 14] },
  ],
}
