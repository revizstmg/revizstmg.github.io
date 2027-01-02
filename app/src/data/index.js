// Assemblage des matières à partir du contenu JSON (app/content/, voir
// src/content/contenu.js). Pour ajouter un chapitre : l'ajouter dans
// content/<matière>/matiere.json. Rien d'autre à toucher dans l'application.
//
// Chargement à la demande : SUBJECTS et ALL_CHAPTERS sont disponibles dès le
// démarrage dans leur version légère (noms, couleurs, identifiants des
// exercices). chargerMatiere(id) charge les fichiers d'une matière, assemble ses
// thèmes et complète ces objets SUR PLACE. Les fonctions qui lisent le contenu
// (themeChapters, buildQuiz, decks…) supposent la matière chargée : les pages
// qui s'en servent passent par <Contenu> (src/content/Contenu.jsx).
import { phrasesDe } from './phrases.js'
import { ORDRE_MATIERES, MATIERES, COUCHES, commun, chargerFichiers, remplacerEnPlace } from '../content/contenu.js'
import { THEME_TERMS } from './keyterms.js'
import { PIEGES } from './pieges.js'
import { instancierQuestion } from '../qcmgen.js'
import { glossaireDe, trouverDefinition, termesPrincipaux, cleTerme } from './termes.js'

const LESSONS = COUCHES['cours-complets']
const COURS_REELS = COUCHES['cours-reels']
const ENRICH = COUCHES.enrichissements
const LUDIQUES = COUCHES['cours-ludiques']
const COMPLEMENTS = COUCHES.complements
const PHILO_LONG = COUCHES['philo-longue-duree']
const APPROF = COUCHES['approfondi-1']
const APPROF2 = COUCHES['approfondi-2']
const APPROF3 = COUCHES['approfondi-3']
const APPROF4 = COUCHES['approfondi-4']
const SICSI = COUCHES['sic-si']
const HIST_DEEP = COUCHES['histoire-approfondie']
const MGMT_DEEP = COUCHES['management-approfondi']
const DOC_STUDIES = COUCHES['etudes-documents']
const CAS_PRATIQUES = COUCHES['cas-pratiques']
const GAME_SECTION = COUCHES['exercices-sections']

export const SUBJECTS = MATIERES

// Index chapitre -> { subject, ...chapitre } pour un accès direct par id.
// Les « cours complets » de lessons.js (facultatifs) enrichissent chaque
// chapitre : introduction, sections développées, exemples, ressources vidéos.
// Un chapitre sans entrée dans LESSONS garde son cours d'origine.
// Petit nettoyage markdown local (le module « shuffle/stripMd » plus bas n'est
// pas encore défini à ce stade du fichier).
function _strip(x) { return stripMd(x) }

// Catégorie d'un chapitre approfondi d'après son intitulé, pour le ranger dans
// une section repliable de la page thème (méthodes de calcul, études de cas,
// ou cours approfondi par défaut).
export function courseGroupOf(h) {
  const s = String(h || '')
  if (/MÉTHODE|comment calculer/i.test(s)) return 'methode'
  if (/étude de cas|cas pratique/i.test(s)) return 'cas'
  return 'approf'
}

// Intro « plan du thème » synthétique : oriente l'élève quand aucune intro n'a
// été rédigée à la main. Construite à partir des seuls intitulés de sections
// (contenu déjà relu) → aucun risque d'erreur factuelle.
function synthIntro(chapter) {
  const secs = (chapter.cours || []).map((s) => _strip(s.h)).filter(Boolean)
  if (!secs.length) return null
  const list = secs.length > 1 ? secs.slice(0, 6).map((s) => `**${s}**`).join(' · ') : `**${secs[0]}**`
  return `Dans ce thème : ${list}. Lis chaque partie, retiens les **définitions clés** surlignées, puis entraîne-toi avec les exercices en bas de page. Le mémo « L’essentiel » ci-dessous résume ce qu’il faut absolument savoir pour le bac.`
}

// Mémo « L'essentiel » synthétique : construit à partir des définitions clés
// (vérifiées), d'une formule et d'un piège fréquent du thème, quand aucun mémo
// n'a été rédigé à la main. Réutilise uniquement des contenus déjà relus.
function synthEssentiel(chapter) {
  const items = []
  for (const [term, def] of (THEME_TERMS[chapter.id] || []).slice(0, 5)) {
    if (term && def) items.push(`**${_strip(term)}** : ${_strip(def)}`)
  }
  if (Array.isArray(chapter.formulas) && chapter.formulas[0]) items.push(`📐 ${_strip(chapter.formulas[0])}`)
  const pg = (PIEGES[chapter.id] || [])[0]
  if (pg) items.push(`⚠️ À ne pas confondre — ${pg}`)
  return items.length >= 3 ? items : null
}

// Cours de Terminale = uniquement des notions de Terminale. Certaines sections,
// héritées des modules, ne font que reprendre des PRÉREQUIS de Première (« qu'est-ce
// qu'une organisation », types/finalités, efficacité/efficience, facteurs de
// production…). On les MASQUE du cours affiché, sans les supprimer des modules :
// les notions de Première restent dans la banque d'exercices (keyterms.js), donc
// les EXERCICES peuvent toujours les mobiliser pour formuler des questions de
// Terminale — mais l'élève ne relit plus ces bases dans le cours.
// Pour en masquer d'autres : ajouter un motif (titre de section) au thème concerné.
// Droit, thème 8 : les cours réels ne traitent ni la concurrence (8.3) ni les
// partenariats (8.4) ; les sections du cours complet restent affichées.
const COURS_COMPLET_AUSSI = new Set(['droit-t8'])

