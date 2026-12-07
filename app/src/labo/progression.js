// Progression propre au Labo : quels modules sont faits dans chaque Labo, meilleur score par module, « chapitre maîtrisé »,
// série de jours et dernier Labo ouvert. L'XP et les titres restent dans xp.js (clé stmg_labo_v1) ; ici, une seconde clé
// (stmg_labo_prog_v1), par compte. Le stockage peut être indisponible : tout est dans un try/catch avec une copie en mémoire.
//
// RÈGLE DE MAÎTRISE d'un Labo (un « chapitre maîtrisé »), documentée dans docs/LABO.md :
//  - s'il a un QCM : meilleur score au QCM ≥ 80 % ;
//  - s'il a du Vrai/Faux : meilleure manche ≥ 80 % de bonnes réponses, sur au moins 8 réponses (ou toutes les phrases s'il y en a moins) ;
//  - s'il a du Classer, un Cas ou un Calcul guidé : au moins un de ces modules réussi à ≥ 80 % ;
//  - sinon (flashcards, + ou −, escalier seulement) : avoir fait au moins un de ses modules.
import { todayKey, addDays, daysBetween } from '../data/srs.js'

export const CLE_PROGRESSION = 'stmg_labo_prog_v1'
export const SEUIL_MAITRISE = 80
export const MIN_REPONSES_VF = 8
const MAX_JOURS = 400

const MODULES_PRATIQUE = ['classer', 'cas', 'calcul']
const MODULES_LECTURE = ['flashcards', 'plusMoins', 'escalier']

const vide = () => ({ labos: {}, jours: [], dernier: null })
let copie = {}

const pct = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)))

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
    }
  }
  const jours = Array.isArray(e?.jours) ? [...new Set(e.jours.filter((j) => /^\d{4}-\d{2}-\d{2}$/.test(j)))].sort().slice(-MAX_JOURS) : []
  const d = e?.dernier
  const dernier = d && typeof d === 'object' && typeof d.id === 'string' && typeof d.adresse === 'string' ? { id: d.id, adresse: d.adresse, titre: String(d.titre || ''), matiere: String(d.matiere || ''), jour: String(d.jour || '') } : null
  return { labos, jours, dernier }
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

export function ecrireProgression(compte, prog) {
  const propre = proprete(prog)
  copie = { ...copie, [compte]: propre }
  try {
    const tout = lireTout() || {}
    localStorage.setItem(CLE_PROGRESSION, JSON.stringify({ ...tout, [compte]: propre }))
  } catch { /* stockage indisponible : la copie en mémoire suffit pour cette session */ }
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
  return noterJour({ ...p, labos: { ...p.labos, [laboId]: { modules, derniere: jour } } }, jour)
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
  if (m.includes('qcm')) c.push({ id: 'qcm', libelle: 'QCM à 80 % ou plus', modules: ['qcm'] })
  if (m.includes('vraiFaux')) c.push({ id: 'vraiFaux', libelle: 'Vrai/faux à 80 % ou plus', modules: ['vraiFaux'] })
  const pratique = MODULES_PRATIQUE.filter((x) => m.includes(x))
  if (pratique.length) c.push({ id: 'pratique', libelle: 'Un exercice réussi à 80 % ou plus', modules: pratique })
  if (!c.length) {
    const lecture = MODULES_LECTURE.filter((x) => m.includes(x))
    if (lecture.length) c.push({ id: 'lecture', libelle: 'Un module fait', modules: lecture, sansSeuil: true })
  }
  return c
}

// État d'un Labo : { etat: 'pas-commence' | 'en-cours' | 'maitrise', pct, criteres: [{ …, ok }] }.
export function etatLabo(prog, laboId, modules) {
  const l = prog?.labos?.[laboId]
  const liste = criteres(modules).map((c) => ({ ...c, ok: c.modules.some((x) => { const r = l?.modules?.[x]; return !!r && (c.sansSeuil || r.meilleur >= SEUIL_MAITRISE) }) }))
  const faits = Object.keys(l?.modules || {}).length
  if (!faits) return { etat: 'pas-commence', pct: 0, criteres: liste }
  const ok = liste.filter((c) => c.ok).length
  const maitrise = liste.length > 0 && ok === liste.length
  return { etat: maitrise ? 'maitrise' : 'en-cours', pct: maitrise ? 100 : liste.length ? Math.round((ok / liste.length) * 100) : 0, criteres: liste }
}

