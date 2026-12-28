// Progression propre au Labo : quels modules sont faits dans chaque Labo, meilleur score par module, « chapitre maîtrisé »,
// série de jours et dernier Labo ouvert. L'XP et les titres restent dans xp.js (clé stmg_labo_v1) ; ici, une seconde clé
// (stmg_labo_prog_v1), par compte. Le stockage peut être indisponible : tout est dans un try/catch avec une copie en mémoire.
//
// RÈGLE DE MAÎTRISE d'un Labo (un « chapitre maîtrisé »), documentée dans docs/LABO.md :
//  - s'il a un QCM : meilleur score au QCM ≥ 80 % ;
//  - s'il a du Vrai/Faux : meilleure manche ≥ 80 % de bonnes réponses, sur au moins 8 réponses (ou toutes les phrases s'il y en a moins) ;
//  - s'il a du Classer, un Cas ou un Calcul guidé : au moins un de ces modules réussi à ≥ 80 % ;
//  - s'il a de la lecture (compréhension écrite des langues) : un niveau (A2, B1 ou B2) maîtrisé, c'est-à-dire au moins
//    MIN_TEXTES_MAITRISE (4) textes de ce niveau réussis à 80 % ou plus ;
//  - ou bien, quel que soit le Labo : 80 % de ses exercices (tous types, tous niveaux) réussis au moins une fois ;
//  - sinon (flashcards, + ou −, escalier seulement) : avoir fait au moins un de ses modules.
import { todayKey, addDays, daysBetween } from '../data/srs.js'
import { T } from '../localisation/phrase.js'
import { MIN_TEXTES_MAITRISE, NIVEAUX, NIVEAU_OK } from './lecture.js'

export const CLE_PROGRESSION = 'stmg_labo_prog_v1'
export const SEUIL_MAITRISE = 80
export const MIN_REPONSES_VF = 8
// Une épreuve compte pour la maîtrise à 14/20, soit 70 % (même valeur que NOTE_MAITRISE dans epreuve/epreuve.js, vérifiée par un test).
export const SEUIL_EPREUVE = 70
const seuilDuModule = (m) => (m === 'epreuve' ? SEUIL_EPREUVE : SEUIL_MAITRISE)
const MAX_JOURS = 400

const MODULES_PRATIQUE = ['classer', 'cas', 'calcul']
const MODULES_LECTURE = ['flashcards', 'plusMoins', 'escalier']

const vide = () => ({ labos: {}, jours: [], dernier: null, taille: 10 })
let copie = {}

const pct = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)))

// Lecture d'un Labo de compréhension écrite : niveau choisi et résultat par texte ({ niveau, meilleur, parties }).
function lectureProprete(x) {
  if (!x || typeof x !== 'object') return null
  const niveau = NIVEAUX.includes(x.niveau) ? x.niveau : null
  const textes = {}
  for (const [id, r] of Object.entries(x.textes && typeof x.textes === 'object' && !Array.isArray(x.textes) ? x.textes : {})) {
    if (r && typeof r === 'object' && NIVEAUX.includes(r.niveau)) textes[id] = { niveau: r.niveau, meilleur: pct(r.meilleur), parties: Math.max(1, Math.round(Number(r.parties) || 1)) }
  }
  return niveau || Object.keys(textes).length ? { niveau, textes } : null
}

// Exercices d'un Labo : { total, ok: [clés réussies au moins une fois], rate: [clés ratées, pas encore réussies], niveau: dernier niveau choisi }.
const cles = (l) => (Array.isArray(l) ? [...new Set(l.filter((x) => typeof x === 'string' && x.length < 80))].slice(0, 400) : [])
function exosPropres(x) {
  if (!x || typeof x !== 'object') return null
  const ok = cles(x.ok)
  const niveau = [1, 2, 3, 4].includes(x.niveau) ? x.niveau : null
  return { total: Math.max(0, Math.round(Number(x.total) || 0)), ok, rate: cles(x.rate).filter((k) => !ok.includes(k)), niveau }
}

