// Les exercices d'un Labo et leurs niveaux : la liste unique d'où l'on tire les séances mélangées (« Commencer »).
// Un exercice = une question de QCM, une phrase à juger, un classement, un cas, une formule + ou −, ou une réponse à écrire.
// Les flashcards, l'escalier, le calcul guidé et l'épreuve n'en font pas partie : ils ont leur propre page.
// Quatre niveaux : 1 Facile (reconnaître), 2 Moyen (appliquer), 3 Difficile (raisonner, éviter les pièges), 4 Bac (comme à l'examen).
import { T } from '../localisation/phrase.js'
import { melanger } from './saisie.js'

export const NIVEAUX_EXO = [
  { n: 1, id: 'facile', nom: 'Facile', quoi: 'Reconnaître les notions du cours.' },
  { n: 2, id: 'moyen', nom: 'Moyen', quoi: 'Appliquer le cours, faire les calculs.' },
  { n: 3, id: 'difficile', nom: 'Difficile', quoi: 'Raisonner et éviter les pièges.' },
  { n: 4, id: 'bac', nom: 'Bac', quoi: 'Des questions écrites comme à l’examen.' },
]
export const nomNiveau = (n) => T(NIVEAUX_EXO.find((x) => x.n === n)?.nom || '')
export const TAILLES_SEANCE = [5, 10, 20]

// Type d'exercice → clé du contenu, niveau quand l'exercice n'en porte pas, consigne affichée à l'élève.
export const TYPES_EXO = {
  qcm: { cle: 'qcm', niveau: 2, nom: 'QCM', consigne: 'Choisis la bonne réponse. Il n’y en a qu’une.' },
  vf: { cle: 'vraiFaux', niveau: 1, nom: 'Vrai ou faux', consigne: 'Cette phrase est-elle vraie ou fausse ?' },
  saisie: { cle: 'saisie', niveau: 2, nom: 'Réponse à écrire', consigne: 'Écris ta réponse, puis touche « Vérifier ».' },
  classer: { cle: 'classer', niveau: 2, nom: 'Classer', consigne: 'Pour chaque élément, touche la bonne catégorie.' },
  pm: { cle: 'plusMoins', niveau: 2, nom: '+ ou −', consigne: 'Touche chaque élément pour choisir : + s’il s’ajoute, − s’il se retire, ✗ s’il n’est pas dans la formule.' },
  cas: { cle: 'cas', niveau: 3, nom: 'Cas', consigne: 'Lis la situation, puis réponds aux questions une par une.' },
}
// Part de bonnes réponses à partir de laquelle un exercice à plusieurs réponses (classer, cas, + ou −) est réussi.
export const SEUIL_EXO = 0.75

export const cleExo = (type, id) => `${type}:${id}`
const niveauValide = (n) => (Number.isInteger(n) && n >= 1 && n <= 4 ? n : null)

// Tous les exercices d'un contenu : [{ cle, type, id, niveau, item }].
export function listeExos(donnees) {
  const l = []
  for (const [type, t] of Object.entries(TYPES_EXO)) {
    for (const item of Array.isArray(donnees?.[t.cle]) ? donnees[t.cle] : []) l.push({ cle: cleExo(type, item.id), type, id: item.id, niveau: niveauValide(item.niveau) ?? t.niveau, item })
  }
  return l
}

// Avancement : { total, reussis, niveaux: [{ n, total, reussis }] } (niveaux sans exercice exclus). `fait` : { ok: [clés], rate: [clés] }.
export function avancement(exos, fait) {
  const ok = new Set(fait?.ok || [])
  const niveaux = NIVEAUX_EXO.map(({ n }) => {
    const l = exos.filter((e) => e.niveau === n)
    return { n, total: l.length, reussis: l.filter((e) => ok.has(e.cle)).length }
  }).filter((x) => x.total > 0)
  return { total: exos.length, reussis: niveaux.reduce((s, x) => s + x.reussis, 0), niveaux }
}

// Niveau conseillé : le premier dont moins de 7 exercices sur 10 sont réussis ; tout est réussi : le plus haut.
export const PASSAGE = 0.7
export function niveauConseille(av) {
  const a = av.niveaux
  return (a.find((x) => x.reussis < x.total * PASSAGE) || a[a.length - 1])?.n ?? null
}

// Une séance : d'abord les exercices jamais faits, puis les ratés, puis les réussis ; types alternés (jamais trois fois le même
// d'affilée tant qu'un autre type reste). Renvoie des exercices, sans doublon.
export function tirerSeance(exos, niveau, taille, fait, rng = Math.random) {
  const ok = new Set(fait?.ok || []), rate = new Set(fait?.rate || [])
  const rang = (e) => (ok.has(e.cle) ? 2 : rate.has(e.cle) ? 1 : 0)
  const pris = melanger(exos.filter((e) => e.niveau === niveau), rng).sort((a, b) => rang(a) - rang(b)).slice(0, taille)
  const suite = []
  const reste = melanger(pris, rng)
  while (reste.length) {
    const [a, b] = suite.slice(-2)
    const bloque = a && b && a.type === b.type ? a.type : null
    const k = Math.max(0, reste.findIndex((e) => e.type !== bloque))
    suite.push(reste.splice(k, 1)[0])
  }
  return suite
}

