import { describe, it, expect } from 'vitest'
import { corrigerQuestion } from '../src/labo/epreuve/corriger.js'
import { pointsDe } from '../src/labo/epreuve/corriger.js'
import GEN from '../src/labo/generateurs/management.js'
import { creerRng } from '../src/labo/saisie.js'

// Réponse « parfaite » d'une question : les valeurs attendues du générateur, saisies à la française.
const saisie = (q) => {
  if (q.type === 'tableau') return q.lignes.map((l) => l.cellules.map((c) => (c && typeof c === 'object' ? String(c.reponse).replace('.', ',') : '')))
  if (q.type === 'nombre') return String(q.reponse).replace('.', ',')
  if (q.type === 'texte') return 'Le projet est faisable car le résultat est positif.'
  return undefined
}
const note = (ep, rep) => ep.exercices.flatMap((x) => x.questions).reduce((s, q) => s + corrigerQuestion(q, rep(q)).points, 0)

describe('épreuves de contrôle des coûts (management)', () => {
  for (const nom of ['coutsSpecifiques', 'coutsComplets']) {
    it(`${nom} : barème de 20, copie parfaite = 20, copie vide = 0`, () => {
      for (let graine = 1; graine <= 25; graine++) {
        const ep = GEN[nom](creerRng(graine))
        const max = ep.exercices.flatMap((x) => x.questions).reduce((s, q) => s + pointsDe(q), 0)
        expect(max).toBe(20)
        expect(note(ep, saisie)).toBeCloseTo(20, 6)
        expect(note(ep, () => undefined)).toBe(0)
      }
    })
    it(`${nom} : chaque tirage change le contexte et les chiffres`, () => {
      const textes = new Set(Array.from({ length: 12 }, (_, i) => GEN[nom](creerRng(i + 1)).exercices[0].enonce))
      expect(textes.size).toBeGreaterThan(8)
    })
  }
  it('l’exercice A est toujours faisable et la faisabilité refuse « non faisable »', () => {
    for (let graine = 1; graine <= 25; graine++) {
      const q = GEN.coutsSpecifiques(creerRng(graine)).exercices[0].questions.find((x) => x.id === 'q5')
      expect(corrigerQuestion(q, 'Oui, le projet est faisable.').points).toBe(2)
      expect(corrigerQuestion(q, 'Ce projet n’est pas faisable.').points).toBe(0)
      expect(corrigerQuestion(q, 'Non faisable').points).toBe(0)
      expect(corrigerQuestion(q, 'Faisable').points).toBe(2)
      expect(corrigerQuestion(q, 'Le projet est viable car rentable').points).toBe(2)
      expect(corrigerQuestion(q, 'oui non').points).toBe(0)
      expect(corrigerQuestion(q, 'Le projet n’est pas du tout faisable').points).toBe(0)
      expect(corrigerQuestion(q, 'Il n’est pas vraiment rentable').points).toBe(0)
      expect(corrigerQuestion(q, 'C’est le projet le plus rentable').points).toBe(2)
    }
  })
  it('le seuil accepte l’unité (litres, unités) et un taux de MSCV arrondi', () => {
    for (let graine = 1; graine <= 25; graine++) {
      const qs = GEN.coutsSpecifiques(creerRng(graine)).exercices[0].questions
      const vol = qs.find((x) => x.id === 'q4b')
      const v = Math.round(vol.reponse)
      expect(corrigerQuestion(vol, `${v} litres`).points).toBe(1.5)
      expect(corrigerQuestion(vol, `${v} unités`).points).toBe(1.5)
      const val = qs.find((x) => x.id === 'q4a')
      expect(corrigerQuestion(val, String(Math.round(val.reponse * 1.004))).points).toBe(1.5)
    }
  })
  it('le prix de vente de l’exercice B vaut (coût de revient + marge) × 1,2', () => {
    const ep = GEN.coutsComplets(creerRng(7))
    const q = ep.exercices[0].questions
    const cr = q.find((x) => x.id === 'q1c').lignes[1].cellules[0].reponse
    const marge = Number(/marge de ([\d  ,]+) €/.exec(q.find((x) => x.id === 'q2').enonce)[1].replace(/[\s  ]/g, '').replace(',', '.'))
    expect(q.find((x) => x.id === 'q2').reponse).toBeCloseTo((cr + marge) * 1.2, 2)
  })
})
