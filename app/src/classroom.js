import { cleanClassName } from './data/classIdentity.js'
// Espace « Classe » partagé (par code de classe) via Supabase.
// Le site reste statique : on parle directement à l'API REST (PostgREST), avec
// le jeton du compte connecté (reseau.js). La base ne montre une classe qu'à ses
// membres et à son professeur, et réserve à celui-ci les actions de gestion
// (supabase/README.md) : connaître le code suffit pour rejoindre la classe.
import { SUPA_READY } from './supabase.js'
import { deviceId, normalizeCode, isoWeekKey } from './leaderboard.js'
import { rest, enc, getJSON, send, rpc } from './reseau.js'
import { todayKey, daysBetween } from './data/srs.js'

export const CLASSROOM_READY = SUPA_READY
export { deviceId, normalizeCode, isoWeekKey, todayKey, daysBetween }

// --- Instantané du membre (classement, podium, heatmap, groupes) -----------
export async function upsertMember({ classCode, name, photo, role, xp, streak, coursesWeek, subjects }) {
  const row = {
    class_code: normalizeCode(classCode),
    device_id: deviceId(),
    name: String(name || '').slice(0, 40),
    photo: photo ? String(photo).slice(0, 40000) : null,
    role: role === 'prof' ? 'prof' : 'eleve',
    xp: Math.max(0, Math.min(100000000, Math.round(xp || 0))),
    streak: Math.max(0, Math.min(100000, Math.round(streak || 0))),
    courses_week: Math.max(0, Math.min(1000, Math.round(coursesWeek || 0))),
    week: isoWeekKey(),
    active_day: todayKey(),
    subjects: subjects && typeof subjects === 'object' ? subjects : {},
    updated_at: new Date().toISOString(),
  }
  // Ouvrir la page met la fiche à jour (PATCH) sans jamais réinscrire un élève sorti ou exclu. L'inscription ne part
  // que si cet appareil n'a encore jamais vu le compte dans la classe (code donné à l'inscription, par exemple).
  const { class_code: cc, device_id: moi, ...champs } = row
  const res = await send('PATCH', `class_member?class_code=eq.${enc(cc)}&device_id=eq.${enc(moi)}&select=class_code`, champs, 'return=representation')
  const rows = await res.json().catch(() => [])
  if (Array.isArray(rows) && rows.length) { noterInscrit(cc); return true }
  if (row.role !== 'prof' && dejaInscrit(cc)) return false
  // Classe supprimée entre-temps : ne pas réinscrire l'élève dans une classe fantôme.
  if (!(await fetchClassByCode(cc)) && row.role !== 'prof') return false
  await send('POST', 'class_member?on_conflict=class_code,device_id', [row], 'resolution=merge-duplicates,return=minimal')
  noterInscrit(cc)
  return true
}
// Classes où ce compte a déjà été vu inscrit depuis cet appareil.
const cleInscrit = () => `stmg_inscrit:${deviceId()}`
const lireInscrit = () => { try { const v = JSON.parse(localStorage.getItem(cleInscrit()) || '[]'); return Array.isArray(v) ? v : [] } catch { return [] } }
export const dejaInscrit = (code) => lireInscrit().includes(normalizeCode(code))
function noterInscrit(code) { try { if (!dejaInscrit(code)) localStorage.setItem(cleInscrit(), JSON.stringify([...lireInscrit(), normalizeCode(code)].slice(-30))) } catch { /* stockage indisponible */ } }
// Saisir un code rouvre le droit de s'inscrire.
export function oublierInscrit(code) { try { localStorage.setItem(cleInscrit(), JSON.stringify(lireInscrit().filter((c) => c !== normalizeCode(code)))) } catch { /* stockage indisponible */ } }

// Même instantané, envoyé à toutes les classes de l'élève en une requête. Un PATCH ne réinscrit jamais
// un élève sorti ou exclu d'une classe.
export async function updateMemberships({ accountId, xp, streak, coursesWeek, subjects }) {
  if (!accountId) return
  await send('PATCH', `class_member?device_id=eq.${enc(accountId)}&role=eq.eleve`, {
    xp: Math.max(0, Math.min(100000000, Math.round(xp || 0))),
    streak: Math.max(0, Math.min(100000, Math.round(streak || 0))),
    courses_week: Math.max(0, Math.min(1000, Math.round(coursesWeek || 0))),
    week: isoWeekKey(), active_day: todayKey(),
    subjects: subjects && typeof subjects === 'object' ? subjects : {},
    updated_at: new Date().toISOString(),
  }, 'return=minimal')
}

