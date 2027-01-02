import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { addDays, srsUpdate } from '../src/data/srs.js'
import { dailyPlan, objectifsDuJour } from '../src/data/study.js'
import { LIMITE_EXOS_GRATUIT } from '../src/data/acces.js'
import { EXERCICES_POUR_MAITRISER } from '../src/data/index.js'

beforeEach(() => {
  const m = new Map()
  vi.stubGlobal('localStorage', { getItem: (k) => m.get(k) || null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) })
})
afterEach(() => vi.unstubAllGlobals())

test('plusieurs exercices le même jour ne comptent que pour une révision', () => {
  const j = '2027-01-04'
  let s = null
  for (let i = 0; i < 5; i++) s = srsUpdate(s, 100, j)
  expect(s).toMatchObject({ reps: 1, interval: 2, due: addDays(j, 2) })
  // Le lendemain, on repart bien de cet état ; quatre échecs le même soir ne coûtent qu'une fois.
  const avant = s.ease
  let k = s
  for (let i = 0; i < 4; i++) k = srsUpdate(k, 0, addDays(j, 2))
  expect(k).toMatchObject({ reps: 0, interval: 1 })
  expect(k.ease).toBeCloseTo(avant - 0.2, 5)
  // Un raté puis deux réussis : la moyenne du jour décide.
  const m = [20, 100, 100].reduce((p, pct) => srsUpdate(p, pct, j), null)
  expect(m.score).toBe(73)
  expect(m.reps).toBe(1)
})

test('objectifs du jour : un objectif réussi reste dans la liste, coché', () => {
  const track = { level: 'terminale-stmg', specialty: 'gestion-finance' }
  const state = { account: { id: 'a' }, chapters: {}, srs: {} }
  const avant = objectifsDuJour(state, track, '2027-01-04')
  const id = avant[0].themeId
  const apres = { ...state, chapters: { [id]: { games: { x: 100 }, quiz: 100 } }, srs: { [id]: { last: '2027-01-04', due: '2027-01-06' } } }
  expect(dailyPlan(apres, track, '2027-01-04').map((t) => t.themeId)).not.toContain(id)
  const liste = objectifsDuJour(apres, track, '2027-01-04')
  expect(liste.map((t) => t.themeId)).toEqual(avant.map((t) => t.themeId))
  expect(liste.map((t) => t.done)).toEqual([true, false, false, false])
  expect(objectifsDuJour(apres, track, '2027-01-05').map((t) => t.themeId)).not.toContain(id)
})

test('un chapitre est maîtrisable avec les exercices de l’offre gratuite', () => {
  expect(EXERCICES_POUR_MAITRISER).toBeLessThanOrEqual(LIMITE_EXOS_GRATUIT)
})
