import { describe, it, expect, beforeEach } from 'vitest'
import { compiler, evaluer } from '../src/labo/epreuve/expr.js'
import { lireEnsemble, memeEnsemble, formaterEnsemble, partEnsemble } from '../src/labo/epreuve/ensembles.js'
import { corrigerQuestion, estRepondue, lireValeur, normaliserTexte } from '../src/labo/epreuve/corriger.js'
import { valeurCourbe, fenetre, graduations } from '../src/labo/epreuve/courbe.js'
import { NOTE_MAITRISE, SEUIL_EPREUVE as SEUIL_NOTE, cleQuestion, epreuveDeVersion, exercicesDuMode, garderCopie, lireCopies, messageNote, noterCopie, oublierCopies, pourcentage, questionsDuMode, validerEpreuve, validerFichierEpreuves, versionSuivante, versionsDe, xpEpreuve, formatDuree } from '../src/labo/epreuve/epreuve.js'
import { EPREUVES_TEST, VERSION_A, genererB } from './fixtures/epreuve-test.js'
import { SEUIL_EPREUVE, criteres, enregistrerResultat, etatLabo, etapesParcours, jauge } from '../src/labo/progression.js'
import { creerRng } from '../src/labo/saisie.js'
import { noterReponse, erreursDuLabo } from '../src/labo/suivi.js'

globalThis.location = { hostname: 'localhost' }
globalThis.__GENERATEURS_TEST__ = { fixtureEpreuveB: { generer: genererB } }

describe('expressions sûres', () => {
  it('lit les nombres, fractions et fonctions', () => {
    expect(evaluer('3/4')).toBe(0.75)
    expect(evaluer('2×(3+1)')).toBe(8)
    expect(evaluer('-2^2')).toBe(-4)
    expect(compiler('3(x+2)')(1)).toBe(9)
    expect(compiler('2x^2-1')(3)).toBe(17)
    expect(compiler('20x−180')(10)).toBe(20)
    expect(evaluer('sqrt(16)')).toBe(4)
  })
  it('refuse le code', () => {
    expect(compiler('alert(1)')).toBeNull()
    expect(compiler('constructor')).toBeNull()
    expect(compiler('1+')).toBeNull()
    expect(compiler('')).toBeNull()
  })
})

describe('ensembles', () => {
  const e = (t) => lireEnsemble(t)
  it('compare mathématiquement', () => {
    expect(memeEnsemble(e(']−∞;2]∪[5;+∞['), e('[5;+∞[∪]−∞;2]'))).toBe(true)
    expect(memeEnsemble(e(']-inf ; 2] U [5 ; +inf['), e(']−∞ ; 2] ∪ [5 ; +∞['))).toBe(true)
    expect(memeEnsemble(e(']-inf,2]u[5,+inf['), e(']−∞;2]∪[5;+∞['))).toBe(true)
    expect(memeEnsemble(e('[1;2]∪[2;3]'), e('[1;3]'))).toBe(true)
    expect(memeEnsemble(e('[1;2[∪]2;3]'), e('[1;3]'))).toBe(false)
    expect(memeEnsemble(e('[1;2[∪[2;3]'), e('[1;3]'))).toBe(true)
    expect(memeEnsemble(e('[9 ; 50]'), e('[9;50]'))).toBe(true)
    expect(memeEnsemble(e('[9;50['), e('[9;50]'))).toBe(false)
  })
  it('lit décimales, fractions, ensembles finis et vide', () => {
    expect(memeEnsemble(e('[1,5;3]'), e('[3/2;3]'))).toBe(true)
    expect(memeEnsemble(e('{2;5}'), e('[2;2]∪[5;5]'))).toBe(true)
    expect(e('∅').intervalles).toEqual([])
    expect(e('abc')).toBeNull()
    expect(e('[3;1]')).toBeNull()
    expect(e('')).toBeNull()
  })
  it('les bornes infinies sont ouvertes', () => {
    expect(memeEnsemble(e('[−∞;2]'), e(']−∞;2]'))).toBe(true)
  })
  it('formate', () => { expect(formaterEnsemble(e(']-inf;2]U[5;+inf['))).toBe(']−∞ ; 2] ∪ [5 ; +∞[') })
  it('part des bornes', () => {
    expect(partEnsemble(e(']−∞;2[∪[5;+∞['), e(']−∞;2]∪[5;+∞['))).toBeGreaterThan(0)
    expect(partEnsemble(e(']−∞;2[∪[5;+∞['), e(']−∞;2]∪[5;+∞['))).toBeLessThan(1)
    expect(partEnsemble(e('[7;8]'), e(']−∞;2]∪[5;+∞['))).toBe(0)
  })
})