// Inscrit l'élève comme membre sans toucher à une ligne existante (la lecture du
// classement exige d'être membre de la classe).
export async function ensureMember({ classCode, name, photo }) {
  if (dejaInscrit(classCode)) return
  if (!(await fetchClassByCode(classCode))) throw Object.assign(new Error('Classe introuvable'), { status: 403 })
  await send('POST', 'class_member?on_conflict=class_code,device_id', [{
    class_code: normalizeCode(classCode), device_id: deviceId(), name: String(name || '').slice(0, 40),
    photo: photo ? String(photo).slice(0, 40000) : null, role: 'eleve', week: isoWeekKey(), active_day: todayKey(),
  }], 'resolution=ignore-duplicates,return=minimal')
  noterInscrit(classCode)
}

// `photo: false` : sans les photos (jusqu'à 40 ko chacune), pour les écrans qui n'affichent que des chiffres.
// `courses_week` n'est valable que pour la semaine en cours : un élève absent garde sinon les cours de la semaine passée.
export async function fetchMembers(classCode, { photo = true } = {}) {
  const cols = `device_id,name,${photo ? 'photo,' : ''}role,group_id,xp,streak,courses_week,week,active_day,subjects,updated_at`
  const semaine = isoWeekKey()
  const rows = await getJSON(rest(`class_member?select=${cols}&class_code=eq.${enc(normalizeCode(classCode))}&order=courses_week.desc,xp.desc&limit=300`))
  return rows.map((m) => (m.week && m.week !== semaine ? { ...m, courses_week: 0 } : m))
}

// Les adhésions sont distinctes de la classe active du profil.
export async function fetchStudentClasses(accountId) {
  if (!accountId) return []
  const rows = await getJSON(rest(`class_member?select=class_code&device_id=eq.${enc(accountId)}&role=eq.eleve&order=class_code.asc`))
  const labels=await Promise.allSettled(rows.map(row=>fetchClassByCode(row.class_code)))
  return rows.map((row,i)=>({code:row.class_code,label:labels[i].status==='fulfilled' && labels[i].value?.label || row.class_code}))
}
export async function leaveStudentClass(classCode, accountId) {
  await send('DELETE', `class_member?class_code=eq.${enc(normalizeCode(classCode))}&device_id=eq.${enc(accountId)}`)
}

// --- Groupes ---------------------------------------------------------------
export async function fetchGroups(classCode) {
  return getJSON(rest(`class_group?select=id,name,color,emoji,created_at&class_code=eq.${enc(normalizeCode(classCode))}&order=created_at.asc&limit=50`))
}
// `id` choisi par le navigateur et gardé entre deux essais : une réponse perdue ne crée pas un doublon.
export async function createGroup({ id, classCode, name, color, emoji }) {
  let res
  try { res = await send('POST', 'class_group', [{
    ...(id ? { id } : {}), class_code: normalizeCode(classCode), name: String(name || '').slice(0, 40),
    color: color || '', emoji: emoji || '',
  }], 'return=representation') } catch (error) { if (id && error?.status === 409) return { id }; throw error }
  const rows = await res.json().catch(() => [])
  if(!rows[0]?.id)throw new Error('CLASS_GROUP_CREATE_FAILED')
  return rows[0]
}
export async function deleteGroup(id) {
  // Détacher les membres puis supprimer le groupe.
  await send('PATCH', `class_member?group_id=eq.${enc(id)}`, { group_id: null }, 'return=minimal')
  await send('DELETE', `class_group?id=eq.${enc(id)}`)
}
export async function setMemberGroup({ classCode, deviceId: dev, groupId }) {
  await send('PATCH', `class_member?class_code=eq.${enc(normalizeCode(classCode))}&device_id=eq.${enc(dev)}`,
    { group_id: groupId || null }, 'return=minimal')
}

// --- Réglages / identité de la classe --------------------------------------
export async function fetchMeta(classCode) {
  const rows = await getJSON(rest(`class_meta?select=*&class_code=eq.${enc(normalizeCode(classCode))}&limit=1`))
  return rows[0] || null
}
export async function upsertMeta(classCode, patch) {
  const row = { class_code: normalizeCode(classCode), ...patch, updated_at: new Date().toISOString() }
  await send('POST', 'class_meta?on_conflict=class_code', [row], 'resolution=merge-duplicates,return=minimal')
}

