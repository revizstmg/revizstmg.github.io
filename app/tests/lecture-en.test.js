import { describe, it, expect } from 'vitest'
import lecture from '../src/labo/data/lng-en-lecture.json'
import registre from '../src/labo/registre/langues-en.js'

const BORNES = { A2: [120, 200], B1: [200, 320], B2: [320, 450] }
const mots = (t) => t.texte.join(' ').split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length

describe('Labo lecture anglais', () => {
  it('a la forme du contrat et une entrée de registre', async () => {
    expect(lecture.id).toBe('lng-en-lecture')
    expect(lecture.langue).toBe('en')
    expect(lecture.dir).toBe('ltr')
    expect(registre[0].id).toBe('lng-en-lecture') // les Labos d’exercices viennent ensuite
    expect(Object.keys(lecture.niveaux)).toEqual(['A2', 'B1', 'B2'])
  })
  const ids = new Set()
  for (const [niv, textes] of Object.entries(lecture.niveaux)) {
    it(`${niv} : 6 textes sur les 6 axes, longueurs et ids`, () => {
      expect(textes).toHaveLength(6)
      expect(new Set(textes.map((t) => t.axe)).size).toBe(6)
      for (const t of textes) {
        expect(ids.has(t.id)).toBe(false)
        ids.add(t.id)
        const n = mots(t)
        expect(n, t.id).toBeGreaterThanOrEqual(BORNES[niv][0])
        expect(n, t.id).toBeLessThanOrEqual(BORNES[niv][1])
        expect(t.questions.length, t.id).toBeGreaterThanOrEqual(6)
        expect(t.questions.length, t.id).toBeLessThanOrEqual(8)
        expect(t.questions.filter((q) => q.retours).length, t.id).toBeGreaterThanOrEqual(2)
      }
    })
    it(`${niv} : questions valides (bonne dans les bornes, justification mot pour mot)`, () => {
      for (const t of textes) {
        const plein = t.texte.join('\n')
        for (const q of t.questions) {
          expect([1, 2, 3]).toContain(q.niveau)
          if (q.type === 'vf') {
            expect(typeof q.vrai).toBe('boolean')
            expect(plein.includes(q.justification), `${t.id} : ${q.justification}`).toBe(true)
          } else if (q.type === 'ordre') {
            expect(q.elements.length).toBeGreaterThanOrEqual(3)
          } else {
            expect(['qcm', 'vocab', 'inference']).toContain(q.type)
            expect(q.choix).toHaveLength(4)
            expect(new Set(q.choix).size).toBe(4)
            expect(q.bonne).toBeGreaterThanOrEqual(0)
            expect(q.bonne).toBeLessThan(4)
            if (q.retours) expect(q.retours).toHaveLength(4)
          }
        }
      }
    })
  }
})