describe('correction par type', () => {
  it('nombre : formats, tolérance, partiel', () => {
    const q = { type: 'nombre', reponse: 1200.5, tolerance: 0.01, points: 2 }
    expect(corrigerQuestion(q, '1 200,5').statut).toBe('juste')
    expect(corrigerQuestion(q, '1.200,5').statut).toBe('juste')
    expect(corrigerQuestion(q, '2401/2').statut).toBe('juste')
    expect(corrigerQuestion(q, '1200').statut).toBe('faux')
    expect(corrigerQuestion(q, '').statut).toBe('vide')
    expect(corrigerQuestion({ type: 'nombre', reponse: '3/4' }, '0,75').statut).toBe('juste')
    expect(corrigerQuestion({ type: 'nombre', reponse: 0.75 }, '3/4').statut).toBe('juste')
    const p = corrigerQuestion({ type: 'nombre', reponse: 9, points: 2, partiel: [{ valeur: -9, part: 0.5 }] }, '−9')
    expect(p.statut).toBe('partiel')
    expect(p.points).toBe(1)
    expect(lireValeur('12 %')).toBe(12)
    expect(lireValeur('abc')).toBeNull()
  })
  it('texte : accents, casse, synonymes, mots-clés partiels', () => {
    const q = { type: 'texte', groupes: [['déficit', 'perte'], ['bénéfice', 'gain']], points: 2 }
    expect(corrigerQuestion(q, 'Une PERTE ou un Benefice').statut).toBe('juste')
    const p = corrigerQuestion(q, 'une perte')
    expect(p.statut).toBe('partiel')
    expect(p.points).toBe(1)
    expect(corrigerQuestion({ type: 'texte', acceptees: ['perte', 'déficit'] }, 'DEFICIT !').statut).toBe('juste')
    expect(corrigerQuestion({ type: 'texte', acceptees: ['ca'] }, 'cacao').statut).toBe('faux')
    expect(normaliserTexte('Œuvre, À côté')).toBe('oeuvre a cote')
  })
  it('intervalle : égalité mathématique et points partiels', () => {
    const q = { type: 'intervalle', reponse: ']−∞ ; 2] ∪ [5 ; +∞[', points: 2 }
    expect(corrigerQuestion(q, '[5;+inf[ U ]-inf;2]').statut).toBe('juste')
    const p = corrigerQuestion(q, ']−∞;2[∪[5;+∞[')
    expect(p.statut).toBe('partiel')
    expect(corrigerQuestion(q, 'oups').statut).toBe('faux')
    expect(corrigerQuestion(q, '').statut).toBe('vide')
  })
  it('tableau de signes : une case juste = une part', () => {
    const q = VERSION_A.exercices[1].questions[0]
    const juste = q.lignes.map((l) => [...l.signes])
    expect(corrigerQuestion(q, juste).statut).toBe('juste')
    const un = q.lignes.map((l) => ['', '', '', '', '', '', ''])
    un[0][1] = '-'
    const r = corrigerQuestion(q, un)
    expect(r.statut).toBe('partiel')
    expect(r.points).toBeGreaterThan(0)
    expect(r.points).toBeLessThan(1)
    expect(corrigerQuestion(q, undefined).statut).toBe('vide')
    // la barre double s'écrit « | » ou « ‖ », le moins « − » ou « - »
    const q2 = { type: 'tableauSignes', valeurs: ['0', '2', '5'], lignes: [{ nom: 'f', signes: ['', '−', '|', '+', ''] }], points: 1 }
    expect(corrigerQuestion(q2, [['', '-', '‖', '+', '']]).statut).toBe('juste')
  })
  it('lecture graphique : point, valeur, interprétation', () => {
    const q = VERSION_A.exercices[2].questions[0]
    expect(corrigerQuestion(q, { p: [0, -44], c: { 0: '-44', 1: 'une perte' } }).statut).toBe('juste')
    const r = corrigerQuestion(q, { p: [0, -44], c: { 0: '−45', 1: 'bénéfice' } })
    expect(r.statut).toBe('partiel')
    expect(r.points).toBe(2)
    expect(corrigerQuestion(q, { p: [30, 5], c: {} }).statut).toBe('faux')
    expect(corrigerQuestion(q, undefined).statut).toBe('vide')
    const q2 = VERSION_A.exercices[2].questions[1]
    expect(corrigerQuestion(q2, { p: [20, 156] }).statut).toBe('juste')
    expect(corrigerQuestion(q2, { p: [5, 43] }).statut).toBe('faux')
  })
  it('tableau : correction par case', () => {
    const q = VERSION_A.exercices[3].questions[0]
    expect(corrigerQuestion(q, [['−44', '106', '156', '106']]).statut).toBe('juste')
    const r = corrigerQuestion(q, [['-44', '100', '', '']])
    expect(r.statut).toBe('partiel')
    expect(r.points).toBe(0.5)
  })
  it('écriture : ligne juste, bon compte seul, lignes en trop', () => {
    const q = VERSION_A.exercices[4].questions[0]
    expect(corrigerQuestion(q, [{ c: '401', d: '', k: '1 440' }, { c: '607', d: '1200', k: '' }, { c: '44566', d: '240', k: '' }]).statut).toBe('juste')
    const p = corrigerQuestion(q, [{ c: '607', d: '1200', k: '' }, { c: '44566', d: '200', k: '' }, { c: '401', d: '', k: '1440' }])
    expect(p.statut).toBe('partiel')
    expect(p.points).toBeCloseTo(2.5, 1)
    const trop = corrigerQuestion(q, [{ c: '607', d: '1200', k: '' }, { c: '44566', d: '240', k: '' }, { c: '401', d: '', k: '1440' }, { c: '512', d: '5', k: '' }])
    expect(trop.points).toBeLessThan(3)
    expect(corrigerQuestion(q, [{ c: '', d: '', k: '' }]).statut).toBe('vide')
    // le sens compte : crédit au lieu de débit n'est pas une ligne juste
    expect(corrigerQuestion(q, [{ c: '607', d: '', k: '1200' }]).points).toBeLessThan(1)
  })
  it('ordre : places justes', () => {
    const q = { type: 'ordre', elements: ['a', 'b', 'c', 'd'], points: 2 }
    expect(corrigerQuestion(q, [0, 1, 2, 3]).statut).toBe('juste')
    expect(corrigerQuestion(q, [1, 0, 2, 3]).statut).toBe('partiel')
    expect(corrigerQuestion(q, [3, 2, 1, 0]).statut).toBe('faux')
    expect(corrigerQuestion(q, undefined).statut).toBe('vide')
  })
  it('qcm, vrai/faux et variante qcm', () => {
    expect(corrigerQuestion({ type: 'qcm', choix: ['a', 'b', 'c'], bonne: 1 }, 1).statut).toBe('juste')
    expect(corrigerQuestion({ type: 'vf', vrai: false }, true).statut).toBe('faux')
    const q = VERSION_A.exercices[0].questions[0]
    expect(corrigerQuestion(q, { qcm: 0 }).statut).toBe('juste')
    expect(corrigerQuestion(q, { qcm: 1 }).statut).toBe('faux')
    expect(estRepondue(q, { qcm: null })).toBe(false)
    expect(estRepondue(q, { qcm: 2 })).toBe(true)
  })
  it('estRepondue par type', () => {
    expect(estRepondue({ type: 'nombre' }, '  ')).toBe(false)
    expect(estRepondue({ type: 'nombre' }, '0')).toBe(true)
    expect(estRepondue({ type: 'tableauSignes' }, [['', ''], ['', '']])).toBe(false)
    expect(estRepondue({ type: 'tableauSignes' }, [['', '+']])).toBe(true)
    expect(estRepondue({ type: 'lectureGraphique' }, { p: [1, 2] })).toBe(true)
    expect(estRepondue({ type: 'lectureGraphique' }, { c: { 0: '' } })).toBe(false)
    expect(estRepondue({ type: 'ecriture' }, [{ c: '', d: '', k: '' }])).toBe(false)
    expect(estRepondue({ type: 'ordre' }, undefined)).toBe(false)
  })
})