function proprete(e) {
  const labos = {}
  if (e?.labos && typeof e.labos === 'object' && !Array.isArray(e.labos)) {
    for (const [id, l] of Object.entries(e.labos)) {
      if (!l || typeof l !== 'object') continue
      const modules = {}
      for (const [m, r] of Object.entries(l.modules && typeof l.modules === 'object' ? l.modules : {})) {
        if (r && typeof r === 'object') modules[m] = { meilleur: pct(r.meilleur), parties: Math.max(1, Math.round(Number(r.parties) || 1)) }
      }
      labos[id] = { modules, derniere: typeof l.derniere === 'string' ? l.derniere : null }
      const lecture = lectureProprete(l.lecture)
      if (lecture) labos[id].lecture = lecture
      const exos = exosPropres(l.exos)
      if (exos) labos[id].exos = exos
    }
  }
  const jours = Array.isArray(e?.jours) ? [...new Set(e.jours.filter((j) => /^\d{4}-\d{2}-\d{2}$/.test(j)))].sort().slice(-MAX_JOURS) : []
  const d = e?.dernier
  const dernier = d && typeof d === 'object' && typeof d.id === 'string' && typeof d.adresse === 'string' ? { id: d.id, adresse: d.adresse, titre: String(d.titre || ''), matiere: String(d.matiere || ''), jour: String(d.jour || '') } : null
  const taille = [5, 10, 20].includes(e?.taille) ? e.taille : 10
  return { labos, jours, dernier, taille }
}

function lireTout() {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_PROGRESSION) || 'null')
    if (v && typeof v === 'object' && !Array.isArray(v)) return v
  } catch { /* stockage indisponible ou contenu illisible */ }
  return null
}

export function lireProgression(compte) {
  const tout = lireTout()
  return proprete((tout && tout[compte]) || copie[compte] || vide())
}

export function ecrireProgression(compte, prog, silencieux = false) {
  const propre = proprete(prog)
  copie = { ...copie, [compte]: propre }
  try {
    const tout = lireTout() || {}
    localStorage.setItem(CLE_PROGRESSION, JSON.stringify({ ...tout, [compte]: propre }))
  } catch { /* stockage indisponible : la copie en mémoire suffit pour cette session */ }
  if (!silencieux && typeof window !== 'undefined') window.dispatchEvent?.(new Event('stmg-labo'))
  return propre
}

// Pour les tests : oublie la copie en mémoire.
export function oublierProgression() { copie = {} }

// Enregistre un résultat de module (score en %) : garde le meilleur et compte les parties. Fait aussi compter la journée.
export function enregistrerResultat(prog, laboId, module, score, jour = todayKey()) {
  const p = proprete(prog)
  const l = p.labos[laboId] || { modules: {}, derniere: null }
  const avant = l.modules[module]
  const modules = { ...l.modules, [module]: { meilleur: Math.max(avant?.meilleur || 0, pct(score)), parties: (avant?.parties || 0) + 1 } }
  return noterJour({ ...p, labos: { ...p.labos, [laboId]: { ...l, modules, derniere: jour } } }, jour)
}

// Une journée d'activité dans le Labo (pour la série).
export function noterJour(prog, jour = todayKey()) {
  const p = proprete(prog)
  return p.jours.includes(jour) ? p : proprete({ ...p, jours: [...p.jours, jour] })
}

// Dernier Labo ouvert (pour « Reprendre »).
export function noterOuverture(prog, labo, adresse, jour = todayKey()) {
  return proprete({ ...proprete(prog), dernier: { id: labo.id, adresse, titre: labo.auto ? labo.chapitre : String(labo.titre).replace(/^Labo\s*:\s*/, ''), matiere: labo.matiere, jour } })
}

