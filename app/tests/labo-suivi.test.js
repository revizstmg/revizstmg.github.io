import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { CLE_SUIVI, SORTIE_BANQUE, astuceVue, ecrireSuivi, erreursDuLabo, garderReprise, labosAvecErreurs, lireSuivi, nbErreurs, noterReponse, oublierSuivi, repriseDe, retirerReprise, voirAstuce } from '../src/labo/suivi.js'
import { aDesNiveaux, ordreDesChoix, ordreValide, taillesProposees, tirer } from '../src/labo/tirage.js'
import { creerRng } from '../src/labo/saisie.js'
import { JOURS_REVISION, aRevoir, enregistrerResultat, etapeARejouer, etapesParcours, jauge, prochaineEtape } from '../src/labo/progression.js'

const vide = { erreurs: {}, reprises: {}, astuces: {} }
const J = '2026-12-07'
const faux = (s, id, type = 'qcm', labo = 'L') => noterReponse(s, labo, type, id, false, J)
const juste = (s, id, type = 'qcm', labo = 'L') => noterReponse(s, labo, type, id, true, J)

describe('Labo : banque « À revoir »', () => {
  it('une erreur entre dans la banque, par Labo et par item', () => {
    let s = faux(vide, 'q1')
    s = faux(s, 'v1', 'vf')
    s = faux(s, 'q9', 'qcm', 'autre')
    expect(nbErreurs(s, 'L')).toBe(2)
    expect(nbErreurs(s, 'autre')).toBe(1)
    expect(erreursDuLabo(s, 'L').map((e) => `${e.m}:${e.id}`).sort()).toEqual(['qcm:q1', 'vf:v1'])
    expect(labosAvecErreurs(s).sort((a, b) => (a.laboId < b.laboId ? -1 : 1))).toEqual([{ laboId: 'L', n: 2 }, { laboId: 'autre', n: 1 }])
  })
  it('un item juste 2 fois de suite sort de la banque', () => {
    expect(SORTIE_BANQUE).toBe(2)
    let s = faux(vide, 'q1')
    s = juste(s, 'q1')
    expect(nbErreurs(s, 'L')).toBe(1)
    expect(erreursDuLabo(s, 'L')[0].suite).toBe(1)
    s = juste(s, 'q1')
    expect(nbErreurs(s, 'L')).toBe(0)
    expect(labosAvecErreurs(s)).toEqual([])
  })
  it('une erreur entre deux bonnes réponses remet la série à zéro', () => {
    let s = faux(vide, 'q1')
    s = juste(s, 'q1')
    s = faux(s, 'q1')
    expect(erreursDuLabo(s, 'L')[0].suite).toBe(0)
    s = juste(s, 'q1')
    expect(nbErreurs(s, 'L')).toBe(1)
    s = juste(s, 'q1')
    expect(nbErreurs(s, 'L')).toBe(0)
  })
  it('réussir un item qui n’est pas dans la banque ne change rien', () => {
    expect(juste(vide, 'q1')).toBe(vide)
  })
  it('les items les moins réussis et les plus anciens passent d’abord', () => {
    let s = noterReponse(vide, 'L', 'qcm', 'b', false, '2026-12-05')
    s = noterReponse(s, 'L', 'qcm', 'a', false, '2026-12-01')
    s = noterReponse(s, 'L', 'qcm', 'c', false, '2026-12-06')
    s = noterReponse(s, 'L', 'qcm', 'b', true, '2026-12-06') // b : série 1
    expect(erreursDuLabo(s, 'L').map((e) => e.id)).toEqual(['a', 'c', 'b'])
  })
  it('un type ou un identifiant inconnu est ignoré', () => {
    expect(noterReponse(vide, 'L', 'inconnu', 's1', false, J)).toBe(vide)
    expect(noterReponse(vide, 'L', 'qcm', '', false, J)).toBe(vide)
  })
})

