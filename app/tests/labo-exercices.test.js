import { describe, it, expect, beforeEach } from 'vitest'
import { avancement, cleExo, corrigerSaisie, listeExos, niveauConseille, tirerSeance } from '../src/labo/exercices.js'
import { choisirNiveauExos, choisirTaille, ecrireProgression, etatLabo, exosFaits, jauge, lireProgression, noterExo, noterTotalExos, oublierProgression } from '../src/labo/progression.js'
import { creerRng } from '../src/labo/saisie.js'
import { DONNEES_TEST } from './fixtures/labo-test.js'

const vide = { labos: {}, jours: [], dernier: null }
const J = '2026-12-07'
const donnees = {
  qcm: Array.from({ length: 12 }, (_, i) => ({ id: `q${i}`, niveau: (i % 4) + 1 })),
  vraiFaux: Array.from({ length: 8 }, (_, i) => ({ id: `v${i}` })),
  classer: [{ id: 'c1' }], cas: [{ id: 'k1' }], flashcards: [{ id: 'f1' }],
}

describe('exercices : liste, niveaux, tirage', () => {
  it('compte tous les types sauf les flashcards, avec le niveau par défaut du type', () => {
    const l = listeExos(donnees)
    expect(l).toHaveLength(22)
    expect(l.find((e) => e.cle === 'vf:v0').niveau).toBe(1)
    expect(l.find((e) => e.cle === 'cas:k1').niveau).toBe(3)
    expect(listeExos(DONNEES_TEST)).toHaveLength(20)
    expect(listeExos(null)).toEqual([])
  })
  it('la séance reste au niveau choisi, sans doublon, et commence par ce qui n’a pas été fait', () => {
    const exos = listeExos(donnees)
    const fait = { ok: ['vf:v0', 'vf:v1', 'vf:v2'], rate: ['vf:v3'] }
    for (let g = 1; g < 40; g++) {
      const s = tirerSeance(exos, 1, 5, fait, creerRng(g))
      expect(s).toHaveLength(5)
      expect(new Set(s.map((e) => e.cle)).size).toBe(5)
      expect(s.every((e) => e.niveau === 1)).toBe(true)
      expect(s.some((e) => fait.ok.includes(e.cle) || fait.rate.includes(e.cle))).toBe(false) // 7 jamais faits
    }
    expect(tirerSeance(exos, 1, 8, fait, creerRng(2)).some((e) => e.cle === 'vf:v3')).toBe(true) // 7 neufs, puis le raté
    expect(tirerSeance(exos, 4, 20, null, creerRng(1))).toHaveLength(3)
  })
  it('jamais trois fois le même type d’affilée tant qu’un autre reste', () => {
    const exos = listeExos({ qcm: Array.from({ length: 5 }, (_, i) => ({ id: `q${i}`, niveau: 1 })), vraiFaux: Array.from({ length: 5 }, (_, i) => ({ id: `v${i}` })) })
    for (let g = 1; g < 60; g++) {
      const t = tirerSeance(exos, 1, 10, null, creerRng(g)).map((e) => e.type)
      const i = t.findIndex((x, k) => k > 1 && x === t[k - 1] && x === t[k - 2])
      if (i >= 0) expect(new Set(t.slice(i)).size).toBe(1)
    }
  })
  it('conseille le premier niveau pas encore acquis (7 sur 10), puis le plus haut', () => {
    const exos = listeExos(donnees)
    expect(niveauConseille(avancement(exos, null))).toBe(1)
    const n1 = exos.filter((e) => e.niveau === 1).map((e) => e.cle)
    expect(niveauConseille(avancement(exos, { ok: n1 }))).toBe(2)
    expect(niveauConseille(avancement(exos, { ok: exos.map((e) => e.cle) }))).toBe(4)
    expect(niveauConseille(avancement([], null))).toBe(null)
  })
})

describe('réponse à écrire', () => {
  it('nombre : tolérance ; mot : casse, espaces et apostrophes ignorés, accent signalé', () => {
    expect(corrigerSaisie({ reponse: 1200 }, '', 1200)).toBe('juste')
    expect(corrigerSaisie({ reponse: 33.33, tolerance: 0.05 }, '', 33.3)).toBe('juste')
    expect(corrigerSaisie({ reponse: 1200 }, '', 1201)).toBe('faux')
    expect(corrigerSaisie({ reponse: 1200 }, '', null)).toBe('faux')
    expect(corrigerSaisie({ accepte: ["didn't go"] }, ' Didn’t  GO. ')).toBe('juste')
    expect(corrigerSaisie({ accepte: ['está'] }, 'esta')).toBe('accent')
    expect(corrigerSaisie({ accepte: ['took'] }, 'taked')).toBe('faux')
  })
})

describe('progression des exercices', () => {
  beforeEach(() => { oublierProgression() })
  it('un exercice réussi compte une fois et reste acquis ; un raté quitte la liste quand il est réussi', () => {
    let p = noterTotalExos(vide, 'L', ['qcm:q1', 'qcm:q2', 'vf:v1'])
    p = noterExo(p, 'L', 'qcm:q1', false, J)
    expect(exosFaits(p, 'L')).toMatchObject({ total: 3, ok: [], rate: ['qcm:q1'] })
    p = noterExo(noterExo(p, 'L', 'qcm:q1', true, J), 'L', 'qcm:q1', false, J)
    expect(exosFaits(p, 'L')).toMatchObject({ ok: ['qcm:q1'], rate: [] })
    expect(p.jours).toEqual([J])
    expect(etatLabo(p, 'L', ['qcm']).etat).toBe('en-cours')
  })
  it('80 % des exercices réussis : chapitre maîtrisé, même sans les pages par type', () => {
    const cles = Array.from({ length: 10 }, (_, i) => cleExo('qcm', `q${i}`))
    let p = noterTotalExos(vide, 'L', cles)
    for (const c of cles.slice(0, 7)) p = noterExo(p, 'L', c, true, J)
    expect(etatLabo(p, 'L', ['qcm', 'vraiFaux']).etat).toBe('en-cours')
    expect(jauge(p, 'L', ['qcm', 'vraiFaux']).pct).toBe(87)
    p = noterExo(p, 'L', cles[7], true, J)
    expect(etatLabo(p, 'L', ['qcm', 'vraiFaux'])).toMatchObject({ etat: 'maitrise', pct: 100 })
    expect(jauge(p, 'L', ['qcm', 'vraiFaux'])).toMatchObject({ pct: 100, maitrise: true })
  })
  it('un exercice retiré du contenu ne compte plus ; niveau et nombre choisis sont gardés, les valeurs invalides ignorées', () => {
    let p = noterExo(noterTotalExos(vide, 'L', ['qcm:a', 'qcm:b']), 'L', 'qcm:a', true, J)
    p = noterTotalExos(p, 'L', ['qcm:b'])
    expect(exosFaits(p, 'L')).toMatchObject({ total: 1, ok: [] })
    p = choisirTaille(choisirNiveauExos(p, 'L', 3), 20)
    ecrireProgression('c', p)
    expect(lireProgression('c').taille).toBe(20)
    expect(exosFaits(lireProgression('c'), 'L').niveau).toBe(3)
    expect(choisirTaille(p, 7).taille).toBe(10)
  })
})
