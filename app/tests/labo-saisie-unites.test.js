import { describe, expect, it, test } from 'vitest'
import { lireNombre } from '../src/labo/saisie.js'
import { nombreSaisi } from '../src/labo/exercices.js'
import { instancier } from '../src/data/jeuModeles.js'
import { CHAPITRES } from '../src/data/jeuChapitres.js'
import { calculsDuChapitre, niveauCalcul } from '../src/labo/auto.js'

const lire = (v) => lireNombre(v)
describe('réponse chiffrée du Labo', () => {
  const proba = { question: 'Calcule P(A ∩ B).', reponse: 0.04 }
  it('une probabilité s’écrit en décimal, en % ou en fraction', () => {
    expect(nombreSaisi(proba, '4 %', lire)).toBeCloseTo(0.04, 9)
    expect(nombreSaisi(proba, ',04', lire)).toBe(0.04)
    expect(nombreSaisi({ question: 'P(B) ?', reponse: 0.25 }, '1/4', lire)).toBe(0.25)
    expect(nombreSaisi({ question: 'P(B) ?', reponse: 0.25 }, '1/0', lire)).toBe(null)
    expect(nombreSaisi({ question: 'Calcule 12 ÷ 4.', reponse: 3 }, '12/4', lire)).toBe(null)
    expect(nombreSaisi({ question: 'Quel est le taux, en % ?', reponse: 5 }, '5 %', lire)).toBe(5)
  })
  it('une autre unité que celle attendue est signalée, sans compter faux', () => {
    expect(nombreSaisi({ question: 'Prix HT ?', reponse: 900, unite: '€' }, '900 %', lire)).toBe('unite')
    expect(nombreSaisi({ question: 'Taux ?', reponse: 12, unite: '%' }, '12 €', lire)).toBe('unite')
    expect(nombreSaisi({ question: 'Taux ?', reponse: 12, unite: '%' }, '12 %', lire)).toBe(12)
    expect(nombreSaisi({ question: 'Prix ?', reponse: 900, unite: '€' }, '900 euros', lire)).toBe(900)
  })
})

const modeles = Object.entries(CHAPITRES).flatMap(([t, cs]) => cs.flatMap((c, i) => (c.notions || []).flatMap((n) => (n.modeles || []).map((m) => [`${t}.${i}`, m]))))
test('Python : aucun nombre à la française dans un programme', () => {
  const programmes = modeles.filter(([, m]) => /^(Programme : |def )/.test(m.question))
  expect(programmes.length).toBeGreaterThan(20)
  for (const [, m] of programmes) for (let i = 0; i < 10; i++) {
    const q = instancier(m, 'lea').question, code = q.slice(0, q.indexOf('. '))
    expect(code).not.toMatch(/\d[\u00a0\u202f ]\d{3}|\d,\d/)
  }
})
test('clients abonnés et en retard : jamais plus que les abonnés ou les retards', () => {
  const m = modeles.find(([, x]) => /sont abonnés et en retard/.test(x.question))[1]
  for (let i = 0; i < 60; i++) {
    const [, a, b, c] = instancier(m, 'lea').question.match(/clients, (\d+) sont abonnés \(A\), (\d+) paient en retard \(R\) et (\d+) /).map(Number)
    expect(c).toBeLessThanOrEqual(Math.min(a, b))
  }
})
test('niveaux : un pourcentage simple est facile, un logarithme ne l’est pas', async () => {
  expect(niveauCalcul({ question: 'Combien font {t} % de {a} € ?', reponse: '{a}*{t}/100' })).toBe(1)
  expect(niveauCalcul({ question: 'Résous {a}ˣ = {b}.', reponse: '{n}' })).toBe(2)
  const c = CHAPITRES['math-c8'][3]
  const l = await calculsDuChapitre('math-c8', c.titre, 3)
  expect(new Set(l.map((x) => x.niveau)).size).toBeGreaterThan(1)
})
test('un même modèle de calcul ne revient pas d’un chapitre à l’autre du thème', async () => {
  const vus = new Map()
  for (const [i, c] of CHAPITRES['math-c2'].entries()) for (const x of await calculsDuChapitre('math-c2', c.titre, i)) {
    expect(vus.has(x.question) && vus.get(x.question) !== i, x.question).toBe(false)
    vus.set(x.question, i)
  }
})
