// Labo riche de TEST (jamais dans le registre de production) : sert aux tests de parcours des modules « classer », « cas » et du
// calcul générique, et de modèle de référence pour tests/labo-contenu.test.js. Les parcours l'injectent dans la page
// (voir tests/parcours/labo-fixture.js) ; sur localhost seulement, le site lit window.__LABOS_TEST__.
export const ENTREE_TEST = {
  id: 'fixture-labo',
  titre: 'Labo : contrat de vente (test)',
  emoji: '🧪',
  resume: 'Labo de test : tous les modules génériques.',
  matiere: 'droit',
  theme: 'droit-t5',
  sections: [0, 1],
  chapitre: 'Chapitre de test',
  modules: ['flashcards', 'qcm', 'vraiFaux', 'classer', 'cas', 'calcul'],
  generateur: 'fixtureTva',
  cours: [{ libelle: 'Voir la fiche de cours', idx: 0 }, { libelle: 'Fiche : la suite', idx: 1 }],
}

const f = (n, recto, verso, section) => ({ id: `f${n}`, recto, verso, section })
const q = (n, question, choix, bonne, indice, explication, section) => ({ id: `q${n}`, question, choix, bonne, indice, explication, notion: `Notion ${n}`, section })
const v = (n, texte, vrai, explication, section) => ({ id: `v${n}`, texte, vrai, explication, section })

export const DONNEES_TEST = {
  id: 'fixture-labo',
  titre: 'Contrat de vente',
  flashcards: Array.from({ length: 8 }, (_, i) => f(i + 1, `Notion de test numéro ${i + 1} ?`, `Définition de la notion de test numéro ${i + 1}.`, i % 2)),
  qcm: Array.from({ length: 8 }, (_, i) => q(i + 1, `Question de test numéro ${i + 1} : quelle est la bonne réponse ?`, [`Bonne réponse ${i + 1}`, `Piège A ${i + 1}`, `Piège B ${i + 1}`, `Piège C ${i + 1}`], i % 4, `Pense à la notion ${i + 1} du cours.`, `La bonne réponse est la numéro ${i + 1}, car le cours le dit.`, i % 2)),
  vraiFaux: Array.from({ length: 8 }, (_, i) => v(i + 1, `Affirmation de test numéro ${i + 1}.`, i % 2 === 0, `Explication de l’affirmation de test numéro ${i + 1}.`, i % 2)),
  classer: [
    {
      id: 'c1', titre: 'Obligations', consigne: 'Range chaque obligation chez la bonne partie au contrat de vente.',
      categories: [{ id: 'vendeur', libelle: 'Vendeur' }, { id: 'acheteur', libelle: 'Acheteur' }],
      elements: [
        { id: 'e1', texte: 'Livrer le bien', categorie: 'vendeur', explication: 'Le vendeur doit délivrer la chose vendue.' },
        { id: 'e2', texte: 'Payer le prix', categorie: 'acheteur', explication: 'L’acheteur doit payer le prix convenu.' },
        { id: 'e3', texte: 'Garantir les vices cachés', categorie: 'vendeur' },
        { id: 'e4', texte: 'Retirer le bien', categorie: 'acheteur' },
      ],
      explication: 'Le contrat de vente crée des obligations des deux côtés.', section: 0,
    },
    {
      id: 'c2', consigne: 'Dis si chaque exemple est un bien meuble ou immeuble.',
      categories: [{ id: 'meuble', libelle: 'Meuble' }, { id: 'immeuble', libelle: 'Immeuble' }, { id: 'autre', libelle: 'Ni l’un ni l’autre' }],
      elements: [
        { id: 'e1', texte: 'Une voiture', categorie: 'meuble' },
        { id: 'e2', texte: 'Une maison', categorie: 'immeuble' },
        { id: 'e3', texte: 'Un ordinateur', categorie: 'meuble' },
        { id: 'e4', texte: 'Un terrain', categorie: 'immeuble' },
        { id: 'e5', texte: 'Une idée', categorie: 'autre' },
      ],
    },
  ],
  cas: [
    {
      id: 'k1', titre: 'La vente d’un vélo', section: 0,
      contexte: 'Inès achète un vélo d’occasion à Paul pour 200 €. Le frein arrière lâche dès le premier trajet.',
      etapes: [
        { id: 's1', titre: 'Qualifier les faits', question: 'Quel est le problème juridique ?', choix: ['Un vice caché', 'Une erreur de prix', 'Un défaut de paiement'], bonne: 0, explication: 'Le défaut existait avant la vente et n’était pas visible.', section: 0 },
        { id: 's2', titre: 'Énoncer la règle', question: 'Quelle garantie le vendeur doit-il ?', choix: ['La garantie des vices cachés', 'La garantie de bonne humeur', 'Aucune garantie'], bonne: 0, explication: 'Le vendeur garantit les défauts cachés de la chose vendue.' },
        { id: 's3', titre: 'Appliquer', question: 'Que peut demander Inès ?', choix: ['Une réduction du prix ou l’annulation de la vente', 'Un deuxième vélo gratuit', 'Rien du tout'], bonne: 0, explication: 'L’acheteur peut garder le bien et demander une réduction, ou rendre le bien contre remboursement.' },
      ],
    },
    {
      id: 'k2', titre: 'Un paiement en retard',
      contexte: 'Une société livre des meubles. Le client ne paie pas la facture à la date prévue.',
      etapes: [
        { id: 's1', question: 'Qui est le débiteur ?', choix: ['Le client', 'La société'], bonne: 0, explication: 'Le client doit le prix.' },
        { id: 's2', question: 'Quelle première démarche est adaptée ?', choix: ['Une relance amiable', 'Un procès immédiat', 'Oublier la dette'], bonne: 0, explication: 'On commence par une relance avant d’agir en justice.' },
      ],
    },
  ],
}

