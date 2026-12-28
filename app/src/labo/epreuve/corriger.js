// Correction des réponses d'une épreuve, question par question. Chaque correcteur renvoie
// { points, max, statut: 'juste' | 'partiel' | 'faux' | 'vide', eleve, attendu, detail? } (texte lisible pour l'écran de correction).
// Les points partiels sont arrondis au quart de point.
import { T } from '../../localisation/phrase.js'
import { lireNombre, fmtNombre } from '../saisie.js'
import { evaluer } from './expr.js'
import { lireEnsemble, formaterEnsemble, partEnsemble, memeEnsemble } from './ensembles.js'
import { valeurCourbe } from './courbe.js'

export const TYPES = ['nombre', 'texte', 'intervalle', 'tableauSignes', 'point', 'lectureGraphique', 'tableau', 'ecriture', 'ordre', 'qcm', 'vf']
export const TYPES_GUIDE = ['qcm', 'vf'] // absents du mode « Conditions réelles »
export const pointsDe = (q) => (Number.isFinite(q.points) && q.points > 0 ? q.points : 1)
const quart = (v) => Math.round(v * 4) / 4
const vide = (s) => s === undefined || s === null || String(s).trim() === ''

// Lecture d'un nombre saisi : nombre, fraction « 3/4 », calcul « 2*(3+1) », format « 1 200,5 » ou « 1.200,5 ».
export function lireValeur(brut, { entier = false } = {}) {
  if (typeof brut === 'number') return Number.isFinite(brut) ? brut : null
  const t = String(brut ?? '').trim()
  if (!t) return null
  const direct = lireNombre(t, { entier })
  if (direct !== null) return direct
  const sansUnite = t.replace(/(?:euros?|€|%|points?)\s*$/i, '')
  const v = /[\d)x]/.test(sansUnite) && /[+\-*/^×÷·()−]/.test(sansUnite) ? evaluer(sansUnite) : null
  return Number.isFinite(v) ? v : null
}

const fmtV = (v) => (Number.isFinite(v) ? fmtNombre(v, Number.isInteger(v) ? 0 : Math.min(4, (String(Math.abs(v)).split('.')[1] || '').length)) : '')

// Normalisation d'un texte libre : minuscules, sans accents ni ponctuation.
export const normaliserTexte = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim()
const contient = (texte, mot) => { const m = normaliserTexte(mot); return !!m && (` ${texte} `.includes(` ${m} `) || (m.length >= 5 && texte.includes(m))) }

function resultat(max, part, extra) {
  const p = Math.max(0, Math.min(1, part))
  const points = quart(max * p)
  return { max, points, statut: p >= 0.999 ? 'juste' : points > 0 ? 'partiel' : 'faux', ...extra }
}
const sansReponse = (max, attendu) => ({ max, points: 0, statut: 'vide', eleve: '', attendu })

function corrigerNombre(q, rep) {
  const max = pointsDe(q)
  const attendu = `${q.label || ''} ${typeof q.reponse === 'number' ? fmtV(q.reponse) : q.reponse}${q.unite ? ` ${q.unite}` : ''}`.trim()
  if (vide(rep)) return sansReponse(max, attendu)
  // Unité finale tolérée : celle de la question (« litres »), « unités » ou « unité » (« 2 682 litres »).
  const sansUnite = typeof rep === 'string' ? rep.replace(/\s*(?:unit[ée]s?|[a-zµ]{2,12})\s*$/i, (m) => (q.unite && normaliserTexte(m).startsWith(normaliserTexte(q.unite).slice(0, 4)) ? '' : /unit[ée]/i.test(m) ? '' : m)) : rep
  const v = lireValeur(sansUnite, { entier: q.entier || q.unite === '€' })
  const cible = typeof q.reponse === 'number' ? q.reponse : lireValeur(q.reponse)
  const tol = Number.isFinite(q.tolerance) ? q.tolerance : 0
  const eleve = String(rep).trim()
  const ok = (a, b, t = tol) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= t + 1e-9 + 1e-9 * Math.abs(b)
  if (ok(v, cible)) return resultat(max, 1, { eleve, attendu })
  for (const p of q.partiel || []) if (ok(v, p.valeur, p.tolerance ?? tol)) return resultat(max, p.part ?? 0.5, { eleve, attendu, detail: p.message })
  return resultat(max, 0, { eleve, attendu })
}

