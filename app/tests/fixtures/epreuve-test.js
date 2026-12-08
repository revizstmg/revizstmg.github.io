// Labo de TEST pour les épreuves (jamais dans le registre de production). Une épreuve complète (version A) couvre TOUS les types de
// questions, avec les exemples du cahier des charges (f(x)=20x−180, produit (x−30)(5x−250), h(x)=−2(x−1)(x−4) < 0, bénéfice B(x)…) ;
// la version B est un générateur (chiffres différents à chaque tirage). Les parcours l'injectent dans la page (voir epreuve-fixture.js).
export const ENTREE_EPREUVE = {
  id: 'fixture-epreuve',
  titre: 'Labo : épreuve de test',
  emoji: '🧪',
  resume: 'Labo de test : une épreuve complète.',
  matiere: 'droit',
  theme: 'droit-t5',
  sections: [0, 1],
  chapitre: 'Chapitre de test',
  modules: ['epreuve'],
  cours: [{ libelle: 'Voir la fiche de cours', idx: 0 }],
}

export const VERSION_A = {
  id: 'A',
  titre: 'Version A',
  duree: 30,
  exercices: [
    {
      id: 'e1', titre: 'Signe d’une fonction affine', section: 0,
      enonce: 'Une entreprise vend un produit. Son résultat est donné par **f(x) = 20x − 180** pour x dans [0 ; 50], où ==x== est le nombre d’articles.',
      questions: [
        { id: 'q1', type: 'nombre', enonce: 'Résous f(x) = 0.', label: 'x =', reponse: 9, points: 1, qcm: { choix: ['x = 9', 'x = 18', 'x = 180'], bonne: 0 }, indice: 'Isole x : 20x = 180.', explication: 'f(x) = 0 équivaut à 20x = 180, donc x = 9.', section: 0 },
        { id: 'q2', type: 'intervalle', enonce: 'Donne l’ensemble des x tels que f(x) ≥ 0.', label: 'S =', reponse: '[9 ; 50]', points: 1, indice: 'f est croissante : le signe change en 9.', explication: 'f est croissante et s’annule en 9 : f(x) ≥ 0 pour x de 9 à 50.', section: 0 },
        { id: 'q3', type: 'vf', enonce: 'La fonction f est croissante sur [0 ; 50].', vrai: true, explication: 'Le coefficient directeur 20 est positif : f est croissante.' },
      ],
    },
    {
      id: 'e2', titre: 'Signe d’un produit',
      enonce: 'On étudie **P(x) = (x − 30)(5x − 250)** pour x dans [0 ; 100].',
      questions: [
        { id: 'q1', type: 'tableauSignes', enonce: 'Complète le tableau de signes.', valeurs: ['0', '30', '50', '100'], lignes: [
          { nom: 'x − 30', signes: ['', '-', '0', '+', '', '+', ''] },
          { nom: '5x − 250', signes: ['', '-', '', '-', '0', '+', ''] },
          { nom: 'P(x)', signes: ['', '+', '0', '-', '0', '+', ''] },
        ], points: 3, explication: 'Un produit est positif quand ses facteurs ont le même signe.', section: 0 },
        { id: 'q2', type: 'nombre', enonce: 'Quelle est la valeur de P(0) ?', label: 'P(0) =', reponse: 7500, tolerance: 0, points: 1, explication: 'P(0) = (−30) × (−250) = 7 500.' },
      ],
    },
    {
      id: 'e3', titre: 'Lecture graphique',
      enonce: 'La courbe donne le bénéfice **B(x)** en euros pour x articles vendus.',
      questions: [
        { id: 'q1', type: 'lectureGraphique', courbe: { fonction: '-0.5*x^2+20*x-44', xmin: 0, xmax: 40, ymin: -60, ymax: 180, pasX: 5, pasY: 40, nom: 'Bénéfice B(x)' }, enonce: 'Place le point d’abscisse 0, puis lis B(0).', point: { x: 0, y: -44, tolerance: { x: 1, y: 8 } }, champs: [{ label: 'B(0) =', reponse: -44, tolerance: 3, unite: '€' }, { label: 'Bénéfice ou perte :', groupes: [['perte', 'deficit']] }], points: 3, explication: 'B(0) = −44 : c’est une perte de 44 euros.', section: 0 },
        { id: 'q2', type: 'point', courbe: { fonction: '-0.5*x^2+20*x-44', xmin: 0, xmax: 40, ymin: -60, ymax: 180, pasX: 5, pasY: 40, nom: 'Bénéfice B(x)' }, enonce: 'Place le point où le bénéfice est maximal.', point: { x: 20, y: 156, tolerance: { x: 2, y: 12 } }, points: 1, explication: 'Le maximum est atteint pour x = 20 : B(20) = 156.' },
      ],
    },
    {
      id: 'e4', titre: 'Tableau de valeurs',
      enonce: 'Complète le tableau de valeurs de **B(x)**.',
      questions: [
        { id: 'q1', type: 'tableau', colonnes: ['x', '0', '10', '20', '30'], lignes: [{ entete: 'B(x)', cellules: [{ reponse: -44 }, { reponse: 106 }, { reponse: 156 }, { reponse: 106 }] }], points: 2, explication: 'On remplace x dans B(x) = −0,5x² + 20x − 44.' },
      ],
    },
    {
      id: 'e5', titre: 'Écriture comptable',
      enonce: 'Achat de marchandises à crédit : **1 200 €** hors taxes, TVA 20 %.',
      questions: [
        { id: 'q1', type: 'ecriture', libelle: 'Enregistre la facture d’achat.', comptes: [{ num: '607', nom: 'Achats de marchandises' }, { num: '44566', nom: 'TVA déductible' }, { num: '401', nom: 'Fournisseurs' }, { num: '512', nom: 'Banque' }], lignes: [{ compte: '607', debit: 1200 }, { compte: '44566', debit: 240 }, { compte: '401', credit: 1440 }], points: 3, explication: 'Achat au débit, TVA déductible au débit, dette fournisseur au crédit (TTC).', section: 1 },
      ],
    },
    {
      id: 'e6', titre: 'Inéquation',
      enonce: 'Soit **h(x) = −2(x − 1)(x − 4)**.',
      questions: [
        { id: 'q1', type: 'intervalle', enonce: 'Résous h(x) < 0.', label: 'S =', reponse: ']−∞ ; 1[ ∪ ]4 ; +∞[', points: 2, explication: 'h est négative à l’extérieur des racines 1 et 4.' },
      ],
    },
    {
      id: 'e7', titre: 'Cours',
      enonce: 'Quelques questions de cours.',
      questions: [
        { id: 'q1', type: 'texte', enonce: 'Que mesure le seuil de rentabilité ?', label: 'Réponse :', groupes: [['chiffre d affaires', 'ca'], ['charges', 'couts']], points: 1.5, explication: 'C’est le chiffre d’affaires qui couvre toutes les charges.' },
        { id: 'q2', type: 'ordre', enonce: 'Range ces étapes dans l’ordre.', elements: ['Lire l’énoncé', 'Calculer', 'Conclure'], points: 1.5, explication: 'On lit, on calcule, puis on conclut.' },
        { id: 'q3', type: 'qcm', enonce: 'Quelle est la bonne réponse ?', choix: ['Un', 'Deux', 'Trois'], bonne: 1, explication: 'La bonne réponse est deux.' },
      ],
    },
  ],
}

