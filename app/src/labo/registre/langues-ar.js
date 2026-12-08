// Labos de l'arabe : compréhension écrite (entrée du moteur, contenu dans data/lng-ar-lecture.json) puis Labos d'exercices
// (vocabulaire, alphabet, grammaire, courrier), un fichier data/lng-ar-<sujet>.json chacun. Les fragments arabes sont affichés
// de droite à gauche par modules/bidi.jsx.
import { entreeLecture } from '../lecture.js'

const MODULES = ['flashcards', 'qcm', 'vraiFaux', 'classer']

// Entrée d'un Labo d'exercices d'arabe : même thème de compréhension (Terminale), une seule section de cours.
const exo = (sujet, titre, emoji, resume, chapitre, donnees) => ({
  id: `lng-ar-${sujet}`,
  titre: `Labo : ${titre}`,
  emoji,
  resume,
  matiere: 'langues',
  langue: 'ar',
  theme: 'lng-ar-comp',
  sections: [0],
  chapitre,
  modules: MODULES,
  donnees,
  cours: [{ libelle: 'Voir le thème de compréhension', idx: 0 }],
})

export default [
  entreeLecture('ar'),
  exo('entreprise', 'vocabulaire de l’entreprise et du commerce', '🏭', 'Mots de l’entreprise et du commerce, avec voyelles : flashcards, QCM, vrai/faux, classements.', 'Vocabulaire · entreprise et commerce', () => import('../data/lng-ar-entreprise.json')),
  exo('travail', 'vocabulaire du travail et de l’emploi', '💼', 'Métiers, emploi, paie et droit du travail en arabe, avec voyelles.', 'Vocabulaire · travail et emploi', () => import('../data/lng-ar-travail.json')),
  exo('numerique', 'vocabulaire du numérique et des médias', '💻', 'Matériel, internet, logiciels, médias et sécurité en arabe.', 'Vocabulaire · numérique et médias', () => import('../data/lng-ar-numerique.json')),
  exo('environnement', 'vocabulaire de l’environnement et du climat', '🌍', 'Paysages, pollution, énergies et météo en arabe, avec voyelles.', 'Vocabulaire · environnement et climat', () => import('../data/lng-ar-environnement.json')),
  exo('ville-voyages', 'vocabulaire de la ville et des voyages', '🧳', 'Ville, transports, voyage, directions et commerces en arabe.', 'Vocabulaire · ville et voyages', () => import('../data/lng-ar-ville-voyages.json')),
  exo('quotidien-famille', 'vocabulaire du quotidien et de la famille', '🏠', 'Famille, maison, nourriture, temps et vêtements en arabe.', 'Vocabulaire · quotidien et famille', () => import('../data/lng-ar-quotidien-famille.json')),
  exo('alphabet', 'l’alphabet et les lettres', '🔤', 'Lettres, formes, voyelles courtes et longues, signes : flashcards, QCM, vrai/faux, classements.', 'Alphabet et écriture', () => import('../data/lng-ar-alphabet.json')),
  exo('articles', 'l’article ال et les lettres solaires et lunaires', '☀️', 'Article défini, lettres solaires et lunaires, indéfini et tanwīn.', 'Grammaire · l’article', () => import('../data/lng-ar-articles.json')),
  exo('phrases', 'la phrase nominale, la phrase verbale et les questions', '🗣️', 'Phrase nominale et verbale, ordre des mots, mots interrogatifs.', 'Grammaire · la phrase', () => import('../data/lng-ar-phrases.json')),
  exo('pluriels', 'pluriels sains et brisés, duel', '📚', 'Pluriel masculin et féminin sain, pluriel brisé, duel et accord.', 'Grammaire · pluriels et duel', () => import('../data/lng-ar-pluriels.json')),
  exo('genre-accord', 'genre et accord du nom et de l’adjectif', '⚖️', 'Masculin, féminin, couleurs, démonstratifs et accord de l’adjectif.', 'Grammaire · genre et accord', () => import('../data/lng-ar-genre-accord.json')),
  exo('verbes', 'accompli et inaccompli : conjuguer les verbes', '⏳', 'Accompli, inaccompli, futur, racines et impératif.', 'Grammaire · le verbe', () => import('../data/lng-ar-verbes.json')),
  exo('pronoms-prepositions', 'pronoms, suffixes et prépositions', '🔗', 'Pronoms personnels, suffixes possessifs et prépositions courantes.', 'Grammaire · pronoms et prépositions', () => import('../data/lng-ar-pronoms-prepositions.json')),
  exo('idafa-negation', 'l’annexion (idafa) et la négation', '🚫', 'Idafa, négations لَيْسَ, لَا, لَمْ, لَنْ et interdiction.', 'Grammaire · idafa et négation', () => import('../data/lng-ar-idafa-negation.json')),
  exo('nombres', 'les nombres et les chiffres', '🔢', 'Nombres de 0 à 1000 et chiffres arabes orientaux.', 'Vocabulaire · les nombres', () => import('../data/lng-ar-nombres.json')),
  exo('connecteurs-courrier', 'connecteurs et formules de courrier', '✉️', 'Et, mais, parce que, pourtant et formules de lettre officielle.', 'Expression · connecteurs et courrier', () => import('../data/lng-ar-connecteurs-courrier.json')),
]