// --- Mur de la classe ------------------------------------------------------
// Lecture par la fonction de la base : l'identifiant de l'auteur d'un message
// anonyme n'est renvoyé qu'à cet auteur et au professeur. Avant l'application de
// la migration (fonction absente, 404), on retombe sur la lecture directe.
export async function fetchWall(classCode) {
  const cc = normalizeCode(classCode)
  try {
    return (await rpc('revizstmg_mur', { p_code: cc })) || []
  } catch (error) {
    if (error?.status !== 404) throw error
    return getJSON(rest(`class_wall?select=*&class_code=eq.${enc(cc)}&order=created_at.desc&limit=100`))
  }
}
// `name` n'est pas relu : la base le masque pour les messages anonymes (migration revizstmg_mur_nom_masque).
const COLONNES_MUR = 'id,class_code,kind,text,chapter_label,answer,answered_by,reactions,is_anon,resolved,created_at'
// Au-delà des 100 derniers messages : lecture directe, où la base ne donne pas le nom de l'auteur.
export async function fetchWallAvant(classCode, avant) {
  return getJSON(rest(`class_wall?select=${COLONNES_MUR}&class_code=eq.${enc(normalizeCode(classCode))}&created_at=lt.${enc(avant)}&order=created_at.desc&limit=100`))
}
// `id` choisi par le navigateur : si la réponse se perd, un second essai ne publie pas le message deux fois.
export async function postWall({ id, classCode, name, kind, text, chapterLabel, isAnon }) {
  let res
  try { res = await send('POST', `class_wall?select=${COLONNES_MUR}`, [{
    ...(id ? { id } : {}),
    class_code: normalizeCode(classCode), device_id: deviceId(), name: String(name || '').slice(0, 40),
    kind: kind || 'question', text: String(text || '').slice(0, 1000),
    chapter_label: String(chapterLabel || '').slice(0, 120), is_anon: !!isAnon,
  }], 'return=representation') } catch (error) { if (id && error?.status === 409) return { id }; throw error }
  const rows = await res.json().catch(() => [])
  // device_id n'est plus lisible en retour : c'est le sien, on le rajoute.
  return rows[0] ? { ...rows[0], device_id: deviceId(), name: String(name || '').slice(0, 40) } : rows[0]
}
export async function answerWall(id, answer, by) {
  await send('PATCH', `class_wall?id=eq.${enc(id)}`, { answer: String(answer || '').slice(0, 1000), answered_by: String(by || '').slice(0, 40) }, 'return=minimal')
}
export async function resolveWall(id, resolved = true) {
  await send('PATCH', `class_wall?id=eq.${enc(id)}`, { resolved: !!resolved }, 'return=minimal')
}
export async function deleteWall(id) { await send('DELETE', `class_wall?id=eq.${enc(id)}`) }
// Réaction (👏🔥…) : comptée par la base, un second appui la retire. Tant que la fonction manque (404), ancien compteur.
export async function reactWall(id, emoji) {
  try { return (await rpc('revizstmg_reagir', { p_id: id, p_emoji: emoji })) || {} } catch (error) { if (error?.status !== 404) throw error }
  const rows = await getJSON(rest(`class_wall?select=reactions&id=eq.${enc(id)}&limit=1`))
  const reactions = { ...(rows[0]?.reactions || {}) }
  reactions[emoji] = (reactions[emoji] || 0) + 1
  await send('PATCH', `class_wall?id=eq.${enc(id)}`, { reactions }, 'return=minimal')
  return reactions
}

// --- QCM de classe (+ propositions d'élèves + devoirs) ---------------------
function sanitizeQuestion(qz) {
  const q = String(qz?.q || '').trim().slice(0, 300)
  // Un choix laissé vide disparaît : la bonne réponse suit son texte, pas sa position.
  const gardes = (Array.isArray(qz?.choices) ? qz.choices : []).map((c, i) => ({ i, texte: String(c ?? '').trim().slice(0, 160) })).filter((c) => c.texte).slice(0, 6)
  const choices = gardes.map((c) => c.texte)
  // -1 : la bonne réponse désigne un choix vide, la question n'est pas valide.
  const answer = gardes.findIndex((c) => c.i === (Number.isInteger(qz?.answer) ? qz.answer : 0))
  const explain = String(qz?.explain || '').trim().slice(0, 300)
  return { q, choices, answer, explain }
}
export function validQuestion(qz) {
  const s = sanitizeQuestion(qz)
  return !!s.q && s.choices.length >= 2 && s.choices[s.answer] !== undefined
}

