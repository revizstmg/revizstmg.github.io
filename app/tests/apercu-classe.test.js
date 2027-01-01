import { describe, it, expect } from 'vitest'
import { apercuClasse } from '../src/data/apercuClasse.js'
import { derniereVisite, ilYA, visitesRecentes } from '../src/admin.js'

const T = Date.parse('2026-12-10T12:00:00Z')
const e = (device_id, courses_week, active_day = '') => ({ device_id, role: 'eleve', courses_week, active_day })
const base = { members: [e('moi', 2, 'J'), e('b', 5), { device_id: 'p', role: 'prof', courses_week: 9 }], quizzes: [], wall: [], duels: [], faits: {} }
const lire = (d, o) => apercuClasse({ ...base, ...d }, { moi: 'moi', prof: false, jour: 'J', maintenant: T, ...o })

describe('accueil de la classe', () => {
  it('compte ce qui reste à faire, échéance la plus proche d’abord', () => {
    const quizzes = [{ id: 1, status: 'approved' }, { id: 2, status: 'approved', due_at: '2026-12-12T00:00:00Z' }, { id: 3, status: 'proposed' }, { id: 4, status: 'approved' }]
    expect(lire({ quizzes, faits: { 4: {} } }).aFaire.map((q) => q.id)).toEqual([2, 1])
    expect(lire({ quizzes }, { prof: true }).aValider).toBe(1)
  })
  it('ignore mes propres défis et les défis finis', () => {
    expect(lire({ duels: [{ id: 1, status: 'open', challenger_device: 'moi' }, { id: 2, status: 'open', challenger_device: 'b' }, { id: 3, status: 'done', challenger_device: 'b' }] }).aRelever.map((d) => d.id)).toEqual([2])
  })
  it('place et objectif sans compter le professeur', () => {
    const a = lire({}, { objectif: 14 })
    expect(a.place).toEqual({ n: 2, total: 2 }); expect(a.objectif).toBe(50); expect(a.actifs).toBe(1)
    expect(lire({ members: [e('moi', 0), e('b', 5)] }).place).toBeNull()
  })
  it('une liste en panne ne devient jamais un zéro', () => {
    const a = lire({ members: null, quizzes: null, wall: null, duels: null, faits: null }, { objectif: 10 })
    for (const k of ['aFaire', 'aRelever', 'publies', 'sansReponse', 'eleves', 'place', 'objectif']) expect(a[k], k).toBeNull()
  })
})

describe('connexions récentes', () => {
  it('garde la date la plus récente des deux', () => {
    expect(derniereVisite({ maj: '2026-12-01T00:00:00Z', connexion: '2026-12-05T00:00:00Z' })).toBe('2026-12-05T00:00:00Z')
    expect(derniereVisite({ maj: null, connexion: null })).toBeNull()
  })
  it('range par jour de Paris, du plus récent au plus ancien', () => {
    const c = (id, maj) => ({ id, maj })
    // 23 h 30 UTC le 9 = 0 h 30 le 10 à Paris : c'est aujourd'hui.
    const g = visitesRecentes([c('vieux', '2026-09-01T10:00:00Z'), c('hier', '2026-12-09T10:00:00Z'), c('nuit', '2026-12-09T23:30:00Z'), c('matin', '2026-12-10T08:00:00Z'), c('jamais', null)], T)
    expect(g.map((x) => [x.titre, x.comptes.map((y) => y.id)])).toEqual([['Aujourd’hui', ['matin', 'nuit']], ['Hier', ['hier']], ['Plus ancien', ['vieux']]])
  })
  it('durée écoulée lisible', () => {
    expect([1, 12, 180, 1500, 4400].map((m) => ilYA(new Date(T - m * 60000), T))).toEqual(['à l’instant', 'il y a 12 min', 'il y a 3 h', 'il y a 1 jour', 'il y a 3 jours'])
  })
})
