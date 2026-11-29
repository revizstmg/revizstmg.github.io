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

const MISSIONS = Object.entries(JEUX)
function validerVisuel(v, ou) {
  expect(['barres', 'courbe', 'nuage', 'arbre', 'tableau', 'code'], ou).toContain(v.type)
  if (v.type === 'barres') { expect(v.items.length, ou).toBeGreaterThanOrEqual(2); expect(v.items.every((i) => i.l && Number.isFinite(i.v)), ou).toBe(true) }
  if (v.type === 'courbe') { expect(v.points.length, ou).toBeGreaterThanOrEqual(3); expect(v.points.every((p) => p.x !== undefined && Number.isFinite(p.y)), ou).toBe(true) }
  if (v.type === 'nuage') { expect(v.points.length, ou).toBeGreaterThanOrEqual(4); expect(v.points.every((p) => p.length === 2 && p.every(Number.isFinite)), ou).toBe(true) }
  if (v.type === 'arbre') { expect(v.branches.length, ou).toBeGreaterThanOrEqual(2); expect(v.branches.every((b) => b.l && b.p), ou).toBe(true) }
  if (v.type === 'tableau') { expect(v.entetes.length, ou).toBeGreaterThanOrEqual(2); expect(v.lignes.every((l) => l.length === v.entetes.length), ou).toBe(true) }
  if (v.type === 'code') expect(v.lignes.length, ou).toBeGreaterThanOrEqual(1)
}
describe('jeu de maths : toutes les missions', () => {
  it('chaque chapitre de maths a sa mission', () => {
    expect(Object.keys(JEUX).sort()).toEqual(['math-c1', 'math-c2', 'math-c3', 'math-c4', 'math-c5', 'math-c6', 'math-c8', 'p1-math-c1', 'p1-math-c2', 'p1-math-c3', 'p1-math-c4', 'p1-math-c5', 'p1-math-c6', 'p1-math-c7'])
  })
  for (const [tid, m] of MISSIONS) {
    describe(tid, () => {
      it('a un métier complet, un personnage et un badge', () => {
        const mt = m.metier
        expect(m.titre && m.sousTitre).toBeTruthy()
        expect(PERSOS[mt.perso], 'perso du métier').toBeTruthy()
        expect(PERSOS[mt.perso].role.length).toBeGreaterThan(3)
        for (const k of ['poste', 'emoji', 'mission', 'outil', 'enjeu', 'bilan']) expect(mt[k], k).toBeTruthy()
        expect(mt.badge.nom && mt.badge.emoji).toBeTruthy()
        expect(m.fiche.metier.length).toBeGreaterThanOrEqual(2)
        expect(m.fiche.revision.length).toBeGreaterThanOrEqual(4)
      })
      it('chaque scène est complète et son corrigé est juste', () => {
        expect(m.scenes.length).toBeGreaterThanOrEqual(16)
        expect(m.scenes.length).toBeLessThanOrEqual(26)
        const ids = new Set(m.fiche.aide.map((a) => a.id))
        expect(ids.size).toBe(m.fiche.aide.length)
        for (const [k, s] of m.scenes.entries()) {
          expect(PERSOS[s.perso], `scène ${k}`).toBeTruthy()
          expect(['dialogue', 'choix', 'saisie', 'curseur']).toContain(s.type)
          if (s.visuel) validerVisuel(s.visuel, `scène ${k}`)
          if (s.type === 'dialogue') expect(s.texte.length, `scène ${k}`).toBeGreaterThan(10)
          if (s.type === 'choix') {
            expect(s.cartes.filter((c) => c.ok), `scène ${k}`).toHaveLength(1)
            expect(s.cartes.length).toBeGreaterThanOrEqual(2)
            expect(s.cartes.length).toBeLessThanOrEqual(4)
            expect(s.cartes.every((c) => c.t && c.retour), `scène ${k}`).toBe(true)
            expect(s.gain).toBeGreaterThan(0)
            if (s.aide) expect(ids.has(s.aide), `aide scène ${k}`).toBe(true)
          }
          if (s.type === 'saisie' || s.type === 'curseur') {
            expect(reponseJuste(s, String(s.reponse)), `scène ${k}`).toBe(true)
            expect(ids.has(s.aide), `aide scène ${k}`).toBe(true)
            expect(s.explication && s.indice && s.question).toBeTruthy()
            expect(s.gain).toBeGreaterThan(0)
            // le calcul de contrôle donne bien la réponse attendue
            if (s.type === 'curseur') {
              expect(s.min < s.max && s.reponse >= s.min && s.reponse <= s.max, `bornes scène ${k}`).toBe(true)
              expect(Math.abs((s.reponse - s.min) / (s.pas || 1) - Math.round((s.reponse - s.min) / (s.pas || 1))), `pas scène ${k}`).toBeLessThan(1e-6)
              expect(s.unite, `unité scène ${k}`).toBeTruthy()
              if (s.formule) expect(evalExpr(s.formule.replace(/\{x\}/g, `(${s.reponse})`)), `formule scène ${k}`).not.toBe(null)
            }
            expect(typeof s.verif, `verif scène ${k}`).toBe('string')
            expect(Math.abs(evalExpr(s.verif) - s.reponse), `verif scène ${k}`).toBeLessThanOrEqual(s.tolerance ?? 0.01)
          }
        }
        const saisies = m.scenes.filter((s) => s.type === 'saisie' || s.type === 'curseur').length
        const choix = m.scenes.filter((s) => s.type === 'choix').length
        expect(saisies).toBeGreaterThanOrEqual(6)
        expect(choix).toBeGreaterThanOrEqual(4)
        // les deux premières scènes sont des dialogues (Léa puis le métier), la bonne carte n'est pas toujours la première
        expect(m.scenes[0].type).toBe('dialogue')
        expect(m.scenes.filter((s) => s.type === 'choix').some((s, _, a) => a.findIndex((x) => x === s) >= 0 && s.cartes.findIndex((c) => c.ok) > 0)).toBe(true)
      })
      it('moins de texte, plus d’action : visuels, curseurs, dialogues courts', () => {
        expect(m.scenes.filter((s) => s.visuel).length, 'visuels').toBeGreaterThanOrEqual(4)
        expect(m.scenes.filter((s) => s.type === 'curseur').length, 'curseurs').toBeGreaterThanOrEqual(2)
        const dial = m.scenes.filter((s) => s.type === 'dialogue')
        expect(Math.max(...dial.map((s) => s.texte.length)), 'dialogue le plus long').toBeLessThanOrEqual(240)
        expect(dial.reduce((a, s) => a + s.texte.length, 0) / dial.length, 'longueur moyenne').toBeLessThanOrEqual(150)
      })
      it('le métier est présent dans les scènes', () => {
        const parlent = m.scenes.filter((s) => s.perso === m.metier.perso).length
        expect(parlent).toBeGreaterThanOrEqual(6)
      })
      it('le total des gains est raisonnable', () => {
        const tot = m.scenes.reduce((a, s) => a + (s.gain || 0), 0)
        expect(tot).toBeGreaterThanOrEqual(2500)
        expect(tot).toBeLessThanOrEqual(5000)
      })
    })
  }
})

describe('jeu de maths : niveaux', () => {
  it('les niveaux montent avec l’argent gagné', () => {
    expect(niveauDe(0)).toBe(0)
    expect(niveauDe(1500)).toBe(1)
    expect(niveauDe(99999)).toBe(4)
  })
})