describe('courbes', () => {
  it('fonction et liste de points', () => {
    const f = { fonction: '-0.5*x^2+20*x-44', xmin: 0, xmax: 40 }
    expect(valeurCourbe(f, 0)).toBe(-44)
    expect(valeurCourbe(f, 20)).toBe(156)
    const p = { points: [[0, 0], [10, 100], [20, 50]], xmin: 0, xmax: 20 }
    expect(valeurCourbe(p, 5)).toBe(50)
    expect(valeurCourbe(p, 15)).toBe(75)
    expect(valeurCourbe(p, 25)).toBeNaN()
    expect(valeurCourbe({ fonction: 'x/0' }, 1)).toBeNaN()
  })
  it('fenêtre et graduations', () => {
    const w = fenetre({ fonction: 'x^2', xmin: 0, xmax: 10 })
    expect(w.ymax).toBeGreaterThanOrEqual(100)
    expect(w.pasX).toBeGreaterThan(0)
    expect(graduations(0, 10, 5)).toEqual([0, 5, 10])
    expect(graduations(-3, 3, 1).length).toBe(7)
  })
})

describe('épreuve : modes, barème, note', () => {
  const ep = VERSION_A
  it('conditions réelles : ni QCM ni vrai/faux ; guidé : tout', () => {
    const reel = questionsDuMode(ep, 'reel')
    const guide = questionsDuMode(ep, 'guide')
    expect(reel.some((q) => ['qcm', 'vf'].includes(q.type))).toBe(false)
    expect(guide.length).toBe(reel.length + 2)
    expect(exercicesDuMode(ep, 'reel').length).toBe(7)
  })
  it('la version A du fixture est valide et couvre tous les types', () => {
    expect(validerEpreuve(ep)).toEqual([])
    const types = new Set(questionsDuMode(ep, 'guide').map((q) => q.type))
    for (const t of ['nombre', 'texte', 'intervalle', 'tableauSignes', 'point', 'lectureGraphique', 'tableau', 'ecriture', 'ordre', 'qcm', 'vf']) expect(types.has(t)).toBe(true)
  })
  it('note sur 20 : copie parfaite, vide, partielle', () => {
    const parfaite = {
      'e1.q1': '9', 'e1.q2': '[9;50]',
      'e2.q1': ep.exercices[1].questions[0].lignes.map((l) => [...l.signes]), 'e2.q2': '7500',
      'e3.q1': { p: [0, -44], c: { 0: '-44', 1: 'perte' } }, 'e3.q2': { p: [20, 156] },
      'e4.q1': [['-44', '106', '156', '106']],
      'e5.q1': [{ c: '607', d: '1200', k: '' }, { c: '44566', d: '240', k: '' }, { c: '401', d: '', k: '1440' }],
      'e6.q1': ']-inf;1[U]4;+inf[',
      'e7.q1': 'le chiffre d’affaires qui couvre les charges', 'e7.q2': [0, 1, 2],
    }
    const n = noterCopie(ep, 'reel', parfaite)
    expect(n.note).toBe(20)
    expect(n.repondues).toBe(n.total)
    expect(n.parExercice.reduce((s, x) => s + x.obtenus, 0)).toBe(20)
    const v = noterCopie(ep, 'reel', {})
    expect(v.note).toBe(0)
    expect(v.repondues).toBe(0)
    const mi = noterCopie(ep, 'reel', { 'e1.q1': '9', 'e1.q2': '[9;50]' })
    expect(mi.note).toBe(2)
  })
  it('en guidé, la note est ramenée sur 20', () => {
    const n = noterCopie(ep, 'guide', { 'e1.q3': true, 'e1.q1': '9' })
    expect(n.max).toBeGreaterThan(20)
    expect(n.note).toBe(Math.round(((1 + 1) / n.max) * 20 * 2) / 2)
  })
  it('seuil de maîtrise, message, XP', () => {
    expect(NOTE_MAITRISE).toBe(14)
    expect(SEUIL_NOTE).toBe(70)
    expect(SEUIL_EPREUVE).toBe(SEUIL_NOTE)
    expect(pourcentage(14)).toBe(70)
    expect(xpEpreuve(20)).toBe(50)
    expect(xpEpreuve(10)).toBe(20)
    expect(messageNote(19)).toMatch(/Excellent/)
    expect(messageNote(5)).toMatch(/pas encore/)
    expect(formatDuree(671)).toBe('11:11')
    expect(formatDuree(3725)).toBe('1:02:05')
  })
})