// Générateur de la version B (autonome : copié dans la page par les parcours, sans import).
export function genererB(rng) {
  const a = 2 + Math.floor(rng() * 8)
  const z = 3 + Math.floor(rng() * 12)
  const b = a * z
  const k = 5 + Math.floor(rng() * 5)
  return {
    titre: 'Version B',
    duree: 15,
    exercices: [
      { id: 'g1', titre: 'Fonction affine', enonce: `Soit **g(x) = ${a}x − ${b}** sur [0 ; 50].`, questions: [
        { id: 'q1', type: 'nombre', enonce: 'Résous g(x) = 0.', label: 'x =', reponse: z, points: 4, explication: `g(x) = 0 équivaut à ${a}x = ${b}, donc x = ${z}.` },
        { id: 'q2', type: 'intervalle', enonce: 'Résous g(x) ≥ 0.', label: 'S =', reponse: `[${z} ; 50]`, points: 6, explication: `g est croissante et s’annule en ${z}.` },
      ] },
      { id: 'g2', titre: 'Image', enonce: `On pose x = ${k}.`, questions: [
        { id: 'q1', type: 'nombre', enonce: `Calcule g(${k}).`, label: `g(${k}) =`, reponse: a * k - b, points: 10, explication: `g(${k}) = ${a} × ${k} − ${b} = ${a * k - b}.` },
      ] },
    ],
  }
}

export const EPREUVES_TEST = {
  id: 'fixture-epreuve',
  versions: [VERSION_A, { id: 'B', titre: 'Version B', generateur: 'fixtureEpreuveB', duree: 15 }],
}