// Générateur de calcul (autonome : il est copié dans la page par les parcours, sans import).
export function genererTva(rng) {
  const ht = 100 * (1 + Math.floor(rng() * 9))
  const taux = 20
  const tva = (ht * taux) / 100
  const ttc = ht + tva
  return {
    titre: 'Facture de test',
    consigne: 'Calcule la TVA puis le prix TTC.',
    contexte: [{ libelle: 'Prix hors taxes', valeur: ht, unite: '€' }, { libelle: 'Taux de TVA', valeur: taux, unite: '%' }],
    lignes: [
      { id: 'tva', libelle: 'Montant de la TVA', formule: `TVA = prix HT × taux = ${ht} × ${taux} % = ${tva} €`, reponse: tva, unite: '€', erreursClassiques: [{ valeur: ht, message: 'Tu as recopié le prix HT.' }] },
      { id: 'ttc', libelle: 'Prix TTC', formule: `TTC = HT + TVA = ${ht} + ${tva} = ${ttc} €`, reponse: ttc, unite: '€', erreursClassiques: [{ valeur: ht, message: 'Tu as oublié d’ajouter la TVA.' }] },
      { id: 'coef', libelle: 'Coefficient multiplicateur', formule: 'Coefficient = 1 + taux = 1,2', reponse: 1.2, unite: '', tolerance: 0.001 },
    ],
    analyse: {
      consigne: 'Choisis les 2 phrases justes sur cette facture.',
      propositions: [
        { id: 'a', texte: 'Le prix TTC est supérieur au prix HT.', vraie: true },
        { id: 'b', texte: 'La TVA est ajoutée au prix hors taxes.', vraie: true },
        { id: 'c', texte: 'Le prix TTC est inférieur au prix HT.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `Le prix TTC (${ttc} €) dépasse le prix HT (${ht} €) de la TVA (${tva} €).` },
    },
  }
}

// Champs facultatifs du moteur (voir docs/LABO.md) : `retours` (explication de CHAQUE mauvaise réponse) sur la question 1, `niveau` sur toutes.
DONNEES_TEST.qcm[0].retours = ['', 'Retour ciblé du piège A de la question 1.', 'Retour ciblé du piège B de la question 1.', 'Retour ciblé du piège C de la question 1.']
DONNEES_TEST.qcm.forEach((x, i) => { x.niveau = (i % 3) + 1 })
