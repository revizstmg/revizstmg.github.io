// Modèle d'une épreuve : versions (JSON ou générateur), questions du mode choisi, note sur 20, message, XP, copies conservées.
// Schéma complet et exemples de chaque type : docs/LABO.md, § « Épreuves ».
import { corrigerQuestion, estRepondue, pointsDe, TYPES, TYPES_GUIDE } from './corriger.js'
import { creerRng } from '../saisie.js'
import { getGenerateur } from '../generateurs/index.js'
import { lireEnsemble } from './ensembles.js'
import { compiler } from './expr.js'

export const MODES = { reel: 'reel', guide: 'guide' }
export const NOTE_SUR = 20
// Une épreuve ≥ 14/20 (70 %) compte pour la maîtrise du chapitre.
export const NOTE_MAITRISE = 14
export const SEUIL_EPREUVE = (NOTE_MAITRISE / NOTE_SUR) * 100

// ---------- Versions ----------

// Versions déclarées : [{ id, titre, genere }]. Une version « générateur » donne un tirage neuf à chaque fois (id « G~graine »).
export const versionsDe = (donnees) => (donnees?.versions || []).map((v) => ({ id: v.id, titre: v.titre || `Version ${v.id}`, genere: !!v.generateur }))

const separerId = (vid) => { const [base, graine] = String(vid).split('~'); return { base, graine: graine === undefined ? null : Number(graine) } }

// Identifiant d'un tirage neuf d'une version générée (reproductible : la graine fait partie de l'identifiant).
export const nouveauTirage = (baseId, rng = Math.random) => `${baseId}~${Math.floor(rng() * 1e9) + 1}`

// L'épreuve d'un identifiant de version (null si inconnue). Une version générée est reconstruite à l'identique depuis sa graine.
export function epreuveDeVersion(donnees, vid) {
  const { base, graine } = separerId(vid)
  const v = (donnees?.versions || []).find((x) => x.id === base)
  if (!v) return null
  if (!v.generateur) return { ...v, vid: base }
  const g = getGenerateur(v.generateur)
  if (!g) return null
  const seed = graine || 1
  const ep = g.generer(creerRng(seed))
  return { duree: v.duree, ...ep, id: base, vid: `${base}~${seed}`, titre: v.titre || ep.titre || `Version ${base}` }
}

// Version à proposer après celle-ci : la suivante qui n'a pas encore été rendue ; sinon la suivante.
export function versionSuivante(donnees, vidActuelle, deja = []) {
  const liste = versionsDe(donnees)
  if (!liste.length) return null
  const { base } = separerId(vidActuelle || '')
  const i = Math.max(0, liste.findIndex((v) => v.id === base))
  const apres = [...liste.slice(i + 1), ...liste.slice(0, i + 1)]
  const choisie = apres.find((v) => !deja.includes(v.id)) || apres[0]
  return choisie.genere ? nouveauTirage(choisie.id) : choisie.id
}

// ---------- Questions du mode ----------

// Questions de l'épreuve pour un mode : « Conditions réelles » sans QCM ni vrai/faux. Les exercices vides disparaissent.
export function exercicesDuMode(ep, mode) {
  return (ep?.exercices || []).map((ex) => ({ ...ex, questions: (ex.questions || []).filter((q) => mode === MODES.guide || !TYPES_GUIDE.includes(q.type)) })).filter((ex) => ex.questions.length)
}
export const questionsDuMode = (ep, mode) => exercicesDuMode(ep, mode).flatMap((ex) => ex.questions.map((q) => ({ ...q, exercice: ex.id })))
// Identifiant stable d'une question (banque d'erreurs, sauvegarde) : « exercice.question ».
export const cleQuestion = (ex, q) => `${ex.id}.${q.id}`

export const totalPoints = (ep, mode) => questionsDuMode(ep, mode).reduce((s, q) => s + pointsDe(q), 0)
export const duree = (ep) => (Number.isFinite(ep?.duree) && ep.duree > 0 ? ep.duree : 30)

// ---------- Note ----------

const demi = (v) => Math.round(v * 2) / 2