export async function createQuiz({ id, classCode, authorId, authorName, title, questions, status = 'approved', proposedBy = '' }) {
  const row = {
    ...(id ? { id } : {}),
    class_code: normalizeCode(classCode), author_id: authorId || null, author_name: String(authorName || '').slice(0, 60),
    title: String(title || '').slice(0, 120),
    questions: (Array.isArray(questions) ? questions : []).map(sanitizeQuestion).filter((q) => q.q && q.choices.length >= 2 && q.answer >= 0).slice(0, 30),
    status, proposed_by: String(proposedBy || '').slice(0, 60),
  }
  let res
  try { res = await send('POST', 'class_quiz', [row], 'return=representation') } catch (error) { if (id && error?.status === 409) return row; throw error }
  const rows = await res.json().catch(() => [])
  return rows[0] || row
}
// La vue d’ensemble charge les intitulés, sans les banques de questions.
export async function fetchClassOverviewQuizzes(classCode){
 return getJSON(rest('class_quiz?select=id,title,status,due_at,created_at&class_code=eq.'+enc(normalizeCode(classCode))+'&order=created_at.desc&limit=100'))
}
export async function fetchQuizzes(classCode) {
  const cols = 'id,title,author_id,author_name,questions,status,proposed_by,due_at,created_at'
  return getJSON(rest(`class_quiz?select=${cols}&class_code=eq.${enc(normalizeCode(classCode))}&order=created_at.desc&limit=100`))
}
// Corriger un QCM publié : les résultats déjà rendus restent.
export async function updateQuiz({ id, title, questions }) {
  const res = await send('PATCH', `class_quiz?id=eq.${enc(id)}&select=id`, {
    title: String(title || '').slice(0, 120),
    questions: questions.map(sanitizeQuestion).filter((q) => q.q && q.choices.length >= 2 && q.answer >= 0).slice(0, 30),
  }, 'return=representation')
  if (!(await res.json().catch(() => []))?.length) throw new Error('quiz_not_saved')
}
export async function approveQuiz(id) { await send('PATCH', `class_quiz?id=eq.${enc(id)}`, { status: 'approved' }, 'return=minimal') }
export async function assignQuiz(id, dueAt) { await send('PATCH', `class_quiz?id=eq.${enc(id)}`, { due_at: dueAt || null }, 'return=minimal') }
export async function deleteQuiz(id) { await send('DELETE', `class_quiz?id=eq.${enc(id)}`) }

export async function submitQuizResult({ quizId, name, score, total, finiLe }) {
  // Heure de fin du QCM, pas celle de l'envoi : fini à temps sans réseau, il n'est pas en retard.
  const fini = Date.parse(finiLe || '')
  await send('POST', 'class_quiz_result?on_conflict=quiz_id,device_id', [{
    quiz_id: quizId, device_id: deviceId(), name: String(name || '').slice(0, 40),
    score: Math.max(0, Math.min(1000, Math.round(score || 0))), total: Math.max(0, Math.min(1000, Math.round(total || 0))),
    updated_at: new Date(fini > 0 && fini < Date.now() ? fini : Date.now()).toISOString(),
  }], 'resolution=merge-duplicates,return=minimal')
}
export async function fetchQuizResults(quizId) {
  return getJSON(rest(`class_quiz_result?select=device_id,name,score,total,updated_at&quiz_id=eq.${enc(quizId)}&order=score.desc,updated_at.asc&limit=100`))
}

// Mes propres résultats dans une classe : { [quiz_id]: { score, total } }.
export async function fetchMyQuizResults(quizIds) {
  if (!quizIds?.length) return {}
  const rows = await getJSON(rest(`class_quiz_result?select=quiz_id,score,total&device_id=eq.${enc(deviceId())}&quiz_id=in.(${quizIds.map(enc).join(',')})&limit=100`))
  return Object.fromEntries((rows || []).map((r) => [r.quiz_id, r]))
}

