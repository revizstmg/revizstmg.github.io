// Moteur d'étude partagé par : Révision intelligente (répétition espacée),
// Bac blanc chronométré et Programme jusqu'au bac.
import { SUBJECTS, ALL_CHAPTERS, shuffle } from './index.js'
import { subjectsForTrack } from './tracks.js'
import { chapterScore } from '../store.jsx'
import { instancierQuestion } from '../qcmgen.js'
import { todayKey, daysUntil, defaultBacDate } from './srs.js'
export { todayKey, daysUntil, defaultBacDate }

// Index thème → matière (les « chapitres » du modèle de données = thèmes).
export const THEME_INDEX = {}
for (const s of SUBJECTS) {
  for (const th of s.chapters || []) {
    THEME_INDEX[th.id] = { subjectId: s.id, subjectName: s.short || s.name, color: s.color, themeName: th.short || th.name, themeId: th.id }
  }
}

// Thèmes réellement disponibles pour la filière de l'élève.
export function realThemes(track) {
  const subjects = subjectsForTrack(track).filter((s) => !s.comingSoon && (s.chapters || []).length)
  const out = []
  for (const s of subjects) for (const th of s.chapters || []) out.push({ ...THEME_INDEX[th.id], theme: th })
  return out
}

// Le programme bac de Première prépare les deux épreuves anticipées.
// Les autres espaces de révision gardent toutes les matières de la filière.
export function programmeThemes(track) {
  return realThemes(track).filter((t) => track?.level !== 'premiere-stmg' || ['p1-francais', 'p1-maths'].includes(t.subjectId))
}

// File de révision priorisée : à revoir aujourd'hui > points faibles >
// jamais vus > le reste (score croissant).
export function reviewQueue(state, track, today = todayKey()) {
  const srs = state.srs || {}
  const items = realThemes(track).map((t) => {
    const rec = state.chapters?.[t.themeId]
    const practiced = !!(rec && (rec.quiz > 0 || Object.keys(rec.games || {}).length > 0))
    const score = practiced ? chapterScore(state, t.themeId) : 0
    const s = srs[t.themeId]
    const due = s?.due || null
    const isDue = practiced && due && due <= today
    let reason, prio
    if (isDue) { reason = 'due'; prio = 0 }
    else if (practiced && score < 60) { reason = 'weak'; prio = 1 }
    else if (!practiced) { reason = 'new'; prio = 2 }
    else { reason = 'review'; prio = 3 }
    return { ...t, score, practiced, due, reason, prio }
  })
  items.sort((a, b) => a.prio - b.prio || a.score - b.score || String(a.due || '').localeCompare(String(b.due || '')))
  return items
}

export function reviewStats(queue, today = todayKey()) {
  return {
    due: queue.filter((q) => q.reason === 'due').length,
    weak: queue.filter((q) => q.reason === 'weak').length,
    fresh: queue.filter((q) => q.reason === 'new').length,
    total: queue.length,
  }
}

// --- Bac blanc : assemblage de questions QCM à partir des matières ----------
// Une question chiffrée garde son « gen » : elle est refaite avec de nouveaux
// nombres au moment d'être servie (instancierQuestion), après la sélection,
// qui repose sur l'énoncé écrit.
export function collectQuestions(themeId) {
  const th = ALL_CHAPTERS[themeId]
  if (!th) return []
  const out = []
  for (const g of th.games || []) {
    if (g.type === 'qcm') for (const q of g.questions || []) out.push({ q: q.q, choices: q.choices, answer: q.answer, explain: q.explain, themeId, ...(q.gen ? { gen: q.gen } : {}) })
    else if (g.type === 'vraifaux') for (const q of g.questions || []) out.push({ q: q.statement, choices: ['Vrai', 'Faux'], answer: q.answer ? 0 : 1, explain: q.explain, themeId })
  }
  return out
}

// Mélange l'ordre des propositions d'une question et recale l'indice de la
// bonne réponse : même une question déjà vue se présente différemment.
function shuffleChoices(q) {
  const order = shuffle(q.choices.map((_, i) => i))
  return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) }
}

