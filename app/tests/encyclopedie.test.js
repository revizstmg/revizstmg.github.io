import { describe, it, expect, beforeAll } from 'vitest'
import { chargerMatieres, SUBJECTS } from '../src/data/index.js'
import { chercherSujets, ideesDeSujets, miniCours, ouvrirReference, sujetsDe } from '../src/data/encyclopedie.js'
import { creerTirage, refDeCarte, titreDeCarte } from '../src/data/scroll.js'
import { mergeProgress, noter } from '../src/progression.js'

const IDS = ['maths', 'gestion-finance', 'droit', 'management', 'economie', 'philosophie']
const REFERENCE = /^(mot|carte):[A-Za-z0-9:/_.-]{3,140}$/ // la même règle que la base (revizstmg_partages)
beforeAll(async () => { await chargerMatieres(IDS) }, 60000)

describe('encyclopédie de Scroll', () => {
  it('trouve le sujet malgré les fautes, les accents, le pluriel et une question entière', () => {
    const premier = (q) => chercherSujets(q, IDS)[0]?.titre
    for (const q of ['suite arithmétique', 'suite arithmérique', 'SUITES ARITHMETIQUES', 'c’est quoi une suite arithmétique ?']) expect(premier(q), q).toBe('Suite arithmétique')
    expect(premier('tva')).toBe('TVA')
    expect(premier('bfr')).toBe('BFR')
    expect(premier('seuil rentabilité')).toBe('Seuil de rentabilité')
    expect(premier('inflasion')).toBe('Inflation')
    expect(premier('contrat de travail')).toBe('Contrat de travail')
    expect(chercherSujets('zzzz', IDS)).toEqual([])
    expect(chercherSujets(' ', IDS)).toEqual([])
  })
  it('un mini-cours commence par la définition et finit par un mini-quiz jouable', () => {
    for (const q of ['suite arithmétique', 'TVA', 'inflation', 'PESTEL', 'bonheur']) {
      const { ref } = chercherSujets(q, IDS)[0]
      const m = miniCours(ref)
      expect(m.cartes.length, q).toBeGreaterThanOrEqual(2)
      expect(m.cartes.length, q).toBeLessThanOrEqual(6)
      expect(m.cartes[0].puce).toBe('📖 C’est quoi ?')
      const quiz = m.cartes.at(-1)
      expect(['qcm', 'trou']).toContain(quiz.type)
      expect(quiz.choix[quiz.bonne]).toBeTruthy()
      for (const c of m.cartes) expect(c.ref).toBe(ref)
    }
  })
  it('la suite arithmétique a sa formule, et aucun morceau d’exercice corrigé', () => {
    const textes = (q) => miniCours(chercherSujets(q, IDS)[0].ref).cartes
    expect(textes('suite arithmétique').find((c) => c.puce === '📐 La formule').texte).toContain('uₙ = u₀ + n × r')
    expect(textes('suite géométrique').find((c) => c.puce === '📐 La formule').texte).toContain('uₙ = u₀ × qⁿ')
    for (const sid of IDS) for (const s of sujetsDe(sid).slice(0, 25)) for (const c of miniCours(s.ref).cartes) expect(`${c.titre || ''}`).not.toMatch(/^Étape \d/)
  }, 60000)
  it('tous les sujets ont une définition, une référence unique et acceptée par la base', () => {
    for (const sid of IDS) {
      const l = sujetsDe(sid)
      expect(l.length).toBeGreaterThan(50)
      expect(new Set(l.map((s) => s.ref)).size, sid).toBe(l.length)
      for (const s of l) { expect(s.ref).toMatch(REFERENCE); expect(s.def.length).toBeGreaterThan(11) }
    }
    expect(ideesDeSujets(IDS)).toHaveLength(10)
  })
  it('une carte du fil se retrouve par sa référence', async () => {
    const tirer = creerTirage()
    const matieres = SUBJECTS.filter((s) => IDS.includes(s.id))
    for (let i = 0; i < 15; i++) for (const c of tirer(matieres)) {
      expect(c.ref).toMatch(REFERENCE)
      expect(c.ref).toBe(refDeCarte(c))
      const r = await ouvrirReference(c.ref)
      expect(r.cartes[0].ref, c.id).toBe(c.ref)
      expect(r.titre).toBe(titreDeCarte(c))
    }
    for (const mauvaise of ['', 'mot:inconnu:x', 'mot:maths:n-existe-pas', 'carte:zz/0/abc', 'carte:', 'autre:x:y']) expect(await ouvrirReference(mauvaise)).toBeNull()
  }, 60000)
  it('une matière aimée revient plus souvent, sans prendre toute la place', () => {
    const tirer = creerTirage()
    const matieres = SUBJECTS.filter((s) => IDS.includes(s.id))
    const sids = Array.from({ length: 140 }, () => tirer(matieres, { exercices: false, aimees: { droit: 30 } })[0].sid)
    const part = sids.filter((s) => s === 'droit').length / sids.length
    expect(part).toBeGreaterThan(0.24)
    expect(part).toBeLessThan(0.34)
    for (let i = 1; i < sids.length; i++) expect(sids[i]).not.toBe(sids[i - 1])
  }, 60000)
})

describe('likes', () => {
  it('se fusionnent entre deux appareils, retrait compris', () => {
    const a = { ref: 'mot:maths:suite', sid: 'maths', titre: 'Suite' }, b = { ref: 'mot:droit:contrat', sid: 'droit', titre: 'Contrat' }
    const base = noter({ likes: [] }, { likes: [a] }, { appareil: 'un', maintenant: 1000 })
    const tel = noter(base, { ...base, likes: [] }, { appareil: 'un', maintenant: 3000 })
    const ordi = noter(base, { ...base, likes: [b, a] }, { appareil: 'deux', maintenant: 2000 })
    expect(mergeProgress(tel, ordi, 4000).likes).toEqual([b])
    expect(mergeProgress(ordi, tel, 4000).likes).toEqual([b])
  })
})