// ---------- Réponse à écrire ----------
// { id, question, reponse: nombre, unite?, tolerance? } ou { id, question, accepte: ['took', …] } ; indice, explication, section, niveau.
const aplatir = (t) => String(t ?? '').normalize('NFC').toLowerCase().replace(/[’‘`]/g, "'").replace(/[.!?;,\s]+$/g, '').replace(/\s+/g, ' ').trim()
const sansAccent = (t) => aplatir(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
// Hors langues, la ponctuation interne ne compte pas (« C.S.E. », « dommages-intérêts »), ni les mots déjà donnés par la
// question (« licenciement abusif » pour « Quel adjectif qualifie un licenciement… »).
const mots = (t, accents = false) => (accents ? aplatir(t) : sansAccent(t)).replace(/\b([a-z])\.(?=[a-z](?:\.|\b))/g, '$1').replace(/[^\p{L}\p{N}'\s]/gu, ' ').replace(/\b[ldnsc]'/g, ' ').split(/\s+/).filter(Boolean)
const PETITS = new Set(['l', 'd', 'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'et', 'est', 'c', 'ce', 'cet', 'cette', 'il', 'elle'])
function memesMots(question, reponse, saisie, accents) {
  const r = mots(reponse, accents), s = mots(saisie, accents)
  if (!r.length) return false
  const i = s.findIndex((_, k) => r.every((m, j) => s[k + j] === m))
  if (i < 0) return r.join('') === s.join('')
  const donnes = new Set(mots(question))
  return [...s.slice(0, i), ...s.slice(i + r.length)].every((m) => PETITS.has(m) || donnes.has(sansAccent(m)))
}
// Le nombre écrit par l'élève, avec ou sans unité (« 112 k€ », « 5 ans », « 30 milliards ») : seule une unité attendue ou
// nommée dans la question est acceptée, jamais une autre (« 900 % » pour des euros : 'unite', à corriger par l'élève, rien
// n'est compté faux). Sans unité attendue, « 4 % » vaut 0,04 et une probabilité peut s'écrire « 1/4 ».
export function nombreSaisi(item, saisie, lire) {
  const s = String(saisie ?? '')
  const demande = (r) => r.test(item.unite || '') || (!item.unite && r.test(item.question || ''))
  if (/%/.test(s) && !demande(/%/) && item.unite) return 'unite'
  if (/€|euro/i.test(s) && item.unite && !/€|euro/i.test(item.unite)) return 'unite'
  if (!item.unite && typeof item.reponse === 'number') {
    if (/%\s*$/.test(s) && !/\b(?:en|combien de|quel) %|pourcent/i.test(item.question || '')) { const n = lire(s); return Number.isFinite(n) ? n / 100 : n }
    const f = Math.abs(item.reponse) <= 1 && /^\s*(\d[\d\s]*)\/\s*(\d[\d\s]*)$/.exec(s)
    if (f) { const a = lire(f[1]), b = lire(f[2]); return b ? a / b : null }
  }
  if (/\d\s*\/\s*\d/.test(s)) return null // une division à terminer
  const m = /^(\s*[-−–+(]?\s*\d[\d\s\u00a0\u202f.,']*\)?)\s*(.*)$/s.exec(s)
  const reste = m && m[2].trim()
  if (!reste) return lire(saisie)
  const brut = (t) => sansAccent(t).replace(/\s/g, '')
  if (item.unite && brut(reste) === brut(item.unite)) return lire(m[1])
  if (lire(saisie) !== null) return lire(saisie)
  const connus = new Set([...mots(item.question), ...mots(item.unite)])
  return mots(reste).every((x) => PETITS.has(x) || connus.has(x) || connus.has(`${x}s`) || connus.has(x.replace(/s$/, ''))) ? lire(m[1]) : null
}
export const estNumerique = (item) => typeof item?.reponse === 'number'
// 'juste', 'accent' (juste à un accent près), 'faux'. `nombre` : la saisie déjà lue (lireNombre) pour une réponse chiffrée.
// `langue` : en langues, l'article fait partie de la réponse ; ailleurs « le bilan » vaut « bilan ».
export function corrigerSaisie(item, saisie, nombre, { langue = false } = {}) {
  if (estNumerique(item)) return Number.isFinite(nombre) && Math.abs(nombre - item.reponse) <= (item.tolerance ?? 0.01) + 1e-9 ? 'juste' : 'faux'
  const s = aplatir(saisie)
  if ((item.accepte || []).some((a) => aplatir(a) === s)) return 'juste'
  const sansArticle = (t) => aplatir(t).replace(/^(l'|d'|le |la |les |un |une |des |du |de la |de l')/, '')
  if (!langue && sansArticle(s) && (item.accepte || []).some((a) => sansArticle(a) === sansArticle(s))) return 'juste'
  if (!langue && (item.accepte || []).some((a) => memesMots(item.question, a, s, true))) return 'juste'
  if (!langue && (item.accepte || []).some((a) => memesMots(item.question, a, s, false))) return 'accent'
  return (item.accepte || []).some((a) => sansAccent(a) === sansAccent(s) || (!langue && sansAccent(sansArticle(a)) === sansAccent(sansArticle(s)))) ? 'accent' : 'faux'
}
