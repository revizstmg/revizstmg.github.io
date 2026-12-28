import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CADRES, ETAPES, OBJETS, arrivee, doux, etapeLue, poseA } from '../src/vitrine/partition.js'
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