// Corrige toute la copie : { resultats: { 'ex.q': résultat }, obtenus, max, note (sur 20, au demi-point), parExercice, repondues, total }.
export function noterCopie(ep, mode, reponses = {}) {
  const resultats = {}
  let obtenus = 0
  let max = 0
  let repondues = 0
  let total = 0
  const parExercice = exercicesDuMode(ep, mode).map((ex) => {
    let o = 0
    let m = 0
    for (const q of ex.questions) {
      const cle = cleQuestion(ex, q)
      const r = corrigerQuestion(q, reponses[cle])
      resultats[cle] = r
      o += r.points
      m += r.max
      total += 1
      if (estRepondue(q, reponses[cle])) repondues += 1
    }
    obtenus += o
    max += m
    return { id: ex.id, titre: ex.titre, obtenus: o, max: m }
  })
  const note = max > 0 ? demi((obtenus / max) * NOTE_SUR) : 0
  return { resultats, obtenus, max, note, parExercice, repondues, total }
}

export const reussie = (note) => note >= NOTE_MAITRISE
// Part (0 à 100) transmise à la progression du Labo : note / 20.
export const pourcentage = (note) => Math.round((note / NOTE_SUR) * 100)
// XP selon la note : 2 points par point obtenu, +10 au-dessus de 14.
export const xpEpreuve = (note) => Math.round(note * 2) + (reussie(note) ? 10 : 0)

export function messageNote(note) {
  if (note >= 18) return 'Excellent : tu maîtrises ce chapitre.'
  if (note >= NOTE_MAITRISE) return 'Très bien : chapitre validé. Relis juste les erreurs.'
  if (note >= 10) return 'Tu as la moyenne. Reprends les questions ratées, puis refais une version.'
  return 'Ce n’est pas encore ça. Relis le cours, corrige tes erreurs, puis refais une version.'
}

export const formatNote = (n) => `${String(Number(n).toFixed(1)).replace('.', ',').replace(',0', '')}`
export const formatPoints = (p) => `${String(p).replace('.', ',')} pt${p > 1 ? 's' : ''}`