describe('Labo : reprise et astuces', () => {
  it('garde, relit et efface la partie d’un module', () => {
    let s = garderReprise(vide, 'L', 'qcm', { i: 3, questions: [] })
    expect(repriseDe(s, 'L', 'qcm')).toMatchObject({ i: 3 })
    expect(repriseDe(s, 'L', 'cas')).toBeNull()
    expect(repriseDe(s, 'M', 'qcm')).toBeNull()
    s = retirerReprise(s, 'L', 'qcm')
    expect(repriseDe(s, 'L', 'qcm')).toBeNull()
    expect(retirerReprise(s, 'L', 'qcm')).toBe(s)
  })
  it('une astuce vue le reste', () => {
    expect(astuceVue(vide, 'qcm')).toBe(false)
    expect(astuceVue(voirAstuce(vide, 'qcm'), 'qcm')).toBe(true)
  })
})

describe('Labo : stockage du suivi', () => {
  const magasin = {}
  beforeEach(() => { oublierSuivi(); for (const k of Object.keys(magasin)) delete magasin[k]; globalThis.localStorage = { getItem: (k) => magasin[k] ?? null, setItem: (k, v) => { magasin[k] = v } } })
  afterEach(() => { delete globalThis.localStorage })
  it('écrit puis relit par compte', () => {
    ecrireSuivi('a', faux(vide, 'q1'))
    expect(nbErreurs(lireSuivi('a'), 'L')).toBe(1)
    expect(nbErreurs(lireSuivi('b'), 'L')).toBe(0)
  })
  it('stockage bloqué : la copie en mémoire garde la session cohérente, sans exception', () => {
    globalThis.localStorage = { getItem() { throw new Error('bloqué') }, setItem() { throw new Error('bloqué') } }
    expect(() => ecrireSuivi('a', garderReprise(faux(vide, 'q1'), 'L', 'qcm', { i: 2 }))).not.toThrow()
    const s = lireSuivi('a')
    expect(nbErreurs(s, 'L')).toBe(1)
    expect(repriseDe(s, 'L', 'qcm')).toMatchObject({ i: 2 })
  })
  it('pas de stockage du tout : mêmes garanties', () => {
    delete globalThis.localStorage
    expect(() => ecrireSuivi('a', faux(vide, 'q1'))).not.toThrow()
    expect(nbErreurs(lireSuivi('a'), 'L')).toBe(1)
  })
  it('contenu corrompu : on repart d’un suivi vide', () => {
    for (const brut of ['{pas du json', 'null', '[]', '"texte"', JSON.stringify({ a: { erreurs: 'x', reprises: 5, astuces: [] } }), JSON.stringify({ a: { erreurs: { L: { 'qcm:q1': { m: 'inconnu', id: 'q1' } } } } })]) {
      magasin[CLE_SUIVI] = brut
      oublierSuivi()
      expect(lireSuivi('a')).toEqual(vide)
    }
  })
  it('une reprise énorme ou illisible est ignorée', () => {
    const grosse = { i: 1, texte: 'x'.repeat(30000) }
    expect(repriseDe(ecrireSuivi('a', garderReprise(vide, 'L', 'qcm', grosse)), 'L', 'qcm')).toBeNull()
  })
})

