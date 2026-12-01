import { describe, it, expect } from 'vitest'
import { JEUX, PERSOS, evalExpr, reponseJuste } from '../src/data/jeuMaths.js'
import { CHAPITRES } from '../src/data/jeuChapitres.js'
import { instancier, serie, exercicesFiche, questionNotion, primeNotion, OBJECTIF_NOTION } from '../src/data/jeuModeles.js'

// Contenu complet d'un chapitre : 8 à 12 questions écrites, des notions à revoir avec des modèles à chiffres tirés au hasard,
// et une fiche d'exercices graduée avec corrigé. Les chapitres encore au format « tranche » (debut/fin) ne sont pas concernés.
const COMPLETS = Object.entries(CHAPITRES).flatMap(([tid, parties]) => parties.map((p, k) => ({ tid, k, p }))).filter(({ p }) => p.scenes)

describe('moteur de questions à chiffres tirés au hasard', () => {
  const m = { aide: 'x', question: 'De {a} à {b} : taux en % ?', params: { a: [80, 100], b: '{a}*1.25' }, reponse: '({b}-{a})/{a}*100', decimales: 1, unite: '%', indice: 'i', explication: '({b} − {a}) ÷ {a} = {r} %' }
  it('donne une question, sa réponse exacte et un corrigé rempli', () => {
    for (let i = 0; i < 30; i++) {
      const s = instancier(m, 'karim')
      expect(s.reponse).toBeCloseTo(25, 6)
      expect(reponseJuste(s, '25')).toBe(true)
      expect(s.question).not.toMatch(/\{/)
      expect(s.explication).not.toMatch(/\{/)
      expect(s.gain).toBe(0)
    }
  })
  it('écarte les tirages invalides et gère les paramètres en plage', () => {
    const n = { ...m, params: { a: { min: 10, max: 50, pas: 10 }, b: { min: 10, max: 50, pas: 10 } }, valide: '{b}-{a}', reponse: '{b}-{a}', decimales: 0 }
    for (let i = 0; i < 50; i++) expect(instancier(n, 'karim').reponse).toBeGreaterThan(0)
    expect(instancier({ ...m, reponse: '1/0' }, 'karim')).toBe(null)
  })
})

describe('chapitres complets (questions, notions à revoir, fiche d’exercices)', () => {
  it('tous les chapitres de tous les thèmes sont complets (plus aucun chapitre court)', () => {
    const tous = Object.values(CHAPITRES).flat()
    expect(tous.length).toBeGreaterThanOrEqual(70)
    expect(COMPLETS.length).toBe(tous.length)
  })
  for (const { tid, k, p } of COMPLETS) {
    describe(`${tid} · chapitre ${k} · ${p.titre}`, () => {
      const mission = JEUX[tid]
      const ids = new Set(mission.fiche.aide.map((a) => a.id))
      it('a 8 à 12 questions bien formées, sans dialogue en trop', () => {
        const q = p.scenes.filter((s) => s.type !== 'dialogue')
        expect(q.length, 'questions').toBeGreaterThanOrEqual(8)
        expect(q.length, 'questions').toBeLessThanOrEqual(12)
        expect(p.scenes.length - q.length, 'dialogues').toBeLessThanOrEqual(5)
        expect(p.scenes[0].type).toBe('dialogue')
        const total = p.scenes.reduce((a, s) => a + (s.gain || 0), 0)
        expect(total, 'gains').toBeGreaterThanOrEqual(1500)
        expect(total, 'gains').toBeLessThanOrEqual(3500)
        for (const [i, s] of p.scenes.entries()) {
          expect(PERSOS[s.perso], `scène ${i}`).toBeTruthy()
          if (s.type === 'dialogue') { expect(s.texte.length).toBeLessThanOrEqual(240); continue }
          expect(ids.has(s.aide), `aide scène ${i}`).toBe(true)
          expect(s.gain, `gain ${i}`).toBeGreaterThan(0)
          if (s.type === 'choix') {
            expect(s.cartes.filter((c) => c.ok), `scène ${i}`).toHaveLength(1)
            expect(s.cartes.every((c) => c.t && c.retour)).toBe(true)
          } else {
            expect(s.indice && s.explication, `scène ${i}`).toBeTruthy()
            expect(reponseJuste(s, String(s.reponse)), `scène ${i}`).toBe(true)
            expect(Math.abs(evalExpr(s.verif) - s.reponse), `verif ${i}`).toBeLessThanOrEqual(s.tolerance ?? 0.01)
            if (s.type === 'curseur') { expect(s.reponse >= s.min && s.reponse <= s.max).toBe(true); expect(s.unite).toBeTruthy() }
          }
        }
        // la bonne carte n'est pas toujours la première
        const pos = p.scenes.filter((s) => s.type === 'choix').map((s) => s.cartes.findIndex((c) => c.ok))
        if (pos.length >= 2) expect(pos.some((x) => x > 0)).toBe(true)
      })
      it('propose 3 à 6 notions à revoir, chacune avec au moins 2 modèles qui marchent à tous les tirages', () => {
        expect(p.notions.length).toBeGreaterThanOrEqual(3)
        expect(p.notions.length).toBeLessThanOrEqual(6)
        for (const n of p.notions) {
          expect(ids.has(n.id), `notion ${n.id}`).toBe(true)
          expect(n.titre).toBeTruthy()
          expect(n.modeles.length, `modèles ${n.id}`).toBeGreaterThanOrEqual(2)
          for (const m of n.modeles) {
            expect(m.aide === n.id, `aide du modèle ${n.id}`).toBe(true)
            for (let i = 0; i < 40; i++) {
              const s = instancier(m, mission.metier.perso)
              expect(s, `tirage ${n.id}`).not.toBe(null)
              expect(reponseJuste(s, String(s.reponse)), `${n.id} : ${s.question}`).toBe(true)
              expect(`${s.question}${s.explication}${s.indice}`, n.id).not.toMatch(/\{\w+\}/)
              expect(Math.abs(s.reponse)).toBeLessThan(1e9)
            }
          }
        }
        expect(serie(p, p.notions.map((n) => n.id), mission.metier.perso).length).toBeGreaterThanOrEqual(4)
      })
      it('permet de valider chaque notion : une question disponible à tout moment et une prime raisonnable', () => {
        expect(OBJECTIF_NOTION).toBe(4)
        for (const n of p.notions) {
          for (let i = 0; i < 20; i++) expect(questionNotion(n, mission.metier.perso), n.id).not.toBe(null)
          const prime = primeNotion(p, n)
          expect(prime, n.id).toBeGreaterThanOrEqual(200)
          expect(prime, n.id).toBeLessThanOrEqual(3500)
        }
      })
      it('a une fiche d’exercices de 8 à 12 exercices gradués, avec corrigé', () => {
        expect(p.exercices.length).toBeGreaterThanOrEqual(8)
        expect(p.exercices.length).toBeLessThanOrEqual(12)
        for (const n of [1, 2, 3]) expect(p.exercices.some((e) => e.niveau === n), `niveau ${n}`).toBe(true)
        for (const e of p.exercices) { expect(e.enonce.length).toBeGreaterThan(20); expect(e.corrige.length).toBeGreaterThan(10) }
        expect(exercicesFiche(p, mission.metier.perso)).toHaveLength(p.exercices.length)
      })
    })
  }
})