describe('versions et générateurs', () => {
  it('liste, tirage reproductible et distinct', () => {
    expect(versionsDe(EPREUVES_TEST)).toEqual([{ id: 'A', titre: 'Version A', genere: false }, { id: 'B', titre: 'Version B', genere: true }])
    const a = epreuveDeVersion(EPREUVES_TEST, 'B~7')
    const b = epreuveDeVersion(EPREUVES_TEST, 'B~7')
    const c = epreuveDeVersion(EPREUVES_TEST, 'B~8')
    expect(a).toEqual(b)
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(c))
    expect(a.vid).toBe('B~7')
    expect(epreuveDeVersion(EPREUVES_TEST, 'Z')).toBeNull()
    expect(epreuveDeVersion(EPREUVES_TEST, 'A').vid).toBe('A')
  })
  it('version suivante : celle pas encore rendue', () => {
    expect(versionSuivante(EPREUVES_TEST, 'A', ['A'])).toMatch(/^B~\d+$/)
    expect(versionSuivante(EPREUVES_TEST, 'B~3', [])).toBe('A')
    expect(versionSuivante(EPREUVES_TEST, 'A', ['A', 'B'])).toMatch(/^B~/)
  })
  it('le fichier d’épreuves du fixture est valide (100 tirages du générateur)', () => {
    expect(validerFichierEpreuves(EPREUVES_TEST, { id: 'fixture-epreuve', sections: 2, tirages: 100 })).toEqual([])
  })
  it('détecte un barème faux, un type inconnu, une réponse illisible', () => {
    const mauvais = { id: 'x', titre: 'x', exercices: [{ id: 'a', titre: 't', enonce: 'Énoncé assez long.', questions: [
      { id: '1', type: 'nombre', enonce: 'q', reponse: 1, points: 1, explication: 'explication ok ok' },
      { id: '2', type: 'bizarre', enonce: 'q', points: 1 },
      { id: '3', type: 'intervalle', enonce: 'q', reponse: 'zzz', explication: 'explication ok ok' },
    ] }] }
    const pb = validerEpreuve(mauvais).join('|')
    expect(pb).toMatch(/inconnu/)
    expect(pb).toMatch(/intervalle illisible/)
    expect(pb).toMatch(/barème/)
  })
  it('un générateur (tirages) ne produit jamais de NaN et reste valide', () => {
    const rng = creerRng(5)
    for (let i = 0; i < 100; i++) {
      const ep = { id: 'B', ...genererB(rng) }
      expect(JSON.stringify(ep)).not.toMatch(/NaN|undefined|null/)
      expect(validerEpreuve(ep)).toEqual([])
    }
  })
})

