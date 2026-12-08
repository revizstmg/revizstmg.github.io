// Registre des Labos riches : un fichier par matière, agrégés ici.
// Les agents de contenu n'éditent que le fichier de leur matière (pas de conflit).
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
import languesEn from './langues-en.js'
import languesEs from './langues-es.js'
import languesDe from './langues-de.js'
import languesIt from './langues-it.js'
import languesAr from './langues-ar.js'

export const PAR_MATIERE = { 'gestion-finance': gestionFinance, 'maths': maths, 'economie': economie, 'droit': droit, 'management': management, 'mercatique': mercatique, 'rh-communication': rhCommunication, 'sig': sig, 'p1-sgn': p1Sgn, 'p1-management': p1Management, 'p1-droit': p1Droit, 'p1-economie': p1Economie, 'p1-maths': p1Maths, 'philosophie': philosophie, 'histoire-geo': histoireGeo, 'p1-francais': p1Francais, 'p1-histoire-geo': p1HistoireGeo }
export const ENTREES = [...gestionFinance, ...maths, ...economie, ...droit, ...management, ...mercatique, ...rhCommunication, ...sig, ...p1Sgn, ...p1Management, ...p1Droit, ...p1Economie, ...p1Maths, ...philosophie, ...histoireGeo, ...p1Francais, ...p1HistoireGeo, ...languesEn, ...languesEs, ...languesDe, ...languesIt, ...languesAr]

// Labos de compréhension écrite des langues : un fichier par langue (langues-<l>.js), matière « langues ». Ils ne sont pas dans
// PAR_MATIERE (pas de thème de cours ni de générateur) : voir docs/LABO.md, « Compréhension écrite ».
export const PAR_LANGUE = { en: languesEn, es: languesEs, de: languesDe, it: languesIt, ar: languesAr }
