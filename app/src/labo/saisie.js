// Outils communs du Labo : nombres (lecture tolérante des saisies, affichage à la française),
// hasard reproductible pour les tests et gabarits de phrases.

// Hasard à graine (mulberry32) : les tests rejouent les mêmes entreprises.
export function creerRng(graine = 1) {
  let a = graine >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Mélange de Fisher-Yates sur une copie.
export function melanger(liste, rng = Math.random) {
  const a = [...liste]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const ESPACE_INSECABLE = ' '

// 1 234 567 ou 12,5 (virgule décimale, espace insécable pour les milliers, vrai signe moins).
export function fmtNombre(n, decimales = 0) {
  const v = Number(n)
  if (!Number.isFinite(v)) return ''
  const texte = Math.abs(v).toFixed(decimales)
  const [entier, frac] = texte.split('.')
  const groupes = entier.replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE_INSECABLE)
  const nul = Number(texte) === 0
  return `${v < 0 && !nul ? '−' : ''}${groupes}${frac ? ',' + frac : ''}`
}
export const fmtEuro = (n) => `${fmtNombre(n)}${ESPACE_INSECABLE}€`
export const fmtTaux = (n) => `${fmtNombre(n, 1)}${ESPACE_INSECABLE}%`

// Lecture tolérante d'une saisie : espaces (même insécables), « € », « % », virgule ou point,
// signe moins typographique. Renvoie un nombre, ou null si ce n'est pas un nombre.
// Avec { entier: true }, un point suivi de 3 chiffres est un séparateur de milliers (1.234 = 1234).
export function lireNombre(brut, { entier = false } = {}) {
  if (typeof brut === 'number') return Number.isFinite(brut) ? brut : null
  let s = String(brut ?? '').toLowerCase()
  s = s.replace(/[−–—]/g, '-')
  s = s.replace(/euros?|eur|points?|pts?|pt|%|€/g, '')
  s = s.replace(/[\s   ']/g, '')
  if (!s) return null
  let signe = 1
  if (/^\(.*\)$/.test(s)) { signe = -1; s = s.slice(1, -1) }
  if (s[0] === '+' || s[0] === '-') { if (s[0] === '-') signe = -signe; s = s.slice(1) }
  if (!s || !/^[\d.,]+$/.test(s)) return null
  const virgules = (s.match(/,/g) || []).length
  const points = (s.match(/\./g) || []).length
  if (virgules && points) {
    // Le dernier séparateur est la virgule décimale ; l'autre sépare les milliers.
    const decimal = s.lastIndexOf(',') > s.lastIndexOf('.') ? ',' : '.'
    const milliers = decimal === ',' ? '.' : ','
    s = s.split(milliers).join('').replace(decimal, '.')
  } else if (virgules) {
    if (virgules > 1) s = s.split(',').join('')
    else s = s.replace(',', '.')
  } else if (points > 1) {
    if (!/^\d{1,3}(\.\d{3})+$/.test(s)) return null
    s = s.split('.').join('')
  } else if (points === 1 && entier && /^\d{1,3}\.\d{3}$/.test(s)) {
    s = s.replace('.', '')
  }
  if (!/^(\d+(\.\d+)?|\.\d+)$/.test(s)) return null // « ,25 » vaut 0,25
  const n = Number(s)
  return Number.isFinite(n) ? signe * n : null
}

// Tolérance de correction : ±1 € pour un montant, ±0,05 point pour un taux.
export const tolerance = (unite) => (unite === '%' ? 0.05 : 1)
export const estJuste = (valeur, attendu, unite = '€', tol = tolerance(unite)) =>
  Number.isFinite(valeur) && Math.abs(valeur - attendu) <= tol + 1e-9

// Remplace {nom} par sa valeur dans un gabarit (les noms inconnus restent tels quels).
export const remplir = (gabarit, valeurs) =>
  String(gabarit).replace(/\{(\w+)\}/g, (m, k) => (k in valeurs ? valeurs[k] : m))