// Série : nombre de jours d'affilée avec de l'activité, jusqu'à aujourd'hui (ou hier : la série n'est pas perdue avant la fin de la journée).
const veille = (jour) => addDays(jour, -1)
export function serie(jours, aujourdhui = todayKey()) {
  const s = new Set(jours || [])
  let j = s.has(aujourdhui) ? aujourdhui : veille(aujourdhui)
  let n = 0
  while (s.has(j)) { n += 1; j = veille(j) }
  return n
}

// Critères de maîtrise d'un Labo qui déclare ces modules : [{ id, libelle, modules, seuil? }].
export function criteres(modules) {
  const m = modules || []
  const c = []
  if (m.includes('qcm')) c.push({ id: 'qcm', libelle: T('QCM à 80 % ou plus'), modules: ['qcm'] })
  if (m.includes('vraiFaux')) c.push({ id: 'vraiFaux', libelle: T('Vrai/faux à 80 % ou plus'), modules: ['vraiFaux'] })
  if (m.includes('lecture')) c.push({ id: 'comprehension', libelle: T('Un niveau maîtrisé : {v0} textes à {v1} % ou plus', MIN_TEXTES_MAITRISE, NIVEAU_OK), modules: ['lecture'], lecture: true })
  if (m.includes('epreuve')) c.push({ id: 'epreuve', libelle: T('Une épreuve à 14/20 ou plus'), modules: ['epreuve'], seuil: SEUIL_EPREUVE })
  const pratique = MODULES_PRATIQUE.filter((x) => m.includes(x))
  if (pratique.length) c.push({ id: 'pratique', libelle: T('Un exercice réussi à 80 % ou plus'), modules: pratique })
  if (!c.length) {
    const lecture = MODULES_LECTURE.filter((x) => m.includes(x))
    if (lecture.length) c.push({ id: 'lecture', libelle: T('Un module fait'), modules: lecture, sansSeuil: true })
  }
  return c
}

// Part des exercices d'un Labo réussis au moins une fois (0 à 1) ; 0 tant que le Labo n'a pas été ouvert.
export const SEUIL_EXERCICES = 0.8
export function partExercices(prog, laboId) {
  const x = prog?.labos?.[laboId]?.exos
  return x?.total ? Math.min(1, x.ok.length / x.total) : 0
}

// État d'un Labo : { etat: 'pas-commence' | 'en-cours' | 'maitrise', pct, criteres: [{ …, ok }] }.
export function etatLabo(prog, laboId, modules) {
  const l = prog?.labos?.[laboId]
  const liste = criteres(modules).map((c) => ({ ...c, ok: c.lecture ? niveauxMaitrises(prog, laboId).length > 0 : c.modules.some((x) => { const r = l?.modules?.[x]; return !!r && (c.sansSeuil || r.meilleur >= (c.seuil ?? SEUIL_MAITRISE)) }) }))
  const part = partExercices(prog, laboId)
  const faits = Object.keys(l?.modules || {}).length + (l?.exos?.ok.length || 0) + (l?.exos?.rate.length || 0)
  if (!faits) return { etat: 'pas-commence', pct: 0, criteres: liste }
  const ok = liste.filter((c) => c.ok).length
  const maitrise = (liste.length > 0 && ok === liste.length) || part >= SEUIL_EXERCICES
  return { etat: maitrise ? 'maitrise' : 'en-cours', pct: maitrise ? 100 : liste.length ? Math.round((ok / liste.length) * 100) : 0, criteres: liste }
}

export const LIBELLES_ETAT = { 'pas-commence': 'Pas commencé', 'en-cours': 'En cours', maitrise: 'Maîtrisé' }