// --- Duels 1v1 -------------------------------------------------------------
export async function fetchDuels(classCode) {
  return getJSON(rest(`class_duel?select=*&class_code=eq.${enc(normalizeCode(classCode))}&order=created_at.desc&limit=60`))
}
export async function createDuel({ requestId, classCode, quizId, quizTitle, name, score, total }) {
  const payload = {
    ...(requestId ? { id: requestId } : {}),
    class_code: normalizeCode(classCode), quiz_id: quizId, quiz_title: String(quizTitle || '').slice(0, 120),
    challenger_device: deviceId(), challenger_name: String(name || '').slice(0, 40),
    challenger_score: Math.round(score || 0), challenger_total: Math.round(total || 0), status: 'open',
  }
  try {
    const res = await send('POST', 'class_duel', [payload], 'return=representation')
    const rows = await res.json()
    if (!rows[0]) throw new Error('duel_not_confirmed')
    return rows[0]
  } catch (error) {
    // Une réponse perdue ne crée pas un second duel au réessai : même clé primaire.
    // Un conflit ne vaut confirmation que si le résultat existant correspond.
    if (requestId && error?.status === 409) {
      const rows = await getJSON(rest(`class_duel?select=*&id=eq.${enc(requestId)}&limit=1`))
      const row = rows?.[0]
      if (row && ['id', 'class_code', 'quiz_id', 'challenger_device', 'challenger_score', 'challenger_total'].every(key => row[key] === payload[key])) return row
    }
    throw error
  }
}
export async function acceptDuel({ id, name, score, total }) {
  const moi = deviceId()
  const res = await send('PATCH', `class_duel?id=eq.${enc(id)}&status=eq.open`, {
    opponent_device: moi, opponent_name: String(name || '').slice(0, 40),
    opponent_score: Math.round(score || 0), opponent_total: Math.round(total || 0), status: 'done',
  }, 'return=representation')
  const rows = await res.json()
  if (rows?.length) return
  // Aucune ligne modifiée : soit ma réponse était déjà enregistrée (réessai), soit un camarade a relevé le duel avant moi.
  const [duel] = await getJSON(rest(`class_duel?select=opponent_device&id=eq.${enc(id)}&limit=1`))
  if (!duel) throw new Error('duel_retire') // annulé par celui qui l'avait lancé
  if (duel.opponent_device !== moi) throw new Error('duel_pris')
}
export async function deleteDuel(id) { await send('DELETE', `class_duel?id=eq.${enc(id)}`) }

// --- Mode Direct (session animée par le prof, suivie en temps réel) --------
// Session active la plus récente d'une classe (non terminée).
// Une partie oubliée ouverte ne s'affiche plus au bout de quatre heures.
const DUREE_DIRECT = 4 * 3600 * 1000
export async function fetchActiveLive(classCode) {
  const depuis = new Date(Date.now() - DUREE_DIRECT).toISOString()
  const rows = await getJSON(rest(`live_session?select=*&class_code=eq.${enc(normalizeCode(classCode))}&phase=neq.ended&created_at=gte.${enc(depuis)}&order=created_at.desc&limit=1`))
  return rows[0] || null
}
export async function fetchLive(id) {
  const rows = await getJSON(rest(`live_session?select=*&id=eq.${enc(id)}&limit=1`))
  return rows[0] || null
}
export async function createLive({ classCode, title, questions, hostName }) {
  // On clôt toute session encore ouverte pour cette classe.
  await send('PATCH', `live_session?class_code=eq.${enc(normalizeCode(classCode))}&phase=neq.ended`, { phase: 'ended', updated_at: new Date().toISOString() }, 'return=minimal').catch(() => {})
  const row = {
    class_code: normalizeCode(classCode), title: String(title || '').slice(0, 120),
    questions: Array.isArray(questions) ? questions.slice(0, 30) : [], phase: 'lobby', current_index: 0,
    host_device: deviceId(), host_name: String(hostName || '').slice(0, 60),
  }
  const res = await send('POST', 'live_session', [row], 'return=representation')
  const rows = await res.json().catch(() => [])
  return rows[0]
}
export async function updateLive(id, patch) {
  await send('PATCH', `live_session?id=eq.${enc(id)}`, { ...patch, updated_at: new Date().toISOString() }, 'return=minimal')
}
export async function endLive(id) { await updateLive(id, { phase: 'ended' }) }