// Réponse courte : `groupes` = liste de groupes de synonymes ; chaque groupe doit apparaître (au moins un de ses mots) dans la saisie.
function corrigerTexte(q, rep) {
  const max = pointsDe(q)
  const groupes = Array.isArray(q.groupes) ? q.groupes.map((g) => (Array.isArray(g) ? g : [g])) : [q.acceptees || []]
  const attendu = q.reponse || groupes.map((g) => g[0]).join(' + ')
  if (vide(rep)) return sansReponse(max, attendu)
  const t = normaliserTexte(rep)
  // `refuses` : formulations qui annulent la réponse (« pas faisable »), même si un mot accepté est présent ; « ^non » = seulement en début de réponse.
  // « pas du tout faisable », « pas vraiment rentable » : une négation suivie d'un mot de renfort annule aussi la réponse.
  const nie = q.refuses && groupes.flat().some((m) => new RegExp(`\\b(?:pas|aucunement|nullement)(?: (?:du tout|vraiment|reellement|totalement|encore|assez|suffisamment|etre|financierement|economiquement|a priori))* ${m}\\b`).test(t))
  if (nie || (q.refuses || []).some((m) => (m[0] === '^' ? `${t} `.startsWith(`${m.slice(1)} `) : contient(t, m)))) return resultat(max, 0, { eleve: String(rep).trim(), attendu })
  const trouves = groupes.filter((g) => g.some((m) => contient(t, m))).length
  return resultat(max, groupes.length ? trouves / groupes.length : 0, { eleve: String(rep).trim(), attendu })
}

function corrigerIntervalle(q, rep) {
  const max = pointsDe(q)
  const attendu = `${q.label || ''} ${formaterEnsemble(lireEnsemble(q.reponse))}`.trim()
  if (vide(rep)) return sansReponse(max, attendu)
  const e = lireEnsemble(rep)
  const a = lireEnsemble(q.reponse)
  if (!e) return resultat(max, 0, { eleve: String(rep).trim(), attendu, detail: T('Écriture non reconnue.') })
  return resultat(max, memeEnsemble(e, a) ? 1 : partEnsemble(e, a), { eleve: formaterEnsemble(e), attendu })
}

// Tableau de signes : q.valeurs (en-tête de x), q.lignes [{ nom, signes: [attendu par case], fixes? }]. Cases : valeur, intervalle, valeur…
export const signeLisible = (s) => ({ '-': '−', '+': '+', '0': '0', '|': '‖', '': '' })[s] ?? s
export const nbCasesSignes = (q) => Math.max(0, 2 * (q.valeurs || []).length - 1)
const normSigne = (s) => (s === '−' || s === '–' ? '-' : s === '‖' || s === '||' ? '|' : s || '')
function corrigerSignes(q, rep) {
  const lignes = q.lignes || []
  let total = 0
  let bons = 0
  let remplies = 0
  const cases = lignes.map((l, r) => l.signes.map((att, c) => {
    const fixe = (l.fixes || []).includes(c) || normSigne(att) === ''
    const donne = fixe ? normSigne(att) : normSigne(rep?.[r]?.[c])
    const bon = donne === normSigne(att)
    if (!fixe) { total += 1; if (bon) bons += 1; if (donne) remplies += 1 }
    return { fixe, donne, attendu: normSigne(att), bon }
  }))
  const max = pointsDe(q)
  if (!remplies) return { ...sansReponse(max, T('Tableau de signes')), cases }
  return resultat(max, total ? bons / total : 0, { eleve: T('{v0} case{v1} juste{v2} sur {v3}', bons, bons > 1 ? 's' : '', bons > 1 ? 's' : '', total), attendu: T('Tableau complet'), cases })
}

