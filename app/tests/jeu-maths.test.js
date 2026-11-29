import { describe, it, expect } from 'vitest'
import { evalExpr, reponseJuste, niveauDe, JEUX, PERSOS } from '../src/data/jeuMaths.js'

describe('jeu de maths : calculatrice intégrée', () => {
  it('évalue des calculs écrits à la française', () => {
    expect(evalExpr('92000/80000-1')).toBeCloseTo(0.15, 10)
    expect(evalExpr('1,15 × 1,15')).toBeCloseTo(1.3225, 10)
    expect(evalExpr('(92 000 − 80 000) ÷ 80 000')).toBeCloseTo(0.15, 10)
    expect(evalExpr('15 %')).toBe(15)
    expect(evalExpr('2^3')).toBe(8)
    expect(evalExpr('-4,5')).toBe(-4.5)
  })
  it('refuse ce qui n’est pas un calcul (jamais d’eval)', () => {
    for (const x of ['', 'abc', '2+', '(3', 'alert(1)', '1;2', '2**3x']) expect(evalExpr(x), x).toBe(null)
  })
  it('accepte la bonne réponse sous plusieurs formes, pas les autres', () => {
    const sc = JEUX['math-c1'].scenes.find((s) => s.type === 'saisie')
    expect(reponseJuste(sc, '15')).toBe(true)
    expect(reponseJuste(sc, '+15 %')).toBe(true)
    expect(reponseJuste(sc, '0,15')).toBe(true)
    expect(reponseJuste(sc, '(92000-80000)/80000*100')).toBe(true)
    expect(reponseJuste(sc, '12')).toBe(false)
  })
})

describe('jeu de maths : scénario', () => {
  const m = JEUX['math-c1']
  it('chaque scène est complète et son corrigé est juste', () => {
    for (const [k, s] of m.scenes.entries()) {
      expect(PERSOS[s.perso], `scène ${k}`).toBeTruthy()
      if (s.type === 'choix') {
        expect(s.cartes.filter((c) => c.ok), `scène ${k}`).toHaveLength(1)
        expect(s.gain).toBeGreaterThan(0)
      }
      if (s.type === 'saisie') {
        expect(reponseJuste(s, String(s.reponse)), `scène ${k}`).toBe(true)
        expect(m.fiche.aide.some((a) => a.id === s.aide), `aide scène ${k}`).toBe(true)
        expect(s.explication && s.indice).toBeTruthy()
      }
    }
  })
  it('les calculs du scénario sont exacts', () => {
    const v = (id) => m.scenes.find((s) => s.type === 'saisie' && s.aide === id)
    expect(((92000 - 80000) / 80000) * 100).toBeCloseTo(15)
    expect(1 - 0.2).toBeCloseTo(0.8)
    expect((1.15 * 1.15 - 1) * 100).toBeCloseTo(32.25, 2)
    expect((1 / 0.8 - 1) * 100).toBeCloseTo(25)
    expect((104000 / 80000) * 100).toBe(130)
    expect((1.4 / 1.2 - 1) * 100).toBeCloseTo(16.667, 2)
    expect(0.7 * 0.9).toBeCloseTo(0.63)
    expect(v('indice').reponse).toBe(130)
  })
  it('les niveaux montent avec l’argent gagné', () => {
    expect(niveauDe(0)).toBe(0)
    expect(niveauDe(1500)).toBe(1)
    expect(niveauDe(99999)).toBe(4)
  })
})