// Badges de l'espace Labo : calculés à partir de la progression (rien à stocker).
export function badgesEspace({ maitrises = 0, serieJours = 0 } = {}) {
  return [
    { id: 'premier-chapitre', nom: T('Premier chapitre maîtrisé'), quoi: T('Maîtriser un chapitre dans le Labo.'), obtenu: maitrises >= 1 },
    { id: 'cinq-chapitres', nom: T('Cinq chapitres maîtrisés'), quoi: T('Maîtriser cinq chapitres dans le Labo.'), obtenu: maitrises >= 5 },
    { id: 'serie-3', nom: T('Série de 3 jours'), quoi: T('Travailler dans le Labo trois jours de suite.'), obtenu: serieJours >= 3 },
    { id: 'serie-7', nom: T('Série de 7 jours'), quoi: T('Travailler dans le Labo sept jours de suite.'), obtenu: serieJours >= 7 },
  ]
}

// ---------- Parcours guidé et jauge de maîtrise ----------

// Ordre pédagogique du parcours : la vue d'ensemble, puis du plus léger au plus exigeant.
export const ORDRE_PARCOURS = ['escalier', 'flashcards', 'qcm', 'vraiFaux', 'classer', 'plusMoins', 'cas', 'calcul', 'lecture', 'epreuve']
const SANS_SEUIL = ['escalier', 'flashcards', 'plusMoins'] // « fait » suffit (pas de score à atteindre)

// Les étapes du parcours d'un Labo : [{ module, etat: 'a-faire' | 'en-cours' | 'maitrise', meilleur, parties }].
// `modules` : les modules réellement affichés ; `enCours(module)` : vrai s'il y a une partie à reprendre.
export function etapesParcours(prog, laboId, modules, enCours = () => false) {
  const l = prog?.labos?.[laboId]
  return ORDRE_PARCOURS.filter((m) => (modules || []).includes(m)).map((module) => {
    const r = l?.modules?.[module]
    const parties = r?.parties || 0
    const meilleur = r ? r.meilleur : null
    let etat = 'a-faire'
    if (module === 'lecture') { if (niveauxMaitrises(prog, laboId).length) etat = 'maitrise'; else if (r || enCours(module)) etat = 'en-cours' } else
    if (r && (SANS_SEUIL.includes(module) || r.meilleur >= seuilDuModule(module))) etat = 'maitrise'
    else if (r || enCours(module)) etat = 'en-cours'
    return { module, etat, meilleur, parties }
  })
}

// Prochaine étape à faire : la première non maîtrisée après `apres` (module qu'on vient de finir) ; sinon la première non maîtrisée ; sinon null.
export function prochaineEtape(etapes, apres = null) {
  const i = apres ? etapes.findIndex((e) => e.module === apres) : -1
  const restantes = etapes.filter((e) => e.etat !== 'maitrise')
  if (!restantes.length) return null
  return etapes.slice(i + 1).find((e) => e.etat !== 'maitrise') || restantes[0]
}

// Étape à rejouer quand tout est maîtrisé : celle au plus faible score (les modules « fait » en dernier).
export function etapeARejouer(etapes) {
  return [...etapes].sort((a, b) => (a.meilleur ?? 101) - (b.meilleur ?? 101))[0] || null
}

const NOMS_MODULES = { qcm: 'QCM', vraiFaux: 'Vrai/Faux', classer: 'Classer', cas: 'Cas', calcul: 'Calcul guidé', lecture: 'Lire et répondre', epreuve: 'Épreuve', flashcards: 'Flashcards', plusMoins: '+ ou −', escalier: 'Escalier' }
export const nomDuModule = (m) => T(NOMS_MODULES[m] || m)

