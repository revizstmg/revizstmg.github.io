import { describe, it, expect, beforeAll } from 'vitest'
import { chargerMatieres, SUBJECTS } from '../src/data/index.js'
import { creerTirage, pointsDuCours } from '../src/data/scroll.js'

// Le fil au hasard : rien à choisir, un point de cours puis un exercice du même chapitre, matières mélangées.
const IDS = ['droit', 'management', 'philosophie']
let matieres
beforeAll(async () => { await chargerMatieres(IDS); matieres = SUBJECTS.filter((s) => IDS.includes(s.id)) }, 60000)

describe('Scroll au hasard', () => {
  it('chaque tirage donne un cours puis un exercice du même chapitre, et les matières tournent', () => {
    const tirer = creerTirage()
    const tirages = Array.from({ length: 12 }, () => tirer(matieres))
    for (const t of tirages) {
      expect(t[0].type).toBe('cours')
      expect(t[1].type).not.toBe('cours')
      expect([t[1].tid, t[1].idx]).toEqual([t[0].tid, t[0].idx])
    }
    for (let i = 0; i < 12; i += 3) expect(new Set(tirages.slice(i, i + 3).map((t) => t[0].sid)).size).toBe(3)
    const cartes = tirages.flat()
    expect(new Set(cartes.map((c) => c.cle)).size).toBe(cartes.length)
    expect(new Set(cartes.map((c) => c.id)).size).toBe(cartes.length)
  }, 60000)
  it('sans exercices (limite gratuite atteinte), les cours continuent', () => {
    const tirer = creerTirage()
    for (let i = 0; i < 20; i++) expect(tirer(matieres, { exercices: false }).map((c) => c.type)).toEqual(['cours'])
  })
  it('deux visites ne montrent pas le même ordre', () => {
    const ordre = () => { const t = creerTirage(); return Array.from({ length: 10 }, () => t(matieres, { exercices: false })[0].id).join() }
    expect(ordre()).not.toBe(ordre())
  })
  it('un point de cours tient sur un écran et se comprend seul', () => {
    let n = 0
    for (const s of matieres) for (const th of s.chapters) for (let i = 0; i < 12; i++) for (const p of pointsDuCours(th.id, i)) {
      n++
      expect(p.texte.length).toBeLessThanOrEqual(520)
      expect(p.texte).not.toMatch(/:\s*$/)
      expect(p.texte).not.toMatch(/^\*\*(Énoncé|Étape)/)
      expect(p.titre).toBeTruthy()
    }
    expect(n).toBeGreaterThan(200)
  })
})
