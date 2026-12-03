import { describe, it, expect, beforeAll } from 'vitest'
import { chargerTout, ALL_CHAPTERS } from '../src/data/index.js'
import { etapesDuCours } from '../src/components/Course.jsx'
import { aPasAPas } from '../src/data/pasapas.js'

describe('mode pas à pas', () => {
  beforeAll(async () => { await chargerTout() })
  it('réservé à la gestion-finance pour l’instant', () => {
    expect(aPasAPas('gestion-finance')).toBe(true)
    expect(aPasAPas('maths')).toBe(false)
  })
  it('chaque chapitre de gestion-finance est découpé en étapes courtes qui couvrent tout le cours', () => {
    const themes = Object.values(ALL_CHAPTERS).filter((t) => t.subjectId === 'gestion-finance')
    expect(themes.length).toBeGreaterThan(0)
    for (const t of themes) for (const sec of t.cours) {
      const etapes = etapesDuCours(sec)
      expect(etapes.length, `${t.id} · ${sec.h}`).toBeGreaterThan(0)
      expect(etapes.flat().length, `${t.id} · ${sec.h}`).toBe(sec.blocks.length)
      for (const e of etapes) expect(e.length, `${t.id} · ${sec.h}`).toBeLessThanOrEqual(4)
    }
  })
})
