import { describe, it, expect, beforeAll } from 'vitest'
import { chargerTout, ALL_CHAPTERS } from '../src/data/index.js'
import { CHAPITRES_PROGRAMME, PAR_MATIERE, chapitreProgrammeDe } from '../src/data/chapitresProgramme/index.js'

describe('chapitres du programme (un fichier par matière)', () => {
  beforeAll(async () => { await chargerTout() })
  it('chaque section de chaque thème déclaré est rangée dans un chapitre, une seule fois', () => {
    for (const [matiere, themes] of Object.entries(PAR_MATIERE)) {
      for (const [tid, groupes] of Object.entries(themes)) {
        expect(ALL_CHAPTERS[tid], `${matiere} : thème ${tid} inconnu`).toBeTruthy()
        expect(ALL_CHAPTERS[tid].subjectId, `${tid} rangé dans le fichier de la mauvaise matière`).toBe(matiere)
        const n = ALL_CHAPTERS[tid].cours.length
        const toutes = groupes.flatMap((g) => g.sections).sort((a, b) => a - b)
        expect(toutes, tid).toEqual(Array.from({ length: n }, (_, i) => i))
        for (const g of groupes) { expect(g.titre?.length, tid).toBeGreaterThan(5); expect(g.sections.length, tid).toBeGreaterThan(0) }
      }
    }
  })
  it('les trois thèmes de gestion-finance ont leurs chapitres, et l’agrégat réunit tous les fichiers', () => {
    expect(Object.keys(PAR_MATIERE['gestion-finance']).sort()).toEqual(['gf-t1', 'gf-t2', 'gf-t3'])
    expect(Object.keys(CHAPITRES_PROGRAMME).sort()).toEqual(Object.values(PAR_MATIERE).flatMap((t) => Object.keys(t)).sort())
  })
  it('chapitreProgrammeDe retrouve le chapitre d’une section', () => {
    expect(chapitreProgrammeDe('gf-t2', 8)).toMatchObject({ rang: 2, titre: expect.stringContaining('SIG') })
    expect(chapitreProgrammeDe('gf-t2', 99)).toBeNull()
    expect(chapitreProgrammeDe('inconnu', 0)).toBeNull()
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
