import { describe, it, expect } from 'vitest'
import { matieresClasse, matieresTravaillees, nbCommences, moyenneEleve, moyenneMatiere, aRelancer } from '../src/data/suiviClasse.js'

const terminale = { level: 'terminale-stmg', specialty: null }
const ids = (l) => l.map((s) => s.id).sort()

describe('suivi de classe du professeur', () => {
  it('une classe de Première est suivie sur ses matières, même si le professeur est en Terminale', () => {
    const eleves = [{ subjects: { 'p1-management': 90, 'p1-droit': 80, management: 0 } }, { subjects: { 'p1-droit': 60 } }]
    const m = matieresClasse(eleves, terminale)
    expect(m.every((s) => s.id.startsWith('p1-'))).toBe(true)
    expect(moyenneEleve(eleves[0], m, matieresTravaillees(eleves, m))).toBe(85)
    expect(moyenneMatiere(eleves, 'p1-management')).toBe(90)
  })
  it('la spécialité des autres ne fait pas baisser la moyenne d’un élève', () => {
    const eleves = [{ subjects: { droit: 80, mercatique: 80 } }, { subjects: { droit: 60, 'gestion-finance': 60 } }]
    const m = matieresClasse(eleves, terminale)
    expect(ids(m)).toEqual(expect.arrayContaining(['droit', 'management', 'gestion-finance', 'mercatique']))
    expect(ids(m)).not.toContain('sig')
    expect(eleves.map((e) => moyenneEleve(e, m, matieresTravaillees(eleves, m)))).toEqual([80, 60])
  })
  it('la progression de l’an dernier ne ramène pas une classe de Terminale en Première', () => {
    const premiere = { 'p1-droit': 100, 'p1-management': 100, 'p1-economie': 100 }
    const eleves = [{ subjects: { ...premiere, droit: 10 } }, { subjects: { ...premiere, droit: 20 } }, { subjects: { droit: 60 } }]
    for (const track of [terminale, { level: 'premiere-stmg' }, null]) {
      const m = matieresClasse(eleves, track)
      expect(ids(m)).toContain('droit')
      expect(ids(m)).not.toContain('p1-droit')
    }
    // Deux élèves de Première qui jettent un œil à la Terminale ne font pas basculer leur classe.
    const p = [...Array(8)].map(() => ({ subjects: premiere }))
    expect(ids(matieresClasse([...p, eleves[0], eleves[1]], terminale))).toContain('p1-droit')
  })
  it('une matière unique ne donne ni la première place, ni une chute à toute la classe', () => {
    const six = Object.fromEntries(['droit', 'management', 'economie', 'maths', 'philosophie', 'histoire-geo'].map((k) => [k, 85]))
    const eleves = [{ subjects: six }, { subjects: { maths: 100 } }]
    const m = matieresClasse(eleves, terminale)
    const moy = (e, l) => moyenneEleve(e, m, matieresTravaillees(l, m))
    expect(moy(eleves[0], eleves)).toBeGreaterThan(moy(eleves[1], eleves))
    // Un seul élève sur dix essaie le droit : la moyenne des autres ne bouge pas, la matière reste visible.
    const dix = [...Array(9)].map(() => ({ subjects: { maths: 80 } })).concat({ subjects: { maths: 80, droit: 90 } })
    const md = matieresClasse(dix, terminale)
    expect(moyenneEleve(dix[0], md, matieresTravaillees(dix, md))).toBe(80)
    expect(moyenneEleve(dix[9], md, matieresTravaillees(dix, md))).toBe(80)
    expect(ids(md)).toContain('economie')
    expect(nbCommences(dix, 'droit')).toBe(1)
  })
  it('un élève actif qui débute n’est pas « à relancer »', () => {
    expect(aRelancer({ active_day: '2026-10-20', subjects: {} }, '2026-10-20')).toBe(false)
    expect(aRelancer({ active_day: '2026-10-13' }, '2026-10-20')).toBe(true)
    expect(moyenneEleve({ subjects: {} }, matieresClasse([], terminale))).toBe(null)
    expect(matieresClasse([], terminale).length).toBeGreaterThan(5)
  })
})