// Lecture graphique : q.courbe, q.point { x, y, tolerance? } (facultatif), q.champs [{ label, reponse, tolerance?, groupes? }].
function corrigerLecture(q, rep) {
  const max = pointsDe(q)
  const champs = q.champs || []
  const parts = []
  const details = []
  let rempli = false
  if (q.point) {
    const tx = q.point.tolerance?.x ?? q.point.tolerance ?? 0.5
    const ty = q.point.tolerance?.y ?? q.point.tolerance ?? 1
    const p = rep?.p
    if (p) rempli = true
    const bon = !!p && Math.abs(p[0] - q.point.x) <= tx + 1e-9 && Math.abs(p[1] - q.point.y) <= ty + 1e-9
    parts.push(bon ? 1 : 0)
    details.push({ label: 'Point', eleve: p ? `(${fmtV(p[0])} ; ${fmtV(p[1])})` : '', attendu: `(${fmtV(q.point.x)} ; ${fmtV(q.point.y)})`, bon })
  }
  champs.forEach((ch, i) => {
    const saisie = rep?.c?.[i]
    if (!vide(saisie)) rempli = true
    const r = ch.groupes || ch.acceptees ? corrigerTexte({ ...ch, points: 1 }, saisie) : corrigerNombre({ ...ch, points: 1 }, saisie)
    parts.push(r.points)
    details.push({ label: ch.label, eleve: String(saisie ?? '').trim(), attendu: r.attendu.replace(ch.label || '', '').trim() || r.attendu, bon: r.statut === 'juste' })
  })
  const attendu = details.map((d) => `${d.label} ${d.attendu}`.trim()).join(' ; ')
  if (!rempli) return { ...sansReponse(max, attendu), details }
  return resultat(max, parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0, { eleve: details.map((d) => `${d.label} ${d.eleve || '—'}`.trim()).join(' ; '), attendu, details })
}

// Tableau à compléter : q.colonnes (en-têtes), q.lignes [{ entete, cellules: [valeur donnée | { reponse, tolerance? }] }].
function corrigerTableau(q, rep) {
  const max = pointsDe(q)
  let total = 0
  let bons = 0
  let remplies = 0
  const cases = (q.lignes || []).map((l, r) => (l.cellules || []).map((cel, c) => {
    if (!(cel && typeof cel === 'object' && 'reponse' in cel)) return { fixe: true, donne: String(cel ?? ''), bon: true }
    total += 1
    const saisie = rep?.[r]?.[c]
    if (!vide(saisie)) remplies += 1
    const res = typeof cel.reponse === 'number' || lireValeur(cel.reponse) !== null ? corrigerNombre({ reponse: cel.reponse, tolerance: cel.tolerance, points: 1 }, saisie) : corrigerTexte({ acceptees: [String(cel.reponse)], points: 1 }, saisie)
    const bon = res.statut === 'juste'
    if (bon) bons += 1
    return { fixe: false, donne: String(saisie ?? '').trim(), attendu: String(cel.reponse), bon }
  }))
  if (!remplies) return { ...sansReponse(max, T('Tableau complet')), cases }
  return resultat(max, total ? bons / total : 0, { eleve: T('{v0} case{v1} juste{v2} sur {v3}', bons, bons > 1 ? 's' : '', bons > 1 ? 's' : '', total), attendu: T('Tableau complet'), cases })
}

// Écritures comptables : q.lignes [{ compte, debit?, credit? }] (comptes = numéros). Une ligne juste = bon compte, bon sens, bon montant.
function corrigerEcriture(q, rep) {
  const max = pointsDe(q)
  const att = q.lignes || []
  const lignes = (rep || []).map((l) => ({ compte: String(l.c || '').trim(), debit: lireValeur(l.d), credit: lireValeur(l.k) })).filter((l) => l.compte || l.debit || l.credit)
  const montantOk = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= (q.tolerance ?? 0.5)
  const libres = [...lignes]
  let somme = 0
  const resultats = att.map((a) => {
    const i = libres.findIndex((l) => l.compte === String(a.compte) && montantOk(a.debit ? l.debit : l.credit, a.debit || a.credit) && !(a.debit ? l.credit : l.debit))
    if (i >= 0) { libres.splice(i, 1); somme += 1; return { ...a, etat: 'juste' } }
    const j = libres.findIndex((l) => l.compte === String(a.compte))
    if (j >= 0) { libres.splice(j, 1); somme += 0.5; return { ...a, etat: 'partiel' } }
    return { ...a, etat: 'faux' }
  })
  const attendu = att.map((a) => `${a.compte} ${a.debit ? T('débit {v0}', fmtV(a.debit)) : T('crédit {v0}', fmtV(a.credit))}`).join(' ; ')
  if (!lignes.length) return { ...sansReponse(max, attendu), lignesAttendues: resultats }
  const part = Math.max(0, somme - 0.5 * libres.length) / (att.length || 1)
  const eleve = lignes.map((l) => `${l.compte || '?'} ${l.debit ? T('débit {v0}', fmtV(l.debit)) : l.credit ? T('crédit {v0}', fmtV(l.credit)) : ''}`.trim()).join(' ; ')
  return resultat(max, part, { eleve, attendu, lignesAttendues: resultats })
}