describe('Labo : tirage équilibré', () => {
  const sans = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}` }))
  const avec = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}`, niveau: (i % 3) + 1 }))
  it('sans niveau : n éléments distincts', () => {
    const t = tirer(sans, 10, creerRng(3))
    expect(t).toHaveLength(10)
    expect(new Set(t.map((x) => x.id)).size).toBe(10)
    expect(aDesNiveaux(sans)).toBe(false)
  })
  it('avec niveaux : autant de chaque niveau (à un près)', () => {
    for (const graine of [1, 2, 3, 4]) {
      const t = tirer(avec, 10, creerRng(graine))
      expect(t).toHaveLength(10)
      const n = [1, 2, 3].map((nv) => t.filter((x) => x.niveau === nv).length)
      expect(Math.max(...n) - Math.min(...n)).toBeLessThanOrEqual(1)
      expect(new Set(t.map((x) => x.id)).size).toBe(10)
    }
  })
  it('un niveau trop petit est complété par les autres', () => {
    const peu = [...Array.from({ length: 2 }, (_, i) => ({ id: `a${i}`, niveau: 1 })), ...Array.from({ length: 20 }, (_, i) => ({ id: `b${i}`, niveau: 3 }))]
    const t = tirer(peu, 10, creerRng(5))
    expect(t).toHaveLength(10)
    expect(t.filter((x) => x.niveau === 1)).toHaveLength(2)
  })
  it('un niveau hors 1 à 3 est ignoré (compte comme niveau 2)', () => {
    expect(aDesNiveaux([{ niveau: 7 }, { niveau: 'x' }])).toBe(false)
    expect(tirer([{ id: 1, niveau: 9 }, { id: 2 }, { id: 3 }], 2, creerRng(1))).toHaveLength(2)
  })
  it('n ≥ longueur : toute la liste, mélangée', () => {
    expect(tirer(avec, 99, creerRng(1))).toHaveLength(30)
    expect(tirer(sans, 30, creerRng(1))).toHaveLength(30)
  })
  it('tailles proposées : 10 et 20 seulement s’il y a plus de questions', () => {
    expect(taillesProposees(8).nombres).toEqual([])
    expect(taillesProposees(10).nombres).toEqual([])
    expect(taillesProposees(15).nombres).toEqual([10])
    expect(taillesProposees(40).nombres).toEqual([10, 20])
  })
  it('l’ordre des choix est une permutation, et une permutation périmée est refusée', () => {
    const o = ordreDesChoix(4, creerRng(2))
    expect(ordreValide(o, 4)).toBe(true)
    expect(ordreValide(o, 5)).toBe(false)
    expect(ordreValide([0, 0, 1, 2], 4)).toBe(false)
    expect(ordreValide('abc', 3)).toBe(false)
  })
})

