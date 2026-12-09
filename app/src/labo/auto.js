// Labo « léger » automatique : un Labo pour CHAQUE chapitre (section) du site, construit à la volée à partir du contenu déjà
// écrit, sans rien inventer : flashcards = notions et dates du chapitre ; QCM, vrai/faux et classements = les exercices du chapitre
// (jeux fabriqués ou rédigés, mini-défis du cours). Un module n'existe que s'il a au moins NB_MIN éléments ; sans module, pas de Labo.
// Même moteur (Labo.jsx) que les Labos riches. Le contenu de la matière doit être chargé (ContenuMatiere) avant l'appel.
import { creerRng } from './saisie.js'
import { ALL_CHAPTERS, themeChapters, jeuxAffiches, sectionDefinitions } from '../data/index.js'

export const NB_MIN = 4
export const matiereAvecLaboAuto = (subjectId) => !MATIERES_EXCLUES.has(subjectId)
// Langues (pages et modes à part) et EPS : pas de Labo léger.
const MATIERES_EXCLUES = new Set(['langues', 'p1-langues', 'eps'])
const NOMS = { flashcards: 'flashcards', qcm: 'QCM', vraiFaux: 'vrai/faux', classer: 'classements' }
const PLAFOND = { flashcards: 24, qcm: 40, vraiFaux: 40 }

const net = (t) => String(t ?? '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*(\p{L}[^*\n]*?\p{L})\*/gu, '$1').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim()
const cle = (t) => net(t).toLowerCase().replace(/\s+/g, ' ')

// QCM écrit dans un mini-défi : « question\nA) …\nB) … », réponse « A) … » : { question, choix, bonne } ou null.
function qcmDeDefi(b) {
  const lignes = net(b.q).split('\n')
  const debut = lignes.findIndex((l) => /^[A-F]\)\s*\S/.test(l))
  if (debut < 1) return null
  const choix = lignes.slice(debut).map((l) => /^([A-F])\)\s*(.+)$/.exec(l)).filter(Boolean)
  if (choix.length < 3 || choix.length !== lignes.length - debut) return null
  const lettre = /^\s*([A-F])\)/.exec(net(b.a))?.[1]
  const bonne = choix.findIndex((c) => c[1] === lettre)
  const textes = choix.map((c) => c[2].trim())
  if (bonne < 0 || new Set(textes.map(cle)).size !== textes.length) return null
  const rep = net(b.a).replace(/^[A-F]\)\s*/, '')
  return { question: lignes.slice(0, debut).join('\n'), choix: textes, bonne, explication: [rep, net(b.explain)].filter(Boolean).join(' ') }
}
function vfDeDefi(b) {
  const m = /^\s*(vrai|faux)\b[\s.:;,!)-]*(.*)$/is.exec(net(b.a))
  if (!m) return null
  return { texte: net(b.q), vrai: m[1].toLowerCase() === 'vrai', explication: [net(m[2]), net(b.explain)].filter(Boolean).join(' ') }
}

