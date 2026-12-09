import { describe, it, expect } from 'vitest'
import { PLAFOND_XP_JOUR, xpAutorise } from '../src/labo/xp.js'

describe('plafond d’XP du Labo par jour', () => {
  it('accorde l’XP jusqu’au plafond puis plus rien, par compte et par jour', () => {
    let total = 0
    for (let i = 0; i < 100; i++) total += xpAutorise('compte-a', 10, '2027-01-10')
    expect(total).toBe(PLAFOND_XP_JOUR)
    expect(xpAutorise('compte-a', 10, '2027-01-10')).toBe(0)
    expect(xpAutorise('compte-b', 10, '2027-01-10')).toBe(10) // un autre compte n’est pas touché
    expect(xpAutorise('compte-a', 10, '2027-01-11')).toBe(10) // le lendemain, le compteur repart
  })
  it('accorde la part restante quand un gain dépasse le plafond', () => {
    expect(xpAutorise('compte-c', PLAFOND_XP_JOUR - 5, '2027-02-01')).toBe(PLAFOND_XP_JOUR - 5)
    expect(xpAutorise('compte-c', 20, '2027-02-01')).toBe(5)
  })
})
