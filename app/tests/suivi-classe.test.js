import { describe, it, expect } from 'vitest'
import { matieresClasse, moyenneEleve, moyenneMatiere, aRelancer } from '../src/data/suiviClasse.js'

const terminale = { level: 'terminale-stmg', specialty: null }
const ids = (l) => l.map((s) => s.id).sort()

describe('suivi de classe du professeur', () => {
  it('une classe de Première est suivie sur ses matières, même si le professeur est en Terminale', () => {
    const eleves = [{ subjects: { 'p1-management': 90, 'p1-droit': 80, management: 0 } }, { subjects: { 'p1-droit': 60 } }]
    const m = matieresClasse(eleves, terminale)
    expect(ids(m)).toEqual(['p1-droit', 'p1-management'])
    expect(moyenneEleve(eleves[0], m)).toBe(85)
    expect(moyenneMatiere(eleves, 'p1-management')).toBe(90)
  })
  it('la spécialité des autres ne fait pas baisser la moyenne d’un élève', () => {
    const eleves = [{ subjects: { droit: 80, mercatique: 80 } }, { subjects: { droit: 60, 'gestion-finance': 60 } }]
    const m = matieresClasse(eleves, terminale)
    expect(ids(m)).toEqual(['droit', 'gestion-finance', 'mercatique'])
    expect(eleves.map((e) => moyenneEleve(e, m))).toEqual([80, 60])
  })
  it('un élève actif qui débute n’est pas « à relancer »', () => {
    expect(aRelancer({ active_day: '2026-10-20', subjects: {} }, '2026-10-20')).toBe(false)
    expect(aRelancer({ active_day: '2026-10-13' }, '2026-10-20')).toBe(true)
    expect(moyenneEleve({ subjects: {} }, matieresClasse([], terminale))).toBe(null)
    expect(matieresClasse([], terminale).length).toBeGreaterThan(5)
  })
})
