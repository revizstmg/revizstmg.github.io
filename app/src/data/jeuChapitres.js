// Chapitres jouables : chaque thème de maths est découpé en chapitres (un par chapitre de cours).
// Un chapitre = une tranche de scènes consécutives de la mission du thème, avec son problème d'entreprise.
// Données : src/data/jeux-chapitres/<thème>.js = [{ titre, probleme, debut, fin }] (fin exclu).
import math_c1 from './jeux-chapitres/math-c1.js'
import math_c2 from './jeux-chapitres/math-c2.js'
import math_c3 from './jeux-chapitres/math-c3.js'
import math_c4 from './jeux-chapitres/math-c4.js'
import math_c5 from './jeux-chapitres/math-c5.js'
import math_c6 from './jeux-chapitres/math-c6.js'
import math_c8 from './jeux-chapitres/math-c8.js'
import p1_math_c1 from './jeux-chapitres/p1-math-c1.js'
import p1_math_c2 from './jeux-chapitres/p1-math-c2.js'
import p1_math_c3 from './jeux-chapitres/p1-math-c3.js'
import p1_math_c4 from './jeux-chapitres/p1-math-c4.js'
import p1_math_c5 from './jeux-chapitres/p1-math-c5.js'
import p1_math_c6 from './jeux-chapitres/p1-math-c6.js'
import p1_math_c7 from './jeux-chapitres/p1-math-c7.js'

const TOUS = { 'math-c1': math_c1, 'math-c2': math_c2, 'math-c3': math_c3, 'math-c4': math_c4, 'math-c5': math_c5, 'math-c6': math_c6, 'math-c8': math_c8, 'p1-math-c1': p1_math_c1, 'p1-math-c2': p1_math_c2, 'p1-math-c3': p1_math_c3, 'p1-math-c4': p1_math_c4, 'p1-math-c5': p1_math_c5, 'p1-math-c6': p1_math_c6, 'p1-math-c7': p1_math_c7 }
export const CHAPITRES = Object.fromEntries(Object.entries(TOUS).filter(([, p]) => Array.isArray(p) && p.length))

// Tranche de scènes d'un chapitre (null si le chapitre n'existe pas).
export const partieDe = (tid, idx) => CHAPITRES[tid]?.[idx] ?? null