export async function joinLive({ sessionId, name, photo }) {
  await send('POST', 'live_player?on_conflict=session_id,device_id', [{
    session_id: sessionId, device_id: deviceId(), name: String(name || '').slice(0, 40),
    photo: photo ? String(photo).slice(0, 40000) : null, updated_at: new Date().toISOString(),
  }], 'resolution=merge-duplicates,return=minimal')
}
// Lue toutes les deux secondes : les photos (plusieurs Ko par élève) sont chargées à part, une seule fois.
export async function fetchPlayerPhotos(sessionId) {
  return getJSON(rest(`live_player?select=device_id,photo&session_id=eq.${enc(sessionId)}&limit=200`))
}
export async function fetchPlayers(sessionId) {
  return getJSON(rest(`live_player?select=device_id,name,score,answers&session_id=eq.${enc(sessionId)}&order=score.desc&limit=200`))
}
// Enregistre la réponse de l'élève à la question courante (+ points) — idempotent.
export async function submitLiveAnswer({ sessionId, index, choice, correct, addScore }) {
  const player = deviceId()
  const rows = await getJSON(rest(`live_player?select=score,answers&session_id=eq.${enc(sessionId)}&device_id=eq.${enc(player)}&limit=1`))
  if (deviceId() !== player || !rows[0]) throw new Error('live_player_missing')
  const cur = rows[0]
  const answers = { ...(cur.answers || {}) }
  if (answers[index] !== undefined) return cur // déjà répondu
  answers[index] = { choice, correct: !!correct, points: Math.max(0, Math.round(addScore || 0)) }
  const score = Math.max(0, Math.min(1000000, (cur.score || 0) + Math.round(addScore || 0)))
  const res = await send('PATCH', `live_player?session_id=eq.${enc(sessionId)}&device_id=eq.${enc(player)}`, { answers, score, updated_at: new Date().toISOString() }, 'return=representation')
  const saved = await res.json()
  if (!saved?.[0]?.answers?.[index]) throw new Error('live_answer_not_saved')
  return saved[0]
}

// --- Classes du professeur (codes uniques générés, non modifiables) --------
// Code lisible sans caractères ambigus (ni 0/O/1/l/i).
export function genClassCode() {
  const A = 'abcdefghjkmnpqrstuvwxyz23456789'
  return 'stmg-' + Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => A[n % A.length]).join('')
}
// Code retrouvé dans un texte collé (« Code : stmg-abc23. », lien d'invitation, code sans « stmg- »).
export function lireCodeClasse(texte) {
  const s = String(texte || '').toLowerCase().replace(/[‐-―−]/g, '-')
  // « … classe RévizSTMG droit : stmg-abc23 » : le vrai code a un tiret, et vient en dernier.
  const m = [...s.matchAll(/stmg-([a-z0-9]{5,8})(?![a-z0-9])/g)].pop() || s.match(/stmg[-\s]*([a-z0-9]{5,8})(?![a-z0-9])/)
  if (m) return `stmg-${m[1]}`
  const seul = s.trim()
  return /^([a-z0-9]{5}|[a-z0-9]{8})$/.test(seul) ? `stmg-${seul}` : normalizeCode(texte)
}
// Dernière création sans réponse : le même code repart au nouvel essai, pour ne pas créer la classe en double.
let creationEnAttente = null
export async function createTeacherClass({ownerId,ownerName,label,subject}) {
  const name=cleanClassName(label)
  for(let attempt=0;attempt<8;attempt++) {
    const cle=`${ownerId}:${name}`
    const code=creationEnAttente?.cle===cle?creationEnAttente.code:genClassCode()
    creationEnAttente={cle,code}
    let response
    try {response=await send('POST','teacher_class',[{code,owner_id:ownerId || null,owner_name:String(ownerName || '').slice(0,60),label:name,subject:String(subject || '').slice(0,200)}],'return=representation')}
    catch(error){
      if(error.status!==409)throw error
      creationEnAttente=null
      const mienne=((await fetchTeacherClasses(ownerId)) || []).find(c=>c.code===code)
      if(mienne)return mienne
      continue
    }
    creationEnAttente=null
    const rows=await response.json().catch(()=>[])
    if(!rows[0]?.code)throw new Error('CLASS_CREATE_FAILED')
    return rows[0]
  }
  throw new Error('createClass: aucun code libre')
}
export async function fetchTeacherClasses(ownerId) {
  if (!ownerId) return []
  return getJSON(rest(`teacher_class?select=id,code,label,subject,created_at&owner_id=eq.${enc(ownerId)}&order=created_at.asc&limit=50`))
}
export async function renameTeacherClass({classCode,ownerId,label}) {
  const name=cleanClassName(label)
  if(!ownerId)throw new Error('CLASS_OWNER_REQUIRED')
  const response=await send('PATCH', 'teacher_class?code=eq.'+enc(normalizeCode(classCode))+'&owner_id=eq.'+enc(ownerId)+'&select=code,label', {label:name}, 'return=representation')
  const rows=await response.json()
  if(!rows?.[0] || rows[0].code!==normalizeCode(classCode) || rows[0].label!==name)throw new Error('CLASS_UPDATE_DENIED')
  return rows[0]
}
// Classe d'un professeur à partir de son code (fonction de la base : on ne
// peut pas lister les classes des autres).
export async function fetchClassByCode(code) {
  const rows = await rpc('revizstmg_classe', { p_code: normalizeCode(code) })
  return rows?.[0] || null
}
// Une adhésion exige une classe existante et une exclusion vérifiée.
// En cas de panne, on ne considère jamais le code comme accepté.
export async function classCodeProblem(code) {
  const cc = normalizeCode(code)
  if (cc.length < 2) return 'classCodeUnknown'
  try {
    const classe = await fetchClassByCode(cc)
    if (!classe || classe.code !== cc) return 'classCodeUnknown'
    return await isBanned(cc) ? 'bannedFromClass' : null
  } catch (e) {
    return /patiente/i.test(e?.message || '') ? 'classCodeTooMany' : 'classCodeCheckFailed'
  }
}
// Supprime une classe et son contenu. Le contenu part d'abord : une fois la classe effacée, le professeur n'y a plus accès.
export async function deleteTeacherClass({ classCode, ownerId }) {
  const cc = enc(normalizeCode(classCode))
  for (const table of ['class_quiz', 'live_session', 'class_wall', 'class_duel', 'class_member', 'class_group', 'class_ban']) {
    await send('DELETE', `${table}?class_code=eq.${cc}`, null, 'return=minimal').catch((error) => { if (!error?.status) throw error })
  }
  const res = await send('DELETE', `teacher_class?code=eq.${cc}&owner_id=eq.${enc(ownerId)}&select=code`, null, 'return=representation')
  if (!(await res.json().catch(() => []))?.length) throw new Error('class_not_deleted')
}

