// Courbes de l'épreuve : définie par une fonction (texte JS-safe, voir expr.js) OU par une liste de points reliés par des segments.
// Le moteur calcule la fenêtre, les graduations et la valeur de la courbe en tout x ; le dessin est dans Courbe.jsx.
import { compiler } from './expr.js'

const cache = new Map()
function fonctionDe(c) {
  if (typeof c.fonction !== 'string') return null
  if (!cache.has(c.fonction)) cache.set(c.fonction, compiler(c.fonction))
  return cache.get(c.fonction)
}

// y de la courbe en x (NaN hors du domaine).
export function valeurCourbe(c, x) {
  const f = fonctionDe(c)
  if (f) { const v = f(x); return Number.isFinite(v) ? v : NaN }
  const p = [...(c.points || [])].sort((u, v) => u[0] - v[0])
  if (!p.length || x < p[0][0] - 1e-9 || x > p[p.length - 1][0] + 1e-9) return NaN
  for (let i = 0; i < p.length - 1; i++) {
    if (x <= p[i + 1][0] + 1e-9) {
      const [x0, y0] = p[i]
      const [x1, y1] = p[i + 1]
      return x1 === x0 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    }
  }
  return p[p.length - 1][1]
}

// Un pas « rond » (1, 2, 5 × 10ⁿ) pour environ `cible` graduations.
export function pasRond(etendue, cible = 6) {
  const brut = Math.abs(etendue) / cible || 1
  const p = 10 ** Math.floor(Math.log10(brut))
  const r = brut / p
  return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p
}

// Fenêtre complète d'une courbe : xmin, xmax, ymin, ymax, pasX, pasY (valeurs données, ou calculées sur la courbe).
export function fenetre(c) {
  const xmin = Number.isFinite(c.xmin) ? c.xmin : Math.min(...(c.points || [[0, 0]]).map((p) => p[0]))
  const xmax = Number.isFinite(c.xmax) ? c.xmax : Math.max(...(c.points || [[1, 0]]).map((p) => p[0]))
  let ymin = c.ymin
  let ymax = c.ymax
  if (!Number.isFinite(ymin) || !Number.isFinite(ymax)) {
    const ys = []
    for (let i = 0; i <= 100; i++) { const v = valeurCourbe(c, xmin + ((xmax - xmin) * i) / 100); if (Number.isFinite(v)) ys.push(v) }
    const lo = Math.min(0, ...ys)
    const hi = Math.max(0, ...ys)
    const marge = (hi - lo || 1) * 0.08
    if (!Number.isFinite(ymin)) ymin = lo - marge
    if (!Number.isFinite(ymax)) ymax = hi + marge
  }
  const pasX = Number.isFinite(c.pasX) && c.pasX > 0 ? c.pasX : pasRond(xmax - xmin)
  const pasY = Number.isFinite(c.pasY) && c.pasY > 0 ? c.pasY : pasRond(ymax - ymin)
  return { xmin, xmax, ymin, ymax, pasX, pasY }
}

// Graduations de xmin à xmax (multiples du pas).
export function graduations(min, max, pas) {
  const r = []
  const d = Math.ceil(min / pas - 1e-9)
  for (let k = d; k * pas <= max + 1e-9 && r.length < 60; k++) r.push(Math.round(k * pas * 1e9) / 1e9 + 0)
  return r
}

export const arrondi = (v, n = 2) => Math.round(v * 10 ** n) / 10 ** n