const PREREQ_SECTIONS = {
  'mgmt-t1': [
    /Decathlon.*trois logiques/i,
    /Ce qui fait tourner une organisation/i,
    /Exemple traité[^]*caractériser une organisation/i,
    /Qu[’'`]est-ce qu[’'`]une organisation[^]*trois types/i,
    /Finalité, performance et parties prenantes/i,
    /Produire[^]*facteurs et combinaison productive/i,
    /Étude de cas guidée[^]*caractériser et diagnostiquer/i,
    /Mesurer la performance/i,
    // Management stratégique / opérationnel : notion du thème 1 de Première
    // (« Qu'est-ce que le management des organisations ? »).
    /Management stratégique et opérationnel/i,
    // « Organiser la production » reste affiché : c'est la question 1.3 du
    // programme de Terminale (flexibilité, qualité, maîtrise des coûts).
  ],
}

// Dédoublonnage des sections de cours. Après empilement de plusieurs modules
// (cours de base, « cours réels », approfondir ×4, enrich…), un même sujet
// pouvait apparaître 2 à 4 fois dans un thème (« Nombre dérivé et tangente »,
// « La RSE et le développement durable »…). On regroupe les sections de MÊME
// nature (leçon / exemple / méthode / cas) portant sur le MÊME sujet et on ne
// garde que la version la plus complète, ancrée dans la catégorie la plus
// visible (« Le cours » de préférence). Réversible : retirer l'appel suffit.
const _dnorm = (h) => String(h || '').replace(/\*\*/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ')
const _DEDUP_STOP = new Set(['le', 'la', 'les', 'd', 'de', 'des', 'du', 'un', 'une', 'et', 'au', 'aux', 'en', 'dans', 'sa', 'ses', 'son', 'pour', 'par', 'sur', 'ou', 'exemple', 'exemples', 'exercice', 'exercices', 'traite', 'traitee', 'guide', 'guidee', 'methode', 'cas', 'pratique', 'etude', 'type', 'chiffre', 'chiffree'])
const _GPRIO = { '': 0, approf: 1, methode: 2, cas: 3 }
function _dkeys(h) { return new Set(_dnorm(h).split(/\s+/).filter((w) => w.length >= 3 && !_DEDUP_STOP.has(w))) }
function _djac(a, b) { if (!a.size || !b.size) return 0; let i = 0; for (const x of a) if (b.has(x)) i++; return i / (new Set([...a, ...b]).size) }
function _dkind(h, g) {
  const t = _dnorm(h)
  if (/cas pratique|etude de cas/.test(t) || g === 'cas') return 'case'
  if (/methode/.test(t) || g === 'methode') return 'method'
  if (/exemple|exercice type|exercice guide|exercice traite/.test(t)) return 'example'
  return 'lesson'
}
function _dweight(sec) {
  let w = 0
  for (const b of sec.blocks || []) {
    if (typeof b.c === 'string') w += b.c.length
    else if (Array.isArray(b.c)) w += b.c.join('').length
    if (b.rows) w += JSON.stringify(b.rows).length
  }
  if (Array.isArray(sec.points)) w += sec.points.join('').length
  return w
}
function dedupeCourse(cours) {
  if (!Array.isArray(cours) || cours.length < 2) return cours
  const secs = cours.map((sec, i) => ({ i, sec, k: _dkind(sec.h, sec.group), g: sec.group || '', kw: _dkeys(sec.h), w: _dweight(sec) }))
  const parent = secs.map((_, i) => i)
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])))
  for (let a = 0; a < secs.length; a++)
    for (let b = a + 1; b < secs.length; b++)
      if (secs[a].k === secs[b].k && secs[a].kw.size >= 2 && secs[b].kw.size >= 2 && _djac(secs[a].kw, secs[b].kw) >= 0.62)
        parent[find(b)] = find(a)
  const clusters = new Map()
  secs.forEach((s, i) => { const r = find(i); if (!clusters.has(r)) clusters.set(r, []); clusters.get(r).push(s) })
  const emit = new Map()
  const drop = new Set()
  for (const members of clusters.values()) {
    if (members.length < 2) continue
    const rich = members.reduce((p, x) => (x.w > p.w ? x : p))
    const anchor = members.reduce((p, x) => {
      const gp = _GPRIO[x.g] ?? 1
      const pp = _GPRIO[p.g] ?? 1
      return gp !== pp ? (gp < pp ? x : p) : (x.i < p.i ? x : p)
    })
    emit.set(anchor.i, { ...rich.sec, group: anchor.g || undefined })
    for (const x of members) if (x.i !== anchor.i) drop.add(x.i)
  }
  const out = []
  secs.forEach((s) => { if (drop.has(s.i)) return; out.push(emit.get(s.i) || s.sec) })
  return out
}

// Index thème -> { ...thème, subjectId, subjectName, color } pour un accès
// direct par id. Version légère au démarrage, complétée au chargement.
export const ALL_CHAPTERS = {}
for (const s of SUBJECTS) {
  for (const c of s.chapters) ALL_CHAPTERS[c.id] = { ...c, subjectId: s.id, subjectName: s.name, color: s.color }
}

// Assemble un thème à partir de ses couches (ordre et règles inchangés).
// Les « cours complets » (facultatifs) enrichissent chaque thème : introduction,
// sections développées, exemples, ressources vidéos.
function assemblerTheme(c) {
  const lesson = LESSONS[c.id]
  if (lesson) {
    if (lesson.intro) c.intro = lesson.intro
    if (lesson.cours) c.cours = lesson.cours
    if (lesson.resources) c.resources = lesson.resources
    if (lesson.essentiel) c.essentiel = lesson.essentiel
  }
  // Cours « par l'exemple réel » (matières de gestion) : remplace le corps du
  // cours par une explication ancrée dans un exemple concret. Les définitions
  // ne sont plus dans le cours mais uniquement dans l'encadré « Définitions
  // clés ». Appliqué après LESSONS pour bien remplacer.
  // Pour les thèmes de COURS_COMPLET_AUSSI, les cours réels ne couvrent pas
  // tout le programme : on garde aussi les sections du cours complet.
  if (COURS_REELS[c.id]?.length) c.cours = COURS_COMPLET_AUSSI.has(c.id) ? [...COURS_REELS[c.id], ...(c.cours || [])] : COURS_REELS[c.id]
  // Enrichissement additif (exemples résolus, sections complémentaires,
  // ressources) : on n'écrase rien, on ajoute à la fin.
  const enr = ENRICH[c.id]
  if (enr) {
    if (enr.sections?.length) c.cours = [...(c.cours || []), ...enr.sections]
    if (enr.resources?.length) c.resources = [...(c.resources || []), ...enr.resources]
  }
  // Cours « longue durée » de philosophie : sections supplémentaires ajoutées
  // à la suite (définitions approfondies, thèses, textes commentés, dissertations).
  const plong = PHILO_LONG[c.id]
  if (plong?.length) c.cours = [...(c.cours || []), ...plong]
  // Cours « approfondis » du tronc STMG (Gestion-Finance, Management, Droit,
  // Économie, Maths) : plusieurs chapitres développés ajoutés à la suite.
  // Chaque section reçoit un « group » (approf / methode / cas) pour être
  // rangée dans une catégorie repliable sur la page du thème : celui écrit dans
  // le JSON s'il existe, sinon celui déduit du titre.
  const appr = APPROF[c.id]
  if (appr?.length) c.cours = [...(c.cours || []), ...appr.map((s) => ({ ...s, group: s.group || courseGroupOf(s.h) }))]
  const appr2 = APPROF2[c.id]
  if (appr2?.length) c.cours = [...(c.cours || []), ...appr2.map((s) => ({ ...s, group: s.group || courseGroupOf(s.h) }))]
  const appr3 = APPROF3[c.id]
  if (appr3?.length) c.cours = [...(c.cours || []), ...appr3.map((s) => ({ ...s, group: s.group || courseGroupOf(s.h) }))]
  const appr4 = APPROF4[c.id]
  if (appr4?.length) c.cours = [...(c.cours || []), ...appr4.map((s) => ({ ...s, group: s.group || courseGroupOf(s.h) }))]
  // SIC & SI : chapitres du programme rattachés à la catégorie principale
  // « 📘 Le cours » (pas de « group » → première catégorie, ouverte).
  const sicsi = SICSI[c.id]
  if (sicsi?.length) c.cours = [...(c.cours || []), ...sicsi]
  // Histoire : chapitres approfondis (≈5-6 pages) placés EN TÊTE de la
  // catégorie principale « 📘 Le cours » (pas de « group »).
  const hdeep = HIST_DEEP[c.id]
  if (hdeep?.length) c.cours = [...hdeep, ...(c.cours || [])]
  // Management : cours complet (chapitres développés) en tête de la catégorie
  // principale « 📘 Le cours » (pas de « group »).
  const mdeep = MGMT_DEEP[c.id]
  if (mdeep?.length) c.cours = [...mdeep, ...(c.cours || [])]
  // Masquage des sections « prérequis de Première » (voir PREREQ_SECTIONS) :
  // le cours de Terminale n'affiche que du niveau Terminale. Les notions
  // restent dans la banque d'exercices → toujours mobilisables en exercice.
  const prereq = PREREQ_SECTIONS[c.id]
  if (prereq?.length && Array.isArray(c.cours)) {
    c.cours = c.cours.filter((sec) => !prereq.some((rx) => rx.test(_strip(sec.h))))
  }
  // Dédoublonnage : un même sujet ne doit apparaître qu'une fois (version la
  // plus complète). Voir dedupeCourse plus haut.
  if (Array.isArray(c.cours) && c.cours.length > 1) c.cours = dedupeCourse(c.cours)
  // Lisibilité : ouvrir le cours par son accroche concrète (les « cours réels »
  // sont écrits comme des mises en situation d'introduction). On remonte ces
  // sections en tête de la catégorie « 📘 Le cours ».
  const hookHeads = new Set((COURS_REELS[c.id] || []).map((s) => s.h))
  if (hookHeads.size && Array.isArray(c.cours) && c.cours.length > 1) {
    const isHook = (s) => !s.group && hookHeads.has(s.h)
    c.cours = [...c.cours.filter(isHook), ...c.cours.filter((s) => !isHook(s))]
  }
  // Version « ludique » du cours (content/<matière>/cours-ludiques.json) : mêmes sections, dans le même ordre, réécrites
  // avec une accroche concrète et un mini-défi. Elle remplace le texte section par section ; les jeux écrits à la main
  // restent rattachés à leur section, qui garde sa place. Si le nombre de sections ne correspond plus (le cours de base
  // a changé), la version ludique est ignorée plutôt que mal alignée.
  const ludique = LUDIQUES[c.id]
  if (ludique?.sections?.length && Array.isArray(c.cours) && ludique.sections.length === c.cours.length) {
    c.cours = c.cours.map((sec, i) => ({ ...sec, ...ludique.sections[i], group: sec.group }))
    if (ludique.intro) c.intro = ludique.intro
    if (ludique.essentiel?.length) c.essentiel = ludique.essentiel
  }
  // Notions du programme absentes des autres couches (content/<matière>/complements.json) : toujours ajoutées à la fin,
  // déjà rédigées dans le style ludique, pour ne déplacer aucun numéro de chapitre (progression des élèves, Labo).
  if (COMPLEMENTS[c.id]?.length) c.cours = [...(c.cours || []), ...COMPLEMENTS[c.id]]
  // Filet universel « cours clair » : toute page de thème s'ouvre sur une intro
  // et se referme sur un mémo « L'essentiel », même sans cours rédigé à la main.
  if (!c.intro) { const i = synthIntro(c); if (i) c.intro = i }
  if (!c.essentiel || !c.essentiel.length) { const e = synthEssentiel(c); if (e) c.essentiel = e }
  // Étude de documents (Droit & Économie) : ajoutée aux jeux du thème.
  const docStudy = DOC_STUDIES[c.id]
  if (docStudy && !(c.games || []).some((g) => g.id === docStudy.id)) {
    c.games = [...(c.games || []), docStudy]
  }
}

const CHARGEMENTS = new Map()
const CHARGEES = new Set()
const ABONNES = new Set()

export function matiereChargee(id) {
  return CHARGEES.has(id)
}

// Charge une matière (une seule fois) et assemble ses thèmes.
export function chargerMatiere(id) {
  if (!CHARGEMENTS.has(id)) {
    const p = (async () => {
      const s = await chargerFichiers(id)
      for (const c of s.chapters) {
        assemblerTheme(c)
        const entree = { ...c, subjectId: s.id, subjectName: s.name, color: s.color }
        if (ALL_CHAPTERS[c.id]) remplacerEnPlace(ALL_CHAPTERS[c.id], entree)
        else ALL_CHAPTERS[c.id] = entree
      }
      CHARGEES.add(id)
      for (const fn of ABONNES) fn(id)
      return s
    })()
    // Un échec (réseau coupé…) ne doit pas bloquer une nouvelle tentative.
    p.catch(() => CHARGEMENTS.delete(id))
    CHARGEMENTS.set(id, p)
  }
  return CHARGEMENTS.get(id)
}

export function chargerMatieres(ids) {
  return Promise.all([...new Set(ids)].filter((id) => ORDRE_MATIERES.includes(id)).map(chargerMatiere))
}

export function chargerTout() {
  return chargerMatieres(ORDRE_MATIERES)
}

// Charge la matière d'un thème (duels, favoris…).
export function chargerPourTheme(themeId) {
  const c = ALL_CHAPTERS[themeId]
  return c ? chargerMatiere(c.subjectId) : Promise.resolve(null)
}

// Prévient quand une matière vient d'être chargée.
export function surChargement(fn) {
  ABONNES.add(fn)
  return () => ABONNES.delete(fn)
}

export function getSubject(id) {
  return SUBJECTS.find((s) => s.id === id) || null
}
export function getChapter(id) {
  return ALL_CHAPTERS[id] || null
}
// Exercices écrits à la main qu'on peut lancer seuls, depuis un chapitre. Les
// autres (QCM, vrai/faux, associations du thème) n'alimentent que le test du
// thème, déjà compté à part : les compter ici plafonnait la maîtrise (20 % au
// plus en philosophie, même tout réussi).
export function jeuxJouablesDuTheme(themeId) {
  const c = ALL_CHAPTERS[themeId]
  return c ? (c.games || []).filter((g) => (CHAPTER_GAME_TYPES.has(g.type) || (g.type === 'qcm' && g.sectionOnly === true))) : []
}
export function chapterGameCount(chapterId) {
  return jeuxJouablesDuTheme(chapterId).length
}

// ---------------------------------------------------------------------------
// Découpage Thème → Chapitres.
// Chaque « thème » (ex. « Thème 5 — Le contrat ») est découpé en chapitres,
// un par section du cours. Seuls les jeux explicitement rattachés à une
// section sont ajoutés à son chapitre. La progression reste indexée par thème.
// ---------------------------------------------------------------------------
// Types d'exercices qui ciblent UNE notion précise : on les garde au niveau
// chapitre (rattachés à leur section). Les jeux de SYNTHÈSE (qcm, vrai/faux,
// association) et les anciennes flashcards couvraient tout le thème : ils ne
// sont plus placés sur un chapitre (ils alimentent le « Test du thème »).
// Matières où chaque chapitre doit proposer des calculs à données aléatoires.
const MATIERES_CALCUL = new Set(['maths', 'p1-maths'])
const CHAPTER_GAME_TYPES = new Set(['calcul', 'trou', 'tri', 'ordre', 'memory', 'doc', 'verbs', 'grammar', 'comprehension', 'sql'])

// Générateurs de calcul d'un thème de mathématiques ([] pour les autres matières).
export function gensCalculDuTheme(theme) {
  if (!theme || !MATIERES_CALCUL.has(ALL_CHAPTERS[theme.id]?.subjectId ?? theme.subjectId)) return []
  return [...new Set((theme.games || []).filter((g) => g.type === 'calcul' && g.gen).map((g) => g.gen))]
}

export function themeChapters(theme) {
  if (!theme) return []
  const cours = theme.cours || []
  const games = theme.games || []
  const chapters = cours.map((sec, i) => ({
    id: `${theme.id}::${i}`,
    themeId: theme.id,
    idx: i,
    title: sec.h || `Partie ${i + 1}`,
    section: sec,
    games: [],
  }))
  if (!chapters.length) return chapters
  // Seuls les exercices « propres à une notion » restent sur le chapitre,
  // rattachés à leur section via GAME_SECTION (relue à la main).
  const kept = games.filter((g) => (CHAPTER_GAME_TYPES.has(g.type) || (g.type === 'qcm' && g.sectionOnly === true)))
  for (const g of kept) {
    const idx = GAME_SECTION[g.id]
    // Aucun placement arbitraire pour un jeu sans rattachement valide.
    if (!Number.isInteger(idx) || idx < 0 || idx >= chapters.length) continue
    chapters[idx].games.push(g)
  }
  // Questions, réponses et distracteurs viennent uniquement de la section lue.
  // Ne pas compléter un chapitre court avec les notions des autres chapitres.
  for (const ch of chapters) {
    const gen = sectionExercises(ch.section, theme, ch.idx)
    for (const g of gen) if (!ch.games.some((x) => x.id === g.id)) ch.games.push(g)
  }
  // Un cas rédigé pour tout le thème ne peut pas être placé par défaut sur son
  // premier chapitre. Il faut le même rattachement explicite qu'un autre jeu.
  const cas = CAS_PRATIQUES[theme.id]
  const casId = `${theme.id}::cas`
  const casIdx = GAME_SECTION[casId]
  if (cas?.length && Number.isInteger(casIdx) && chapters[casIdx]) {
    chapters[casIdx].games.unshift({ id: casId, type: 'caspratique', title: 'Cas pratiques — scénarios chiffrés', icon: '🧮', cases: cas })
  }
  return chapters
}

// Retire le markdown gras/italique pour un texte propre dans un exercice.
function stripMd(s) {
  return String(s || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*(\p{L}[^*\n]*?\p{L})\*/gu, '$1').trim()
}

// Découpe un texte en phrases sans couper après une abréviation (« art. 1103 »,
// « al. 1 », « par ex. », « cf. »…) ni avant une suite en minuscule.
const ABREV_RE = /(?:^|[\s(«'’])(?:art|al|ex|cf|etc|env|av|apr|n°|p|pp|s|vol|chap|M|Mme|MM|Dr|St|Ste|C|civ|com|trav|consom)\.$/i
function phrases(text) {
  const t = String(text || '')
  const out = []
  let debut = 0
  const re = /[.!?…]+(?=\s)/g
  let m
  while ((m = re.exec(t))) {
    const fin = m.index + m[0].length
    const avant = t.slice(debut, fin)
    const suite = t.slice(fin).trimStart()
    if (m[0] === '.' && ABREV_RE.test(avant)) continue
    if (suite && !/^[A-ZÀ-ÖØ-Þ«"“(0-9*•–—-]/.test(suite)) continue
    out.push(avant)
    debut = fin
  }
  out.push(t.slice(debut))
  return out.map((s) => s.trim()).filter(Boolean)
}

// Clé de comparaison d'une réponse : minuscules, sans accents, sans article,
// sans numéro de liste ni ponctuation finale.
function cleReponse(s) {
  return _accents(stripMd(String(s || ''))).toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/^\d+\s*[.)]\s*/, '')
    .replace(/^(l'|d'|le |la |les |un |une |des |du |de la |de l')/, '')
    .replace(/[-‐‑]/g, ' ')
    .replace(/[\s.;:!?…,]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// Autres réponses justes à accepter dans les exercices à écrire
// (content/commun/reponses-acceptees.json : « toutes » les matières, ou un thème).
let _REPONSES = null
function reponsesAcceptees(terme, themeId) {
  if (!_REPONSES) {
    _REPONSES = {}
    for (const [portee, table] of Object.entries(commun('reponses-acceptees') || {})) {
      _REPONSES[portee] = {}
      for (const [k, v] of Object.entries(table)) _REPONSES[portee][cleReponse(k)] = v
    }
  }
  const k = cleReponse(terme)
  return [...(_REPONSES.toutes?.[k] || []), ...(_REPONSES[themeId]?.[k] || [])]
}

// Deux libellés de la même notion : identiques, l'un est une variante de
// l'autre (« Dommage » / « Dommage / préjudice »), ou le plus long ne fait
// qu'ajouter un complément (« Consentement » / « Le consentement des parties »,
// « Capacité juridique » / « La capacité juridique de contracter »). Ils ne
// doivent pas coexister dans un exercice, sinon il y a deux bonnes réponses.
// « Chômage » et « Taux de chômage » ou « Chômage structurel » restent distincts.
function libelleNotion(terme) {
  return cleReponse(String(terme || '').replace(/\([^)]*\)/g, ' '))
}
function memeNotion(a, b) {
  const A = libelleNotion(a)
  const B = libelleNotion(b)
  if (!A || !B) return false
  if (A === B) return true
  const variantes = (s) => s.split(/\s*\/\s*/).map((x) => x.trim()).filter(Boolean)
  if (variantes(A).includes(B) || variantes(B).includes(A)) return true
  const [court, long] = A.length <= B.length ? [A, B] : [B, A]
  return new RegExp(`^${court.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} (de|des|du|d'|en)\\b`).test(long)
}

// Notions dont l'une englobe l'autre (content/commun/notions-liees.json) :
// la définition de l'une est vraie aussi de l'autre.
let _LIEES = null
function notionsLiees(a, b) {
  if (memeNotion(a, b)) return true
  if (!_LIEES) {
    const aliases = Object.values(commun('reponses-acceptees') || {}).flatMap((table) =>
      Object.entries(table).flatMap(([terme, variantes]) => variantes.map((v) => [terme, v])))
    // Une variante acceptée ne peut pas être proposée comme mauvaise réponse.
    _LIEES = [...(commun('notions-liees') || []), ...aliases].map(([x, y]) => [cleReponse(x), cleReponse(y)])
  }
  const ka = cleReponse(a)
  const kb = cleReponse(b)
  return _LIEES.some(([x, y]) => (x === ka && y === kb) || (x === kb && y === ka))
}

// Étapes d'un raisonnement (« Faits », « Application », « Conclusion »,
// « Règle de droit (majeure) »…) : ce ne sont pas des notions à définir.
const ETAPES_METHODE = new Set(['faits', 'enonce', 'application', 'conclusion', 'qualification', 'solution', 'probleme', 'probleme juridique', 'probleme de droit', 'question', 'question de droit', 'regle', 'reponse', 'analyse', 'situation', 'corrige', 'presenter', 'presenter le document', 'situer le document', 'definir', 'identifier', 'signe', "expliquer l'effet"])
// Étiquettes de plan ou d'encadré (« Thèse 1 », « Étape 2 », « III. Dépassement »,
// « Piège », « La distinction clé », « Attention au… ») : elles annoncent un passage
// du cours. Prises pour des notions, elles devenaient la « bonne réponse » d'un
// exercice à la place de la vraie notion.
const ETIQUETTES_COURS = /^(?:(?:th[eè]se|antith[eè]se|[ée]tape|temps|moment)\s+\d+\b|[IVX]+\.\s|(?:le\s+|la\s+)?pi[eè]ge\b|(?:la\s+)?distinction\s+(?:cl[ée]|d[ée]cisive)(?![a-zà-ÿ])|attention\b)/i
export function estEtapeMethode(terme) {
  if (/\((majeure|mineure)\)/i.test(terme)) return true
  if (ETIQUETTES_COURS.test(stripMd(String(terme)).trim())) return true
  return ETAPES_METHODE.has(cleReponse(String(terme).replace(/\([^)]*\)/g, ' ')))
}

// Années d'une date de cours : « 5 mars 1953 » → [1953, 1953], « 1950-1953 » →
// [1950, 1953]. Deux dates dont les plages se recouvrent peuvent désigner le
// même moment : jamais l'une en bonne réponse et l'autre en mauvaise.
export function plageAnnees(d) {
  const ans = [...String(d ?? '').matchAll(/\d+/g)].filter((m) => m[0].length === 3 || m[0].length === 4).map((m) => Number(m[0]))
  return ans.length ? [Math.min(...ans), Math.max(...ans)] : null
}
export function datesCompatibles(d1, d2) {
  const a = plageAnnees(d1), b = plageAnnees(d2)
  if (!a || !b) return String(d1).trim() === String(d2).trim()
  return a[0] <= b[1] && b[0] <= a[1]
}

// Construit un QCM à partir de paires { q (énoncé), a (bonne réponse), e }.
// Les mauvaises réponses (distracteurs) sont tirées des AUTRES réponses de la
// même section → l'exercice reste propre au chapitre.
// exclut(p, a) : vrai si la réponse a ne peut pas servir de distracteur pour p
// (notion liée : elle serait aussi juste).
// Clé de comparaison de deux propositions : sans casse, accents ni ponctuation (« Rentabilité, profit » = « rentabilité profit »).
const cleChoix = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
// « en 1945 », « en mars 1938 », « le 8 mai 1945 » : la préposition qui convient à la date.
const enDate = (d) => (/^\d{1,2}(?:er)?\s+\p{L}+\s+\d{4}/u.test(String(d)) ? `le ${d}` : `en ${d}`)
function qcmFromPairs(pairs, id, title, exclut = null) {
  const answers = [...new Map(pairs.map((p) => p.a).filter((a) => a && a.length).map((a) => [cleChoix(a), a])).values()]
  if (answers.length < 3) return null
  const questions = shuffle(pairs)
    .map((p) => {
      const autres = shuffle(answers).filter((a) => cleChoix(a) !== cleChoix(p.a))
      const distractors = autres.filter((a) => !exclut?.(p, a)).slice(0, 3)
      if (exclut && distractors.length < 2) for (const a of autres) if (distractors.length < 2 && !distractors.includes(a) && !exclut(p, a, true)) distractors.push(a)
      const choices = shuffle([p.a, ...distractors])
      return { q: p.q, choices, answer: choices.indexOf(p.a), explain: p.e || `${p.q} → ${p.a}`, drawSource: p.drawSource || p.q }
    })
    .filter((q) => q.choices.length >= 3 && q.answer >= 0) // jamais de QCM à 2 propositions
  return questions.length ? { id, type: 'qcm', title, icon: '❓', questions } : null
}

// Deux notions dont l'une a une définition qui conviendrait aussi à l'autre : jamais l'une face à l'autre dans un QCM ou un
// vrai/faux (« Suite géométrique » / « suite dont on multiplie… », « Congés payés » / « … les congés payés … »).
const VIDES = new Set('avec dans pour sans sous vers chez entre cette leur leurs elle elles sont etre avoir plus moins comme autre autres tout tous toute toutes dont quand mais donc ainsi aussi chaque peut peuvent fait faire permet permettent meme ensemble'.split(' '))
const racineMot = (m) => m.replace(/(?:aux|eaux)$/, 'al').replace(/(?:es|s|x|e)$/, '')
const motsUtiles = (t) => [...new Set(sansAccent(t).replace(/[^a-z0-9]+/g, ' ').split(' ').filter((m) => m.length >= 4 && !VIDES.has(m)).map(racineMot))]
const suiteMots = (t) => ` ${sansAccent(String(t).replace(/\([^)]*\)/g, ' ')).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map(racineMot).join(' ')} `
const memoSens = new Map()
const analyse = (t) => { let v = memoSens.get(t); if (!v) { v = { mots: motsUtiles(t), suite: suiteMots(t) }; memoSens.set(t, v) } return v }
// « seulementLeSens » : tolère qu'une définition cite l'autre terme. Assez sûr quand toutes les paires sont affichées ensemble,
// ou pour compléter un QCM qui n'aurait sinon plus assez de propositions.
export function sensProches(p, o, seulementLeSens = false) {
  if (!p?.term || !o?.term || notionsLiees(p.term, o.term)) return true
  const pd = analyse(p.def || ''), od = analyse(o.def || ''), pt = analyse(p.term).suite, ot = analyse(o.term).suite
  // La définition d'une notion qui commence par l'autre terme en est un cas particulier : toujours écartée.
  if (pt.trim().length > 2 && (seulementLeSens ? od.suite.slice(0, pt.length + 5).includes(pt) : od.suite.includes(pt))) return true
  if (ot.trim().length > 2 && (seulementLeSens ? pd.suite.slice(0, ot.length + 5).includes(ot) : pd.suite.includes(ot))) return true
  const [court, long] = pd.mots.length <= od.mots.length ? [pd.mots, od.mots] : [od.mots, pd.mots]
  if (court.length < 2) return false
  const communs = court.filter((m) => long.includes(m)).length
  return communs >= 2 && communs / court.length >= 0.6
}

// Génère des « textes à trous » à partir des termes en gras des paragraphes /
// puces de la SECTION (on masque le terme mis en valeur dans sa phrase). Les
// phrases restent entières : une fenêtre coupée peut retirer l'antécédent ou
// l'exemple qui permet de trouver la réponse.
// Masquage d'un mot dans une phrase : jamais au milieu d'un autre mot ou d'un
// nombre (« 22 000 » ne contient pas « 0 € »), et toutes ses occurrences, pour
// que la phrase ne redonne pas la réponse. Renvoie null si le trou serait
// douteux (plus de deux occurrences, réponse chiffrée visible ailleurs, mot de
// même radical dans la phrase).
const echapperRegExp = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const sansAccent = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export function masquerMot(texte, terme) {
  const re = new RegExp(`(^|[^\\p{L}\\d])${echapperRegExp(terme)}(?![\\p{L}\\d])`, 'giu') // sans tenir compte de la casse : « Will » / « will »
  const n = (texte.match(re) || []).length
  if (!n || n > 2) return null
  const reste = texte.replace(re, '$1 ')
  // Réponse chiffrée : le même nombre ne doit pas figurer ailleurs (étape suivante d'un calcul).
  const nombres = (t) => (String(t).match(/\d[\d  ]*(?:[.,]\d+)?/g) || []).map((x) => x.replace(/[\s ]/g, '').replace('.', ',')).filter((x) => x.length)
  const aMasquer = nombres(terme)
  if (aMasquer.length) { const visibles = new Set(nombres(reste)); if (aMasquer.some((x) => visibles.has(x))) return null }
  // Même radical (au moins 6 lettres) dans la phrase : « convention » / « conventionnelle ».
  const radicaux = sansAccent(terme).split(/[^a-z0-9]+/).filter((w) => w.length >= 6).map((w) => w.slice(0, 6))
  if (radicaux.length) { const mots = sansAccent(reste).split(/[^a-z0-9]+/); if (radicaux.some((r) => mots.some((m) => m.length >= 6 && m.startsWith(r)))) return null }
  const masque = texte.replace(re, '$1____')
  // La réponse (à l'accent près) ne doit plus apparaître en clair dans l'énoncé.
  const mots = sansAccent(terme).trim()
  if (mots && new RegExp(`(?:^|[^a-z0-9])${echapperRegExp(mots)}(?![a-z0-9])`).test(sansAccent(masque))) return null
  return masque
}

// Débuts de phrase qui renvoient à la phrase précédente : sans elle, le trou n'a pas de contexte.
const DEBUT_ANAPHORIQUE = /^(?:comme\b|cela\b|ceci\b|celle[s]?\b|celui\b|ceux\b|il\b|elle\b|ils\b|elles\b|sa\b|son\b|ses\b|leur[s]?\b|c['’]est\b|ce\s+(?:qui|que|sont|dernier|derni[eè]re)\b|cette\b|cet\b|ces\b|on\s+(?:l['’]|y\b|en\b|les\b|la\b|le\b)|enfin\b|ensuite\b|puis\b|ainsi\b|donc\b|alors\b|or\b|mais\b|en\s+(?:effet|revanche|outre)\b|de\s+plus\b|par\s+(?:cons[ée]quent|ailleurs)\b|dans\s+(?:ce|ces|cette)\b|la\s+(?:seconde|premi[eè]re|derni[eè]re|deuxi[eè]me|troisi[eè]me)\b|le\s+(?:second|premier|dernier|deuxi[eè]me|troisi[eè]me)\b|les\s+(?:seconds|premiers|derniers|secondes|premi[eè]res)\b)/i

function trouFromBold(sec, themeId) {
  const out = []
  const seen = new Set()
  const texts=[]
  for(const b of sec.blocks || []) {
    if(['p','tip','warning','example'].includes(b.t) && b.c)texts.push(b.c)
    if(b.t==='list' && Array.isArray(b.c))texts.push(...b.c)
  }
  if(Array.isArray(sec.points))texts.push(...sec.points)
  // Préserver les phrases de référence des anciennes questions avant de
  // proposer d'autres mots masqués dans les mêmes paragraphes.
  const primary=new Set(texts.flatMap(text=>phrases(text).flatMap(sentence=>{
    const term=sentence.match(/\*\*(.+?)\*\*/)?.[1]?.trim()
    return term?[term,...reponsesAcceptees(term,themeId)].map(cleReponse):[]
  })))
  const addFrom = (text) => {
    const sentences = phrases(text)
    for (const [si, sRaw] of sentences.entries()) {
      for (const bm of sRaw.matchAll(/\*\*(.+?)\*\*/g)) {
      const term = bm[1].trim()
      if (term.length < 3 || term.length > 45 || /^\d+$/.test(term) || /^(?:ainsi|alors|aussi|autrement|cependant|donc|enfin|ensuite|exemple|jamais|mais|notamment|parfois|plutôt|souvent|toujours|également)$/i.test(term)) continue
      // Une étiquette (« Énoncé. », « Qualification : », « **Conclusion** : »)
      // n'est pas un mot à trouver.
      if (/[.:;!?]$/.test(term) || estEtapeMethode(term)) continue
      // Clarté : un « trou » ne doit masquer qu'UNE notion. On écarte les
      // fragments de phrase (plus de 4 mots) et les mnémotechniques « X = Y »
      // ou « X : Y », qui rendent la réponse impossible à deviner proprement.
      if (term.split(/\s+/).length > 4 || /[=:]/.test(term)) continue
      if (/(?:['’]|\b(?:le|la|les|un|une|de|du|des|et|ou))$/i.test(term)) continue
      const key = term.toLowerCase()
      const variantes = [term, ...reponsesAcceptees(term, themeId)].map(cleReponse)
      if(bm.index !== sRaw.indexOf('**') && variantes.some(v=>primary.has(v)))continue
      if ([...seen].some((deja) => variantes.includes(cleReponse(deja)))) continue
      const plain = stripMd(sRaw).replace(/\s+/g, ' ').trim()
      if (plain.length < 15) continue
      let text2 = masquerMot(plain, term)
      if (!text2) continue
      // « Comme idéal, elle… », « Cela… », « Sa valeur… » ne sont pas des
      // consignes autonomes. Garder le paragraphe jusqu'à la phrase interrogée.
      if (DEBUT_ANAPHORIQUE.test(plain)) {
        if (!si) continue
        text2 = masquerMot(sentences.slice(0, si).map(stripMd).join(' ') + ' ' + plain, term)
        if (!text2) continue
      }
      if (text2.length > 600 || /^(?:…|\.\.\.)|(?:…|\.\.\.)$/.test(text2)) continue
      if (!text2.includes('____')) continue
      // Assez de contexte pour deviner le mot : au moins 5 mots autour du trou
      // (« Qualification : ____. » ou « Au-delà → ____. » ne se comprennent pas seuls).
      const contexte = text2.replace('____', ' ').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w))
      if (contexte.length < 5) continue
      seen.add(key)
      out.push({ text: text2, answer: term, alt: reponsesAcceptees(term, themeId), drawSource: plain, explain: `Le mot manquant : « ${term} ».` })
      }
    }
  }
  for(const text of texts)addFrom(text)
  return out
}

// Un tableau à 2 colonnes est-il une VRAIE table « terme → définition » (→ bon
// pour définitions clés, flashcards, QCM notions) ou une COMPARAISON de deux
// colonnes parallèles (atouts / risques, interne / externe, actif / passif,
// avant / après…) ? Une comparaison ne doit JAMAIS devenir une paire
// terme→définition : cela fabrique de fausses définitions (« un atout » : « un
// risque »). On la détecte pour la transformer plutôt en exercice de tri.
const _accents = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
const _norm = (s) => _accents(stripMd(String(s || ''))).toLowerCase().trim()
const CONTRAST_RE = /\b(risques?|limites?|inconv[ée]nients?|freins?|menaces?|faiblesses?|greenwashing|d[ée]rives?)\b/i
const OPP_LEFT_RE = /^(atouts?|avantages?|forces?|opportunit[ée]s?|mobiles?|emplois?|actif|interne|b[ée]n[ée]fices?|points? forts?)\b/
const OPP_RIGHT_RE = /^(risques?|limites?|inconv[ée]nients?|freins?|menaces?|faiblesses?|ressources?|passif|externe|greenwashing|points? faibles?)\b/
const _STOP2 = new Set(['avec', 'dans', 'pour', 'cette', 'leur', 'sont', 'plus', 'type', 'types', 'selon', 'entre', 'quoi', 'chez'])
function twoColKind(head) {
  const h0 = _norm((head || [])[0])
  const h1 = _norm((head || [])[1])
  if (!h0 || !h1) return 'def'
  // 1) Vraie définition (priorité) : l'entête l'annonce explicitement.
  if (/definition|\bsens\b|signif|designe|veut dire|c.?est quoi/.test(h1)) return 'def'
  if (/\bnotion|\bterme|\bmot\b|concept|vocabulaire|sigle|acronyme/.test(h0)) return 'def'
  // Application à un cas (« Condition | Ici ») ou caractéristique (« Forme |
  // Responsabilité ») : la colonne de droite n'est pas une définition.
  if (/^(ici|en l.espece|dans (ce|le|notre) cas|application|cas|exemples?|illustrations?|responsabilite|patrimoine|capital|associes?|regime|duree|delai|montant|taux|sanctions?|consequences?|effets?)\b/.test(h1)) return 'case'
  // 2) Comparaison : marqueur de contraste, opposition gauche↔droite, entête
  //    temporel « avant / après », ou mot fort commun aux deux titres.
  if (CONTRAST_RE.test(h0) || CONTRAST_RE.test(h1)) return 'compare'
  if (OPP_LEFT_RE.test(h0) && OPP_RIGHT_RE.test(h1)) return 'compare'
  if (/^avant\b/.test(h0) && /^(apres|avec|aujourd|maintenant|desormais|depuis)/.test(h1)) return 'compare'
  const toks0 = new Set(h0.split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !_STOP2.has(w)))
  if (h1.split(/[^a-z0-9]+/).some((w) => w.length >= 4 && !_STOP2.has(w) && toks0.has(w))) return 'compare'
  return 'def'
}

// Extrait toutes les « matières premières » exploitables d'une section :
// paires de dates, paires notion→définition, lignes de tableaux larges, et
// tableaux de comparaison (deux colonnes parallèles). Sert de base à TOUS les
// exercices générés du chapitre.
// Une chaîne n'est-elle qu'une date / un repère chronologique (année, période,
// date complète) ? Sert à ne PAS transformer un repère de date en « définition »
// (« Plan Marshall : 1947 » n'est pas une définition mais une date).
function isBareDate(s) {
  const t = String(s || '').trim()
  if (!t || t.length > 28) return false
  return /^(vers\s+|env\.?\s+|~|avant\s+|apr[èe]s\s+|d[èe]s\s+)?-?\d{3,4}(\s*[-–—/]\s*\d{2,4})?$/i.test(t)
    || /^(\d{1,2}(er)?\s+)?[a-zàâéèêîïôûçäëüö]+\.?\s+-?\d{3,4}$/i.test(t) // « 7 déc. 1941 »
    || /^(le\s+)?\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4}$/.test(t)
}