// Les exercices du site se fabriquent avec Math.random (mélanges). Le Labo léger, lui, doit être déterministe et ne rien
// consommer du hasard de la page (la carte du chapitre est calculée au rendu) : on remplace Math.random par un hasard à graine
// le temps du calcul, puis on le rend. Le tirage réel (mélange des questions) se fait à l'ouverture du Labo, dans les modules.
function sansHasard(graine, fn) {
  const reel = Math.random
  let h = 2166136261
  for (const c of String(graine)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  Math.random = creerRng(h >>> 0)
  try { return fn() } finally { Math.random = reel }
}

const memoChapitres = new Map()
function chapitresDe(theme) {
  if (!theme?.cours?.length) return []
  let c = memoChapitres.get(theme.id)
  if (!c) { c = sansHasard(theme.id, () => themeChapters(theme)); memoChapitres.set(theme.id, c) }
  return c
}

// Contenu d'un chapitre : { flashcards, qcm, vraiFaux, classer } (listes éventuellement vides).
export function contenuAuto(chapitre, theme) {
  const idx = chapitre.idx
  const jeux = jeuxAffiches(chapitre, theme)
  const out = { flashcards: [], qcm: [], vraiFaux: [], classer: [] }

  // Flashcards : paquet du chapitre (notions et dates), puis les définitions du tableau final du cours.
  const vus = new Set()
  const carte = (recto, verso) => {
    const r = net(recto), v = net(verso)
    // Un « * » resté après nettoyage = gras mal découpé dans la source (« **I**ntelligence ») : on n'en fait pas une carte.
    if (!r || !v || r.length < 3 || /\*/.test(r + v) || vus.has(cle(r)) || out.flashcards.length >= PLAFOND.flashcards) return
    vus.add(cle(r))
    out.flashcards.push({ id: `f${out.flashcards.length + 1}`, recto: r, verso: v, section: idx })
  }
  for (const g of jeux) if (g.type === 'flashcard') for (const c of g.cards || []) carte(c.front, c.back)
  for (const d of sectionDefinitions(chapitre.section, theme.id, theme.subjectId, idx, 12).defs) carte(d.term, d.def)

  // QCM et vrai/faux : exercices du chapitre, puis mini-défis du cours.
  const questions = new Set()
  const ajouterQcm = (question, choix, bonne, explication) => {
    const q = net(question)
    const textes = (choix || []).map(net)
    if (!q || textes.length < 2 || textes.some((t) => !t) || /\*/.test(q + textes.join('') + net(explication)) || new Set(textes.map(cle)).size !== textes.length) return
    if (!Number.isInteger(bonne) || bonne < 0 || bonne >= textes.length) return
    // Deux bonnes réponses possibles : un choix contenu dans un autre (« Dissuasion » / « Dissuasion nucléaire »), ou un énoncé qui renvoie à un contexte absent.
    const cles = textes.map(cle)
    if (cles.some((a, i) => cles.some((b, j) => i !== j && (' ' + b + ' ').includes(' ' + a + ' ')))) return
    if (/\b(ce même|cette même|ce dernier|cette dernière|ces deux|ci-dessus|ci-dessous)\b/i.test(q)) return
    // Explication qui renvoie à des lettres (« A) inverse les signes ») devenues fausses après le mélange, ou énoncé à trous qui renvoie à un contexte absent.
    if (/(?:^|\s)[A-F]\)\s/.test(net(explication)) || /^(?:ici|là|dans ce cas|dans cet exemple)\b/i.test(q)) return
    if (questions.has(cle(q)) || out.qcm.length >= PLAFOND.qcm) return
    questions.add(cle(q))
    out.qcm.push({ id: `q${out.qcm.length + 1}`, question: q, choix: textes, bonne, explication: net(explication) || `La bonne réponse : ${textes[bonne]}.`, section: idx })
  }
  const enonces = new Set()
  const ajouterVf = (texte, vrai, explication) => {
    const t = net(texte)
    if (!t || typeof vrai !== 'boolean' || /\*/.test(t + net(explication)) || enonces.has(cle(t)) || out.vraiFaux.length >= PLAFOND.vraiFaux) return
    enonces.add(cle(t))
    out.vraiFaux.push({ id: `v${out.vraiFaux.length + 1}`, texte: t, vrai, explication: net(explication) || (vrai ? 'C’est exact d’après le cours.' : 'C’est faux d’après le cours.'), section: idx })
  }
  for (const g of jeux) {
    if (g.type === 'qcm') for (const q of g.questions || []) ajouterQcm(q.q, q.choices, q.answer, q.explain)
    if (g.type === 'vraifaux') for (const q of g.questions || []) ajouterVf(q.statement, q.answer, q.explain)
    if (g.type === 'tri') {
      const categories = (g.categories || []).map((c) => ({ id: c.id, libelle: net(c.label) })).filter((c) => c.id && c.libelle)
      const ids = new Set(categories.map((c) => c.id))
      const vusEl = new Set()
      const elements = (g.items || []).filter((it) => ids.has(it.cat) && net(it.text) && !vusEl.has(cle(it.text)) && vusEl.add(cle(it.text))).map((it, k) => ({ id: `e${k + 1}`, texte: net(it.text), categorie: it.cat }))
      if (categories.length >= 2 && elements.length >= NB_MIN && new Set(elements.map((e) => e.categorie)).size >= 2) {
        out.classer.push({ id: `c${out.classer.length + 1}`, titre: net(g.title).replace(/^Tri\s*[—–-]\s*/, ''), consigne: net(g.instruction) || 'Classe chaque élément dans la bonne catégorie.', categories, elements, section: idx })
      }
    }
  }
  for (const b of chapitre.section.blocks || []) {
    if (b.t !== 'defi') continue
    if (b.kind === 'qcm') { const d = qcmDeDefi(b); if (d) ajouterQcm(d.question, d.choix, d.bonne, d.explication) }
    if (b.kind === 'vf') { const d = vfDeDefi(b); if (d) ajouterVf(d.texte, d.vrai, d.explication) }
  }
  return out
}

const memoLabos = new Map()
// Le Labo léger du chapitre idx du thème themeId, ou null (matière non chargée, ou trop peu d'exercices : moins de NB_MIN partout).
export function laboAuto(themeId, idx) {
  const theme = ALL_CHAPTERS[themeId]
  if (!theme || MATIERES_EXCLUES.has(theme.subjectId)) return null
  const i = Number(idx)
  const chapitre = Number.isInteger(i) ? chapitresDe(theme)[i] : null
  if (!chapitre) return null
  const k = `${themeId}::${i}`
  if (memoLabos.has(k)) return memoLabos.get(k)
  const c = sansHasard(k, () => contenuAuto(chapitre, theme))
  const donnees = {
    id: `auto-${themeId}-${i}`,
    flashcards: c.flashcards.length >= NB_MIN ? c.flashcards : [],
    qcm: c.qcm.length >= NB_MIN ? c.qcm : [],
    vraiFaux: c.vraiFaux.length >= NB_MIN ? c.vraiFaux : [],
    classer: c.classer,
  }
  const modules = ['flashcards', 'qcm', 'vraiFaux', 'classer'].filter((m) => donnees[m].length > 0)
  const labo = modules.length === 0 ? null : {
    id: donnees.id,
    auto: true,
    titre: `Labo du chapitre : ${String(chapitre.title || '').replace(/^(?:(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})[\u200d\ufe0f\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*\s*)+/u, '')}`,
    emoji: '🧪',
    resume: `${modules.map((m) => NOMS[m]).join(', ').replace(/^./, (c) => c.toUpperCase())} tirés de ce chapitre.`,
    matiere: theme.subjectId,
    theme: themeId,
    sections: [i],
    chapitre: chapitre.title,
    modules,
    donnees: () => Promise.resolve(donnees),
    cours: [{ libelle: 'Voir la fiche de cours', idx: i }],
  }
  memoLabos.set(k, labo)
  return labo
}

// Pour les tests : oublie ce qui a été calculé.
export function oublierAuto() { memoChapitres.clear(); memoLabos.clear() }
