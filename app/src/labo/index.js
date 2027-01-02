// Registre des Labos riches et vocabulaire du moteur. Un Labo riche = une entrée d'un fichier registre/<matière>.js,
// un fichier de contenu (data/<id>.json), éventuellement un générateur de données chiffrées (generateurs/<matière>.js).
// Le moteur (Labo.jsx) ne connaît aucun chapitre : pour ajouter un Labo, on ajoute une entrée, jamais de code ici.
// Le contenu est chargé à la demande (donnees) : la carte d'accès, elle, n'embarque que ces quelques lignes.
// Le Labo « léger » automatique de chaque chapitre est dans auto.js ; docs/LABO.md décrit tout.
import { ENTREES } from './registre/index.js'

// Les dix modules du moteur (« lecture » sert aux Labos de compréhension écrite des langues, « epreuve » aux épreuves notées sur 20). `module` = nom déclaré dans `modules` d'une entrée, `id` = dernier segment de l'adresse.
export const ONGLETS = [
  { id: 'escalier', module: 'escalier', titre: 'Escalier', icone: '📊' },
  { id: 'flashcards', module: 'flashcards', titre: 'Flashcards', icone: '🃏' },
  { id: 'plus-moins', module: 'plusMoins', titre: '+ ou −', icone: '➕' },
  { id: 'qcm', module: 'qcm', titre: 'QCM', icone: '❓' },
  { id: 'vrai-faux', module: 'vraiFaux', titre: 'Vrai/Faux', icone: '⚡' },
  { id: 'classer', module: 'classer', titre: 'Classer', icone: '🗂️' },
  { id: 'cas', module: 'cas', titre: 'Cas', icone: '📋' },
  { id: 'calcul', module: 'calcul', titre: 'Calcul guidé', icone: '🧮' },
  { id: 'lecture', module: 'lecture', titre: 'Lecture', icone: '📖' },
  { id: 'epreuve', module: 'epreuve', titre: 'Épreuve', icone: '📝' },
]
export const MODULES = ONGLETS.map((o) => o.module)
// Une demi-phrase par module, pour le parcours du chapitre.
export const PHRASES = {
  escalier: 'La vue d’ensemble, barre par barre.',
  flashcards: 'Retiens les notions clés.',
  qcm: 'Teste-toi, question par question.',
  vraiFaux: '60 secondes pour trancher.',
  classer: 'Range chaque élément.',
  plusMoins: 'Ajoute ou retire, comme dans la formule.',
  cas: 'Une situation, étape par étape.',
  calcul: 'Calcule avec des chiffres neufs.',
  lecture: 'Choisis ton niveau, lis, réponds.',
  epreuve: 'Une vraie épreuve, notée sur 20.',
}
// Deux onglets propres au moteur (aucun Labo ne les déclare) : l'entrée « Parcours » et la banque « À revoir ».
export const ONGLET_PARCOURS = { id: 'parcours', module: 'parcours', titre: 'Parcours', icone: '🧭' }
export const ONGLET_ERREURS = { id: 'erreurs', module: 'erreurs', titre: 'À revoir', icone: '🔁' }
// La séance mélangée lancée par « Commencer » (exercices.js, modules/Seance.jsx).
export const ONGLET_SEANCE = { id: 'seance', module: 'seance', titre: 'Exercices', icone: '▶' }
export const ONGLETS_MOTEUR = [ONGLET_PARCOURS.id, ONGLET_ERREURS.id, ONGLET_SEANCE.id]
export const ongletValide = (id) => ONGLETS.some((o) => o.id === id) || ONGLETS_MOTEUR.includes(id)

export const LABOS = Object.fromEntries(ENTREES.map((e) => [e.id, e]))

// Tests de parcours : sur localhost uniquement, la page peut déclarer des Labos de test (window.__LABOS_TEST__ = { id: entrée }).
// Le site publié ne lit rien de tel, et aucun Labo de test n'est dans le registre de production.
const laboDeTest = (id) => (typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname) ? globalThis.__LABOS_TEST__?.[id] : null)

export const getLabo = (id) => LABOS[id] || laboDeTest(id) || null
// Tests encore : window.__LABO_AUTO_TEST__ = 'philo-art' cache les Labos complets de ce thème, pour jouer son Labo automatique.
const themeSansLabo = () => (typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname) ? globalThis.__LABO_AUTO_TEST__ : undefined)
export const lesLabos = () => { const sans = themeSansLabo(); return sans ? Object.values(LABOS).filter((l) => l.theme !== sans) : Object.values(LABOS) }

