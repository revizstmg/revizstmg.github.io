import { describe, it, expect } from 'vitest'
import { fusionLabo } from '../src/labo/sync.js'
import { mergeProgress } from '../src/progression.js'

const a = { xp: 120, badges: { b1: true }, meilleurs: { m: 7 }, jours: ['2026-12-20', '2026-12-21'], dernier: { jour: '2026-12-21', labo: 'x' }, taille: 10,
  labos: { droit: { modules: { m1: { meilleur: 7, parties: 2 } }, derniere: '2026-12-21', exos: { total: 100, ok: ['a', 'b'], rate: ['c'], niveau: 'facile' } } } }
const b = { xp: 90, badges: { b2: true }, meilleurs: { m: 9 }, jours: ['2026-12-21', '2026-12-22'], dernier: { jour: '2026-12-22', labo: 'y' }, taille: 20,
  labos: { droit: { modules: { m1: { meilleur: 9, parties: 1 } }, derniere: '2026-12-22', exos: { total: 100, ok: ['c'], rate: ['a', 'd'], niveau: 'bac' } } } }

describe('Labo sur plusieurs appareils', () => {
  it('garde le meilleur des deux appareils, sans rien perdre', () => {
    const f = fusionLabo(a, b)
    expect(f.xp).toBe(120)
    expect(f.badges).toEqual({ b1: true, b2: true })
    expect(f.meilleurs.m).toBe(9)
    expect(f.jours).toEqual(['2026-12-20', '2026-12-21', '2026-12-22'])
    expect(f.dernier.labo).toBe('y')
    expect(f.labos.droit.modules.m1).toMatchObject({ meilleur: 9, parties: 2 })
    expect(f.labos.droit.exos.ok.sort()).toEqual(['a', 'b', 'c'])
    expect(f.labos.droit.exos.rate).toEqual(['d'])
  })
  it('fusionner deux fois ne change rien, et une copie vide n’efface rien', () => {
    const f = fusionLabo(a, b)
    expect(fusionLabo(f, b)).toEqual(f)
    expect(fusionLabo(null, a)).toEqual(a)
    expect(fusionLabo(a, null)).toEqual(a)
  })
})

describe('remise à zéro', () => {
  const base = { account: { id: 'u' }, chapters: { c1: { best: 80 } }, badges: ['x'], srs: {}, missions: {}, history: {}, owned: ['theme'], streak: { count: 5, last: '2026-12-20' }, weekly: { week: null, done: [] }, dailyChallenge: {}, xp: 0, coins: 0, labo: a }
  const vide = { ...base, chapters: {}, badges: [], owned: [], streak: { count: 0, last: null }, labo: null, _sync: { v: 1, rev: 1, champs: { raz: 1000 } } }
  it('la copie plus ancienne d’un autre appareil ne ressuscite pas ce qui a été effacé', () => {
    for (const f of [mergeProgress(vide, base), mergeProgress(base, vide)]) {
      expect(f.chapters).toEqual({})
      expect(f.badges).toEqual([])
      expect(f.labo).toBe(null)
      expect(f._sync.champs.raz).toBe(1000)
    }
  })
  it('ce qui est refait après la remise à zéro est gardé', () => {
    const apres = { ...vide, chapters: { c2: { best: 60 } } }
    expect(Object.keys(mergeProgress(apres, vide).chapters)).toEqual(['c2'])
  })
})
