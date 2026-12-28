import { studySeconds } from './data/studyTime.js'
import { lireProgression, partExercices, etatLabo } from './labo/progression.js'
// Badges de gamification. Chaque badge a un test `check(state, derived)`
// évalué après chaque partie (et après l'inscription / la mise en favori) ;
// l'obtention déclenche une petite célébration.
//
// Champs utilisables :
//  state   : xp, streak.count, chapters, favorites, lastChapter, profile,
//            totalAnswers, correctAnswers
//  derived : global, bySubject[id], byChapter[id], chaptersMastered,
//            subjectsPlayed, level
const subjectBadgeScore = (state, derived, id) => derived.bySubject?.[state.track?.level === 'premiere-stmg' ? 'p1-' + id : id] || 0
// Les Labos de langues ont remplacé les anciens chapitres : leur avancement est gardé par compte sur l'appareil (et synchronisé).
const labosDeLangues = (s, debut = 'lng-') => {
  const prog = lireProgression(s.account?.id || 'invite')
  return Object.keys(prog.labos).filter((id) => id.startsWith(debut)).map((id) => ({ commence: etatLabo(prog, id, []).etat !== 'pas-commence', maitrise: partExercices(prog, id) >= 0.8 }))
}
const laboCommence = (s, debut) => labosDeLangues(s, debut).some((l) => l.commence)
const perfectQuizzes = (s) => Object.values(s.chapters).filter((c) => (c.quiz || 0) >= 100).length
const totalTime = (s) => Object.values(s.themeTime || {}).reduce((a, b) => a + studySeconds(b), 0)

