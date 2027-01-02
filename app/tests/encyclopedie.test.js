import { describe, it, expect, beforeAll, vi } from 'vitest'
import { ALL_CHAPTERS, chargerMatieres, SUBJECTS } from '../src/data/index.js'
import { chercherSujets, ideesDeSujets, miniCours, nomDeReference, ouvrirReference, sujetLie, sujetsDe } from '../src/data/encyclopedie.js'
import { creerTirage, exercicesDuChapitre, exercicesLisibles, pointsDuCours, refDeCarte, titreDeCarte } from '../src/data/scroll.js'
import { carteLisible, methodePour, tropDeSymboles } from '../src/data/methodesMaths.js'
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
    for (const q of ['suite arithmétique', 'TVA', 'inflation', 'PESTEL', 'liberté']) {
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
  it('en maths, la méthode est écrite avec des mots, et aucun morceau d’exercice corrigé', () => {
    const textes = (q) => miniCours(chercherSujets(q, IDS)[0].ref).cartes
    const faire = (q) => textes(q).find((c) => c.puce === '🪜 Comment faire').texte
    expect(faire('suite arithmétique')).toContain('Ajoute le résultat au premier terme')
    expect(faire('suite géométrique')).toContain('Mets la raison à la puissance')
    expect(faire('taux moyen')).toContain('1 ÷ nombre de périodes')
    expect(faire('dérivée')).toContain('Dérive chaque morceau')
    expect(faire('probabilité conditionnelle')).toContain('**Divise**')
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
  it('un exercice gardé se retrouve mot pour mot après un nouveau chargement du site', async () => {
    const gardes = SUBJECTS.filter((s) => IDS.includes(s.id)).flatMap((s) => s.chapters.slice(0, 4).flatMap((th) => [0, 1, 2, 3].flatMap((t) => exercicesDuChapitre(th.id, 0, t).slice(0, 12).map((c) => ({ c, ref: refDeCarte({ ...c, tid: th.id, idx: 0 }) })))))
    expect(gardes.length).toBeGreaterThan(300)
    vi.resetModules()
    const neuf = await import('../src/data/encyclopedie.js')
    for (const { c, ref } of gardes) {
      const r = await neuf.ouvrirReference(ref)
      expect(r.change, `${ref} ${titreDeCarte(c)}`).toBeUndefined()
      expect(r.cartes[0].type).toBe(c.type)
      expect(r.cartes[0].q || r.cartes[0].recto || '').toBe(c.q || c.recto || '')
    }
  }, 90000)
  it('la recherche liée ne souffle jamais la réponse, et une carte reçue a un nom', () => {
    for (const sid of IDS) for (const th of SUBJECTS.find((s) => s.id === sid).chapters) for (const c of exercicesDuChapitre(th.id, 0)) {
      if (!['qcm', 'trou'].includes(c.type)) continue
      const lie = sujetLie({ ...c, sid, tid: th.id, idx: 0 })
      if (lie) expect(lie.titre.toLowerCase()).not.toBe(String(c.choix[c.bonne]).toLowerCase())
    }
    expect(nomDeReference('mot:maths:suite-arithmetique')).toBe('Suite arithmétique')
    expect(nomDeReference('carte:gf-t1/0/tout').length).toBeGreaterThan(3)
  }, 60000)
  it('la recherche ne propose pas de mots qui se ressemblent par hasard', () => {
    const titres = (q) => chercherSujets(q, IDS).map((r) => r.titre)
    expect(titres('bonheur')).not.toContain('Heures supplémentaires')
    expect(titres('vecteur')).not.toContain('Taux directeurs')
    expect(titres('ue')[0]).toMatch(/Union européenne/)
  })
  it('hors du français, pas de mot à retrouver', () => {
    const tirer = creerTirage()
    const matieres = SUBJECTS.filter((s) => IDS.includes(s.id))
    for (let i = 0; i < 40; i++) for (const c of tirer(matieres, { enFrancais: false })) expect(['trou', 'mot']).not.toContain(c.type)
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

describe('maths sans longues formules', () => {
  it('toutes les formules des cours de maths ont leur méthode en mots, et le fil ne montre pas de mur de symboles', async () => {
    await chargerMatieres(['maths', 'p1-maths'])
    let methodes = 0
    for (const id of ['maths', 'p1-maths']) for (const th of SUBJECTS.find((s) => s.id === id).chapters) ALL_CHAPTERS[th.id].cours.forEach((sec, idx) => {
      for (const b of sec.blocks) if (b.t === 'formula' && !b.c.startsWith('def ')) { expect(methodePour(b.c), b.c).toBeTruthy(); methodes++ }
      for (const p of pointsDuCours(th.id, idx)) expect(tropDeSymboles(p.texte), p.texte).toBe(false)
      for (const c of exercicesLisibles(id, th.id, idx)) expect(carteLisible(c), c.q).toBe(true)
    })
    expect(methodes).toBeGreaterThan(25)
    for (const id of ['maths', 'p1-maths']) for (const s of sujetsDe(id)) expect(miniCours(s.ref).cartes.filter((c) => tropDeSymboles(c.texte || '') && c.puce !== '🔎 Un exemple').map((c) => `${s.titre} : ${c.texte}`)).toEqual([])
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
