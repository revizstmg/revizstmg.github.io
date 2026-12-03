// Regroupement des sections de cours en chapitres du programme, matière par matière.
// Un fichier par matière (gestion-finance.js, maths.js…) : les agents de contenu n'éditent que le leur.
// Clé = identifiant du thème. Les identifiants de thèmes étant uniques sur le site, on les fusionne.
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

export const PAR_MATIERE = { 'gestion-finance': gestionFinance, 'maths': maths, 'economie': economie, 'droit': droit, 'management': management, 'mercatique': mercatique, 'rh-communication': rhCommunication, 'sig': sig, 'p1-sgn': p1Sgn, 'p1-management': p1Management, 'p1-droit': p1Droit, 'p1-economie': p1Economie, 'p1-maths': p1Maths, 'philosophie': philosophie, 'histoire-geo': histoireGeo, 'p1-francais': p1Francais, 'p1-histoire-geo': p1HistoireGeo }
export const CHAPITRES_PROGRAMME = { ...gestionFinance, ...maths, ...economie, ...droit, ...management, ...mercatique, ...rhCommunication, ...sig, ...p1Sgn, ...p1Management, ...p1Droit, ...p1Economie, ...p1Maths, ...philosophie, ...histoireGeo, ...p1Francais, ...p1HistoireGeo }

// Le chapitre du programme qui contient la section idx d'un thème : { titre, sections, rang } ou null.
export function chapitreProgrammeDe(themeId, idx) {
  const groupes = CHAPITRES_PROGRAMME[themeId]
  if (!groupes) return null
  const n = Number(idx)
  const i = groupes.findIndex((g) => g.sections.includes(n))
  return i < 0 ? null : { titre: groupes[i].titre, sections: groupes[i].sections, rang: i + 1 }
}