// Jauge de maîtrise d'un Labo (0 à 100) et ce qui manque, en phrases courtes. Chaque critère de la règle de maîtrise compte
// pour sa part (score ÷ seuil, plafonné à 1) : 100 % seulement quand le chapitre est maîtrisé.
export function jauge(prog, laboId, modules) {
  const l = prog?.labos?.[laboId]
  const liste = criteres(modules)
  const part = partExercices(prog, laboId) / SEUIL_EXERCICES
  if (part >= 1) return { pct: 100, manque: [], maitrise: true }
  if (!liste.length) {
    const fait = !!(l && Object.keys(l.modules || {}).length)
    return { pct: fait ? 100 : Math.round(part * 100), manque: [], maitrise: fait }
  }
  let somme = 0
  const manque = []
  for (const c of liste) {
    if (c.lecture) {
      const b = meilleurNiveauLecture(prog, laboId)
      const ok = b.reussis >= MIN_TEXTES_MAITRISE
      somme += ok ? 1 : Math.min(b.reussis / MIN_TEXTES_MAITRISE, 1)
      if (!ok) manque.push(T('{v0} textes à {v1} % dans un niveau{v2}', MIN_TEXTES_MAITRISE, NIVEAU_OK, b.reussis ? T(' ({v0} : {v1} sur {v2})', b.niveau, b.reussis, MIN_TEXTES_MAITRISE) : ''))
      continue
    }
    const scores = c.modules.map((x) => l?.modules?.[x]).filter(Boolean)
    const meilleur = scores.length ? Math.max(...scores.map((r) => r.meilleur)) : null
    const seuil = c.seuil ?? SEUIL_MAITRISE
    const ok = scores.length > 0 && (c.sansSeuil || meilleur >= seuil)
    somme += ok ? 1 : meilleur === null || c.sansSeuil ? 0 : Math.min(meilleur / seuil, 1)
    if (ok) continue
    const noms = c.modules.map(nomDuModule)
    const essai = meilleur === null ? '' : T(' (meilleur : {v0} %)', meilleur)
    if (c.id === 'qcm') manque.push(T('le QCM à {v0} %{v1}', SEUIL_MAITRISE, essai))
    else if (c.id === 'vraiFaux') manque.push(T('le Vrai/Faux à {v0} %{v1}', SEUIL_MAITRISE, essai))
    else if (c.id === 'epreuve') manque.push(T('une épreuve à {v0}/20{v1}', SEUIL_EPREUVE / 5, meilleur === null ? '' : T(' (meilleur : {v0}/20)', String(Math.round((meilleur / 5) * 2) / 2).replace('.', ','))))
    else if (c.id === 'pratique') manque.push(T('{v0} à {v1} %{v2}', noms.length > 1 ? T('un exercice ({v0})', noms.join(', ')) : noms[0], SEUIL_MAITRISE, essai))
    else manque.push(T('un module ({v0})', noms.join(', ')))
  }
  const maitrise = manque.length === 0
  const pct = maitrise ? 100 : Math.min(99, Math.round(Math.max(somme / liste.length, part) * 100))
  return { pct, manque, maitrise }
}

// Un chapitre « à revoir » : des erreurs en attente, ou maîtrisé depuis longtemps. { raison: 'erreurs' | 'ancien', n?, jours? } ou null.
export const JOURS_REVISION = 21
export function aRevoir(prog, laboId, modules, nbErr = 0, aujourdhui = todayKey()) {
  if (nbErr > 0) return { raison: 'erreurs', n: nbErr }
  const l = prog?.labos?.[laboId]
  if (l?.derniere && etatLabo(prog, laboId, modules).etat === 'maitrise') {
    const jours = daysBetween(l.derniere, aujourdhui)
    if (jours >= JOURS_REVISION) return { raison: 'ancien', jours }
  }
  return null
}

// ---------- Compréhension écrite : niveau choisi, résultat par texte, maîtrise d'un niveau ----------

const lectureDe = (prog, laboId) => prog?.labos?.[laboId]?.lecture || { niveau: null, textes: {} }

// Niveau choisi pour ce Labo (une langue) par ce compte, ou null.
export const niveauLecture = (prog, laboId) => lectureDe(prog, laboId).niveau

export function choisirNiveauLecture(prog, laboId, niveau) {
  if (!NIVEAUX.includes(niveau)) return proprete(prog)
  const p = proprete(prog)
  const l = p.labos[laboId] || { modules: {}, derniere: null }
  return proprete({ ...p, labos: { ...p.labos, [laboId]: { ...l, lecture: { niveau, textes: lectureDe(p, laboId).textes } } } })
}

