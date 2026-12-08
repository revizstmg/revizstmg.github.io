// Labos riches d’exercices d’italien (vocabulaire, grammaire, conjugaison) + compréhension écrite.
import { entreeLecture } from '../lecture.js'

const base = (id, titre, emoji, resume, chapitre, modules = ['flashcards', 'qcm', 'vraiFaux', 'classer']) => ({
  id: `lng-it-${id}`,
  titre,
  emoji,
  resume,
  matiere: 'langues',
  langue: 'it',
  theme: 'lng-it-comp',
  sections: [0],
  chapitre,
  modules,
  donnees: () => import(`../data/lng-it-${id}.json`),
  cours: [{ libelle: 'Voir le thème de compréhension', idx: 0 }],
})

export default [
  entreeLecture('it'),
  base('entreprise', 'Labo : l’entreprise et le commerce en italien', '🏢', 'Vocabulaire de l’entreprise, des ventes et des achats : cartes, QCM, vrai/faux et classements.', 'Vocabulaire de l’entreprise et du commerce'),
  base('lavoro', 'Labo : le travail, le CV et l’entretien en italien', '💼', 'Emploi, CV, entretien d’embauche et formules de courrier : cartes, QCM, vrai/faux et classements.', 'Le travail, le courrier et l’entretien'),
  base('digitale', 'Labo : le numérique et les médias en italien', '💻', 'Internet, réseaux sociaux, presse et médias : cartes, QCM, vrai/faux et classements.', 'Le numérique et les médias'),
  base('ambiente', 'Labo : l’environnement et l’écologie en italien', '🌍', 'Climat, énergie, déchets et gestes écologiques : cartes, QCM, vrai/faux et classements.', 'L’environnement et l’écologie'),
  base('viaggi', 'Labo : la ville, les transports et les voyages en italien', '✈️', 'Se repérer en ville, voyager, réserver un hôtel : cartes, QCM, vrai/faux et classements.', 'La ville, les transports et les voyages'),
  base('cibo', 'Labo : la nourriture et le restaurant en italien', '🍝', 'Repas, ingrédients, commander au restaurant, faire les courses : cartes, QCM, vrai/faux et classements.', 'La nourriture et le restaurant'),
  base('quotidiano', 'Labo : la vie quotidienne, la famille et les loisirs en italien', '🏠', 'Famille, maison, journée type, vêtements et loisirs : cartes, QCM, vrai/faux et classements.', 'La vie quotidienne, la famille et les loisirs'),
]