// --- Exclusion d'élèves ----------------------------------------------------
export async function banStudent({ classCode, deviceId: dev }) {
  const cc = normalizeCode(classCode)
  const res = await send('POST', 'class_ban?on_conflict=class_code,device_id', [{ class_code: cc, device_id: dev }], 'resolution=merge-duplicates,return=representation')
  const rows = await res.json()
  if (!rows?.some(r => r.class_code === cc && r.device_id === dev)) throw new Error('class_ban_not_saved')
  await send('DELETE', `class_member?class_code=eq.${enc(cc)}&device_id=eq.${enc(dev)}`)
}
export async function unbanStudent({ classCode, deviceId: dev }) {
  await send('DELETE', `class_ban?class_code=eq.${enc(normalizeCode(classCode))}&device_id=eq.${enc(dev)}`)
}
// `select=*` : le nom arrive avec la migration 20261223120000 ; avant elle, seul l’identifiant est présent.
export async function fetchBans(classCode) {
  const rows = await getJSON(rest(`class_ban?select=*&class_code=eq.${enc(normalizeCode(classCode))}&limit=200`))
  return rows.map((r) => ({ id: r.device_id, nom: r.name || '' }))
}
export async function isBanned(classCode, dev) {
  const rows = await getJSON(rest(`class_ban?select=device_id&class_code=eq.${enc(normalizeCode(classCode))}&device_id=eq.${enc(dev || deviceId())}&limit=1`))
  return rows.length > 0
}

// --- Ligue : les classes d'un même professeur s'affrontent -----------------
// Totaux de la semaine calculés par la base (revizstmg_ligue_classe), pour les
// membres de la classe : libellé des classes sœurs, codes masqués sauf le sien.
export async function fetchLeague(classCode) {
  const rows = (await rpc('revizstmg_ligue_classe', { p_code: normalizeCode(classCode), p_semaine: isoWeekKey() })) || []
  return rows.map((r) => ({ class_code: r.class_code, label: r.label, total: Number(r.total) || 0, members: Number(r.members) || 0 }))
}
