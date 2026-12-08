// Labo « Compréhension écrite » (langues) : logique pure, sans React. Le contrat des données est dans docs/LABO.md (section
// « Compréhension écrite »). Un Labo par langue (id lng-<l>-lecture), trois niveaux (A2, B1, B2), des textes et leurs questions.

export const NIVEAUX = ['A2', 'B1', 'B2']
export const PHRASE_NIVEAU = {
  A2: 'Phrases simples, mots du quotidien.',
  B1: 'Textes suivis : l’idée principale et les détails.',
  B2: 'Textes argumentés, sens implicite.',
}
export const NIVEAU_OK = 80 // % pour réussir un texte
export const MIN_TEXTES_MAITRISE = 4 // textes réussis pour maîtriser un niveau

// Langues proposées : nom, drapeau, sens d'écriture, thèmes « compréhension » du site (Terminale puis Première) et nombre de sections
// de ces thèmes (pour la carte « Exercices » du chapitre). L'allemand n'a pas de thème de compréhension : seule l'entrée du hub le propose.
export const LANGUES = {
  en: { nom: 'Anglais', drapeau: '🇬🇧', dir: 'ltr', themes: ['lng-en-comp'], sections: 3 },
  es: { nom: 'Espagnol', drapeau: '🇪🇸', dir: 'ltr', themes: ['lng-es-comp'], sections: 3 },
  de: { nom: 'Allemand', drapeau: '🇩🇪', dir: 'ltr', themes: [], sections: 0 },
  it: { nom: 'Italien', drapeau: '🇮🇹', dir: 'ltr', themes: ['lng-it-comp', 'lng-it-p1-comp'], sections: 2 },
  ar: { nom: 'Arabe', drapeau: '🇸🇦', dir: 'rtl', themes: ['lng-ar-comp', 'lng-ar-p1-comp'], sections: 2 },
}
export const CODES_LANGUES = Object.keys(LANGUES)

// Les fichiers de contenu (data/lng-<l>-lecture.json) sont chargés à la demande, un par langue.
const FICHIERS = import.meta.glob('./data/lng-*-lecture.json')

// Entrée de registre d'une langue : registre/langues-<l>.js contient `export default [entreeLecture('<l>')]`.
export function entreeLecture(l, surcharge = {}) {
  const lg = LANGUES[l]
  if (!lg) throw new Error(`Langue inconnue : ${l}`)
  const fichier = FICHIERS[`./data/lng-${l}-lecture.json`]
  return {
    id: `lng-${l}-lecture`,
    titre: `Labo : compréhension écrite, ${lg.nom.toLowerCase()}`,
    emoji: '📖',
    resume: 'Des textes à lire à ton niveau (A2, B1 ou B2), puis des questions pour vérifier ta compréhension.',
    matiere: 'langues',
    langue: l,
    theme: lg.themes[0],
    themes: lg.themes,
    sections: Array.from({ length: lg.sections }, (_, i) => i),
    chapitre: `Compréhension écrite · ${lg.nom}`,
    modules: ['lecture'],
    donnees: fichier || (() => Promise.reject(new Error('Contenu absent'))),
    cours: lg.themes.length ? [{ libelle: 'Voir le thème de compréhension', idx: 0 }] : [],
    ...surcharge,
  }
}

export const estLecture = (labo) => !!labo && Array.isArray(labo.modules) && labo.modules.includes('lecture')

// ---------- Texte, phrases, longueur ----------

const net = (t) => String(t ?? '').replace(/\s+/g, ' ').trim()
export const sansDiacritiques = (t) => String(t ?? '').normalize('NFC').replace(/[ً-ٰٟـ]/g, '')
const norme = (t) => sansDiacritiques(net(t)).toLowerCase()

export const nbMots = (texte) => (texte?.texte || []).join(' ').split(/\s+/).filter(Boolean).length

// Abréviations après lesquelles un point ne termine pas la phrase.
const ABREVIATIONS = new Set(['mr', 'mrs', 'ms', 'dr', 'st', 'prof', 'sr', 'sra', 'srta', 'dott', 'sig', 'sigg', 'hr', 'fr', 'nr', 'bzw', 'usw', 'etc', 'vs', 'no', 'núm', 'av', 'jr', 'inc', 'ltd', 'co', 'cf', 'dra', 'ing', 'avv', 'pag', 'tel', 'ca'])

