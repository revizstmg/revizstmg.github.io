// Labos de la langue « es » : compréhension écrite (moteur) puis Labos d’exercices (vocabulaire, grammaire, conjugaison, expressions).
import { entreeLecture } from '../lecture.js'

const base = { matiere: 'langues', langue: 'es', theme: 'lng-es-comp', sections: [0], emoji: '🇪🇸', cours: [{ libelle: 'Voir le thème de compréhension', idx: 0 }] }

export default [
  entreeLecture('es'),
  { ...base, id: 'lng-es-vocab-empresa', titre: "Labo : vocabulaire de l’entreprise et du commerce", emoji: '🏢', resume: "Les mots de l’entreprise et du commerce en espagnol : flashcards, QCM, vrai/faux et classements.", chapitre: "Vocabulaire : entreprise et commerce", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-empresa.json') },
  { ...base, id: 'lng-es-vocab-trabajo', titre: "Labo : vocabulaire du travail et de l’emploi", emoji: '💼', resume: "Contrats, salaire, CV, chômage : le vocabulaire du travail en espagnol.", chapitre: "Vocabulaire : travail et emploi", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-trabajo.json') },
  { ...base, id: 'lng-es-vocab-digital', titre: "Labo : vocabulaire du numérique", emoji: '💻', resume: "Ordinateur, réseaux sociaux, mots de passe, cloud : le vocabulaire du numérique.", chapitre: "Vocabulaire : le numérique", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-digital.json') },
  { ...base, id: 'lng-es-vocab-medio-ambiente', titre: "Labo : vocabulaire de l’environnement", emoji: '🌍', resume: "Climat, déchets, énergies : le vocabulaire de l’environnement.", chapitre: "Vocabulaire : environnement", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-medio-ambiente.json') },
  { ...base, id: 'lng-es-vocab-salud', titre: "Labo : vocabulaire de la santé", emoji: '🩺', resume: "Symptômes, médecin, pharmacie, hôpital : le vocabulaire de la santé.", chapitre: "Vocabulaire : santé", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-salud.json') },
  { ...base, id: 'lng-es-vocab-ciudad-viajes', titre: "Labo : vocabulaire de la ville et des voyages", emoji: '🧳', resume: "Gare, hôtel, directions, ville : le vocabulaire des voyages.", chapitre: "Vocabulaire : ville et voyages", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-ciudad-viajes.json') },
  { ...base, id: 'lng-es-vocab-medios', titre: "Labo : vocabulaire des médias et de l’information", emoji: '📰', resume: "Presse, télé, fake news, réseaux : le vocabulaire des médias.", chapitre: "Vocabulaire : médias", modules: ["flashcards", "qcm", "vraiFaux", "classer"], donnees: () => import('../data/lng-es-vocab-medios.json') },
]
