// Labos d’exercices d’anglais : l’entrée de compréhension écrite vient du moteur (lecture.js), le contenu de data/lng-en-*.json.
import { entreeLecture } from '../lecture.js'

const labo = (id, titre, emoji, resume, chapitre, donnees) => ({
  id,
  titre,
  emoji,
  resume,
  matiere: 'langues',
  langue: 'en',
  theme: 'lng-en-comp',
  sections: [0],
  chapitre,
  modules: ['flashcards', 'qcm', 'vraiFaux', 'classer'],
  donnees,
  cours: [{ libelle: 'Voir le thème de compréhension', idx: 0 }],
})

export default [
  entreeLecture('en'),
  labo('lng-en-business', 'Labo : business vocabulary', '💼', 'Flashcards, QCM, vrai/faux et classements sur le vocabulaire de l’entreprise et du commerce.', 'Anglais : vocabulaire de l’entreprise et du commerce', () => import('../data/lng-en-business.json')),
  labo('lng-en-work', 'Labo : work and employment', '👔', 'Flashcards, QCM, vrai/faux et classements sur le travail, l’emploi et la recherche d’un poste.', 'Anglais : le travail et l’emploi', () => import('../data/lng-en-work.json')),
  labo('lng-en-digital', 'Labo : digital world', '💻', 'Flashcards, QCM, vrai/faux et classements sur le numérique, internet et les réseaux sociaux.', 'Anglais : le monde numérique', () => import('../data/lng-en-digital.json')),
  labo('lng-en-environment', 'Labo : environment', '🌍', 'Flashcards, QCM, vrai/faux et classements sur l’environnement, le climat et le développement durable.', 'Anglais : l’environnement et le développement durable', () => import('../data/lng-en-environment.json')),
  labo('lng-en-health', 'Labo : health and well-being', '🩺', 'Flashcards, QCM, vrai/faux et classements sur la santé, le corps et le bien-être.', 'Anglais : la santé et le bien-être', () => import('../data/lng-en-health.json')),
  labo('lng-en-travel', 'Labo : city and travel', '✈️', 'Flashcards, QCM, vrai/faux et classements sur la ville, les transports et les voyages.', 'Anglais : la ville et les voyages', () => import('../data/lng-en-travel.json')),
  labo('lng-en-media', 'Labo : media and news', '📰', 'Flashcards, QCM, vrai/faux et classements sur les médias, l’information et la publicité.', 'Anglais : les médias et l’information', () => import('../data/lng-en-media.json')),
  labo('lng-en-irregular', 'Labo : irregular verbs', '🔤', 'Flashcards, QCM, vrai/faux et classements sur les verbes irréguliers (base, prétérit, participe passé).', 'Anglais : les verbes irréguliers', () => import('../data/lng-en-irregular.json')),
  labo('lng-en-present', 'Labo : present simple and continuous', '⏱️', 'Flashcards, QCM, vrai/faux et classements sur le présent simple et le présent continu.', 'Anglais : le présent simple et le présent continu', () => import('../data/lng-en-present.json')),
  labo('lng-en-perfect', 'Labo : present perfect and past simple', '⏪', 'Flashcards, QCM, vrai/faux et classements sur le present perfect, le prétérit et le past continuous.', 'Anglais : present perfect, prétérit et past continuous', () => import('../data/lng-en-perfect.json')),
  labo('lng-en-future', 'Labo : future and conditionals', '🔮', 'Flashcards, QCM, vrai/faux et classements sur le futur et le conditionnel (types 0, 1, 2 et 3).', 'Anglais : le futur et les phrases conditionnelles', () => import('../data/lng-en-future.json')),
  labo('lng-en-modals', 'Labo : modal verbs', '🧩', 'Flashcards, QCM, vrai/faux et classements sur les modaux : can, must, should, may, might, would…', 'Anglais : les verbes modaux', () => import('../data/lng-en-modals.json')),
  labo('lng-en-passive', 'Labo : the passive voice', '🔁', 'Flashcards, QCM, vrai/faux et classements sur la voix passive à tous les temps.', 'Anglais : la voix passive', () => import('../data/lng-en-passive.json')),
  labo('lng-en-reported', 'Labo : reported speech', '💬', 'Flashcards, QCM, vrai/faux et classements sur le discours rapporté : temps, pronoms, questions et ordres.', 'Anglais : le discours rapporté', () => import('../data/lng-en-reported.json')),
  labo('lng-en-comparatives', 'Labo : comparatives and superlatives', '📏', 'Flashcards, QCM, vrai/faux et classements sur les comparatifs et superlatifs.', 'Anglais : comparatifs et superlatifs', () => import('../data/lng-en-comparatives.json')),
  labo('lng-en-prepositions', 'Labo : prepositions and phrasal verbs', '🔗', 'Flashcards, QCM, vrai/faux et classements sur les prépositions de temps, de lieu et les verbes à particule.', 'Anglais : prépositions et phrasal verbs', () => import('../data/lng-en-prepositions.json')),
  labo('lng-en-connectors', 'Labo : connectors and linking words', '🧵', 'Flashcards, QCM, vrai/faux et classements sur les connecteurs logiques et les mots de liaison.', 'Anglais : connecteurs logiques et mots de liaison', () => import('../data/lng-en-connectors.json')),
  labo('lng-en-falsefriends', 'Labo : false friends', '🪤', 'Flashcards, QCM, vrai/faux et classements sur les faux amis entre le français et l’anglais.', 'Anglais : les faux amis', () => import('../data/lng-en-falsefriends.json')),
  labo('lng-en-email', 'Labo : emails and interviews', '✉️', 'Flashcards, QCM, vrai/faux et classements sur les formules d’e-mail, de lettre de motivation et d’entretien.', 'Anglais : e-mails, lettres et entretiens', () => import('../data/lng-en-email.json')),
  labo('lng-en-numbers', 'Labo : numbers, dates and percentages', '🔢', 'Flashcards, QCM, vrai/faux et classements sur les chiffres, les dates, les prix et les pourcentages en anglais.', 'Anglais : chiffres, dates et pourcentages', () => import('../data/lng-en-numbers.json')),
]
