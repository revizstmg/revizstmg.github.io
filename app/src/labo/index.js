// Registre des Labos : un Labo = un fichier de contenu (JSON), un générateur d'entreprise (generateurs.js)
// et les liens vers le cours. Pour ajouter un Labo, on ajoute une entrée ici : le moteur (Labo.jsx) ne change pas.
// Le contenu est chargé à la demande (donnees) : la carte d'accès, elle, n'embarque que ces quelques lignes.

export const ONGLETS = [
  { id: 'escalier', titre: 'Escalier', icone: '📊' },
  { id: 'flashcards', titre: 'Flashcards', icone: '🃏' },
  { id: 'plus-moins', titre: '+ ou −', icone: '➕' },
  { id: 'qcm', titre: 'QCM', icone: '❓' },
  { id: 'vrai-faux', titre: 'Vrai/Faux', icone: '⚡' },
  { id: 'calcul', titre: 'Calcul guidé', icone: '🧮' },
]
export const ONGLET_PAR_DEFAUT = 'escalier'
export const ongletValide = (id) => ONGLETS.some((o) => o.id === id)

export const LABOS = {
  'gf-sig-caf': {
    id: 'gf-sig-caf',
    titre: 'Labo : SIG, CAF et ratios',
    emoji: '🧪',
    resume: 'Escalier des SIG, flashcards, QCM, vrai/faux et calcul guidé sur une entreprise générée.',
    matiere: 'gestion-finance',
    theme: 'gf-t2',
    chapitres: [8, 9, 10, 15, 17], // sections du thème qui proposent ce Labo (onglet Exercices)
    generateur: 'sigCaf',
    donnees: () => import('./data/gf-sig-caf.json'),
    // Premier lien : la fiche principale ; les autres sont secondaires.
    cours: [
      { libelle: 'Voir la fiche de cours', idx: 8 },
      { libelle: 'Fiche : la CAF', idx: 10 },
      { libelle: 'Méthode : les ratios', idx: 18 },
    ],
  },
}

export const getLabo = (id) => LABOS[id] || null
export const lesLabos = () => Object.values(LABOS)

// Les Labos proposés par une page de thème (onglet Outils).
export const labosDuTheme = (themeId) => lesLabos().filter((l) => l.theme === themeId)

// Le Labo d'un chapitre (section d'un thème), ou null.
export const laboDuChapitre = (themeId, idx) => lesLabos().find((l) => l.theme === themeId && l.chapitres.includes(Number(idx))) || null

export const adresseCours = (labo, idx) => `/subject/${labo.matiere}/theme/${labo.theme}/chapter/${idx}`
