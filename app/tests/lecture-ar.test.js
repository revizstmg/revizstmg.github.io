// Labo de compréhension écrite (arabe) : contrat du schéma des Labos de lecture.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import entrees from '../src/labo/registre/langues-ar.js'

const d = JSON.parse(readFileSync(new URL('../src/labo/data/lng-ar-lecture.json', import.meta.url), 'utf8'))
const BORNES = { A2: [120, 200], B1: [200, 320], B2: [320, 450] }
const AXES = ['Espace privé et espace public', 'Territoire et mémoire', 'Fictions et réalités', 'Enjeux et formes de la communication', 'Citoyenneté et mondes virtuels', "De la République à l'Europe"]
const mots = (t) => t.texte.join(' ').split(/\s+/).filter(Boolean).length
const tous = Object.entries(d.niveaux).flatMap(([n, ts]) => ts.map((t) => [n, t]))

describe('Labo lecture arabe', () => {
  it('en-tête et registre', () => {
    expect(d.id).toBe('lng-ar-lecture')
    expect(d.langue).toBe('ar')
    expect(d.dir).toBe('rtl')
    expect(Object.keys(d.niveaux)).toEqual(['A2', 'B1', 'B2'])
    expect(entrees[0].id).toBe('lng-ar-lecture') // les Labos d’exercices viennent ensuite
  })
  it('6 textes par niveau, un par axe, ids uniques', () => {
    for (const ts of Object.values(d.niveaux)) {
      expect(ts).toHaveLength(6)
      expect(ts.map((t) => t.axe)).toEqual(AXES)
    }
    const ids = tous.map(([, t]) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it.each(tous)('%s : %s', (n, t) => {
    const [lo, hi] = BORNES[n]
    expect(mots(t)).toBeGreaterThanOrEqual(lo)
    expect(mots(t)).toBeLessThanOrEqual(hi)
    expect(/[؀-ۿ]/.test(t.titre)).toBe(true)
    expect(t.questions.length).toBeGreaterThanOrEqual(6)
    expect(t.questions.length).toBeLessThanOrEqual(8)
    if (n !== 'B2') expect(t.glossaire.length).toBeGreaterThanOrEqual(3)
    expect(t.glossaire.length).toBeLessThanOrEqual(6)
    const txt = t.texte.join(' ')
    let retours = 0
    for (const q of t.questions) {
      expect([1, 2, 3]).toContain(q.niveau)
      if (['qcm', 'vocab', 'inference'].includes(q.type)) {
        expect(new Set(q.choix).size).toBe(q.choix.length)
        expect(q.choix.length).toBeGreaterThanOrEqual(3)
        expect(q.bonne).toBeGreaterThanOrEqual(0)
        expect(q.bonne).toBeLessThan(q.choix.length)
        expect(q.explication.length).toBeGreaterThan(5)
        if (q.retours) {
          retours++
          expect(q.retours).toHaveLength(q.choix.length)
          expect(q.retours[q.bonne]).toBe('')
        }
      } else if (q.type === 'vf') {
        expect(typeof q.vrai).toBe('boolean')
        expect(txt).toContain(q.justification)
        expect(q.explication.length).toBeGreaterThan(5)
      } else if (q.type === 'ordre') {
        expect(q.elements.length).toBeGreaterThanOrEqual(3)
        expect(new Set(q.elements).size).toBe(q.elements.length)
      } else throw new Error('type inconnu ' + q.type)
    }
    expect(retours).toBeGreaterThanOrEqual(2)
    expect(t.questions.filter((q) => q.type === 'vf').length).toBeGreaterThanOrEqual(2)
    expect(t.questions.some((q) => q.type === 'vocab')).toBe(true)
    expect(t.questions.some((q) => q.type === 'ordre')).toBe(true)
    if (n !== 'A2') expect(t.questions.some((q) => q.type === 'inference')).toBe(true)
  })
  it('aucun tiret long', () => {
    expect(JSON.stringify(d)).not.toMatch(/[—–]/)
  })
})