function sectionPairs(sec) {
  const blocks = sec.blocks || []
  const isDateHead = (h) => /date|année|chronolog/i.test(h || '')
  const datePairs = [] // { d, e }
  const defPairs = []  // { term, def }
  const widePairs = [] // { q, a, e }
  const compareTables = [] // { labelA, labelB, itemsA, itemsB }
  for (const b of blocks) {
    if (b.t === 'table' && isDateHead((b.head || [])[0])) {
      for (const r of b.rows || []) if (r[0] && r[1]) datePairs.push({ d: stripMd(String(r[0])), e: stripMd(String(r[1])) })
    } else if (b.t === 'frise') {
      for (const e of b.events || []) if (e.date && e.label) datePairs.push({ d: stripMd(e.date), e: stripMd(e.label) })
    } else if (b.t === 'table' && (b.head || []).length === 2 && !isDateHead((b.head || [])[0])) {
      const kind = twoColKind(b.head)
      if (kind === 'case') continue
      if (kind === 'compare') {
        const labelA = stripMd(String((b.head || [])[0] || ''))
        const labelB = stripMd(String((b.head || [])[1] || ''))
        const itemsA = []
        const itemsB = []
        for (const r of b.rows || []) {
          const a = stripMd(String(r[0] || ''))
          const c = stripMd(String(r[1] || ''))
          if (a) itemsA.push(a)
          if (c) itemsB.push(c)
        }
        if (labelA && labelB && itemsA.length && itemsB.length) compareTables.push({ labelA, labelB, itemsA, itemsB })
      } else {
        for (const r of b.rows || []) {
          const term = stripMd(String(r[0] || ''))
          const def = stripMd(String(r[1] || ''))
          if (term && def && term.length <= 60) defPairs.push({ term, def })
        }
      }
    } else if (b.t === 'table') {
      const w = (b.head || []).length
      if (w >= 3 && w <= 4 && !isDateHead((b.head || [])[0])) {
        const label = stripMd(String((b.head || [])[0] || ''))
        for (const r of b.rows || []) {
          const entry = stripMd(String(r[0] || ''))
          const rest = r.slice(1).map((x) => stripMd(String(x || ''))).filter(Boolean).join(' — ')
          if (entry && rest && entry.length <= 40) widePairs.push({ q: `${label ? label + ' — ' : ''}« ${entry} » : ?`, a: rest, e: `${entry} → ${rest}` })
        }
      }
    }
  }
  // notion → définition à partir des puces « **terme** : définition ».
  const notionItems = []
  const exempleResolue = /exemple|exercice.*(?:traité|guidé)|cas pratique|étude de cas/i.test(sec.h || '')
  for (const b of blocks) if (!exempleResolue && b.t === 'list' && Array.isArray(b.c)) notionItems.push(...b.c)
  if (Array.isArray(sec.points)) notionItems.push(...sec.points)
  for (const item of notionItems) {
    const s = String(item)
    if (!s.includes('**')) continue
    // Terme en gras entier (« **Thèse 1 — l’art imite** : … ») : on coupe après le gras, pas au premier « — » de l'intérieur.
    const m = s.match(/^\*\*([^*]{3,60}?)\*\*\s*[:—–]\s+(.+)$/) || s.match(/^(.{3,60}?)\s*[:—–]\s+(.+)$/)
    if (!m) continue
    // « 5. La mineure » → « La mineure » : le numéro de liste n'est pas la notion.
    const term = stripMd(m[1]).replace(/\*\*/g, '').replace(/[;,.]$/, '').replace(/^\d+\s*[.)]\s*/, '').trim()
    const def = stripMd(m[2]).replace(/\*\*/g, '').replace(/[;.]$/, '').trim()
    if (estEtapeMethode(term)) continue
    if (term && def.length > 3 && term.length <= 50) defPairs.push({ term, def })
  }
  // Un « repère chronologique » n'est pas une définition : si le terme OU la
  // définition n'est qu'une date, on bascule la paire vers les dates (elle
  // alimentera un QCM de dates, pas un QCM de notions). Évite « Plan Marshall :
  // 1947 » présenté comme une définition, et les années parasites en distracteurs.
  for (let i = defPairs.length - 1; i >= 0; i--) {
    const p = defPairs[i]
    if (isBareDate(p.def)) { datePairs.push({ d: p.def, e: p.term }); defPairs.splice(i, 1) }
    else if (isBareDate(p.term)) { datePairs.push({ d: p.term, e: p.def }); defPairs.splice(i, 1) }
  }
  // Dédoublonnage des définitions (même notion sous deux libellés).
  const uniqDefs = []
  for (const p of defPairs) if (!uniqDefs.some((u) => memeNotion(u.term, p.term))) uniqDefs.push(p)
  return { datePairs, defPairs: uniqDefs, widePairs, compareTables }
}

