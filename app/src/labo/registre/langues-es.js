// Labos de la langue « es » : compréhension écrite (moteur) puis Labos d’exercices (vocabulaire, grammaire, conjugaison, expressions).
import { entreeLecture } from '../lecture.js'

const base = { matiere: 'langues', langue: 'es', theme: 'lng-es-comp', sections: [0], emoji: '🇪🇸', cours: [{ libelle: 'Voir le thème de compréhension', idx: 0 }] }

export default [
  entreeLecture('es'),
  { ...base, id: 'lng-es-vocab-empresa', titre: "Labo : vocabulaire de l’entreprise et du commerce", emoji: '🏢', resume: "Les mots de l’entreprise et du commerce en espagnol : flashcards, QCM, vrai/faux et classements.", chapitre: "Vocabulaire : entreprise et commerce", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-empresa.json') },
  { ...base, id: 'lng-es-vocab-trabajo', titre: "Labo : vocabulaire du travail et de l’emploi", emoji: '💼', resume: "Contrats, salaire, CV, chômage : le vocabulaire du travail en espagnol.", chapitre: "Vocabulaire : travail et emploi", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-trabajo.json') },
  { ...base, id: 'lng-es-vocab-digital', titre: "Labo : vocabulaire du numérique", emoji: '💻', resume: "Ordinateur, réseaux sociaux, mots de passe, cloud : le vocabulaire du numérique.", chapitre: "Vocabulaire : le numérique", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-digital.json') },
]