function corrigerOrdre(q, rep) {
  const max = pointsDe(q)
  const n = (q.elements || []).length
  const attendu = (q.elements || []).map((e, i) => `${i + 1}. ${e}`).join(' ; ')
  if (!Array.isArray(rep) || rep.length !== n) return sansReponse(max, attendu)
  const bons = rep.filter((k, pos) => k === pos).length
  return resultat(max, bons === n ? 1 : (bons / n) * 0.75, { eleve: rep.map((k, i) => `${i + 1}. ${q.elements[k]}`).join(' ; '), attendu })
}

function corrigerQcm(q, rep) {
  const max = pointsDe(q)
  const attendu = q.choix[q.bonne]
  if (rep === undefined || rep === null) return sansReponse(max, attendu)
  return resultat(max, rep === q.bonne ? 1 : 0, { eleve: q.choix[rep] ?? '', attendu })
}
function corrigerVf(q, rep) {
  const max = pointsDe(q)
  const attendu = q.vrai ? T('Vrai') : T('Faux')
  if (rep === undefined || rep === null) return sansReponse(max, attendu)
  return resultat(max, rep === q.vrai ? 1 : 0, { eleve: rep ? T('Vrai') : T('Faux'), attendu })
}

// Variante QCM d'une question typée (mode guidé) : `q.qcm = { choix, bonne }` ; la réponse est { qcm: indice }.
export function corrigerQuestion(q, rep) {
  if (rep && typeof rep === 'object' && !Array.isArray(rep) && 'qcm' in rep && q.qcm) return { ...corrigerQcm({ ...q.qcm, points: q.points }, rep.qcm), variante: true }
  switch (q.type) {
    case 'nombre': return corrigerNombre(q, rep)
    case 'texte': return corrigerTexte(q, rep)
    case 'intervalle': return corrigerIntervalle(q, rep)
    case 'tableauSignes': return corrigerSignes(q, rep)
    case 'point': case 'lectureGraphique': return corrigerLecture(q, rep)
    case 'tableau': return corrigerTableau(q, rep)
    case 'ecriture': return corrigerEcriture(q, rep)
    case 'ordre': return corrigerOrdre(q, rep)
    case 'qcm': return corrigerQcm(q, rep)
    case 'vf': return corrigerVf(q, rep)
    default: return sansReponse(pointsDe(q), '')
  }
}

// La question a-t-elle reçu une réponse (pour le compteur « n/13 répondues » et l'avertissement avant de rendre) ?
export function estRepondue(q, rep) {
  if (rep === undefined || rep === null) return false
  if (typeof rep === 'object' && !Array.isArray(rep) && 'qcm' in rep) return rep.qcm !== null && rep.qcm !== undefined
  switch (q.type) {
    case 'nombre': case 'texte': case 'intervalle': return !vide(rep)
    case 'tableauSignes': return Array.isArray(rep) && rep.some((l) => Array.isArray(l) && l.some((c) => c))
    case 'point': case 'lectureGraphique': return !!rep.p || Object.values(rep.c || {}).some((v) => !vide(v))
    case 'tableau': return Array.isArray(rep) && rep.some((l) => Array.isArray(l) && l.some((c) => !vide(c)))
    case 'ecriture': return Array.isArray(rep) && rep.some((l) => l && (l.c || !vide(l.d) || !vide(l.k)))
    case 'ordre': return Array.isArray(rep)
    case 'qcm': return Number.isInteger(rep)
    case 'vf': return typeof rep === 'boolean'
    default: return false
  }
}

export { valeurCourbe }
