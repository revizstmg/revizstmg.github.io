// Labo « Compréhension écrite », espagnol : structure, bornes de longueur, justifications.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import registre from '../src/labo/registre/langues-es.js'

const data = JSON.parse(readFileSync(new URL('../src/labo/data/lng-es-lecture.json', import.meta.url), 'utf8'))
const BORNES = { A2: [120, 200], B1: [200, 320], B2: [320, 450] }
const AXES = ['Espace privé et espace public', 'Territoire et mémoire', 'Fictions et réalités', 'Enjeux et formes de la communication', 'Citoyenneté et mondes virtuels', 'De la République à l\'Europe']
const mots = (t) => t.texte.join(' ').split(/\s+/).filter(Boolean).length

describe('lecture espagnol', () => {
  it('registre et en-tête', () => {
    expect(registre.length).toBeGreaterThanOrEqual(1)
    expect(registre[0].id).toBe('lng-es-lecture')
    expect(data).toMatchObject({ id: 'lng-es-lecture', langue: 'es', dir: 'ltr' })
  })
  const ids = new Set()
  for (const [niv, [min, max]] of Object.entries(BORNES)) {
    describe(niv, () => {
      const textes = data.niveaux[niv]
      it('6 textes, un par axe', () => {
        expect(textes).toHaveLength(6)
        expect(textes.map((t) => t.axe)).toEqual(AXES)
      })
      for (const t of textes) {
        it(`${t.id} : longueur, glossaire, questions`, () => {
          expect(ids.has(t.id)).toBe(false); ids.add(t.id)
          expect(mots(t)).toBeGreaterThanOrEqual(min)
          expect(mots(t)).toBeLessThanOrEqual(max)
          expect(t.glossaire.length).toBeGreaterThanOrEqual(3)
          expect(t.glossaire.length).toBeLessThanOrEqual(6)
          expect(t.questions.length).toBeGreaterThanOrEqual(6)
          expect(t.questions.length).toBeLessThanOrEqual(8)
          const txt = t.texte.join(' ')
          let retours = 0
          for (const q of t.questions) {
            expect([1, 2, 3]).toContain(q.niveau)
            if (q.type === 'vf') {
              expect(typeof q.vrai).toBe('boolean')
              expect(txt.split(q.justification).length - 1).toBe(1)
            } else if (q.type === 'ordre') {
              expect(q.elements.length).toBeGreaterThanOrEqual(4)
            } else {
              expect(q.choix).toHaveLength(4)
              expect(new Set(q.choix).size).toBe(4)
              expect(q.bonne).toBeGreaterThanOrEqual(0)
              expect(q.bonne).toBeLessThan(4)
              if (q.retours) { expect(q.retours).toHaveLength(4); if (q.type === 'qcm') retours++ }
            }
          }
          expect(retours).toBeGreaterThanOrEqual(2)
        })
      }
    })
  }
  it('aucun tiret long', () => {
    expect(JSON.stringify(data)).not.toMatch(/[—–]/)
  })
})