export const LIBELLES_ETAT = { 'pas-commence': 'Pas commencé', 'en-cours': 'En cours', maitrise: 'Maîtrisé' }

// Badges de l'espace Labo : calculés à partir de la progression (rien à stocker).
export function badgesEspace({ maitrises = 0, serieJours = 0 } = {}) {
  return [
    { id: 'premier-chapitre', nom: 'Premier chapitre maîtrisé', quoi: 'Maîtriser un chapitre dans le Labo.', obtenu: maitrises >= 1 },
    { id: 'cinq-chapitres', nom: 'Cinq chapitres maîtrisés', quoi: 'Maîtriser cinq chapitres dans le Labo.', obtenu: maitrises >= 5 },
    { id: 'serie-3', nom: 'Série de 3 jours', quoi: 'Travailler dans le Labo trois jours de suite.', obtenu: serieJours >= 3 },
    { id: 'serie-7', nom: 'Série de 7 jours', quoi: 'Travailler dans le Labo sept jours de suite.', obtenu: serieJours >= 7 },
  ]
}

// ---------- Parcours guidé et jauge de maîtrise ----------

// Ordre pédagogique du parcours : la vue d'ensemble, puis du plus léger au plus exigeant.
export const ORDRE_PARCOURS = ['escalier', 'flashcards', 'qcm', 'vraiFaux', 'classer', 'plusMoins', 'cas', 'calcul']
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
    if (r && (SANS_SEUIL.includes(module) || r.meilleur >= SEUIL_MAITRISE)) etat = 'maitrise'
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

const NOMS_MODULES = { qcm: 'QCM', vraiFaux: 'Vrai/Faux', classer: 'Classer', cas: 'Cas', calcul: 'Calcul guidé', flashcards: 'Flashcards', plusMoins: '+ ou −', escalier: 'Escalier' }
export const nomDuModule = (m) => NOMS_MODULES[m] || m

// Jauge de maîtrise d'un Labo (0 à 100) et ce qui manque, en phrases courtes. Chaque critère de la règle de maîtrise compte
// pour sa part (score ÷ seuil, plafonné à 1) : 100 % seulement quand le chapitre est maîtrisé.
export function jauge(prog, laboId, modules) {
  const l = prog?.labos?.[laboId]
  const liste = criteres(modules)
  if (!liste.length) return { pct: l && Object.keys(l.modules || {}).length ? 100 : 0, manque: [], maitrise: !!(l && Object.keys(l.modules || {}).length) }
  let somme = 0
  const manque = []
  for (const c of liste) {
    const scores = c.modules.map((x) => l?.modules?.[x]).filter(Boolean)
    const meilleur = scores.length ? Math.max(...scores.map((r) => r.meilleur)) : null
    const ok = scores.length > 0 && (c.sansSeuil || meilleur >= SEUIL_MAITRISE)
    somme += ok ? 1 : meilleur === null || c.sansSeuil ? 0 : Math.min(meilleur / SEUIL_MAITRISE, 1)
    if (ok) continue
    const noms = c.modules.map(nomDuModule)
    const essai = meilleur === null ? '' : ` (meilleur : ${meilleur} %)`
    if (c.id === 'qcm') manque.push(`le QCM à ${SEUIL_MAITRISE} %${essai}`)
    else if (c.id === 'vraiFaux') manque.push(`le Vrai/Faux à ${SEUIL_MAITRISE} %${essai}`)
    else if (c.id === 'pratique') manque.push(`${noms.length > 1 ? `un exercice (${noms.join(', ')})` : noms[0]} à ${SEUIL_MAITRISE} %${essai}`)
    else manque.push(`un module (${noms.join(', ')})`)
  }
  const maitrise = manque.length === 0
  const pct = maitrise ? 100 : Math.min(99, Math.round((somme / liste.length) * 100))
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