// Fabrique un exercice « à écrire » (type saisie) à partir d'items
// { prompt, answer, alt?, explain }. Réponses courtes uniquement (saisissables).
// À partir d'un terme (« PGI / ERP », « Système d'information (SIG) »), dérive
// les réponses acceptées en plus du terme complet : chaque variante séparée par
// « / » ou « ou », et l'acronyme entre parenthèses. Ainsi « PGI » seul est
// accepté quand la réponse attendue est « PGI / ERP ». (On ne découpe jamais sur
// « , » ni sur les chiffres pour ne pas casser les dates ou les nombres.)
// Coupe au niveau supérieur seulement : jamais à l'intérieur d'une parenthèse,
// ni au milieu d'une formule (« 1/x » : la barre n'est pas entourée d'espaces).
function coupeHorsParentheses(raw) {
  const parts = []
  let prof = 0
  let cur = ''
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]
    if (c === '(') prof++
    else if (c === ')') prof = Math.max(0, prof - 1)
    if (!prof && c === '/' && /\s/.test(raw[i - 1] || '') && /\s/.test(raw[i + 1] || '')) { parts.push(cur); cur = ''; continue }
    if (!prof && raw.slice(i, i + 4).toLowerCase() === ' ou ') { parts.push(cur); cur = ''; i += 3; continue }
    cur += c
  }
  parts.push(cur)
  return parts
}
const parentheseEquilibree = (v) => (v.match(/\(/g) || []).length === (v.match(/\)/g) || []).length && !/^[^(]*\)/.test(v)
function termVariants(term) {
  const raw = String(term || '').trim()
  if (!raw) return []
  const aDesLettres = /\p{L}/u.test(raw.replace(/\([^)]*\)/g, ''))
  const out = new Set()
  const push = (s) => {
    const v = String(s || '').replace(/\s+/g, ' ').replace(/[;,.]+$/, '').trim()
    if (!v || v.toLowerCase() === raw.toLowerCase()) return
    if (!parentheseEquilibree(v) || v.length < 2) return // « SEA) », « D1) », une lettre seule
    if (aDesLettres && (/^[\d\s.,/-]+$/.test(v) || isBareDate(v))) return // une date ou un nombre seul n'est pas le terme
    out.add(v)
  }
  push(raw.replace(/^[\u2460-\u2473]\s*/, '')) // sans numéro cerclé (« ① Dégager la thèse »)
  push(raw.replace(/\s*\([^)]*\)/g, ' ')) // le terme sans ses parenthèses
  for (const part of coupeHorsParentheses(raw)) {
    push(part.replace(/\s*\([^)]*\)/g, ' ')) // « PGI (ERP) » → « PGI »
    const m = part.match(/\(([^()]+)\)/) // acronyme entre parenthèses → « ERP »
    if (m) push(m[1])
  }
  return [...out]
}

