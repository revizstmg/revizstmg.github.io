import { beforeAll, describe, expect, it } from 'vitest'
import * as C from '../src/data/index.js'
import { buildDailyChallenge } from '../src/data/dailyChallenge.js'
import { THEME_INDEX } from '../src/data/study.js'
import { composerSeance } from '../src/data/seance.js'

beforeAll(async () => { await C.chargerTout() })

describe('défi du jour', () => {
  const track = { level: 'terminale-stmg', specialty: 'mercatique' }
  it('est stable pour la journée et fait la part belle à la spécialité', () => {
    const a = buildDailyChallenge(track, '2026-12-03')
    expect(a).toEqual(buildDailyChallenge(track, '2026-12-03'))
    const deSpecialite = a.filter((q) => THEME_INDEX[q.themeId]?.subjectId === 'mercatique')
    expect(deSpecialite.length).toBeGreaterThanOrEqual(3)
  })
})

describe('séance d’un élève neuf', () => {
  it('commence par un QCM, pas par une saisie au clavier', () => {
    const state = { chapters: {}, srs: {}, erreurs: [], xp: 0 }
    const etapes = composerSeance(state, { level: 'terminale-stmg', specialty: 'gestion-finance' }, '2026-12-03')
    const avancer = etapes.find((e) => e.id === 'avancer')
    expect(avancer).toBeTruthy()
    expect(avancer.game.type).toBe('qcm')
  })
})

describe('mot mélangé du Scroll', () => {
  it('regroupe une lettre et son accent en une seule pièce', () => {
    const decouper = (mot) => String(mot).normalize('NFC').toLowerCase().match(/\P{M}\p{M}*/gu) || []
    expect(decouper('thèse')).toHaveLength(5)
    expect(decouper('thèse')).toEqual(['t', 'h', 'è', 's', 'e'])
  })
})