// Phrases d'un texte : [{ i, p, debut, fin, texte }] (p = paragraphe, debut/fin = positions dans le paragraphe).
export function decouper(paragraphes) {
  const sortie = []
  ;(paragraphes || []).forEach((par, p) => {
    const s = String(par)
    const re = /[.!?؟…]+["'»”’)\]]*(?=\s|$)/g
    let debut = 0
    let m
    const clore = (fin) => {
      const brut = s.slice(debut, fin)
      const texte = brut.trim()
      if (texte) sortie.push({ i: sortie.length, p, debut: debut + (brut.length - brut.trimStart().length), fin: debut + brut.trimEnd().length, texte })
      debut = fin
    }
    while ((m = re.exec(s))) {
      const fin = m.index + m[0].length
      const avant = s.slice(debut, m.index)
      const mot = /([\p{L}\p{N}]+)$/u.exec(avant)?.[1] || ''
      const point = m[0][0] === '.' && m[0].length === 1
      // « Mr. », initiale (« J. »), ordinal allemand (« le 3. Mai ») : le point ne ferme pas la phrase.
      if (point && (ABREVIATIONS.has(mot.toLowerCase()) || /^\p{Lu}$/u.test(mot) || /^\d{1,2}$/.test(mot))) continue
      clore(fin)
    }
    if (s.slice(debut).trim()) clore(s.length)
  })
  return sortie
}

// Phrases du texte qui portent la justification (copiée du texte) : indices dans decouper(texte.texte). [] si introuvable.
export function phrasesJustes(texte, justification) {
  const phrases = decouper(texte.texte)
  const j = String(justification ?? '')
  if (!net(j)) return []
  for (let p = 0; p < texte.texte.length; p++) {
    const k = texte.texte[p].indexOf(j.trim())
    if (k < 0) continue
    const fin = k + j.trim().length
    const touchees = phrases.filter((s) => s.p === p && s.debut < fin && s.fin > k).map((s) => s.i)
    if (touchees.length) return touchees
  }
  const cible = norme(j)
  return phrases.filter((s) => { const n = norme(s.texte); return n.length >= 8 && (n.includes(cible) || cible.includes(n)) }).map((s) => s.i)
}

// Phrase(s) de « Revoir dans le texte » : la justification d'un vrai/faux, la phrase du mot d'un vocabulaire, le `passage` s'il est
// donné, les citations (« … ») de l'explication retrouvées dans le texte, sinon la phrase qui recoupe le mieux la bonne réponse.
export function passageDe(texte, q) {
  if (!q) return []
  const phrases = decouper(texte.texte)
  if (q.type === 'vf') return phrasesJustes(texte, q.justification)
  if (typeof q.passage === 'string' && q.passage.trim()) { const r = phrasesJustes(texte, q.passage); if (r.length) return r }
  if (q.type === 'vocab' && q.mot) {
    const m = norme(q.mot)
    const trouvees = phrases.filter((s) => norme(s.texte).includes(m)).map((s) => s.i)
    if (trouvees.length) return trouvees.slice(0, 1)
  }
  if (q.type === 'ordre') return []
  const citations = [...String(q.explication || '').matchAll(/«\s*([^»]{4,}?)\s*»|“([^”]{4,})”|"([^"]{4,})"/g)].map((m) => m[1] || m[2] || m[3])
  const vus = new Set()
  for (const c of citations) {
    const n = norme(c).replace(/[….]+$/, '')
    if (n.length < 4) continue
    for (const s of phrases) if (norme(s.texte).includes(n)) vus.add(s.i)
  }
  if (vus.size) return [...vus].slice(0, 3)
  // Repli : recoupement de mots (plus de trois lettres) avec la bonne réponse et la question.
  const mots = (t) => new Set(norme(t).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3))
  const bonne = Array.isArray(q.choix) ? q.choix[q.bonne] : ''
  const cible = mots(`${bonne} ${q.q || ''}`)
  let meilleur = null
  for (const s of phrases) {
    let n = 0
    for (const w of mots(s.texte)) if (cible.has(w)) n += 1
    if (n >= 2 && (!meilleur || n > meilleur.n)) meilleur = { i: s.i, n }
  }
  return meilleur ? [meilleur.i] : []
}

// ---------- Questions : identifiants, tirages ----------

// Les questions n'ont pas d'identifiant propre : `<id du texte>.<rang à partir de 1>`.
export const idQuestion = (texte, rang) => `${texte.id}.${rang + 1}`

export const TYPES_QUESTION = ['qcm', 'vf', 'vocab', 'inference', 'ordre']
export const aChoix = (q) => q?.type === 'qcm' || q?.type === 'vocab' || q?.type === 'inference'

// Tous les textes d'un Labo : [{ niveau, texte }] dans l'ordre A2, B1, B2.
export function lesTextes(donnees) {
  return NIVEAUX.flatMap((niveau) => (donnees?.niveaux?.[niveau] || []).map((texte) => ({ niveau, texte })))
}
export const textesDuNiveau = (donnees, niveau) => donnees?.niveaux?.[niveau] || []

// Toutes les questions : [{ id, niveau, texte, rang, question }] (pour la banque « À revoir »).
export function toutesLesQuestions(donnees) {
  return lesTextes(donnees).flatMap(({ niveau, texte }) => (texte.questions || []).map((question, rang) => ({ id: idQuestion(texte, rang), niveau, texte, rang, question })))
}
export function trouverQuestion(donnees, id) {
  return toutesLesQuestions(donnees).find((x) => x.id === id) || null
}

