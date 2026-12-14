import { describe, expect, it, beforeEach } from 'vitest'
import { ecrireSons, jouerSon, lireSons } from '../src/labo/sons.js'

describe('sons du Labo', () => {
  beforeEach(() => {
    const m = new Map()
    globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() }
  })
  it('désactivés par défaut, réglage propre à chaque compte', () => {
    expect(lireSons('a')).toBe(false)
    ecrireSons('a', true)
    expect(lireSons('a')).toBe(true)
    expect(lireSons('b')).toBe(false)
    ecrireSons('a', false)
    expect(lireSons('a')).toBe(false)
  })
  it('ne joue rien (et ne plante pas) quand le réglage est coupé ou sans audio', () => {
    expect(() => jouerSon('juste', false)).not.toThrow()
    expect(() => jouerSon('fete', true)).not.toThrow()
    expect(() => jouerSon('inconnu', true)).not.toThrow()
  })
})