export const BADGES = [
  // ----- Démarrage -----
  {
    id: 'welcome',
    name: 'Bienvenue !',
    icon: '🎀',
    desc: 'Créer sa fiche et personnaliser son espace.',
    check: (s) => !!s.profile?.firstName,
  },
  {
    id: 'planner',
    name: 'Feuille de route',
    icon: '🗺️',
    desc: 'Choisir un chapitre à travailler dès l’inscription.',
    check: (s) => (s.favorites?.length || 0) >= 1,
  },
  {
    id: 'first_step',
    name: 'Premier pas',
    icon: '👣',
    desc: 'Répondre à sa toute première question.',
    check: (s) => s.totalAnswers >= 1,
  },
  {
    id: 'warm_up',
    name: 'Échauffement',
    icon: '🌱',
    desc: 'Répondre à 50 questions au total.',
    check: (s) => s.totalAnswers >= 50,
  },
  {
    id: 'worker',
    name: 'Bosseur',
    icon: '📚',
    desc: 'Répondre à 300 questions au total.',
    check: (s) => s.totalAnswers >= 300,
  },

  // ----- Bonnes réponses -----
  {
    id: 'centurion',
    name: 'Centurion',
    icon: '🏅',
    desc: 'Donner 100 bonnes réponses au total.',
    check: (s) => s.correctAnswers >= 100,
  },
  {
    id: 'sharpshooter',
    name: 'Tireur d’élite',
    icon: '🏹',
    desc: 'Donner 250 bonnes réponses au total.',
    check: (s) => s.correctAnswers >= 250,
  },
  {
    id: 'revision_machine',
    name: 'Machine à réviser',
    icon: '⚙️',
    desc: 'Donner 500 bonnes réponses au total.',
    check: (s) => s.correctAnswers >= 500,
  },
  {
    id: 'legend',
    name: 'Légende',
    icon: '🏆',
    desc: 'Donner 1000 bonnes réponses au total.',
    check: (s) => s.correctAnswers >= 1000,
  },

  // ----- Sans-faute -----
  {
    id: 'perfect_quiz',
    name: 'Sans-faute',
    icon: '💯',
    desc: 'Réussir un quiz de chapitre à 100 %.',
    check: (s) => Object.values(s.chapters).some((c) => (c.quiz || 0) >= 100),
  },
  {
    id: 'precision',
    name: 'Précision',
    icon: '✨',
    desc: 'Réussir 3 quiz de chapitre à 100 %.',
    check: (s) => perfectQuizzes(s) >= 3,
  },
  {
    id: 'flawless',
    name: 'Sans-faute confirmé',
    icon: '🎖️',
    desc: 'Réussir 10 quiz de chapitre à 100 %.',
    check: (s) => perfectQuizzes(s) >= 10,
  },

  // ----- Régularité (streak) -----
  {
    id: 'streak_3',
    name: 'Régularité',
    icon: '🔥',
    desc: 'Réviser 3 jours d’affilée.',
    check: (s) => s.streak.count >= 3,
  },
  {
    id: 'streak_7',
    name: 'Semaine parfaite',
    icon: '⚡',
    desc: 'Réviser 7 jours d’affilée.',
    check: (s) => s.streak.count >= 7,
  },
  {
    id: 'streak_14',
    name: 'Marathonien',
    icon: '🏃',
    desc: 'Réviser 14 jours d’affilée.',
    check: (s) => s.streak.count >= 14,
  },
  {
    id: 'streak_30',
    name: 'Inarrêtable',
    icon: '🗓️',
    desc: 'Réviser 30 jours d’affilée.',
    check: (s) => s.streak.count >= 30,
  },

  // ----- Niveaux -----
  {
    id: 'level_3',
    name: 'Niveau 3',
    icon: '🌟',
    desc: 'Atteindre le niveau 3.',
    check: (s, d) => d.level >= 3,
  },
  {
    id: 'level_5',
    name: 'Niveau 5',
    icon: '⭐',
    desc: 'Atteindre le niveau 5.',
    check: (s, d) => d.level >= 5,
  },
  {
    id: 'level_8',
    name: 'Niveau 8',
    icon: '💫',
    desc: 'Atteindre le niveau 8.',
    check: (s, d) => d.level >= 8,
  },
  {
    id: 'level_10',
    name: 'Niveau 10',
    icon: '🌠',
    desc: 'Atteindre le niveau 10.',
    check: (s, d) => d.level >= 10,
  },
  {
    id: 'level_max',
    name: 'Sommet',
    icon: '🏔️',
    desc: 'Atteindre le niveau maximum (31).',
    check: (s, d) => d.level >= 31,
  },

  // ----- Progression globale -----
  {
    id: 'global_25',
    name: 'En route',
    icon: '🚀',
    desc: 'Atteindre 25 % de progression globale.',
    check: (s, d) => d.global >= 25,
  },
  {
    id: 'global_50',
    name: 'À mi-chemin',
    icon: '🧗',
    desc: 'Atteindre 50 % de progression globale.',
    check: (s, d) => d.global >= 50,
  },
  {
    id: 'grand_maitre',
    name: 'Grand maître',
    icon: '👑',
    desc: 'Atteindre 75 % de progression globale.',
    check: (s, d) => d.global >= 75,
  },
  {
    id: 'global_90',
    name: 'Presque parfait',
    icon: '🌈',
    desc: 'Atteindre 90 % de progression globale.',
    check: (s, d) => d.global >= 90,
  },
  {
    id: 'global_100',
    name: 'Perfection',
    icon: '💠',
    desc: 'Atteindre 100 % de progression globale.',
    check: (s, d) => d.global >= 100,
  },

  // ----- Chapitres maîtrisés -----
  {
    id: 'chapters_1',
    name: 'Premier sommet',
    icon: '⛰️',
    desc: 'Maîtriser un chapitre (90 %+).',
    check: (s, d) => d.chaptersMastered >= 1,
  },
  {
    id: 'chapters_5',
    name: 'Grimpeur',
    icon: '🧗‍♂️',
    desc: 'Maîtriser 5 chapitres (90 %+).',
    check: (s, d) => d.chaptersMastered >= 5,
  },
  {
    id: 'chapters_10',
    name: 'Alpiniste',
    icon: '🗻',
    desc: 'Maîtriser 10 chapitres (90 %+).',
    check: (s, d) => d.chaptersMastered >= 10,
  },
  {
    id: 'chapters_25',
    name: 'Conquérant',
    icon: '🏰',
    desc: 'Maîtriser 25 chapitres (90 %+).',
    check: (s, d) => d.chaptersMastered >= 25,
  },

  // ----- Ouverture / curiosité -----
  {
    id: 'curious',
    name: 'Curieux',
    icon: '🔎',
    desc: 'Toucher à au moins 3 matières différentes.',
    check: (s, d) => d.subjectsPlayed >= 3,
  },
  {
    id: 'explorer',
    name: 'Explorateur',
    icon: '🧭',
    desc: 'Toucher à au moins 5 matières différentes.',
    check: (s, d) => d.subjectsPlayed >= 5,
  },
  {
    id: 'jack_of_all',
    name: 'Touche-à-tout',
    icon: '🃏',
    desc: 'Toucher à au moins 7 matières différentes.',
    check: (s, d) => d.subjectsPlayed >= 7,
  },
  {
    id: 'collector',
    name: 'Collectionneur de favoris',
    icon: '📌',
    desc: 'Mettre 5 chapitres en favoris.',
    check: (s) => (s.favorites?.length || 0) >= 5,
  },

  // ----- Maîtrise par matière -----
  {
    id: 'gestion_pro',
    name: 'Expert Gestion & Finance',
    icon: '💼',
    desc: 'Atteindre 80 % de progression en Gestion et Finance.',
    check: (s, d) => subjectBadgeScore(s, d, 'gestion-finance') >= 80,
  },
  {
    id: 'tva_master',
    name: 'Maître de la TVA',
    icon: '🧾',
    desc: 'Maîtriser le Thème 1 de Gestion et Finance (règles comptables).',
    check: (s, d) => (d.byChapter['gf-t1'] || 0) >= 85,
  },
  {
    id: 'sig_pro',
    name: 'Analyse financière',
    icon: '📊',
    desc: 'Maîtriser le Thème 2 de Gestion et Finance (analyse financière).',
    check: (s, d) => (d.byChapter['gf-t2'] || 0) >= 85,
  },
  {
    id: 'manager',
    name: 'Manager',
    icon: '🧑‍💼',
    desc: 'Atteindre 80 % de progression en Management.',
    check: (s, d) => subjectBadgeScore(s, d, 'management') >= 80,
  },
  {
    id: 'swot_ace',
    name: 'As du SWOT',
    icon: '🎯',
    desc: 'Maîtriser le Thème 2 de Management (acteurs & diagnostic).',
    check: (s, d) => (d.byChapter['mgmt-t2'] || 0) >= 80,
  },
  {
    id: 'juriste',
    name: 'Petit juriste',
    icon: '⚖️',
    desc: 'Atteindre 70 % de progression en Droit.',
    check: (s, d) => subjectBadgeScore(s, d, 'droit') >= 70,
  },
  {
    id: 'jurist_pro',
    name: 'Grand juriste',
    icon: '👨‍⚖️',
    desc: 'Atteindre 90 % de progression en Droit.',
    check: (s, d) => subjectBadgeScore(s, d, 'droit') >= 90,
  },
  {
    id: 'economist',
    name: 'Économiste',
    icon: '📈',
    desc: 'Atteindre 80 % de progression en Économie.',
    check: (s, d) => subjectBadgeScore(s, d, 'economie') >= 80,
  },
  {
    id: 'mathlete',
    name: 'Tête de maths',
    icon: '🧮',
    desc: 'Atteindre 70 % de progression en Mathématiques.',
    check: (s, d) => subjectBadgeScore(s, d, 'maths') >= 70,
  },
  {
    id: 'math_pro',
    name: 'Génie des maths',
    icon: '➗',
    desc: 'Atteindre 90 % de progression en Mathématiques.',
    check: (s, d) => subjectBadgeScore(s, d, 'maths') >= 90,
  },
  {
    id: 'historian',
    name: 'Historien',
    icon: '🏛️',
    desc: 'Atteindre 80 % de progression en Histoire-Géo.',
    check: (s, d) => subjectBadgeScore(s, d, 'histoire-geo') >= 80,
  },
  {
    id: 'philosophe',
    name: 'Apprenti philosophe',
    icon: '🦉',
    desc: 'Jouer sur au moins une notion de philosophie.',
    check: (s, d) => subjectBadgeScore(s, d, 'philosophie') >= 30,
  },
  {
    id: 'philo_pro',
    name: 'Philosophe accompli',
    icon: '📜',
    desc: 'Atteindre 85 % de progression en Philosophie.',
    check: (s, d) => subjectBadgeScore(s, d, 'philosophie') >= 85,
  },
  {
    id: 'polyglotte',
    name: 'Polyglotte',
    icon: '🌍',
    desc: 'Jouer en anglais et en espagnol.',
    check: (s) => {
      const played = (cid) => {
        const r = s.chapters[cid]
        return r && (r.quiz > 0 || Object.keys(r.games || {}).length > 0)
      }
      // Anciens chapitres de langues, ou Labos de ces langues (ils ont remplacé les chapitres).
      const langue = (l) => [`lng-${l}-gram`, `lng-${l}-voc`].some(played) || laboCommence(s, `lng-${l}`)
      return langue('en') && langue('es')
    },
  },
  {
    id: 'cosmopolite',
    name: 'Cosmopolite',
    icon: '🌐',
    desc: 'Maîtriser 10 Labos de langues.',
    check: (s, d) => subjectBadgeScore(s, d, 'langues') >= 80 || labosDeLangues(s).filter((l) => l.maitrise).length >= 10,
  },

  // ----- Défis, régularité & objectifs -----
  {
    id: 'challenger',
    name: 'Relève-défi',
    icon: '⚡',
    desc: 'Relever son premier défi du jour.',
    check: (s) => !!s.dailyChallenge?.last,
  },
  {
    id: 'defi_week',
    name: 'Semaine de défis',
    icon: '🔥',
    desc: 'Enchaîner 7 défis du jour d’affilée.',
    check: (s) => (s.dailyChallenge?.best || 0) >= 7,
  },
  {
    id: 'defi_month',
    name: 'Mois de feu',
    icon: '☄️',
    desc: 'Enchaîner 30 défis du jour d’affilée.',
    check: (s) => (s.dailyChallenge?.best || 0) >= 30,
  },
  {
    id: 'weekly_hero',
    name: 'Objectif atteint',
    icon: '🎯',
    desc: 'Atteindre l’objectif de révision de la semaine.',
    check: (s) => !!s.weekly?.rewarded,
  },
  {
    id: 'focused',
    name: 'Concentré',
    icon: '⏳',
    desc: 'Cumuler 1 heure de révision.',
    check: (s) => totalTime(s) >= 3600,
  },
  {
    id: 'marathoner',
    name: 'Endurant',
    icon: '🏃',
    desc: 'Cumuler 5 heures de révision.',
    check: (s) => totalTime(s) >= 5 * 3600,
  },
  {
    id: 'deck_collector',
    name: 'Collectionneur de paquets',
    icon: '🗂️',
    desc: 'Télécharger 5 paquets de flashcards.',
    check: (s) => (s.savedDecks?.length || 0) >= 5,
  },
]

export const badgeById = Object.fromEntries(BADGES.map((b) => [b.id, b]))

// Les badges d’une autre filière et des anciens jeux de langues ne bloquent
// pas la collection actuelle. Les badges déjà obtenus restent dans l’historique.
const SUBJECT_BADGES = {gestion_pro:'gestion-finance',tva_master:'gestion-finance',sig_pro:'gestion-finance',manager:'management',swot_ace:'management',juriste:'droit',jurist_pro:'droit',economist:'economie',mathlete:'maths',math_pro:'maths',historian:'histoire-geo',philosophe:'philosophie',philo_pro:'philosophie'}
export function badgesForTrack(track) {
 const available=new Set(track?.level==='premiere-stmg'?['management','droit','economie','maths','histoire-geo']:['management','droit','economie','maths','histoire-geo','philosophie',track?.specialty])
 return BADGES.filter(b=>!['polyglotte','cosmopolite'].includes(b.id)&&(!SUBJECT_BADGES[b.id]||available.has(SUBJECT_BADGES[b.id]))&&!(track?.level==='premiere-stmg'&&b.id==='swot_ace'))
}