// « Écris le terme » ne doit demander qu'UN terme précis, pas une phrase : on
// écarte les réponses de plus de 4 mots, les citations « … » et les fragments
// (« De la naissance à la mort », « On cherche à réduire le coût »…).
function isCleanTerm(term) {
  const t = String(term || '').trim()
  if (!t || t.length > 32) return false
  if (/[«»"]/.test(t)) return false
  if (t.split(/\s+/).length > 4) return false
  return true
}

// Abrège une définition pour l'association sans finir sur un mot vide (article,
// préposition) : « …au crédit d'un autre, pour un… » → « …au crédit d'un autre… ».
function shortenDef(def, max = 130) {
  const d = String(def || '')
  if (d.length <= max) return d
  // Une définition coupée net dans une phrase perd son sens : on garde plutôt la première phrase quand elle tient.
  const phrase = phrasesDe(d, '.;')[0].replace(/[.;]$/, '')
  if (phrase.length >= 25 && phrase.length <= max) return phrase
  let s = d.slice(0, max - 2).replace(/\s\S*$/, '')
  s = s.replace(/[\s,;:.–—-]+(l’|d’|de|des|du|le|la|les|un|une|à|au|aux|et|ou|en|pour|sur|dans|par|avec|qui|que|se|sa|son|ses|ce|cet|cette|leur)$/i, '')
  return s.replace(/[\s,;:–—-]+$/, '') + '…'
}

function saisieFromItems(items, id, title, icon = '⌨️') {
  const qs = shuffle(items)
    .filter((x) => x.answer && String(x.answer).trim().length > 0 && String(x.answer).length <= 40)
  return qs.length >= 2 ? { id, type: 'saisie', title, icon, questions: qs } : null
}

// Vrai / Faux à partir des définitions : une moitié d'affirmations vraies, une
// moitié fausses (le terme est associé à une AUTRE définition de la section).
function vraiFauxFromDefs(defPairs, id, title) {
  if (defPairs.length < 4) return null
  // Le nombre de phrases ne dépend pas du tirage : sinon le jeu apparaîtrait ou non selon l'ouverture.
  // L'autre définition ne doit pas être vraie aussi pour ce terme (notion liée).
  const autresDe = (p) => defPairs.filter((o) => o.term !== p.term && o.def !== p.def && !sensProches(p, o))
  const pool = shuffle(defPairs).slice(0, 8)
  if (defPairs.filter((p) => autresDe(p).length).length < defPairs.length - 2) return null
  const fausses = new Set(pool.filter((p) => autresDe(p).length).slice(0, Math.floor(pool.length / 2)))
  const qs = pool.map((p) => {
    if (!fausses.has(p)) return { statement: `« ${p.term} » : ${p.def}`, answer: true, explain: `Exact. ${p.term} → ${p.def}` }
    const autre = shuffle(autresDe(p))[0]
    return { statement: `« ${p.term} » : ${autre.def}`, answer: false, explain: `Faux. ${p.term} → ${p.def}` }
  })
  return qs.length >= 4 ? { id, type: 'vraifaux', title, icon: '⚖️', questions: shuffle(qs) } : null
}

// Remise en ordre chronologique à partir de repères datés (années lisibles).
function ordreFromDates(datePairs, id, title) {
  const parsed = datePairs
    .map((p) => ({ y: parseInt(String(p.d).match(/-?\d{3,4}/)?.[0] ?? 'NaN', 10), d: p.d, e: p.e }))
    .filter((x) => !Number.isNaN(x.y) && x.e)
  // Deux repères aux plages qui se recouvrent n'ont pas d'ordre certain : un seul est gardé.
  const uniq = []
  for (const x of [...parsed].sort((a, b) => a.y - b.y)) if (!uniq.some((u) => datesCompatibles(u.d, x.d))) uniq.push(x)
  if (uniq.length < 4) return null
  const sorted = [...uniq].sort((a, b) => a.y - b.y).slice(0, 6)
  return { id, type: 'ordre', title, icon: '📶', steps: sorted.map((x) => `${x.d} — ${x.e}`) }
}

// Reformulations variées d'une même question « notion → définition » : d'un
// exercice à l'autre, l'élève ne relit plus exactement la même phrase.
const QDEF_TEMPLATES = [
  (term) => `Que signifie : « ${term} » ?`,
  (term) => `Quelle est la bonne définition de « ${term} » ?`,
  (term) => `« ${term} » : quelle proposition est correcte ?`,
  (term) => `À quoi correspond « ${term} » ?`,
]

// Les notions viennent du cours de cette section, sans banque du thème.
function sectionDefPool(defPairs) {
  const out = []
  for (const p of defPairs) {
    if (!p.term || !p.def || out.some((o) => memeNotion(o.term, p.term))) continue
    out.push({ term: p.term, def: p.def })
  }
  return out
}

// Une notion sur deux (k = 0 ou 1) : deux séries sans notion commune.
const moitie = (liste, k) => liste.filter((_, i) => i % 2 === k)

// Notions mélangées, sans deux notions liées ni deux définitions identiques :
// dans une association ou un memory, chaque carte n'a qu'une seule paire.
function sansNotionsLiees(liste) {
  // Choix fait dans l'ordre du cours, puis mélangé : au hasard, un même chapitre avait tantôt 3 paires, tantôt 2,
  // et le jeu apparaissait ou disparaissait d'une ouverture à l'autre.
  // Les notions qui en gênent le moins d'autres passent d'abord : on en garde ainsi le plus possible.
  const genent = (p, q) => sensProches(q, p, true) || String(q.def).toLowerCase() === String(p.def).toLowerCase()
  const conflits = new Map(liste.map((p) => [p, liste.filter((q) => q !== p && genent(p, q)).length]))
  const gardees = []
  for (const p of [...liste].sort((x, y) => conflits.get(x) - conflits.get(y))) if (!gardees.some((q) => genent(p, q))) gardees.push(p)
  return shuffle(gardees)
}

// Vrai / Faux sur les dates : une affirmation sur deux associe l'événement à
// une AUTRE date de la section (jamais une date qui tomberait la même année).
function vraiFauxFromDates(datePairs, id, title, personne = null) {
  const qui = personne ? `${personne}, ` : ''
  const uniq = []
  for (const p of datePairs) if (p.d && p.e && !uniq.some((u) => u.e === p.e || datesCompatibles(u.d, p.d))) uniq.push(p)
  if (uniq.length < 4) return null
  const pool = shuffle(uniq).slice(0, 8)
  const qs = pool.map((p, k) => {
    if (k % 2 === 0) return { statement: `${qui}${p.d} : ${p.e}.`, answer: true, explain: `Exact. ${p.d} : ${p.e}.` }
    const autre = pool.find((o) => !datesCompatibles(o.d, p.d))
    return autre ? { statement: `${qui}${autre.d} : ${p.e}.`, answer: false, explain: `Faux. ${p.e} : ${p.d}.` } : null
  }).filter(Boolean)
  return qs.length >= 4 ? { id, type: 'vraifaux', title, icon: '📅', questions: shuffle(qs) } : null
}

// QCM « le mot manquant » à partir des textes à trous de la section : le bon mot
// et trois autres mots de la même section. Sans assez de mots, on ne crée pas
// ce QCM. Une notion liée au bon mot n'est jamais proposée.
// Mots sans contenu : ni réponse à trouver, ni proposition crédible.
const MOTS_VIDES = new Set('pas plus moins avant apres sans avec sous sur tous tout toute toutes pourrait peut commentaire reponse question exemple attention donc mais aussi ainsi aime ici'.split(' '))
const nbMotsDe = (m) => String(m).trim().split(/\s+/).length
function qcmMotManquant(trou, id, distractorPool = trou) {
  if (trou.length < 3) return null
  const pool = []
  const cles = new Set(MOTS_VIDES)
  for (const { answer: m } of distractorPool) { const cle = cleReponse(m); if (!cles.has(cle)) { cles.add(cle); pool.push({ m, cle, mots: nbMotsDe(m), bas: String(m).toLowerCase() }) } }
  const questions = shuffle(trou).map((q) => {
    if (MOTS_VIDES.has(cleReponse(q.answer)) || String(q.text).split('____').length > 2) return null
    // « les deux », « tous », « aucun » : réponse qui dépend d'une liste, pas un mot à trouver.
    if (/^(?:les|tous|toutes)?\s*(?:deux|trois|quatre)$|^(?:tous|toutes|aucun|aucune|les deux)$|^(?:tous|toutes) les (?:deux|trois)$/.test(cleReponse(q.answer))) return null
    const dansLaPhrase = (m) => new RegExp(`(?:^|[^\\p{L}\\d])${echapperRegExp(String(m))}(?![\\p{L}\\d])`, 'iu').test(q.text)
    // Même nature : un mot seul n'a que des mots seuls pour distracteurs ; un groupe, des mots ou des groupes à peine plus longs.
    const n = nbMotsDe(q.answer), cle = cleReponse(q.answer), phrase = String(q.text).toLowerCase()
    // On s'arrête au troisième piège valable, du contrôle le moins cher au plus cher : cette fabrique tourne à l'ouverture de Scroll.
    const distracteurs = []
    for (const x of shuffle(pool)) {
      if (x.cle === cle || (n > 1 ? x.mots > n + 1 : x.mots !== 1) || (phrase.includes(x.bas) && dansLaPhrase(x.m)) || notionsLiees(x.m, q.answer)) continue
      if (distracteurs.push(x.m) === 3) break
    }
    if (distracteurs.length < 3) return null
    const choices = shuffle([q.answer, ...distracteurs])
    return { q: `Quel mot complète la phrase ?\n${q.text}`, choices, answer: choices.indexOf(q.answer), explain: q.explain, drawSource: q.drawSource, alt: q.alt }
  }).filter(Boolean)
  return new Set(questions.map(q => q.drawSource || q.q)).size >= 3 ? { id, type: 'qcm', title: 'QCM — le mot manquant', icon: '🧠', questions } : null
}

// Conversion d'une bonne réponse écrite en QCM de révision : uniquement
// les mots effectivement proposés dans les exercices à trous de ce chapitre.
export function choicesForGap(chapter, question) {
  if(typeof question?.answer!=='string')return null
  const corrects=new Set([question.answer,...(question.alt || [])].map(cleReponse))
  const pool=(chapter?.games || []).flatMap(game=>
    ['trou','saisie'].includes(game.type) ? (game.questions || []).filter(q=>q.drawSource).map(q=>q.answer) :
    game.id.endsWith('::qtrou') ? (game.questions || []).flatMap(q=>q.choices) : [])
  const seen=new Set(),other=shuffle(pool).filter(word=>{
    const key=cleReponse(word)
    if(!word || corrects.has(key) || seen.has(key) || notionsLiees(word,question.answer))return false
    seen.add(key);return true
  }).slice(0,3)
  return other.length ? [question.answer,...other] : null
}

// Génère un ENSEMBLE d'exercices propres au chapitre (jamais de flashcard),
// tirés exclusivement du contenu de SA section. Objectif :
// beaucoup d'exercices ET du contenu varié (plusieurs formes de questions, cas
// concrets). Chaque exercice a un id stable et distinct (pour la progression) ;
// la banque complète permet un nouveau tirage à chaque partie, dans les limites du cours.
// Notions d'un chapitre tirées du glossaire : ses mots en gras ayant une définition (jamais deux fois la même notion).
const NOTIONS_VISEES = 12
const EXERCICES_SUFFISANTS = 6 // en dessous, un chapitre est complété par le glossaire
function completerParGlossaire(defPairs, sec, theme) {
  if (defPairs.length >= NOTIONS_VISEES) return defPairs
  const glossaire = glossaireDe(theme?.subjectId)
  if (!glossaire?.size) return defPairs
  const principaux = termesPrincipaux(theme?.subjectId)
  const out = [...defPairs]
  const vues = new Set(out.map((p) => _norm(p.term)))
  const defsVues = new Set(out.map((p) => _norm(p.def)))
  for (const t of textesDe(sec)) {
    for (const m of t.matchAll(/\*\*([^*]+)\*\*/g)) {
      if (out.length >= NOTIONS_VISEES) return out
      const terme = m[1].trim().replace(/[.:;,]+$/, '')
      if (terme.length < 3 || terme.length > 40 || /\d/.test(terme) || estEtapeMethode(terme)) continue
      // Un mot en gras n'est une « notion » d'exercice que s'il est le terme principal d'une entrée du glossaire
      // (pas une variante comme « rapporte » ou « signal », qui rendrait la réponse attendue absurde).
      if (principaux.size && !principaux.has(cleTerme(terme))) continue
      const def = trouverDefinition(glossaire, terme)
      if (!def || def.length > 220 || vues.has(_norm(terme)) || defsVues.has(_norm(def))) continue
      vues.add(_norm(terme)); defsVues.add(_norm(def))
      out.push({ term: terme, def })
    }
  }
  return out
}

function sectionExercises(sec, theme, idx, complete = false) {
  const base = `${theme.id}::${idx}`
  const { datePairs, defPairs: defsDuCours, widePairs, compareTables } = sectionPairs(sec)
  // Un chapitre dont le tableau de notions est maigre est complété par ses mots en gras qui ont une définition
  // au glossaire de la matière : plus de notions, donc plus d'exercices (QCM, vrai/faux, association, saisie…).
  const defPairs = complete ? completerParGlossaire(defsDuCours, sec, theme) : defsDuCours
  const richDefs = sectionDefPool(defPairs)
  const out = []
  const uniqEvents = [...new Set(datePairs.map((p) => p.e))]
  // « Frise — Gandhi (1869-1948) » : sans le nom, « Que se passe-t-il en 1869 ? » (« Naissance ») n'a pas de sens.
  const personne = /^\P{L}*Frise\s+[—–-]\s+(.+?)\s*\(\d{4}/u.exec(sec.h || '')?.[1] || null

  // 1) QCM des dates + « écris la date » + remise en ordre chronologique.
  if (datePairs.length >= 3 && uniqEvents.length >= 3) {
    const dateDe = new Map(datePairs.map((p) => [p.e, p.d]))
    const qDate = qcmFromPairs(datePairs.map((p) => ({ q: personne ? `${personne} : que se passe-t-il ${enDate(p.d)} ?` : `Que se passe-t-il ${enDate(p.d)} ?`, a: p.e, e: `${p.d} : ${p.e}`, d: p.d })), `${base}::qdate`, 'QCM — les dates du chapitre', (p, a) => datesCompatibles(p.d, dateDe.get(a)))
    if (qDate && qDate.questions.length >= 3) out.push(qDate)
    const sDate = saisieFromItems(datePairs.filter((p) => String(p.d).length <= 24).map((p) => ({ prompt: `À quelle date${personne ? ` (${personne})` : ''} : ${p.e} ?`, answer: p.d, explain: `${p.e} → ${p.d}` })), `${base}::sdate`, 'Écris la date — ce chapitre', '📅')
    if (sDate) out.push(sDate)
    const ord = ordreFromDates(datePairs, `${base}::ordre`, 'Remets dans l’ordre — chronologie')
    if (ord) out.push(ord)
    const vfDate = vraiFauxFromDates(datePairs, `${base}::vfdate`, 'Vrai ou faux — les dates', personne)
    if (vfDate) out.push(vfDate)
  }

  // 2) Notions propres à la section. Plusieurs formes de
  //    questions ; la banque complète permet de renouveler le tirage :
  //    QCM « notion → définition » (formulé de plusieurs façons), « cas concret »
  //    (situation → notion, sens inverse), vrai/faux, écris le terme, association.
  if (richDefs.length >= 2) {
    // QCM notion → définition, avec une formulation qui tourne d'un item à l'autre.
    const forwardDefs = richDefs.length >= 6 ? moitie(richDefs, 0) : richDefs
    const reverseDefs = richDefs.length >= 6 ? moitie(richDefs, 1) : []
    const defItems = forwardDefs.map((p, i) => ({ q: QDEF_TEMPLATES[i % QDEF_TEMPLATES.length](p.term), a: p.def, e: `${p.term} → ${p.def}`, term: p.term, drawSource: `notion:${cleReponse(p.term)}` }))
    // Une définition ne sert pas de distracteur à une notion liée (elle serait juste aussi).
    const termeDeDef = new Map(richDefs.map((p) => [p.def, p.term]))
    const defDe = new Map(richDefs.map((p) => [p.term, p.def]))
    const exclutDef = (p, a, souple) => !termeDeDef.has(a) || sensProches({ term: p.term, def: p.a }, { term: termeDeDef.get(a), def: a }, souple)
    const exclutTerme = (p, a, souple) => sensProches({ term: p.a, def: defDe.get(p.a) }, { term: a, def: defDe.get(a) }, souple)
    if (defItems.length >= 10) {
      const half = Math.ceil(defItems.length / 2)
      const qa = qcmFromPairs(defItems.slice(0, half), `${base}::qdef0`, 'QCM — notions (série 1)', exclutDef)
      const qb = qcmFromPairs(defItems.slice(half), `${base}::qdef1`, 'QCM — notions (série 2)', exclutDef)
      if (qa && qa.questions.length >= 3) out.push(qa)
      if (qb && qb.questions.length >= 3) out.push(qb)
    } else {
      const qDef = qcmFromPairs(defItems, `${base}::qdef`, 'QCM — les notions du chapitre', exclutDef)
      if (qDef && qDef.questions.length >= 3) out.push(qDef)
    }

    // Cas concret : on décrit une situation (la définition) et l'élève retrouve
    // la bonne notion parmi plusieurs — l'inverse du QCM précédent.
    // Quand la section a assez de notions, chaque forme d'exercice existe en deux
    // séries portant sur des notions différentes (une sur deux), pour arriver à
    // une dizaine d'exercices par chapitre sans répéter les mêmes questions.
    const deuxSeries = (min) => (richDefs.length >= min ? [moitie(richDefs, 0), moitie(richDefs, 1)] : [richDefs])
    // (min = 8 : chaque série garde au moins 4 notions.)
    const serie = (titre, k, n) => (n > 1 ? `${titre} (série ${k + 1})` : titre)
    const idSerie = (nom, k) => `${base}::${nom}${k ? k : ''}`

    const casSeries = reverseDefs.length >= 8 ? [moitie(reverseDefs,0),moitie(reverseDefs,1)] : [reverseDefs]
    casSeries.forEach((liste, k) => {
      const casItems = liste.map((p) => ({ q: `Quelle notion correspond à cette définition ?\n« ${p.def} »`, a: p.term, e: `${p.term} : ${p.def}` }))
      const qCas = qcmFromPairs(casItems, idSerie('qcas', k), serie('Retrouve la notion', k, casSeries.length), exclutTerme)
      if (qCas && qCas.questions.length >= 3) { qCas.icon = '🧩'; out.push(qCas) }
    })

    const vfSeries = deuxSeries(8)
    vfSeries.forEach((liste, k) => {
      const vf = vraiFauxFromDefs(liste, idSerie('vf', k), serie('Vrai ou faux — les notions', k, vfSeries.length))
      if (vf) out.push(vf)
    })

    const shortTerms = richDefs.filter((p) => isCleanTerm(p.term))
    const termSeries = shortTerms.length >= 8 ? [moitie(shortTerms, 0), moitie(shortTerms, 1)] : [shortTerms]
    termSeries.forEach((liste, k) => {
      const sTerm = saisieFromItems(liste.map((p) => ({ prompt: `Quel terme correspond à cette définition ?\n« ${p.def} »`, answer: p.term, alt: [...termVariants(p.term), ...reponsesAcceptees(p.term, theme.id)], explain: `${p.term} : ${p.def}` })), idSerie('sterm', k), serie('Écris le terme — ce chapitre', k, termSeries.length), '🔤')
      if (sTerm) out.push(sTerm)
    })

    if (richDefs.length >= 3) {
      // Association notion ↔ définition (définitions abrégées pour tenir à l'écran).
      // Jamais deux notions liées dans la même association.
      const assocSeries = deuxSeries(8)
      assocSeries.forEach((liste, k) => {
        const pairs = sansNotionsLiees(liste)
          .map((p) => ({ left: p.term, right: shortenDef(p.def, 90) }))
          .slice(0, 6)
        if (pairs.length >= 3) out.push({ id: idSerie('assoc', k), type: 'association', title: serie('Association — notions du chapitre', k, assocSeries.length), icon: '🔗', pairs })
      })
      // Memory : retrouver les paires notion ↔ définition courte, cartes retournées.
      const paires = sansNotionsLiees(richDefs)
        .map((p) => ({ a: p.term, b: shortenDef(p.def, 60) }))
        .filter((p) => p.a.length <= 40)
        .slice(0, 6)
      if (paires.length >= 4) out.push({ id: `${base}::memory`, type: 'memory', title: 'Memory — notions du chapitre', icon: '🃏', pairs: paires })
    }
  }

  // 3) QCM à partir d'un tableau large (3-4 colonnes).
  const qWide = qcmFromPairs(widePairs, `${base}::qwide`, 'QCM — tableau du chapitre')
  if (qWide && qWide.questions.length >= 3) out.push(qWide)

  // Une phrase source appartient à un seul exercice. Les variantes de mot masqué
  // restent ensemble ; le tirage d'une partie n'en retient qu'une par phrase.
  const trou = trouFromBold(sec, theme.id)
  const grouped = new Map()
  for (const q of trou) {
    const key = q.drawSource || q.text
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key).push(q)
  }
  const groups = [...grouped.values()]
  let written = [], multiple = [], blanks = groups
  if (groups.length >= 7) {
    const cut = Math.max(2, Math.floor(groups.length / 3))
    blanks = groups.slice(0,cut)
    written = groups.slice(cut,2*cut)
    multiple = groups.slice(2*cut)
  } else if (groups.length >= 5) {
    blanks = groups.slice(0,2)
    multiple = groups.slice(2)
  } else if (groups.length === 4) {
    blanks = groups.slice(0,2)
    written = groups.slice(2)
  }
  if (blanks.length >= 2) {
    const n = Math.min(3,Math.ceil(blanks.length / 6))
    for (let bi=0;bi<n;bi++) {
      const questions=blanks.filter((_,i)=>i%n===bi).flat()
      out.push({id:`${base}::trou${bi}`,type:'trou',title:n>1?`Texte à trous — série ${bi+1}`:'Texte à trous — ce chapitre',icon:'✏️',questions})
    }
  }
  const sTrou = saisieFromItems(written.flat().map(q=>({prompt:`Complète par le mot exact :\n${q.text}`,answer:q.answer,alt:q.alt,explain:q.explain,drawSource:q.drawSource})),`${base}::strou`,'Complète — à écrire','✍️')
  if (sTrou) out.push(sTrou)
  const qTrou = qcmMotManquant(multiple.flat(),`${base}::qtrou`,trou)
  if (qTrou) out.push(qTrou)
  // Si un format manque de réponses distinctes, conserver ses phrases dans
  // le lot à trous, au lieu de les supprimer ou de chercher hors du chapitre.
  const covered = new Set([...(sTrou?.questions || []),...(qTrou?.questions || [])].map(q=>q.drawSource))
  const missing=[...written,...multiple].filter(group=>!covered.has(group[0].drawSource)).flat()
  const primary=out.find(g=>g.id===`${base}::trou0`)
  if(primary)primary.questions.push(...missing)

  // Le test de synthèse reste accessible au niveau du thème. Ne pas ajouter
  // ici un autre exercice qui recopie les QCM déjà proposés dans ce chapitre.

  // 5) Tri (classification) à partir des tableaux de COMPARAISON du cours (deux
  //    colonnes parallèles : atouts / risques, interne / externe, actif / passif,
  //    avant / après…). Ces tableaux ne deviennent jamais des définitions ; on en
  //    fait un exercice où l'élève range chaque élément dans la bonne colonne.
  const clean = (t) => stripMd(String(t || '')).replace(/\s+/g, ' ').trim()
  compareTables.forEach((ct, ci) => {
    const a = [...new Set(ct.itemsA.map(clean))].filter((t) => t.length >= 2 && t.length <= 70).slice(0, 4)
    const b = [...new Set(ct.itemsB.map(clean))].filter((t) => t.length >= 2 && t.length <= 70).slice(0, 4)
    if (a.length < 2 || b.length < 2) return
    const labelA = shortenDef(clean(ct.labelA), 42)
    const labelB = shortenDef(clean(ct.labelB), 42)
    if (labelA.toLowerCase() === labelB.toLowerCase()) return
    const items = shuffle([...a.map((t) => ({ text: t, cat: 'a' })), ...b.map((t) => ({ text: t, cat: 'b' }))])
    out.push({
      id: `${base}::tri${ci}`,
      type: 'tri',
      title: `Tri — ${labelA} ou ${labelB} ?`,
      icon: '🗂️',
      instruction: 'Classe chaque élément dans la bonne colonne.',
      categories: [{ id: 'a', label: labelA }, { id: 'b', label: labelB }],
      items,
    })
  })

  // Un chapitre pauvre en exercices est refait avec les notions du glossaire (les chapitres déjà bien fournis restent tels quels).
  if (!complete && out.length < EXERCICES_SUFFISANTS) {
    const plus = sectionExercises(sec, theme, idx, true)
    if (plus.length > out.length) return plus
  }
  return out.map(game => ['qcm','trou','saisie'].includes(game.type) ? {...game, questionCount:Math.min(game.type === 'trou' ? 6 : game.type === 'qcm' ? 8 : 10, Math.max(2,Math.ceil(new Set(game.questions.map(q=>q.drawSource || q.q || q.text || q.prompt)).size/2)))} : game)
}

// Flashcards d'une section (recto = terme, verso = définition). RÉSERVÉ à
// l'application installée : on ne les ajoute JAMAIS dans le navigateur. Les
// cartes sont mélangées à chaque partie par le composant.
// Exercices de l'onglet « Exercices » d'un chapitre : ses jeux, plus un paquet
// de flashcards tiré de ses notions quand il y en a assez.
// Chapitre (section du cours) auquel appartient un exercice joué : exercices
// fabriqués à partir du cours (« thème::section::… ») ou exercices rédigés
// rattachés à leur section (exercices-sections.json). null pour les modes qui
// couvrent tout le thème ou plusieurs thèmes (test du thème, bac blanc, défi…).
export function chapitreDuJeu(themeId, gameId) {
  const id = String(gameId || '')
  const fabrique = id.startsWith(`${themeId}::`) ? Number(id.slice(themeId.length + 2).split('::')[0]) : NaN
  const i = Number.isInteger(fabrique) ? fabrique : GAME_SECTION[id]
  return Number.isInteger(i) && i >= 0 ? i : null
}

// Un chapitre est maîtrisé quand 3 de ses exercices sont réussis (tous s'il en
// a moins). Nombre d'exercices de chaque chapitre d'un thème qui comptent,
// calculé d'avance (content/commun/nombre-chapitres.json, « npm run
// chapitres ») : la maîtrise s'affiche sur l'accueil sans charger la matière
// ni refabriquer les exercices.
export const EXERCICES_POUR_MAITRISER = 2 // pas plus que l'offre gratuite n'en ouvre (LIMITE_EXOS_GRATUIT)
const EXERCICES_PAR_CHAPITRE = commun('nombre-chapitres').themes
export function exercicesParChapitre(themeId) {
  return EXERCICES_PAR_CHAPITRE[themeId] || []
}

// « Pourquoi ? » sous une correction : à quelle notion du cours correspond une
// proposition choisie à tort (une définition, ou le nom d'une notion), et dans
// quel chapitre la revoir. Les distracteurs des exercices fabriqués viennent
// des autres notions du thème : on les retrouve dans ses sections.
const notionsParTheme = new Map()
function notionsDuTheme(themeId) {
  const theme = ALL_CHAPTERS[themeId]
  if (!theme?.cours) return []
  if (!notionsParTheme.has(themeId)) {
    const liste = []
    theme.cours.forEach((sec, idx) => {
      for (const p of sectionDefPool(sectionPairs(sec).defPairs)) liste.push({ term: stripMd(p.term), def: stripMd(p.def), idx })
    })
    notionsParTheme.set(themeId, liste)
  }
  return notionsParTheme.get(themeId)
}
const normaliser = (x) => stripMd(x).toLowerCase().replace(/[«»"“”.,;:!?()]/g, ' ').replace(/\s+/g, ' ').trim()
export function notionDuChoix(themeId, texte) {
  const cle = normaliser(texte)
  if (!cle) return null
  for (const n of notionsDuTheme(themeId)) {
    if (normaliser(n.def) === cle) return { ...n, est: 'definition' }
    if (normaliser(n.term) === cle) return { ...n, est: 'terme' }
  }
  return null
}

const textesDe = (o, out = []) => {
  if (typeof o === 'string') out.push(o)
  else if (Array.isArray(o)) o.forEach((x) => textesDe(x, out))
  else if (o && typeof o === 'object') Object.values(o).forEach((x) => textesDe(x, out))
  return out
}

// Chapitre sans QCM : un jeu « de quoi parle-t-on ? » fabriqué avec les mots en gras du chapitre qui ont une
// définition au glossaire de la matière. Les mauvaises réponses sont les autres termes du MÊME chapitre.
// Termes en gras d'une source de cours qui ont une définition dans le glossaire de la matière.
function collecterTermes(glossaire, source, principaux) {
  const vus = new Map()
  for (const t of textesDe(source)) {
    for (const m of t.matchAll(/\*\*([^*]+)\*\*/g)) {
      const terme = m[1].trim().replace(/[.:;,]+$/, '')
      if (principaux?.size && !principaux.has(cleTerme(terme))) continue
      const def = trouverDefinition(glossaire, terme)
      if (def && terme.length <= 40 && !vus.has(terme.toLowerCase()) && ![...vus.values()].some((v) => v.def === def)) vus.set(terme.toLowerCase(), { terme, def })
    }
  }
  return [...vus.values()]
}

// Termes de vocabulaire d'un chapitre (ou, s'il en a trop peu, du thème entier) avec leur définition.
export function termesDuChapitre(chapter, theme, { sansTheme = false } = {}) {
  const glossaire = glossaireDe(theme?.subjectId)
  if (!glossaire?.size) return []
  const principaux = termesPrincipaux(theme?.subjectId)
  const items = collecterTermes(glossaire, chapter.section, principaux)
  // sansTheme : Scroll ne complète jamais avec les termes des autres chapitres (le fil doit rester dans le chapitre choisi).
  return items.length >= 4 || sansTheme ? items : collecterTermes(glossaire, theme.cours || [], principaux)
}

export function qcmDesTermes(chapter, theme) {
  const glossaire = glossaireDe(theme?.subjectId)
  if (!glossaire?.size) return null
  const principaux = termesPrincipaux(theme?.subjectId)
  const collecter = (source) => collecterTermes(glossaire, source, principaux)
  // Un chapitre très court n'a pas assez de termes : on complète avec ceux du thème (mieux que zéro exercice).
  const paire = (x) => ({ term: x.terme, def: x.def })
  const propres = collecter(chapter.section)
  const duTheme = propres.length < 4 ? collecter(theme.cours || []) : propres
  // Un chapitre très court interroge ses propres notions, dans les deux sens ; seules les mauvaises réponses viennent du reste du thème.
  const deuxSens = propres.length >= 2 && propres.length < 4 && duTheme.length >= 4
  const duThemeEntier = propres.length < 4 && !deuxSens
  // Une définition qui contient déjà le mot cherché donne la réponse.
  const items = (duThemeEntier ? duTheme : propres).filter((it) => !analyse(it.def).suite.includes(analyse(it.terme).suite))
  if (items.length < 4 && !deuxSens) return null
  const questions = shuffle(items).slice(0, 8).flatMap((it) => {
    const autres = shuffle(duTheme.filter((o) => o.terme !== it.terme && o.def !== it.def && !sensProches(paire(it), paire(o)))).slice(0, 3)
    if (autres.length < 2) return []
    const choices = shuffle([it.terme, ...autres.map((o) => o.terme)])
    const q = { q: `De quoi parle-t-on ?\n${it.def}`, choices, answer: choices.indexOf(it.terme), explain: `${it.terme} : ${it.def}`, drawSource: it.terme }
    if (!deuxSens) return [q]
    const defs = shuffle([it.def, ...autres.map((o) => o.def)])
    return [q, { q: `Que signifie : « ${it.terme} » ?`, choices: defs, answer: defs.indexOf(it.def), explain: q.explain, drawSource: `def:${it.terme}` }]
  })
  if (questions.length < 4) return null
  return { id: `${theme.id}-termes-${chapter.idx}`, type: 'qcm', title: duThemeEntier ? 'QCM : de quoi parle-t-on ? (le thème)' : 'QCM : de quoi parle-t-on ?', icon: '📖', questions, ...(duThemeEntier ? { duTheme: true } : {}) }
}

export function jeuxDuChapitre(chapter, theme) {
  if (!chapter) return []
  const base = chapter.games || []
  const fc = flashcardsForSection(chapter.section, theme, chapter.idx)
  return fc ? [...base, fc] : base
}

// Ce que la page d'un chapitre propose : les jeux du chapitre, plus un QCM « de quoi parle-t-on ? » fabriqué
// avec le glossaire quand le chapitre n'en a aucun (missions et index léger gardent jeuxDuChapitre tel quel).
export function jeuxAffiches(chapter, theme) {
  const jeux = jeuxDuChapitre(chapter, theme)
  if (!chapter || jeux.some((g) => g.type === 'qcm')) return jeux
  const termes = qcmDesTermes(chapter, theme)
  if (!termes) return jeux
  const fc = jeux.filter((g) => g.type === 'flashcard')
  return [...jeux.filter((g) => g.type !== 'flashcard'), termes, ...fc]
}

// Ce qu'annonce la liste des chapitres : nombre d'exercices et de notions (les
// lignes du tableau « Notions et définitions » qui termine le cours).
export function comptesDuChapitre(chapter, theme, subjectId) {
  return {
    exercices: jeuxAffiches(chapter, theme).length,
    notions: sectionDefinitions(chapter.section, theme.id, subjectId, chapter.idx).defs.length,
  }
}

export function flashcardsForSection(sec, theme, idx) {
  const { defPairs, datePairs } = sectionPairs(sec)
  const cards = []
  // Les flashcards suivent le même périmètre strict que les exercices.
  for (const p of sectionDefPool(defPairs)) cards.push({ front: p.term, back: p.def })
  for (const p of datePairs) cards.push({ front: p.e, back: p.d })
  if (cards.length < 3) return null
  // Dédoublonnage recto.
  const seen = new Set()
  const uniq = cards.filter((c) => { const k = String(c.front).toLowerCase(); if (!c.front || seen.has(k)) return false; seen.add(k); return true })
  if (uniq.length < 3) return null
  return { id: `${theme.id}::${idx}::cards`, type: 'flashcard', title: 'Flashcards — ce chapitre', icon: '🃏', cards: uniq.slice(0, 16) }
}

// Paquet de flashcards agrégé pour TOUT un thème (toutes ses sections), à
// télécharger en un clic dans l'espace « Révision » (application installée).
export function deckForTheme(themeId) {
  const theme = ALL_CHAPTERS[themeId]
  if (!theme) return null
  const seen = new Set()
  const cards = []
  for (const ch of themeChapters(theme)) {
    const fc = flashcardsForSection(ch.section, theme, ch.idx)
    if (!fc) continue
    for (const c of fc.cards) {
      const k = String(c.front || '').toLowerCase().trim()
      if (!k || seen.has(k)) continue
      seen.add(k); cards.push({ front: c.front, back: c.back })
    }
  }
  if (cards.length < 3) return null
  return { id: `${themeId}::deck`, title: theme.short || theme.name, subjectId: theme.subjectId, themeId, color: theme.color, cards: cards.slice(0, 150) }
}

// Paquet agrégé pour TOUTE une matière (tous ses thèmes).
export function deckForSubject(subjectId, chapterIds = null) {
  const subj = getSubject(subjectId)
  if (!subj) return null
  const seen = new Set()
  const cards = []
  for (const th of subj.chapters || []) {
    if (chapterIds && !chapterIds.includes(th.id)) continue
    const d = deckForTheme(th.id)
    if (!d) continue
    for (const c of d.cards) {
      const k = String(c.front || '').toLowerCase().trim()
      if (!k || seen.has(k)) continue
      seen.add(k); cards.push(c)
    }
  }
  if (cards.length < 3) return null
  return { id: `${subjectId}::deck${chapterIds ? `::${[...chapterIds].sort().join('-')}` : ''}`, title: subj.name, subjectId, themeId: null, color: subj.color, cards: cards.slice(0, 400) }
}

// Une section a-t-elle déjà un encadré « Définitions clés » écrit à la main ?
// (pour ne pas en afficher un second, généré, juste en dessous).
function hasHandDefinitions(sec) {
  for (const b of sec.blocks || []) {
    if (b.t === 'p' && /d[ée]finitions?\s+cl[ée]s/i.test(stripMd(b.c || ''))) return true
    if (b.t === 'table' && (b.head || []).length === 2 && /terme|notion|mot/i.test(String((b.head || [])[0] || '')) && /d[ée]finition|sens/i.test(String((b.head || [])[1] || ''))) return true
  }
  return false
}

// Jusqu'à cinq définitions tirées uniquement de cette section de cours.
// skip = true si la section possède déjà son tableau de définitions.
// Tableau « Notions et définitions » écrit à la main à la fin d'un chapitre.
export function tableauDefinitionsFinal(sec) {
  // Dans un cours ludique, le tableau est juste avant le mini-défi final : on ignore ce défi.
  const blocks = (sec?.blocks || []).filter((x, i, tous) => !(x.t === 'defi' && i === tous.length - 1))
  const b = blocks[blocks.length - 1]
  if (b?.t !== 'table' || (b.head || []).length !== 2) return null
  return twoColKind(b.head) === 'def' ? b : null
}

export function sectionDefinitions(sec, themeId, subjectId, sectionIdx = 0, count = 5) {
  if (!sec) return { skip: true, defs: [] }
  if (hasHandDefinitions(sec)) {
    // Définitions écrites dans le cours : on les reprend (onglet « Définitions »).
    const fin = tableauDefinitionsFinal(sec)
    const defs = (fin?.rows || []).map((r) => ({ term: stripMd(String(r[0] || '')), def: stripMd(String(r[1] || '')) })).filter((d) => d.term && d.def)
    return { skip: true, defs }
  }
  const out = []
  const add = (term, def) => {
    const t = stripMd(String(term || '')).trim()
    const d = stripMd(String(def || '')).trim()
    if (!t || !d || t.length > 48 || out.length >= count || out.some((o) => memeNotion(o.term, t))) return
    out.push({ term: t, def: d })
  }
  // 1) Définitions propres à la section (les plus pertinentes). Une fiche de méthode ou une question n'en est pas une.
  if (sec.group === 'methode' || /\bm[ée]thode\b/i.test(sec.h || '')) return { skip: false, defs: [] }
  for (const p of sectionPairs(sec).defPairs) if (!/\?/.test(p.term + p.def)) add(p.term, p.def)
  return { skip: false, defs: out }
}

export function getThemeChapter(themeId, idx) {
  const theme = ALL_CHAPTERS[themeId]
  if (!theme) return null
  const chs = themeChapters(theme)
  return chs[Number(idx)] || null
}

// Construit le « Test du thème » : un mélange de QCM (auto-corrigés),
// de questions à rédiger (dérivées des flashcards) et de cas pratiques
// (dérivés des exemples travaillés du cours). Aucune saisie manuelle :
// tout est reconstruit à partir du contenu existant, pour toutes les matières.
export function buildThemeTest(themeId) {
  const theme = ALL_CHAPTERS[themeId]
  if (!theme) return { qcm: [], redac: [], cas: [] }
  const qcm = []
  const redac = [] // questions à rédiger : { prompt, answer, style }
  for (const g of theme.games || []) {
    if (g.type === 'qcm') {
      for (const q of g.questions) qcm.push(melangerPropositions({ ...q }))
    } else if (g.type === 'vraifaux') {
      for (const q of g.questions)
        qcm.push({ q: q.statement, choices: ['Vrai', 'Faux'], answer: q.answer ? 0 : 1, explain: q.explain })
    } else if (g.type === 'flashcard') {
      for (const c of g.cards) redac.push({ prompt: c.front, answer: c.back, style: 'def' })
    } else if (g.type === 'association') {
      for (const p of g.pairs) redac.push({ prompt: p.left, answer: p.right, style: 'def' })
    } else if (g.type === 'tri') {
      const labels = Object.fromEntries((g.categories || []).map((c) => [c.id, c.label]))
      for (const it of g.items || [])
        redac.push({ prompt: it.text, answer: labels[it.cat] || '', style: 'tri' })
    }
  }
  // Questions « développe ce sous-thème » : à partir de chaque section du
  // cours (intitulé → texte de la section comme corrigé). Garantit des
  // questions à rédiger pour TOUS les thèmes, même sans flashcards.
  const sectionRedac = []
  for (const sec of theme.cours || []) {
    const txt = sectionPlainText(sec)
    if (sec.h && txt.length > 40) sectionRedac.push({ prompt: sec.h, answer: txt, style: 'section' })
  }

  // Assemblage : on garantit quelques questions de développement, puis on
  // complète avec les définitions/classements, en évitant les doublons.
  const seen = new Set()
  const out = []
  const push = (r) => {
    const k = (r.prompt || '').toLowerCase().trim()
    if (!k || !r.answer || seen.has(k)) return
    seen.add(k)
    out.push(r)
  }
  sectionRedac.slice(0, 3).forEach(push)
  shuffle(redac).forEach(push)
  sectionRedac.slice(3).forEach(push)

  // Cas pratiques : l'énoncé d'un exemple sert de sujet, et les blocs qui le
  // suivent dans la section (règle, faits, analyse, conclusion) de corrigé.
  // Les blocs « Majeure », « Conclusion »… sont des étapes du corrigé, pas des sujets.
  const ETAPE_RE = /majeure|mineure|r[èe]gle|faits|application|conclusion|solution|corrig|analyse|m[ée]thode|retenir/i
  const cas = []
  for (const sec of theme.cours || []) {
    const blocks = sec.blocks || []
    blocks.forEach((b, j) => {
      if (b.t !== 'example' || !b.c || ETAPE_RE.test(b.h || '')) return
      const corrige = []
      for (const nb of blocks.slice(j + 1)) {
        if (nb.t === 'example' && !ETAPE_RE.test(nb.h || '')) break
        const txt = nb.t === 'example' ? nb.c : sectionPlainText({ blocks: [nb] })
        if (txt) corrige.push(nb.h ? `**${stripMd(nb.h)}** — ${txt}` : txt)
        if (corrige.length >= 4) break
      }
      const answer = corrige.join('\n\n')
      const prompt = stripMd(String(b.c).replace(/^\s*\*\*[^*]{1,30}[.:]\*\*\s*/, ''))
      if (answer.length >= 60 && prompt.length >= 20) cas.push({ prompt, answer })
    })
  }
  return {
    qcm: shuffle(qcm).slice(0, 8),
    redac: out.slice(0, 10),
    cas: cas.slice(0, 4),
  }
}

// Extrait un texte lisible (avec markdown) d'une section de cours, pour servir
// de corrigé à une question à rédiger. Gère le format « blocks » et l'ancien
// format « points ».
function sectionPlainText(sec) {
  const parts = []
  if (sec.blocks) {
    for (const b of sec.blocks) {
      if (b.t === 'p' || b.t === 'formula' || b.t === 'tip' || b.t === 'warning') parts.push(b.c)
      else if (b.t === 'list') parts.push(b.c.map((x) => '• ' + x).join('\n'))
      else if (b.t === 'table') {
        const head = (b.head || []).filter(Boolean).join(' · ')
        const rows = (b.rows || []).map((r) => '• ' + r.map(String).join(' — ')).join('\n')
        parts.push([head, rows].filter(Boolean).join('\n'))
      }
    }
  } else {
    if (sec.intro) parts.push(sec.intro)
    if (sec.points) parts.push(sec.points.map((x) => '• ' + x).join('\n'))
    if (sec.formula) parts.push(sec.formula)
  }
  return parts.join('\n')
}

// Mélange les propositions d'un QCM en recalant la bonne réponse. Les questions
// écrites à la main rangent la bonne réponse en premier : sans mélange, un duel
// se gagne en touchant toujours la première tuile. Une proposition qui renvoie
// aux autres (« toutes les réponses ci-dessus ») garde son rang.
const RENVOI_PROPOSITION = /ci-dessus|ci-dessous|toutes les (r[ée]ponses|propositions)|aucune des|les deux (premi|derni)/i
export function melangerPropositions(q) {
  if (!q || !Array.isArray(q.choices) || q.choices.length < 3 || !Number.isInteger(q.answer)) return q
  if (q.choices.some((c) => RENVOI_PROPOSITION.test(String(c)))) return q
  const ordre = shuffle(q.choices.map((_, k) => k))
  return { ...q, choices: ordre.map((k) => q.choices[k]), answer: ordre.indexOf(q.answer) }
}

// Construit le jeu de questions du Quiz noté d'un chapitre à partir de tous
// les items « qcm » et « vraifaux » présents dans ses mini-jeux.
export function buildQuiz(chapterId) {
  const c = ALL_CHAPTERS[chapterId]
  if (!c) return []
  const out = []
  for (const g of c.games || []) {
    if (g.type === 'qcm') {
      // Les deux joueurs d'un duel reçoivent les mêmes nombres.
      for (const q of g.questions) out.push(melangerPropositions(instancierQuestion({ ...q })))
    } else if (g.type === 'vraifaux') {
      for (const q of g.questions)
        out.push({
          q: q.statement,
          choices: ['Vrai', 'Faux'],
          answer: q.answer ? 0 : 1,
          explain: q.explain,
        })
    }
  }
  return shuffle(out).slice(0, 10)
}

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Recherche simple (chapitres + matières + intitulés de jeux/notions).
const sansAccents = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Pages de l'app qu'un élève cherche avec ses mots à lui (« date bac », « plan », « prix »…) : sans cette liste,
// la recherche ne connaît que les matières et les thèmes, et ces pages restent cachées dans le menu.
const PAGES_RECHERCHE = [
  { to: '/programme', label: 'Programme jusqu’au bac : les dates des épreuves', mots: 'dates epreuves bac examen calendrier convocation anticipees anticipee jour j compte a rebours planning' },
  { to: '/parcours', label: 'Mon parcours : mon plan semaine par semaine', mots: 'parcours plan planning semaine temps heures objectifs quoi reviser programme personnalise' },
  { to: '/scroll', label: 'Scroll : des cours et des exercices au hasard', mots: 'scroll hasard aleatoire tiktok vertical cartes flemme rapide telephone defiler swipe flashcards' },
  { to: '/seance', label: 'Ma séance du jour', mots: 'seance jour reviser rapide questions quotidien express' },
  { to: '/bac-blanc', label: 'Bac blanc : sujets et corrigés', mots: 'bac blanc sujet sujets corrige corriges annales pdf examen entrainement' },
  { to: '/grand-oral', label: 'Grand Oral : préparer l’épreuve', mots: 'grand oral epreuve jury projet orientation questions', niveau: 'terminale' },
  { to: '/sport-bac', label: 'Sport au bac : épreuve et référentiel', mots: 'sport eps epreuve ccf referentiel bareme notes' },
  { to: '/atelier-formules', label: 'Atelier de formules', mots: 'formule formules calcul calculs aide memoire' },
  { to: '/offres', label: 'Les offres : gratuit, Premium, Ultimate', mots: 'offre offres prix tarif abonnement abonner premium ultimate gratuit payant paiement' },
  { to: '/changer', label: 'Changer de niveau', mots: 'changer niveau premiere terminale specialite filiere' },
  { to: '/classement', label: 'Classement de la semaine', mots: 'classement ligue points classe amis rang' },
  { to: '/labo', label: 'Labo : des exercices par chapitre', mots: 'labo exercices chapitre niveau facile difficile bac epreuve qcm vrai faux' },
  { to: '/defi', label: 'Défi du jour', mots: 'defi jour quotidien recompense serie' },
  { to: '/vacances', label: 'Vacances : un programme de révision', mots: 'vacances programme ete toussaint noel hiver printemps' },
  { to: '/favoris', label: 'Mes favoris', mots: 'favoris favori etoile enregistres' },
  { to: '/methodo', label: 'Méthodologie', mots: 'methodologie methode methodo rediger apprendre organisation' },
  { to: '/mes-notes', label: 'Mes notes de classe', mots: 'notes note moyenne bulletin classe matiere' },
  { to: '/parametres', label: 'Paramètres : profil, photo, mot de passe', mots: 'parametres reglages profil photo mot de passe compte langue theme sombre notifications rappel supprimer deconnexion' },
  { to: '/boutique', label: 'Boutique', mots: 'boutique pieces acheter personnaliser couleurs avatar' },
  { to: '/badges', label: 'Mes badges', mots: 'badges badge recompenses trophees' },
  { to: '/fiches-photo', label: 'Fiche depuis une photo', mots: 'fiche fiches photo cours cahier scanner resume' },
  { to: '/classe', label: 'Ma classe : rejoindre avec un code', mots: 'classe code professeur prof rejoindre qcm devoirs' },
  { to: '/amis', label: 'Amis et duels', mots: 'amis ami duel duels code ajouter' },
  { to: '/parent', label: 'Espace parent', mots: 'parent parents suivi code' },
  { to: '/parcours-avenir', label: 'Parcours Avenir : mon orientation', mots: 'avenir orientation parcoursup etudes bts but metier apres bac' },
  { to: '/coach-ia', label: 'Coach IA', mots: 'coach ia intelligence artificielle aide question tuteur' },
  { to: '/etude-de-gestion', label: 'Étude de gestion', mots: 'etude gestion projet organisation sciences', niveau: 'premiere' },
  { to: '/excellence-economique', label: 'Prix de l’excellence économique', mots: 'prix excellence economique concours', niveau: 'terminale' },
  { to: '/faq', label: 'Questions fréquentes', mots: 'faq aide question questions aide probleme contact' },
]
// « 4 p » et « 4P » doivent se valoir ; chaque mot de la recherche doit se retrouver (dans n'importe quel ordre).
const motsDe = (q) => sansAccents(q).replace(/\b(\d)\s+([a-z])\b/g, '$1$2').split(/[\s,;]+/).filter((m) => m.length > 0)
// `idsMatieres` (facultatif) limite la recherche aux matières du niveau de l'élève.
export function search(query, idsMatieres = null) {
  const mots = motsDe(query.trim())
  if (!mots.length) return []
  const tous = (hay) => mots.every((m) => hay.includes(m))
  const res = []
  // Un outil réservé à un niveau n'est proposé qu'à ce niveau.
  const niveau = idsMatieres?.length ? (idsMatieres.some((id) => id.startsWith('p1-')) ? 'premiere' : 'terminale') : null
  for (const p of PAGES_RECHERCHE) {
    if (niveau && p.niveau && p.niveau !== niveau) continue
    if (tous(sansAccents(`${p.label} ${p.mots}`))) res.push({ type: 'page', id: p.to, to: p.to, label: p.label, sub: 'Page du site', color: '#c8a24e' })
  }
  for (const s of SUBJECTS) {
    if (idsMatieres && !idsMatieres.includes(s.id)) continue
    if (tous(sansAccents(`${s.name} ${s.short || ''} ${/sgn/.test(s.id) ? 'SGN' : ''}`)))
      res.push({ type: 'subject', id: s.id, label: s.name, sub: 'Matière', color: s.color })
    if (['langues','p1-langues'].includes(s.id)) continue
    for (const c of s.chapters) {
      const hay = sansAccents(`${c.name} ${c.short || ''} ${c.keywords || ''} ${s.name}`)
      if (tous(hay))
        res.push({
          type: 'chapter',
          id: c.id,
          subjectId: s.id,
          label: c.name,
          sub: s.name,
          color: s.color,
        })
    }
  }
  // Sections de cours des matières déjà chargées (« Maslow » trouve la section qui en parle, pas seulement le thème).
  for (const c of Object.values(ALL_CHAPTERS)) {
    if (res.length >= 12) break
    if (idsMatieres && !idsMatieres.includes(c.subjectId)) continue
    if (['langues', 'p1-langues'].includes(c.subjectId)) continue // leurs pages passent par le menu Langues
    ;(c.cours || []).forEach((sec, i) => {
      if (res.length >= 12 || !sec?.h) return
      const titre = stripMd(String(sec.h))
      if (tous(sansAccents(titre))) res.push({ type: 'section', id: `${c.id}::${i}`, themeId: c.id, idx: i, subjectId: c.subjectId, label: titre, sub: `${c.short || c.name} › chapitre`, color: c.color })
    })
  }
  return res.slice(0, 12)
}

// Activité transversale proposée au niveau du thème, jamais affectée arbitrairement à un chapitre.
export const casPratiquesDuTheme = themeId => CAS_PRATIQUES[themeId] || []