const melanger = (liste, rng = Math.random) => {
  const a = [...liste]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const memeOrdre = (a, b) => a.length === b.length && a.every((x, i) => x === b[i])

// Phrases proposées pour justifier un vrai/faux : la bonne et trois autres du texte (les plus proches de l'affirmation d'abord).
export function candidatsJustification(texte, q, rng = Math.random) {
  const phrases = decouper(texte.texte)
  const justes = phrasesJustes(texte, q.justification)
  if (!justes.length) return []
  const mots = (t) => new Set(norme(t).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3))
  const cible = mots(q.affirmation)
  const autres = phrases
    .filter((s) => !justes.includes(s.i) && s.texte.split(/\s+/).length >= 4)
    .map((s) => ({ i: s.i, n: [...mots(s.texte)].filter((w) => cible.has(w)).length, h: rng() }))
    .sort((a, b) => b.n - a.n || a.h - b.h)
    .slice(0, 6)
  const pris = melanger(autres, rng).slice(0, 3).map((x) => x.i)
  return melanger([justes[0], ...pris], rng)
}

// Plan d'un texte tiré une fois pour toutes (et gardé dans la reprise) : pour chaque question, l'ordre d'affichage des choix,
// les phrases candidates d'un vrai/faux, ou l'ordre de départ (mélangé, jamais l'ordre juste) d'une remise en ordre.
export function planDuTexte(texte, rng = Math.random) {
  return (texte.questions || []).map((q) => {
    if (aChoix(q)) return { ordre: melanger(q.choix.map((_, k) => k), rng) }
    if (q.type === 'vf') return { cands: candidatsJustification(texte, q, rng) }
    if (q.type === 'ordre') {
      const juste = q.elements.map((_, k) => k)
      let m = melanger(juste, rng)
      for (let essai = 0; essai < 20 && memeOrdre(m, juste); essai++) m = melanger(juste, rng)
      if (memeOrdre(m, juste)) m = [...juste.slice(1), juste[0]]
      return { depart: m }
    }
    return {}
  })
}
export const planValide = (texte, plan) => Array.isArray(plan) && plan.length === (texte.questions || []).length && plan.every((p, i) => {
  const q = texte.questions[i]
  const permutation = (a, n) => Array.isArray(a) && a.length === n && [...a].sort((x, y) => x - y).every((v, k) => v === k)
  if (aChoix(q)) return permutation(p?.ordre, q.choix.length)
  if (q.type === 'ordre') return permutation(p?.depart, q.elements.length)
  if (q.type === 'vf') return Array.isArray(p?.cands)
  return true
})

// Résultat d'une réponse : { fini, juste }. `rep` dépend du type : qcm/vocab/inference { k } ; vf { v, j } (v : vrai/faux répondu,
// j : phrase choisie) ; ordre { ordre, verifie }. Un vrai/faux est juste si la valeur ET la phrase justificative sont justes.
export function evaluer(texte, q, rep) {
  if (!q || !rep) return { fini: false, juste: null }
  if (aChoix(q)) return Number.isInteger(rep.k) ? { fini: true, juste: rep.k === q.bonne } : { fini: false, juste: null }
  if (q.type === 'vf') {
    if (typeof rep.v !== 'boolean') return { fini: false, juste: null }
    if (rep.v !== q.vrai) return { fini: true, juste: false }
    if (!Number.isInteger(rep.j)) return { fini: false, juste: null }
    return { fini: true, juste: phrasesJustes(texte, q.justification).includes(rep.j) }
  }
  if (q.type === 'ordre') {
    if (!rep.verifie || !Array.isArray(rep.ordre)) return { fini: false, juste: null }
    return { fini: true, juste: rep.ordre.every((x, pos) => x === pos) }
  }
  return { fini: false, juste: null }
}

// Une reprise enregistrée n'est reprise que si le texte et son plan existent encore tels quels.
export function reprendreLecture(donnees, r) {
  if (!r || typeof r !== 'object') return null
  const trouve = lesTextes(donnees).find((x) => x.texte.id === r.texteId && x.niveau === r.niveau)
  if (!trouve || !planValide(trouve.texte, r.plan)) return null
  const total = trouve.texte.questions.length
  const i = Number(r.i)
  if (!Number.isInteger(i) || i < 0 || i >= total) return null
  const rang = (id) => Number.isInteger(id) && id >= 0
  const ratees = Array.isArray(r.ratees) ? r.ratees.filter((x) => rang(x) && x < total) : []
  return { niveau: r.niveau, texteId: r.texteId, plan: r.plan, i, rep: r.rep && typeof r.rep === 'object' ? r.rep : null, score: Math.max(0, Math.min(total, Number(r.score) || 0)), ratees }
}

// Texte suivant à proposer : le premier non réussi après celui-ci dans le niveau, sinon le premier non réussi, sinon le suivant.
export function texteSuivant(donnees, niveau, texteId, reussi) {
  const liste = textesDuNiveau(donnees, niveau)
  const i = liste.findIndex((t) => t.id === texteId)
  const apres = liste.slice(i + 1).find((t) => !reussi(t.id))
  if (apres) return apres
  const avant = liste.find((t, k) => k !== i && !reussi(t.id))
  if (avant) return avant
  return null
}

export const niveauSuperieur = (niveau) => NIVEAUX[NIVEAUX.indexOf(niveau) + 1] || null