describe('Labo : parcours guidé et jauge', () => {
  const vide0 = { labos: {}, jours: [], dernier: null }
  const fait = (p, module, score, id = 'x') => enregistrerResultat(p, id, module, score, J)
  const modules = ['flashcards', 'plusMoins', 'qcm', 'vraiFaux', 'classer', 'cas', 'calcul']
  it('les étapes suivent l’ordre pédagogique, quel que soit l’ordre déclaré', () => {
    expect(etapesParcours(vide0, 'x', modules).map((e) => e.module)).toEqual(['flashcards', 'qcm', 'vraiFaux', 'classer', 'plusMoins', 'cas', 'calcul'])
    expect(etapesParcours(vide0, 'x', ['calcul', 'escalier', 'qcm']).map((e) => e.module)).toEqual(['escalier', 'qcm', 'calcul'])
  })
  it('à faire, en cours, maîtrisé', () => {
    let p = fait(vide0, 'qcm', 60)
    p = fait(p, 'flashcards', 100)
    const e = Object.fromEntries(etapesParcours(p, 'x', modules, (m) => m === 'cas').map((x) => [x.module, x]))
    expect(e.flashcards.etat).toBe('maitrise')
    expect(e.qcm).toMatchObject({ etat: 'en-cours', meilleur: 60 })
    expect(e.cas.etat).toBe('en-cours') // partie à reprendre
    expect(e.vraiFaux.etat).toBe('a-faire')
    expect(etapesParcours(fait(p, 'qcm', 80), 'x', modules).find((x) => x.module === 'qcm').etat).toBe('maitrise')
  })
  it('la prochaine étape est la première non maîtrisée, après celle qu’on vient de finir', () => {
    let p = fait(vide0, 'flashcards', 100)
    expect(prochaineEtape(etapesParcours(p, 'x', modules)).module).toBe('qcm')
    p = fait(p, 'qcm', 90)
    expect(prochaineEtape(etapesParcours(p, 'x', modules)).module).toBe('vraiFaux')
    expect(prochaineEtape(etapesParcours(p, 'x', modules), 'flashcards').module).toBe('vraiFaux')
    // on vient de finir le Cas : la suite, c'est le Calcul
    expect(prochaineEtape(etapesParcours(p, 'x', modules), 'cas').module).toBe('calcul')
    // arrivé au bout : on revient à ce qui reste au début
    expect(prochaineEtape(etapesParcours(p, 'x', modules), 'calcul').module).toBe('vraiFaux')
  })
  it('tout maîtrisé : plus de prochaine étape, on rejoue le plus faible', () => {
    let p = vide0
    for (const m of modules) p = fait(p, m, m === 'qcm' ? 85 : 100)
    const etapes = etapesParcours(p, 'x', modules)
    expect(prochaineEtape(etapes)).toBeNull()
    expect(etapeARejouer(etapes).module).toBe('qcm')
  })
  it('la jauge monte avec les scores et ne dépasse 99 % qu’une fois le chapitre maîtrisé', () => {
    const m = ['flashcards', 'qcm', 'vraiFaux', 'classer']
    expect(jauge(vide0, 'x', m)).toMatchObject({ pct: 0, maitrise: false })
    let p = fait(vide0, 'qcm', 40)
    expect(jauge(p, 'x', m).pct).toBe(Math.round(((40 / 80) / 3) * 100))
    expect(jauge(p, 'x', m).manque).toHaveLength(3)
    p = fait(fait(p, 'qcm', 79), 'vraiFaux', 100)
    p = fait(p, 'classer', 79)
    expect(jauge(p, 'x', m).maitrise).toBe(false)
    expect(jauge(p, 'x', m).pct).toBeLessThanOrEqual(99)
    p = fait(p, 'qcm', 80)
    p = fait(p, 'classer', 100)
    expect(jauge(p, 'x', m)).toEqual({ pct: 100, manque: [], maitrise: true })
  })
  it('« il te manque » nomme ce qui manque, avec le meilleur score', () => {
    const p = fait(vide0, 'qcm', 60)
    const { manque } = jauge(p, 'x', ['qcm', 'vraiFaux', 'classer', 'cas'])
    expect(manque).toEqual(['le QCM à 80 % (meilleur : 60 %)', 'le Vrai/Faux à 80 %', 'un exercice (Classer, Cas) à 80 %'])
  })
  it('la jauge est cohérente avec l’état « maîtrisé » du chapitre', () => {
    const m = ['qcm', 'vraiFaux', 'classer']
    let p = vide0
    for (const [mod, s] of [['qcm', 80], ['vraiFaux', 80], ['classer', 80]]) { p = fait(p, mod, s); expect(jauge(p, 'x', m).maitrise).toBe(mod === 'classer') }
    expect(jauge(vide0, 'x', ['flashcards']).maitrise).toBe(false)
    expect(jauge(fait(vide0, 'flashcards', 100), 'x', ['flashcards'])).toMatchObject({ pct: 100, maitrise: true })
  })
})

describe('Labo : chapitre à revoir', () => {
  const m = ['qcm']
  it('des erreurs en attente le signalent', () => {
    expect(aRevoir({ labos: {} }, 'x', m, 3)).toEqual({ raison: 'erreurs', n: 3 })
  })
  it('maîtrisé depuis longtemps, il est à revoir', () => {
    const p = enregistrerResultat({ labos: {}, jours: [], dernier: null }, 'x', 'qcm', 100, '2026-11-01')
    expect(JOURS_REVISION).toBe(21)
    expect(aRevoir(p, 'x', m, 0, '2026-11-20')).toBeNull()
    expect(aRevoir(p, 'x', m, 0, '2026-12-07')).toMatchObject({ raison: 'ancien', jours: 36 })
  })
  it('un chapitre pas maîtrisé n’est pas « ancien »', () => {
    const p = enregistrerResultat({ labos: {}, jours: [], dernier: null }, 'x', 'qcm', 50, '2026-01-01')
    expect(aRevoir(p, 'x', m, 0, '2026-12-07')).toBeNull()
  })
})
