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
  base('articoli', 'Labo : articles et prépositions articulées en italien', '🔤', 'Articles définis et indéfinis, prépositions simples et articulées (del, nel, sullo…) : cartes, QCM, vrai/faux et classements.', 'Articles et prépositions articulées'),
  base('presente', 'Labo : le présent, les verbes irréguliers et réfléchis en italien', '⏱️', 'Présent de l’indicatif : verbes réguliers (-are, -ere, -ire), irréguliers (essere, avere, andare, fare, potere…) et réfléchis : cartes, QCM, vrai/faux et classements.', 'Le présent, les verbes irréguliers et réfléchis'),
  base('passato', 'Labo : le passato prossimo (avoir ou être, accord) en italien', '⏪', 'Auxiliaire essere ou avere, participes passés réguliers et irréguliers, accord du participe : cartes, QCM, vrai/faux et classements.', 'Le passato prossimo'),
  base('imperfetto', 'Labo : l’imparfait et son opposition au passé composé en italien', '🕰️', 'Imperfetto (formes et emplois) et choix entre imperfetto et passato prossimo : cartes, QCM, vrai/faux et classements.', 'L’imperfetto et le passato prossimo'),
  base('futuro-condizionale', 'Labo : le futur et le conditionnel en italien', '🔮', 'Futuro semplice, formes irrégulières, condizionale de politesse, conseil et hypothèse : cartes, QCM, vrai/faux et classements.', 'Le futuro et le condizionale'),
  base('congiuntivo', 'Labo : le subjonctif présent en italien', '💭', 'Congiuntivo presente : formes régulières et irrégulières, expressions qui le déclenchent, subjonctif ou indicatif : cartes, QCM, vrai/faux et classements.', 'Le congiuntivo presente'),
  base('pronomi', 'Labo : les pronoms COD, COI, combinés, ci et ne en italien', '🔗', 'Pronoms compléments directs et indirects, pronoms combinés (glielo, me lo), ci et ne : cartes, QCM, vrai/faux et classements.', 'Les pronoms compléments'),
  base('connettori', 'Labo : comparatifs, superlatifs et connecteurs logiques en italien', '⚖️', 'Più… di / che, superlatifs, meglio / migliore, connecteurs pour argumenter : cartes, QCM, vrai/faux et classements.', 'Comparatifs et connecteurs'),
  base('falsi-amici', 'Labo : les faux amis français-italien', '🎭', 'Mots qui ressemblent au français mais changent de sens (parenti, camera, burro, cognome…) : cartes, QCM, vrai/faux et classements.', 'Les faux amis'),
  base('numeri-date', 'Labo : nombres, dates, heures et prix en italien', '🔢', 'Compter, dire la date, l’heure, les prix et les pourcentages : cartes, QCM, vrai/faux et classements.', 'Nombres, dates et heures'),
]