// Résultat d'un texte (score en %) : garde le meilleur, compte les parties, compte aussi comme module « lecture » et comme journée.
export function enregistrerLecture(prog, laboId, niveau, texteId, score, jour = todayKey()) {
  const base = enregistrerResultat(prog, laboId, 'lecture', score, jour)
  const l = lectureDe(base, laboId)
  const avant = l.textes[texteId]
  const textes = { ...l.textes, [texteId]: { niveau, meilleur: Math.max(avant?.meilleur || 0, pct(score)), parties: (avant?.parties || 0) + 1 } }
  return proprete({ ...base, labos: { ...base.labos, [laboId]: { ...base.labos[laboId], lecture: { niveau: l.niveau || niveau, textes } } } })
}

export const resultatTexte = (prog, laboId, texteId) => lectureDe(prog, laboId).textes[texteId] || null

// Textes réussis (à NIVEAU_OK % ou plus) d'un niveau ; `ids` : ne compte que les textes encore présents dans le contenu.
export function reussisDuNiveau(prog, laboId, niveau, ids = null) {
  return Object.entries(lectureDe(prog, laboId).textes).filter(([id, r]) => r.niveau === niveau && r.meilleur >= NIVEAU_OK && (!ids || ids.includes(id))).length
}
export const niveauxMaitrises = (prog, laboId) => NIVEAUX.filter((n) => reussisDuNiveau(prog, laboId, n) >= MIN_TEXTES_MAITRISE)

// Le niveau le plus avancé (nombre de textes réussis) : { niveau, reussis }.
export function meilleurNiveauLecture(prog, laboId) {
  let meilleur = { niveau: lectureDe(prog, laboId).niveau || NIVEAUX[0], reussis: 0 }
  for (const n of NIVEAUX) { const r = reussisDuNiveau(prog, laboId, n); if (r > meilleur.reussis) meilleur = { niveau: n, reussis: r } }
  return meilleur
}

// ---------- Exercices réussis (séances mélangées et modules) ----------

const exosDe = (prog, laboId) => prog?.labos?.[laboId]?.exos || { total: 0, ok: [], rate: [], niveau: null }
export const exosFaits = exosDe
const majExos = (prog, laboId, champs) => {
  const p = proprete(prog)
  const l = p.labos[laboId] || { modules: {}, derniere: null }
  return { ...p, labos: { ...p.labos, [laboId]: { ...l, exos: { ...exosDe(p, laboId), ...champs } } } }
}
// Nombre d'exercices du contenu, noté à l'ouverture du Labo (l'accueil et la matière n'ont pas à charger le contenu) ;
// les clés d'exercices disparus du contenu sont oubliées.
export function noterTotalExos(prog, laboId, clesPresentes) {
  const x = exosDe(prog, laboId)
  const la = new Set(clesPresentes)
  return proprete(majExos(prog, laboId, { total: la.size, ok: x.ok.filter((k) => la.has(k)), rate: x.rate.filter((k) => la.has(k)) }))
}
export function noterExo(prog, laboId, cle, juste, jour = todayKey()) {
  const x = exosDe(prog, laboId)
  const ok = juste && !x.ok.includes(cle) ? [...x.ok, cle] : x.ok
  const rate = juste ? x.rate.filter((k) => k !== cle) : x.ok.includes(cle) || x.rate.includes(cle) ? x.rate : [...x.rate, cle]
  const p = majExos(prog, laboId, { ok, rate })
  p.labos[laboId].derniere = jour
  return noterJour(p, jour)
}
export const choisirNiveauExos = (prog, laboId, niveau) => proprete(majExos(prog, laboId, { niveau }))
export const choisirTaille = (prog, taille) => proprete({ ...proprete(prog), taille })