describe('copies conservées (stockage bloqué toléré)', () => {
  beforeEach(() => { oublierCopies(); delete globalThis.localStorage })
  it('garde les copies en mémoire quand le stockage est bloqué', () => {
    globalThis.localStorage = { getItem() { throw new Error('bloqué') }, setItem() { throw new Error('bloqué') } }
    expect(lireCopies('c', 'l')).toEqual([])
    garderCopie('c', 'l', { vid: 'A', titre: 'Version A', mode: 'reel', note: 12, max: 20, duree: 600, date: 1, reponses: {} })
    garderCopie('c', 'l', { vid: 'B~2', titre: 'Version B', mode: 'reel', note: 15, max: 20, duree: 300, date: 2, reponses: {} })
    expect(lireCopies('c', 'l').map((x) => x.note)).toEqual([15, 12])
    expect(lireCopies('autre', 'l')).toEqual([])
  })
  it('ignore un contenu illisible', () => {
    globalThis.localStorage = { getItem: () => '{pas du json', setItem() {} }
    expect(lireCopies('c', 'l')).toEqual([])
  })
})

describe('progression : l’épreuve compte à 14/20', () => {
  it('critère, état, jauge, parcours', () => {
    expect(criteres(['epreuve']).map((c) => c.id)).toEqual(['epreuve'])
    expect(criteres(['qcm', 'epreuve']).map((c) => c.id)).toEqual(['qcm', 'epreuve'])
    let p = enregistrerResultat({ labos: {}, jours: [], dernier: null }, 'l', 'epreuve', pourcentage(13.5))
    expect(etatLabo(p, 'l', ['epreuve']).etat).toBe('en-cours')
    expect(jauge(p, 'l', ['epreuve']).manque[0]).toMatch(/14\/20/)
    p = enregistrerResultat(p, 'l', 'epreuve', pourcentage(14))
    expect(etatLabo(p, 'l', ['epreuve']).etat).toBe('maitrise')
    expect(jauge(p, 'l', ['epreuve']).pct).toBe(100)
    const q = enregistrerResultat(p, 'l', 'qcm', 40)
    expect(etatLabo(q, 'l', ['qcm', 'epreuve']).etat).toBe('en-cours')
    const etapes = etapesParcours(p, 'l', ['qcm', 'epreuve'])
    expect(etapes.map((e) => e.module)).toEqual(['qcm', 'epreuve'])
    expect(etapes[1].etat).toBe('maitrise')
  })
  it('les erreurs d’épreuve entrent dans la banque et en sortent après deux réussites', () => {
    let s = { erreurs: {}, reprises: {}, astuces: {} }
    s = noterReponse(s, 'l', 'epreuve', 'A|e1.q1', false)
    expect(erreursDuLabo(s, 'l')).toHaveLength(1)
    s = noterReponse(s, 'l', 'epreuve', 'A|e1.q1', true)
    s = noterReponse(s, 'l', 'epreuve', 'A|e1.q1', true)
    expect(erreursDuLabo(s, 'l')).toHaveLength(0)
  })
  it('cleQuestion', () => { expect(cleQuestion({ id: 'e1' }, { id: 'q2' })).toBe('e1.q2') })
})
