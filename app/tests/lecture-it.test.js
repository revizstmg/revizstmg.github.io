// Labo « compréhension écrite » en italien : contrôle du contenu (bornes, justifications, réponses).
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const FICHIER = resolve(dirname(fileURLToPath(import.meta.url)), '../src/labo/data/lng-it-lecture.json')
const data = JSON.parse(readFileSync(FICHIER, 'utf8'))
const BORNES = { A2: [120, 200], B1: [200, 320], B2: [320, 450] }
const AXES = ['Espace privé et espace public', 'Territoire et mémoire', 'Fictions et réalités', 'Enjeux et formes de la communication', 'Citoyenneté et mondes virtuels', 'De la République à l\'Europe']
const mots = (t) => t.texte.join(' ').split(/\s+/).filter(Boolean).length

describe('Labo lecture italien', () => {
  it('métadonnées', () => {
    expect(data).toMatchObject({ id: 'lng-it-lecture', langue: 'it', dir: 'ltr' })
    expect(Object.keys(data.niveaux)).toEqual(['A2', 'B1', 'B2'])
  })
  const ids = new Set()
  for (const [niv, textes] of Object.entries(data.niveaux)) {
    describe(niv, () => {
      it('6 textes, un par axe', () => {
        expect(textes.map((t) => t.axe)).toEqual(AXES)
      })
      for (const t of textes) {
        it(t.id, () => {
          expect(ids.has(t.id)).toBe(false)
          ids.add(t.id)
          const n = mots(t)
          expect(n).toBeGreaterThanOrEqual(BORNES[niv][0])
          expect(n).toBeLessThanOrEqual(BORNES[niv][1])
          expect(t.questions.length).toBeGreaterThanOrEqual(6)
          expect(t.questions.length).toBeLessThanOrEqual(8)
          const plein = t.texte.join(' ')
          expect(t.questions.filter((q) => q.retours).length).toBeGreaterThanOrEqual(2)
          for (const q of t.questions) {
            expect([1, 2, 3]).toContain(q.niveau)
            if (q.type === 'vf') {
              expect(typeof q.vrai).toBe('boolean')
              expect(plein).toContain(q.justification)
            } else if (q.type === 'ordre') {
              expect(q.elements.length).toBeGreaterThanOrEqual(3)
            } else {
              expect(q.choix.length).toBe(4)
              expect(new Set(q.choix).size).toBe(4)
              expect(q.bonne).toBeGreaterThanOrEqual(0)
              expect(q.bonne).toBeLessThan(4)
              if (q.retours) { expect(q.retours.length).toBe(4); expect(q.retours[q.bonne]).toBe('') }
              if (q.type === 'vocab') expect(plein).toContain(q.mot)
            }
          }
        })
      }
    })
  }
})
