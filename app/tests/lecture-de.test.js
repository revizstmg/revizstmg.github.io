// Contrôle du Labo de compréhension écrite en allemand (structure, longueurs, justifications).
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const labo = JSON.parse(readFileSync(new URL('../src/labo/data/lng-de-lecture.json', import.meta.url), 'utf8'))
const bornes = { A2: [120, 200], B1: [200, 320], B2: [320, 450] }
const mots = (t) => t.texte.join(' ').split(/\s+/).filter(Boolean).length

describe('Labo lecture allemand', () => {
  it('identité et niveaux', () => {
    expect(labo.id).toBe('lng-de-lecture')
    expect(labo.langue).toBe('de')
    expect(labo.dir).toBe('ltr')
    expect(Object.keys(labo.niveaux)).toEqual(['A2', 'B1', 'B2'])
  })
  const ids = new Set()
  for (const [niv, textes] of Object.entries(labo.niveaux)) {
    it(`${niv} : 6 textes aux 6 axes`, () => {
      expect(textes).toHaveLength(6)
      expect(new Set(textes.map((t) => t.axe)).size).toBe(6)
    })
    for (const t of textes) {
      it(`${t.id} valide`, () => {
        expect(ids.has(t.id)).toBe(false)
        ids.add(t.id)
        const n = mots(t)
        expect(n).toBeGreaterThanOrEqual(bornes[niv][0])
        expect(n).toBeLessThanOrEqual(bornes[niv][1])
        expect(t.questions.length).toBeGreaterThanOrEqual(6)
        expect(t.questions.length).toBeLessThanOrEqual(8)
        const texte = t.texte.join(' ')
        for (const q of t.questions) {
          if (q.type === 'vf') expect(texte.includes(q.justification)).toBe(true)
          if (q.choix) {
            expect(q.bonne).toBeGreaterThanOrEqual(0)
            expect(q.bonne).toBeLessThan(q.choix.length)
            expect(new Set(q.choix).size).toBe(q.choix.length)
            if (q.retours) expect(q.retours).toHaveLength(q.choix.length)
          }
          if (q.type === 'ordre') expect(q.elements.length).toBeGreaterThanOrEqual(3)
        }
      })
    }
  }
})