export function formatDuree(sec) {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  const p = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${p(m)}:${p(r)}` : `${p(m)}:${p(r)}`
}

// ---------- Copie en cours et copies rendues (stockage par compte, copie en mémoire si le stockage est bloqué) ----------

export const CLE_COPIES = 'stmg_labo_copies_v1'
const MAX_COPIES = 12
let memoire = {}
const objet = (v) => v && typeof v === 'object' && !Array.isArray(v)
const lireTout = () => { try { const v = JSON.parse(localStorage.getItem(CLE_COPIES) || 'null'); if (objet(v)) return v } catch { /* stockage bloqué ou illisible */ } return null }

// Copies rendues d'un Labo : [{ vid, titre, mode, note, max, duree, date, reponses }] (les plus récentes d'abord).
export function lireCopies(compte, laboId) {
  const tout = lireTout()
  const liste = (tout && tout[compte]?.[laboId]) || memoire[compte]?.[laboId] || []
  return Array.isArray(liste) ? liste.filter((c) => objet(c) && typeof c.vid === 'string' && Number.isFinite(c.note)) : []
}
export function garderCopie(compte, laboId, copie) {
  const liste = [copie, ...lireCopies(compte, laboId)].slice(0, MAX_COPIES)
  memoire = { ...memoire, [compte]: { ...(memoire[compte] || {}), [laboId]: liste } }
  try { const tout = lireTout() || {}; localStorage.setItem(CLE_COPIES, JSON.stringify({ ...tout, [compte]: { ...(tout[compte] || {}), [laboId]: liste } })) } catch { /* mémoire seule */ }
  return liste
}
export function oublierCopies() { memoire = {} }

// ---------- Validation d'une épreuve (tests et agents de contenu) ----------

const texte = (s, n = 1) => typeof s === 'string' && s.trim().length >= n
// Renvoie la liste des problèmes (vide si l'épreuve est valide). `sections` : nombre de sections du thème (pour `section`).
export function validerEpreuve(ep, { sections = null, total = NOTE_SUR, prefixe = '' } = {}) {
  const pb = []
  const e = prefixe || `épreuve ${ep?.id}`
  if (!ep || !texte(ep.id) || !texte(ep.titre)) pb.push(`${e} : id ou titre manquant`)
  if (ep.duree !== undefined && !(ep.duree >= 5 && ep.duree <= 180)) pb.push(`${e} : durée conseillée entre 5 et 180 minutes`)
  if (!Array.isArray(ep.exercices) || ep.exercices.length < 1) { pb.push(`${e} : aucun exercice`); return pb }
  const exIds = ep.exercices.map((x) => x.id)
  if (exIds.some((i) => !texte(i)) || new Set(exIds).size !== exIds.length) pb.push(`${e} : identifiants d’exercice manquants ou répétés`)
  let somme = 0
  let nQ = 0
  for (const ex of ep.exercices) {
    const x = `${e} exercice ${ex.id}`
    if (!texte(ex.titre)) pb.push(`${x} : titre manquant`)
    if (!texte(ex.enonce, 10)) pb.push(`${x} : énoncé manquant`)
    if (sections !== null && ex.section !== undefined && !(Number.isInteger(ex.section) && ex.section >= 0 && ex.section < sections)) pb.push(`${x} : section inexistante`)
    if (!Array.isArray(ex.questions) || !ex.questions.length) { pb.push(`${x} : aucune question`); continue }
    const qIds = ex.questions.map((q) => q.id)
    if (qIds.some((i) => !texte(i)) || new Set(qIds).size !== qIds.length) pb.push(`${x} : identifiants de question manquants ou répétés`)
    for (const q of ex.questions) {
      const k = `${x} question ${q.id}`
      nQ += 1
      if (!TYPES.includes(q.type)) { pb.push(`${k} : type « ${q.type} » inconnu (${TYPES.join(', ')})`); continue }
      if (q.points !== undefined && !(q.points > 0 && q.points <= 10 && (q.points * 4) % 1 === 0)) pb.push(`${k} : points invalides (multiple de 0,25)`)
      somme += pointsDe(q)
      if (!TYPES_GUIDE.includes(q.type) && !texte(q.explication, 10)) pb.push(`${k} : explication manquante`)
      if (TYPES_GUIDE.includes(q.type) && !texte(q.explication, 10)) pb.push(`${k} : explication manquante`)
      if (sections !== null && q.section !== undefined && !(Number.isInteger(q.section) && q.section >= 0 && q.section < sections)) pb.push(`${k} : section inexistante`)
      if (!TYPES_GUIDE.includes(q.type) && !texte(q.enonce, 3) && !['tableauSignes', 'lectureGraphique', 'point'].includes(q.type)) pb.push(`${k} : consigne manquante`)
      if (q.type === 'nombre' && !(typeof q.reponse === 'number' || (typeof q.reponse === 'string' && q.reponse.trim()))) pb.push(`${k} : réponse numérique manquante`)
      if (q.type === 'texte' && !(Array.isArray(q.groupes) ? q.groupes.length : Array.isArray(q.acceptees) && q.acceptees.length)) pb.push(`${k} : mots acceptés manquants (groupes ou acceptees)`)
      if (q.type === 'intervalle' && !lireEnsemble(q.reponse)) pb.push(`${k} : réponse d’intervalle illisible`)
      if (q.type === 'tableauSignes') {
        const n = 2 * (q.valeurs?.length || 0) - 1
        if (!Array.isArray(q.valeurs) || q.valeurs.length < 2 || !Array.isArray(q.lignes) || !q.lignes.length) pb.push(`${k} : valeurs et lignes attendues`)
        else if (q.lignes.some((l) => !texte(l.nom) || !Array.isArray(l.signes) || l.signes.length !== n)) pb.push(`${k} : chaque ligne doit avoir ${n} cases (valeur, intervalle, valeur…)`)
      }
      if (q.type === 'point' || q.type === 'lectureGraphique') {
        const c = q.courbe
        if (!c || !(typeof c.fonction === 'string' ? compiler(c.fonction) : Array.isArray(c.points) && c.points.length >= 2)) pb.push(`${k} : courbe illisible (fonction ou points)`)
        else if (!Number.isFinite(c.xmin) || !Number.isFinite(c.xmax) || c.xmin >= c.xmax) pb.push(`${k} : xmin et xmax attendus`)
        if (q.type === 'point' && !q.point) pb.push(`${k} : « point » attendu`)
        if (q.type === 'lectureGraphique' && !(q.champs?.length || q.point)) pb.push(`${k} : champs ou point attendus`)
      }
      if (q.type === 'tableau' && (!Array.isArray(q.colonnes) || !Array.isArray(q.lignes) || !q.lignes.length)) pb.push(`${k} : colonnes et lignes attendues`)
      if (q.type === 'ecriture' && (!Array.isArray(q.comptes) || !q.comptes.length || !Array.isArray(q.lignes) || !q.lignes.length || q.lignes.some((l) => !q.comptes.some((c) => String(c.num) === String(l.compte))))) pb.push(`${k} : comptes proposés et lignes (compte dans la liste) attendus`)
      if (q.type === 'ordre' && (!Array.isArray(q.elements) || q.elements.length < 3 || q.elements.length > 7)) pb.push(`${k} : 3 à 7 éléments`)
      if (q.type === 'qcm' && !(Array.isArray(q.choix) && q.choix.length >= 3 && Number.isInteger(q.bonne) && q.bonne >= 0 && q.bonne < q.choix.length)) pb.push(`${k} : choix (3 au moins) et bonne attendus`)
      if (q.type === 'vf' && typeof q.vrai !== 'boolean') pb.push(`${k} : « vrai » (booléen) attendu`)
      if (q.qcm && !(Array.isArray(q.qcm.choix) && q.qcm.choix.length >= 3 && Number.isInteger(q.qcm.bonne) && q.qcm.bonne < q.qcm.choix.length)) pb.push(`${k} : variante qcm invalide`)
    }
  }
  if (nQ < 3) pb.push(`${e} : au moins 3 questions`)
  if (Math.abs(somme - total) > 1e-9) pb.push(`${e} : le barème doit faire ${total} points (${somme} trouvés)`)
  if (/[—–]/.test(JSON.stringify(ep))) pb.push(`${e} : tiret long (— ou –) dans le contenu`)
  return pb
}

// Valide le fichier d'épreuves d'un Labo : versions uniques, chaque version statique valide, chaque générateur (tirages) valide.
export function validerFichierEpreuves(donnees, { id, sections = null, tirages = 30 } = {}) {
  const pb = []
  if (!donnees || donnees.id !== id) pb.push(`${id} : le champ « id » du fichier d'épreuves doit être « ${id} »`)
  const vs = donnees?.versions
  if (!Array.isArray(vs) || !vs.length) return [...pb, `${id} : « versions » manquant`]
  const ids = vs.map((v) => v.id)
  if (ids.some((i) => !texte(i) || /~/.test(i)) || new Set(ids).size !== ids.length) pb.push(`${id} : identifiants de version manquants, répétés ou contenant « ~ »`)
  for (const v of vs) {
    if (v.generateur) {
      if (!getGenerateur(v.generateur)) { pb.push(`${id} version ${v.id} : générateur « ${v.generateur} » introuvable`); continue }
      const titres = new Set()
      for (let s = 1; s <= tirages; s++) {
        const ep = epreuveDeVersion(donnees, `${v.id}~${s}`)
        pb.push(...validerEpreuve(ep, { sections, prefixe: `${id} version ${v.id} (graine ${s})` }).slice(0, 3))
        titres.add(JSON.stringify(ep.exercices.map((x) => x.enonce)))
      }
      if (titres.size < 2) pb.push(`${id} version ${v.id} : le générateur donne toujours le même énoncé`)
    } else pb.push(...validerEpreuve(v, { sections, prefixe: `${id} version ${v.id}` }))
  }
  return pb
}
