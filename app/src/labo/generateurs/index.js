// Registre des générateurs de données chiffrées : nom → générateur. Un fichier par matière, agrégés ici.
// Un générateur est soit une fonction (rng) => données, soit un objet { generer(rng), conditions?, variables?, cas? }
// (contrat complet : docs/LABO.md). getGenerateur renvoie toujours la forme objet.
import gestionFinance from './gestion-finance.js'
import maths from './maths.js'
import economie from './economie.js'
import droit from './droit.js'
import management from './management.js'
import mercatique from './mercatique.js'
import rhCommunication from './rh-communication.js'
import sig from './sig.js'
import p1Sgn from './p1-sgn.js'
import p1Management from './p1-management.js'
import p1Droit from './p1-droit.js'
import p1Economie from './p1-economie.js'
import p1Maths from './p1-maths.js'
import philosophie from './philosophie.js'
import histoireGeo from './histoire-geo.js'
import p1Francais from './p1-francais.js'
import p1HistoireGeo from './p1-histoire-geo.js'

export { sigCaf, verifierEntreprise, corriger, ORDRE_CALCULS } from './gestion-finance.js'

export const PAR_MATIERE = { 'gestion-finance': gestionFinance, 'maths': maths, 'economie': economie, 'droit': droit, 'management': management, 'mercatique': mercatique, 'rh-communication': rhCommunication, 'sig': sig, 'p1-sgn': p1Sgn, 'p1-management': p1Management, 'p1-droit': p1Droit, 'p1-economie': p1Economie, 'p1-maths': p1Maths, 'philosophie': philosophie, 'histoire-geo': histoireGeo, 'p1-francais': p1Francais, 'p1-histoire-geo': p1HistoireGeo }
export const GENERATEURS = { ...gestionFinance, ...maths, ...economie, ...droit, ...management, ...mercatique, ...rhCommunication, ...sig, ...p1Sgn, ...p1Management, ...p1Droit, ...p1Economie, ...p1Maths, ...philosophie, ...histoireGeo, ...p1Francais, ...p1HistoireGeo }

const enObjet = (nom, g) => (typeof g === 'function' ? { id: nom, generer: g } : { id: nom, ...g })
// Tests de parcours : sur localhost uniquement, window.__GENERATEURS_TEST__ = { nom: générateur } (jamais lu sur le site publié).
const generateurDeTest = (nom) => (typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname) ? globalThis.__GENERATEURS_TEST__?.[nom] : null)
export const getGenerateur = (nom) => {
  const g = nom ? GENERATEURS[nom] || generateurDeTest(nom) : null
  return g ? enObjet(nom, g) : null
}