// Labos de compréhension écrite (module « lecture ») : ceux du registre, plus (localhost, tests) ceux que la page déclare.
const estLecture = (l) => Array.isArray(l?.modules) && l.modules.includes('lecture')
const lecturesDeTest = () => (typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname) ? Object.values(globalThis.__LABOS_TEST__ || {}).filter(estLecture) : [])
export const labosLecture = () => [...lesLabos().filter(estLecture), ...lecturesDeTest().filter((t) => !LABOS[t.id])]
// Thèmes où un Labo est proposé : son thème principal, plus `themes` (les langues ont un thème en Terminale et un en Première).
const desThemes = (l) => [l.theme, ...(l.themes || [])].filter(Boolean)

// Les Labos riches proposés par une page de thème (onglet Outils).
export const labosDuTheme = (themeId) => [...lesLabos(), ...lecturesDeTest().filter((t) => !LABOS[t.id])].filter((l) => desThemes(l).includes(themeId))

// Le Labo riche d'un chapitre (section d'un thème), ou null.
export const laboDuChapitre = (themeId, idx) => [...lesLabos(), ...lecturesDeTest().filter((t) => !LABOS[t.id])].find((l) => desThemes(l).includes(themeId) && l.sections.includes(Number(idx))) || null

export { chapitreProgrammeDe } from '../data/chapitresProgramme/index.js'

export const adresseCours = (labo, idx) => `/subject/${labo.matiere}/theme/${labo.theme}/chapter/${idx}`

// Adresse d'un Labo (riche ou automatique), avec ou sans onglet.
export const adresseLabo = (labo, onglet) => `${labo.auto ? `/labo/auto/${labo.theme}/${labo.sections[0]}` : `/labo/${labo.id}`}${onglet ? `/${onglet}` : ''}`

// Onglets déclarés par un Labo, dans l'ordre de sa déclaration `modules`.
export const ongletsDeclares = (labo) => (labo.modules || []).map((m) => ONGLETS.find((o) => o.module === m)).filter(Boolean)

// Le Labo a-t-il de quoi remplir ce module ? (données chargées ; entreprise = ce que renvoie le générateur, ou null)
export function aContenu(module, donnees, entreprise) {
  if (module === 'escalier') return Array.isArray(entreprise?.escalier) && entreprise.escalier.length > 0
  if (module === 'calcul') return Array.isArray(entreprise?.lignes) && entreprise.lignes.length > 0
  if (module === 'lecture') return ['A2', 'B1', 'B2'].some((n) => Array.isArray(donnees?.niveaux?.[n]) && donnees.niveaux[n].length > 0)
  const liste = donnees?.[module]
  return Array.isArray(liste) && liste.length > 0
}

// Une épreuve existe pour ce Labo : il déclare le module « epreuve » et un fichier d'épreuves (`epreuves: () => import(…)`).
export const aEpreuve = (labo) => Array.isArray(labo?.modules) && labo.modules.includes('epreuve') && typeof labo.epreuves === 'function'

// L'entrée d'un Labo riche qui propose une épreuve pour ce chapitre (le Labo léger automatique y renvoie), ou null.
export const epreuveDuChapitre = (themeId, idx) => [...lesLabos(), ...lecturesDeTest().filter((t) => !LABOS[t.id])].find((l) => aEpreuve(l) && desThemes(l).includes(themeId) && l.sections.includes(Number(idx))) || null

// Onglets réellement affichés : déclarés ET garnis. Sans données (pas encore chargées), seul l'escalier est jugé.
export function ongletsDisponibles(labo, donnees, entreprise) {
  return ongletsDeclares(labo).filter((o) => o.module === 'epreuve' ? aEpreuve(labo) : (donnees ? aContenu(o.module, donnees, entreprise) : o.module !== 'escalier' || aContenu('escalier', null, entreprise)))
}

// Onglet ouvert par /labo/:id : le parcours du chapitre ; la compréhension écrite s'ouvre directement sur le choix du niveau.
export const ongletParDefaut = (labo) => (estLecture(labo) && labo.modules.length === 1 ? 'lecture' : ONGLET_PARCOURS.id)
// Premier module déclaré (premier exercice du Labo).
export const premierOnglet = (labo) => ongletsDeclares(labo)[0]?.id || 'qcm'

// Titre d'un Labo sans « Labo : », avec une majuscule (listes, page du chapitre).
export const titreCourt = (labo) => { const t = String(labo.titre).replace(/^Labo( du chapitre)?\s*:\s*/, ''); return t.charAt(0).toUpperCase() + t.slice(1) }
