import { describe, it, expect, beforeAll } from 'vitest'
import { chargerTout, ALL_CHAPTERS } from '../src/data/index.js'
import { CHAPITRES_PROGRAMME } from '../src/data/chapitresProgramme.js'

describe('chapitres du programme de gestion-finance', () => {
  beforeAll(async () => { await chargerTout() })
  it('chaque section de chaque thème est rangée dans un chapitre, une seule fois', () => {
    for (const [tid, groupes] of Object.entries(CHAPITRES_PROGRAMME)) {
      const n = ALL_CHAPTERS[tid].cours.length
      const toutes = groupes.flatMap((g) => g.sections).sort((a, b) => a - b)
      expect(toutes, tid).toEqual(Array.from({ length: n }, (_, i) => i))
    }
  })
  it('les trois thèmes de gestion-finance ont leurs chapitres', () => {
    expect(Object.keys(CHAPITRES_PROGRAMME).sort()).toEqual(['gf-t1', 'gf-t2', 'gf-t3'])
  })
})

describe('toutes les matières listent tous leurs thèmes', () => {
  it('chaque thème chargé appartient à la liste des thèmes de sa matière (rien d’orphelin)', async () => {
    const { SUBJECTS } = await import('../src/data/index.js')
    await chargerTout()
    const orphelins = []
    for (const t of Object.values(ALL_CHAPTERS)) {
      const m = SUBJECTS.find((s) => s.id === t.subjectId)
      if (!m || !m.chapters.some((c) => c.id === t.id)) orphelins.push(t.id)
    }
    expect(orphelins).toEqual([])
  })
})
