// Chapitres jouables : chaque thème de maths est découpé en chapitres (un par chapitre de cours).
// Un chapitre = une tranche de scènes consécutives de la mission du thème, avec son problème d'entreprise.
// Données : src/data/jeux-chapitres/<thème>.js = [{ titre, probleme, debut, fin }] (fin exclu : tranche de la mission, repli),
// complétées par src/data/jeux-chapitres/contenu/<thème>.<groupe>.js = { <n° du chapitre>: { scenes, notions, exercices } } (chapitre complet).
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

import c_p1_math_c1_0_3 from './jeux-chapitres/contenu/p1-math-c1.0-3.js'
import c_p1_math_c2_0_2 from './jeux-chapitres/contenu/p1-math-c2.0-2.js'
import c_p1_math_c3_0_2 from './jeux-chapitres/contenu/p1-math-c3.0-2.js'
import c_p1_math_c4_0_2 from './jeux-chapitres/contenu/p1-math-c4.0-2.js'
import c_p1_math_c6_0_2 from './jeux-chapitres/contenu/p1-math-c6.0-2.js'
import c_p1_math_c5_0_4 from './jeux-chapitres/contenu/p1-math-c5.0-4.js'
import c_p1_math_c7_0_2 from './jeux-chapitres/contenu/p1-math-c7.0-2.js'
import c_math_c8_0_2 from './jeux-chapitres/contenu/math-c8.0-2.js'
import c_math_c8_3_4 from './jeux-chapitres/contenu/math-c8.3-4.js'
import c_math_c6_0_3 from './jeux-chapitres/contenu/math-c6.0-3.js'
import c_math_c6_4_6 from './jeux-chapitres/contenu/math-c6.4-6.js'
import c_math_c5_0_2 from './jeux-chapitres/contenu/math-c5.0-2.js'
import c_math_c5_3_6 from './jeux-chapitres/contenu/math-c5.3-6.js'
import c_math_c4_0_1 from './jeux-chapitres/contenu/math-c4.0-1.js'
import c_math_c4_2_5 from './jeux-chapitres/contenu/math-c4.2-5.js'
import c_math_c3_0_0 from './jeux-chapitres/contenu/math-c3.0-0.js'
import c_math_c3_1_1 from './jeux-chapitres/contenu/math-c3.1-1.js'
import c_math_c3_2_2 from './jeux-chapitres/contenu/math-c3.2-2.js'
import c_math_c3_3_6 from './jeux-chapitres/contenu/math-c3.3-6.js'
import c_math_c3_7_7 from './jeux-chapitres/contenu/math-c3.7-7.js'
import c_math_c2_0_1 from './jeux-chapitres/contenu/math-c2.0-1.js'
import c_math_c2_2_6 from './jeux-chapitres/contenu/math-c2.2-6.js'
import c_math_c2_7_9 from './jeux-chapitres/contenu/math-c2.7-9.js'
import c_math_c1_0_2 from './jeux-chapitres/contenu/math-c1.0-2.js'
import c_math_c1_3_7 from './jeux-chapitres/contenu/math-c1.3-7.js'

const BASE = { 'p1-math-c1': p1_math_c1, 'p1-math-c2': p1_math_c2, 'p1-math-c3': p1_math_c3, 'p1-math-c4': p1_math_c4, 'p1-math-c5': p1_math_c5, 'p1-math-c6': p1_math_c6, 'p1-math-c7': p1_math_c7, 'math-c1': math_c1, 'math-c2': math_c2, 'math-c3': math_c3, 'math-c4': math_c4, 'math-c5': math_c5, 'math-c6': math_c6, 'math-c8': math_c8 }
const CONTENU = { 'p1-math-c1': [c_p1_math_c1_0_3], 'p1-math-c2': [c_p1_math_c2_0_2], 'p1-math-c3': [c_p1_math_c3_0_2], 'p1-math-c4': [c_p1_math_c4_0_2], 'p1-math-c6': [c_p1_math_c6_0_2], 'p1-math-c5': [c_p1_math_c5_0_4], 'p1-math-c7': [c_p1_math_c7_0_2], 'math-c8': [c_math_c8_0_2, c_math_c8_3_4], 'math-c6': [c_math_c6_0_3, c_math_c6_4_6], 'math-c5': [c_math_c5_0_2, c_math_c5_3_6], 'math-c4': [c_math_c4_0_1, c_math_c4_2_5], 'math-c3': [c_math_c3_0_0, c_math_c3_1_1, c_math_c3_2_2, c_math_c3_3_6, c_math_c3_7_7], 'math-c2': [c_math_c2_0_1, c_math_c2_2_6, c_math_c2_7_9], 'math-c1': [c_math_c1_0_2, c_math_c1_3_7] }

// Un chapitre = sa tranche (repli) + son contenu complet quand il existe.
export const CHAPITRES = Object.fromEntries(
  Object.entries(BASE)
    .filter(([, p]) => Array.isArray(p) && p.length)
    .map(([tid, p]) => {
      const extra = Object.assign({}, ...(CONTENU[tid] || []))
      return [tid, p.map((c, i) => (extra[i] ? { ...c, ...extra[i] } : c))]
    }),
)

// Tranche de scènes d'un chapitre (null si le chapitre n'existe pas).
export const partieDe = (tid, idx) => CHAPITRES[tid]?.[idx] ?? null
