// Évaluation sûre d'une expression (jamais d'eval) : nombres à la française, + − × ÷ ^, parenthèses, multiplication implicite
// (3(x+2), 2x), variable x, quelques fonctions (sqrt, abs, ln, exp). Sert aux courbes (fonction: "20x-180") et aux réponses
// numériques saisies comme calcul ("3/4", "(2+3)*4").
const FONCTIONS = { sqrt: Math.sqrt, racine: Math.sqrt, abs: Math.abs, ln: Math.log, exp: Math.exp }

function jetons(src) {
  const s = String(src ?? '').toLowerCase().replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[\s  ]/g, '').replace(/\*\*/g, '^')
  const liste = []
  let i = 0
  while (i < s.length) {
    const c = s[i]
    let m
    if ((m = /^(\d+(?:[.,]\d+)?|[.,]\d+)/.exec(s.slice(i)))) { liste.push({ t: 'n', v: parseFloat(m[1].replace(',', '.')) }); i += m[1].length } else if ((m = /^(sqrt|racine|abs|ln|exp)/.exec(s.slice(i)))) { liste.push({ t: 'f', v: m[1] }); i += m[1].length } else if (c === 'x') { liste.push({ t: 'x' }); i++ } else if ('+-*/^()'.includes(c)) { liste.push({ t: c }); i++ } else return null
  }
  return liste
}

// Renvoie une fonction (x) => nombre, ou null si l'expression est illisible.
export function compiler(src) {
  const J = jetons(src)
  if (!J || !J.length) return null
  let p = 0
  const peek = () => J[p]?.t
  const somme = () => {
    let a = produit()
    while (peek() === '+' || peek() === '-') { const op = J[p++].t; const b = produit(); a = ((fa, fb, o) => (x) => (o === '+' ? fa(x) + fb(x) : fa(x) - fb(x)))(a, b, op) }
    return a
  }
  const debutFacteur = () => ['n', 'x', '(', 'f'].includes(peek())
  const produit = () => {
    let a = facteur()
    while (peek() === '*' || peek() === '/' || debutFacteur()) {
      let op = '*'
      if (peek() === '*' || peek() === '/') op = J[p++].t
      const b = facteur()
      a = ((fa, fb, o) => (x) => (o === '*' ? fa(x) * fb(x) : fa(x) / fb(x)))(a, b, op)
    }
    return a
  }
  const facteur = () => {
    if (peek() === '-') { p++; const a = facteur(); return (x) => -a(x) }
    if (peek() === '+') { p++; return facteur() }
    return puissance()
  }
  const puissance = () => {
    const base = atome()
    if (peek() === '^') { p++; const e = facteur(); return (x) => base(x) ** e(x) }
    return base
  }
  const atome = () => {
    const j = J[p]
    if (!j) throw new Error('fin')
    if (j.t === 'n') { p++; return () => j.v }
    if (j.t === 'x') { p++; return (x) => x }
    if (j.t === 'f') { p++; if (peek() !== '(') throw new Error('f'); const a = atome(); const fn = FONCTIONS[j.v]; return (x) => fn(a(x)) }
    if (j.t === '(') { p++; const a = somme(); if (peek() !== ')') throw new Error(')'); p++; return a }
    throw new Error('jeton')
  }
  try {
    const f = somme()
    if (p !== J.length) return null
    return f
  } catch { return null }
}

// Valeur d'une expression sans variable ("3/4", "2+3"), ou null.
export function evaluer(src) {
  const f = compiler(src)
  if (!f) return null
  const v = f(0)
  return Number.isFinite(v) ? v : null
}
