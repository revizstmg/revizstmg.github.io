// Ensembles de réels écrits en intervalles : lecture tolérante (]−∞;2]∪[5;+∞[, +inf, -inf, U, espaces, « ; » ou « , »),
// normalisation (réunion fusionnée, triée) et comparaison mathématique.
import { evaluer } from './expr.js'

const EPS = 1e-9
const egal = (a, b) => a === b || Math.abs(a - b) <= EPS * Math.max(1, Math.abs(a), Math.abs(b))

function nombre(t) {
  const s = t.replace(/^\+/, '')
  if (s === '∞') return Infinity
  if (s === '-∞') return -Infinity
  if (/^[+-]?\d+(?:[.,]\d+)?$/.test(t)) return parseFloat(t.replace(',', '.'))
  return evaluer(t)
}

function separer(dedans) {
  if (dedans.includes(';')) return dedans.split(';')
  const n = (dedans.match(/,/g) || []).length
  if (n === 1) return dedans.split(',')
  return [dedans]
}

// Lecture : renvoie { intervalles: [{ a, b, ao, bo }] } normalisé, ou null si la saisie n'est pas un ensemble lisible.
export function lireEnsemble(brut) {
  let s = String(brut ?? '').toLowerCase().replace(/[−–—]/g, '-').replace(/infini|infinity|inf/g, '∞').replace(/union/g, '∪').replace(/[\s  ]/g, '')
  if (!s) return null
  s = s.replace(/([\]\[)}])(?:u|ou)([\[\](\{])/g, '$1∪$2')
  if (s === '∅' || s === 'vide' || s === '{}') return { intervalles: [] }
  const intervalles = []
  for (const morceau of s.split('∪')) {
    let m
    if ((m = /^\{(.*)\}$/.exec(morceau))) {
      for (const e of separer(m[1])) { const v = nombre(e); if (v === null || !Number.isFinite(v)) return null; intervalles.push({ a: v, b: v, ao: false, bo: false }) }
    } else if ((m = /^([[\](])(.+)([[\])])$/.exec(morceau))) {
      const bornes = separer(m[2])
      if (bornes.length !== 2) return null
      const a = nombre(bornes[0])
      const b = nombre(bornes[1])
      if (a === null || b === null || Number.isNaN(a) || Number.isNaN(b) || a > b) return null
      intervalles.push({ a, b, ao: m[1] !== '[' || a === -Infinity, bo: m[3] !== ']' || b === Infinity })
    } else return null
  }
  return { intervalles: fusionner(intervalles) }
}

function fusionner(liste) {
  const l = liste.filter((i) => !(i.a === i.b && (i.ao || i.bo))).map((i) => ({ ...i })).sort((x, y) => x.a - y.a || (x.ao ? 1 : 0) - (y.ao ? 1 : 0))
  const sortie = []
  for (const i of l) {
    const d = sortie[sortie.length - 1]
    if (d && (i.a < d.b || (egal(i.a, d.b) && (!d.bo || !i.ao)))) {
      if (i.b > d.b || (egal(i.b, d.b) && !i.bo)) { d.b = i.b; d.bo = i.bo }
    } else sortie.push(i)
  }
  return sortie
}

export function memeEnsemble(x, y) {
  if (!x || !y || x.intervalles.length !== y.intervalles.length) return false
  return x.intervalles.every((i, k) => { const j = y.intervalles[k]; return egal(i.a, j.a) && egal(i.b, j.b) && i.ao === j.ao && i.bo === j.bo })
}

const fmt = (v) => (v === Infinity ? '+∞' : v === -Infinity ? '−∞' : String(v).replace('-', '−').replace('.', ','))
export function formaterEnsemble(e) {
  if (!e) return ''
  if (!e.intervalles.length) return '∅'
  return e.intervalles.map((i) => (i.a === i.b ? `{${fmt(i.a)}}` : `${i.ao ? ']' : '['}${fmt(i.a)} ; ${fmt(i.b)}${i.bo ? '[' : ']'}`)).join(' ∪ ')
}

// Les bornes d'un ensemble, avec leur côté : { cle, valeur }. Une borne infinie vaut ±∞ (toujours ouverte).
function bornes(e) {
  const r = []
  for (const i of e.intervalles) { r.push(`${i.a}|${i.ao}|g`); r.push(`${i.b}|${i.bo}|d`) }
  return r
}

// Part juste d'une réponse (0 à 1) : 1 si les ensembles sont égaux ; sinon bornes exactes retrouvées, moins les bornes en trop.
export function partEnsemble(eleve, attendu) {
  if (!eleve || !attendu) return 0
  if (memeEnsemble(eleve, attendu)) return 1
  const A = bornes(attendu)
  const E = bornes(eleve)
  if (!A.length) return 0
  const bons = E.filter((b) => A.includes(b)).length
  const trop = E.length - bons
  return Math.max(0, Math.min(0.75, (bons - trop * 0.5) / A.length))
}
