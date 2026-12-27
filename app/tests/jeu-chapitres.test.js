import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'
import { JEUX } from '../src/data/jeuMaths.js'
import { CHAPITRES } from '../src/data/jeuChapitres.js'

// Les chapitres du jeu = les chapitres du cours (mêmes titres, même nombre) : l'élève retrouve ce qu'il voit dans le cours.
const sections = (tid) => {
  const f = tid.startsWith('p1-') ? 'p1-maths' : 'maths'
  const d = JSON.parse(readFileSync(new URL(`../content/${f}/cours-ludiques.json`, import.meta.url), 'utf8'))
  const v = d[tid]
  const plus = f === 'maths' ? JSON.parse(readFileSync(new URL('../content/maths/complements.json', import.meta.url), 'utf8'))[tid] || [] : []
  return [...(Array.isArray(v) ? v : v.sections), ...plus].map((x) => x.h)
}

describe('jeu de maths : chapitres jouables', () => {
  it('chaque thème est découpé en chapitres', () => {
    expect(Object.keys(CHAPITRES).sort()).toEqual(Object.keys(JEUX).sort())
  })
  for (const [tid, parties] of Object.entries(CHAPITRES)) {
    describe(tid, () => {
      const scenes = JEUX[tid].scenes
      it('les tranches couvrent toutes les scènes, dans l’ordre, sans trou ni chevauchement', () => {
        if (parties.every((p) => p.scenes)) return // chapitres complets : plus de tranche
        expect(parties.length).toBeGreaterThanOrEqual(3)
        expect(parties.length).toBeLessThanOrEqual(10)
        expect(parties[0].debut).toBe(0)
        expect(parties.at(-1).fin).toBe(scenes.length)
        for (let i = 0; i < parties.length - 1; i++) expect(parties[i].fin, `tranche ${i}`).toBe(parties[i + 1].debut)
      })
      it('couvre tous les chapitres du cours, avec leurs titres exacts', () => {
        expect(parties.map((p) => p.titre).sort()).toEqual(sections(tid).sort())
      })
      it('chaque chapitre a un titre, un problème et au moins une question', () => {
        for (const [i, p] of parties.entries()) {
          expect(p.titre && p.probleme, `chapitre ${i}`).toBeTruthy()
          expect(p.probleme.split(/\s+/).length, `problème ${i}`).toBeGreaterThanOrEqual(3)
          if (p.scenes) continue // chapitre complet : voir jeu-chapitres-contenu.test.js
          const t = scenes.slice(p.debut, p.fin)
          expect(t.length, `tranche ${i}`).toBeGreaterThanOrEqual(2)
          expect(t.some((s) => s.type !== 'dialogue'), `question ${i}`).toBe(true)
        }
      })
    })
  }
})