// subjectIds : liste d'ids de matières (ou null = toute la filière).
// `seen` : clés (énoncés) des questions déjà tombées lors des bacs blancs
// précédents (les plus anciennes en tête). On sert EN PRIORITÉ des questions
// jamais vues récemment → jamais le même sujet deux fois de suite tant que
// la banque de questions le permet. Renvoie { questions, keys }.
export function buildExam(state, track, subjectIds, count = 20, seen = []) {
  let subjects = subjectsForTrack(track).filter((s) => !s.comingSoon && (s.chapters || []).length)
  if (subjectIds && subjectIds.length) subjects = subjects.filter((s) => subjectIds.includes(s.id))
  const pool = []
  for (const s of subjects) for (const th of s.chapters || []) pool.push(...collectQuestions(th.id))
  // Une seule question par énoncé (déduplication).
  const byKey = new Map()
  for (const q of pool) {
    const k = (q.q || '').toLowerCase().trim()
    if (!k || !Array.isArray(q.choices) || q.choices.length < 2) continue
    if (!byKey.has(k)) byKey.set(k, q)
  }
  const seenSet = new Set(seen)
  const rank = new Map(seen.map((k, i) => [k, i])) // ancienneté : petit = plus ancien
  const fresh = [] // jamais vues récemment
  const stale = [] // déjà tombées récemment
  for (const [k, q] of byKey) (seenSet.has(k) ? stale : fresh).push({ k, q })
  // Fraîches d'abord (mélangées), puis les plus anciennement vues si besoin.
  shuffleInPlace(fresh)
  stale.sort((a, b) => (rank.get(a.k) ?? 0) - (rank.get(b.k) ?? 0))
  const chosen = [...fresh, ...stale].slice(0, count)
  return {
    questions: chosen.map((x) => shuffleChoices(instancierQuestion(x.q))),
    keys: chosen.map((x) => x.k),
  }
}

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// Bac blanc d'UN thème : questions QCM du thème, dédoublonnées et mélangées.
export function buildThemeExam(themeId, count = 12) {
  const byKey = new Map()
  for (const q of collectQuestions(themeId)) {
    const k = (q.q || '').toLowerCase().trim()
    if (!k || !Array.isArray(q.choices) || q.choices.length < 2) continue
    if (!byKey.has(k)) byKey.set(k, q)
  }
  const arr = shuffleInPlace([...byKey.values()])
  return arr.slice(0, count).map((q) => shuffleChoices(instancierQuestion(q)))
}

// Assez de questions pour un bac blanc de thème ?
export function themeExamSize(themeId) {
  const keys = new Set()
  for (const q of collectQuestions(themeId)) {
    const k = (q.q || '').toLowerCase().trim()
    if (k && Array.isArray(q.choices) && q.choices.length >= 2) keys.add(k)
  }
  return keys.size
}

export function examSubjects(track) {
  return subjectsForTrack(track).filter((s) => !s.comingSoon && (s.chapters || []).length)
}

// Objectifs du jour : les thèmes prioritaires. `figes` : la liste déjà choisie aujourd'hui,
// gardée telle quelle pour qu'un objectif réussi soit coché au lieu d'être remplacé.
export function dailyPlan(state, track, today = todayKey(), n = 4, figes = null) {
  if (figes?.length) {
    const themes = new Map(programmeThemes(track).map((t) => [t.themeId, t]))
    const liste = figes.map((id) => themes.get(id)).filter(Boolean)
    if (liste.length === figes.length) return liste.map((t) => ({ ...t, done: state.srs?.[t.themeId]?.last === today }))
  }
  const eligible = new Set(programmeThemes(track).map((t) => t.themeId))
  const queue = reviewQueue(state, track, today).filter((t) => eligible.has(t.themeId))
  const srs = state.srs || {}
  // À urgence et maîtrise égales, alterner les matières sans retarder une échéance.
  const balanced = []
  for (let start = 0; start < queue.length;) {
    let end = start + 1
    const a = queue[start]
    while (end < queue.length && queue[end].prio === a.prio && queue[end].score === a.score && queue[end].due === a.due) end++
    const groups = new Map()
    for (const item of queue.slice(start, end)) {
      if (!groups.has(item.subjectId)) groups.set(item.subjectId, [])
      groups.get(item.subjectId).push(item)
    }
    while ([...groups.values()].some(items => items.length)) for (const items of groups.values()) if (items.length) balanced.push(items.shift())
    start = end
  }
  const chosen = balanced.slice(0, n)
  return chosen.map((t) => ({ ...t, done: srs[t.themeId]?.last === today }))
}

// La liste du jour, gardée sur l'appareil par compte et par filière.
export function objectifsDuJour(state, track, today = todayKey()) {
  const cle = `stmg_objectifs_v1:${state.account?.id || 'essai'}`
  const piste = `${track?.level}:${track?.specialty || ''}`
  let figes = null
  try { const v = JSON.parse(localStorage.getItem(cle)); if (v?.jour === today && v.piste === piste && Array.isArray(v.ids)) figes = v.ids } catch { /* stockage indisponible */ }
  const plan = dailyPlan(state, track, today, 4, figes)
  try { if (!figes && plan.length) localStorage.setItem(cle, JSON.stringify({ jour: today, piste, ids: plan.map((t) => t.themeId) })) } catch { /* stockage indisponible */ }
  return plan
}
