import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CADRES, ETAPES, OBJETS, arrivee, doux, etapeLue, placeCarte, poseA, rebond } from '../src/vitrine/partition.js'
import { QUIZ } from '../src/vitrine/quiz.js'
import { sceneAdaptee } from '../src/vitrine/capacites.js'

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')

describe('scène 3D de l’accueil', () => {
  it('donne une pose complète à chaque objet pour chaque étape', () => {
    for (const [id, o] of Object.entries({ ...OBJETS, large: { poses: CADRES.large }, etroit: { poses: CADRES.etroit } })) {
      expect(o.poses, id).toHaveLength(ETAPES)
      for (let t = -1; t <= 4; t += 0.05) {
        const p = poseA(o.poses, t)
        expect([...p.p, ...p.r, p.s].every(Number.isFinite), `${id} à ${t}`).toBe(true)
        expect(p.s).toBeGreaterThan(0)
      }
      o.poses.forEach((x, i) => poseA(o.poses, i).p.forEach((v, n) => expect(v).toBeCloseTo(x.p[n], 9)))
    }
  })
  it('adoucit sans jamais dépasser', () => {
    for (const f of [doux, arrivee]) { expect(f(-1)).toBe(0); expect(f(2)).toBe(1); expect(f(0.5)).toBeGreaterThan(0); expect(f(0.5)).toBeLessThan(1) }
  })
  it('rebondit un peu puis se pose exactement', () => {
    expect(rebond(0)).toBeCloseTo(0, 9); expect(rebond(1)).toBe(1); expect(rebond(3)).toBe(1)
    const haut = Math.max(...Array.from({ length: 101 }, (_, i) => rebond(i / 100)))
    expect(haut).toBeGreaterThan(1.02); expect(haut).toBeLessThan(1.2)
  })
  it('propose trois questions justes, traduites, chacune avec sa carte au centre à son tour', () => {
    QUIZ.forEach((q, i) => {
      expect(q.choix[q.bon]).toBeTruthy(); expect(new Set(q.choix).size).toBe(3)
      expect([0, 1, 2].map((c) => placeCarte(c, i)).sort()).toEqual([0, 1, 2]); expect(placeCarte(i, i)).toBe(1)
    })
    for (const l of ['en', 'es', 'it', 'de', 'ar']) {
      const livre = JSON.parse(lire(`src/localisation/public.${l}.json`))
      for (const q of QUIZ) for (const t of [q.question, q.retour, ...q.choix]) expect(livre[t], `${l} : ${t}`).toBeTruthy()
    }
  })
  it('attend la fin d’une section plus haute que l’écran avant de changer d’étape', () => {
    const s = [{ haut: 0, hauteur: 700 }, { haut: 700, hauteur: 600 }]
    expect([0, 100, 400, 700, 1000, 1300, 9000].map((y) => etapeLue(y, s, 600))).toEqual([0, 0, 0.5, 1, 1.5, 2, 2])
  })
  it('garde l’image fixe quand l’appareil ou l’élève le demande', () => {
    const bon = { mouvementReduit: false, economieDonnees: false, reseau: '4g', memoire: 8, coeurs: 8, contraste: false }
    expect(sceneAdaptee(bon)).toBe(true)
    expect(sceneAdaptee({ ...bon, memoire: undefined, coeurs: undefined, reseau: undefined })).toBe(true)
    for (const x of [{ mouvementReduit: true }, { economieDonnees: true }, { contraste: true }, { reseau: '2g' }, { reseau: 'slow-2g' }, { memoire: 1 }, { coeurs: 2 }]) expect(sceneAdaptee({ ...bon, ...x }), JSON.stringify(x)).toBe(false)
  })
  it('ne charge three.js que par l’import différé de la scène, hors du cache d’installation', () => {
    expect(lire('src/vitrine/Vitrine.jsx')).toContain("await import('./scene3d.js')")
    for (const f of ['src/vitrine/Vitrine.jsx', 'src/vitrine/capacites.js', 'src/vitrine/partition.js', 'src/components/Welcome.jsx', 'src/pages/Home.jsx']) expect(lire(f), f).not.toMatch(/from 'three/)
    expect(lire('pwa-postbuild.mjs')).toContain('!/^scene3d-/.test(f)')
  })
})
