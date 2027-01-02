import { describe, it, expect, beforeEach } from 'vitest'
import { CLE_PROGRESSION, SEUIL_MAITRISE, badgesEspace, criteres, ecrireProgression, enregistrerResultat, etatLabo, lireProgression, noterJour, noterOuverture, oublierProgression, serie } from '../src/labo/progression.js'
import { bilanMatiere, lignesDuPlan, plan, matiereDuLabo } from '../src/labo/espace.js'
import { chargerMatiere, getSubject } from '../src/data/index.js'

const vide = { labos: {}, jours: [], dernier: null, taille: 10 }
const J = '2026-12-07'
const fait = (p, id, module, score) => enregistrerResultat(p, id, module, score, J)

describe('Labo : critères de maîtrise', () => {
  it('QCM, vrai/faux et un exercice pratique quand ils existent', () => {
    expect(criteres(['flashcards', 'qcm', 'vraiFaux', 'classer', 'cas']).map((c) => c.id)).toEqual(['qcm', 'vraiFaux', 'pratique'])
    expect(criteres(['qcm', 'vraiFaux']).map((c) => c.id)).toEqual(['qcm', 'vraiFaux'])
    expect(criteres(['flashcards', 'qcm']).map((c) => c.id)).toEqual(['qcm'])
    expect(criteres(['calcul']).map((c) => c.id)).toEqual(['pratique'])
  })
  it('un Labo sans QCM, vrai/faux ni exercice se maîtrise en faisant un de ses modules', () => {
    expect(criteres(['flashcards', 'plusMoins']).map((c) => c.id)).toEqual(['lecture'])
    expect(etatLabo(fait(vide, 'x', 'flashcards', 100), 'x', ['flashcards']).etat).toBe('maitrise')
    expect(criteres(['escalier']).map((c) => c.id)).toEqual(['lecture'])
    expect(criteres([])).toEqual([])
  })
  it('pas commencé, en cours, maîtrisé', () => {
    const modules = ['flashcards', 'qcm', 'vraiFaux', 'classer']
    expect(etatLabo(vide, 'x', modules)).toMatchObject({ etat: 'pas-commence', pct: 0 })
    let p = fait(vide, 'x', 'flashcards', 100)
    expect(etatLabo(p, 'x', modules)).toMatchObject({ etat: 'en-cours', pct: 0 })
    p = fait(p, 'x', 'qcm', 90)
    expect(etatLabo(p, 'x', modules)).toMatchObject({ etat: 'en-cours', pct: 33 })
    p = fait(p, 'x', 'vraiFaux', 80)
    expect(etatLabo(p, 'x', modules)).toMatchObject({ etat: 'en-cours', pct: 67 })
    p = fait(p, 'x', 'classer', 79)
    expect(etatLabo(p, 'x', modules).etat).toBe('en-cours') // 79 % ne suffit pas
    p = fait(p, 'x', 'classer', 100)
    expect(etatLabo(p, 'x', modules)).toMatchObject({ etat: 'maitrise', pct: 100 })
  })
  it('le seuil est de 80 % et le meilleur score est gardé (un mauvais essai ne retire rien)', () => {
    expect(SEUIL_MAITRISE).toBe(80)
    let p = fait(vide, 'x', 'qcm', 70)
    expect(etatLabo(p, 'x', ['qcm']).etat).toBe('en-cours')
    p = fait(p, 'x', 'qcm', 80)
    expect(etatLabo(p, 'x', ['qcm']).etat).toBe('maitrise')
    p = fait(p, 'x', 'qcm', 20)
    expect(p.labos.x.modules.qcm).toEqual({ meilleur: 80, parties: 3 })
    expect(etatLabo(p, 'x', ['qcm']).etat).toBe('maitrise')
  })
  it('un score hors limites ou illisible est ramené entre 0 et 100', () => {
    expect(fait(vide, 'x', 'qcm', 250).labos.x.modules.qcm.meilleur).toBe(100)
    expect(fait(vide, 'x', 'qcm', 'abc').labos.x.modules.qcm.meilleur).toBe(0)
    expect(fait(vide, 'x', 'qcm', -5).labos.x.modules.qcm.meilleur).toBe(0)
  })
  it('chaque Labo a sa propre progression', () => {
    const p = fait(vide, 'a', 'qcm', 100)
    expect(etatLabo(p, 'a', ['qcm']).etat).toBe('maitrise')
    expect(etatLabo(p, 'b', ['qcm']).etat).toBe('pas-commence')
  })
})

describe('Labo : série de jours', () => {
  it('compte les jours d’affilée, sans casser la série avant la fin de la journée', () => {
    expect(serie([])).toBe(0)
    expect(serie(['2026-12-07'], '2026-12-07')).toBe(1)
    expect(serie(['2026-12-05', '2026-12-06', '2026-12-07'], '2026-12-07')).toBe(3)
    expect(serie(['2026-12-05', '2026-12-06'], '2026-12-07')).toBe(2) // pas encore travaillé aujourd'hui : la série tient
    expect(serie(['2026-12-04', '2026-12-05'], '2026-12-07')).toBe(0) // un jour manqué : perdue
    expect(serie(['2026-12-01', '2026-12-02', '2026-12-06', '2026-12-07'], '2026-12-07')).toBe(2)
    expect(serie(['2026-12-31', '2027-01-01'], '2027-01-01')).toBe(2) // passage d'année
  })
  it('un résultat compte la journée, une seule fois', () => {
    let p = fait(vide, 'x', 'qcm', 50)
    p = fait(p, 'x', 'qcm', 60)
    expect(p.jours).toEqual([J])
    expect(noterJour(p, J).jours).toEqual([J])
    expect(noterJour(p, '2026-12-08').jours).toEqual([J, '2026-12-08'])
  })
})

describe('Labo : dernier Labo ouvert, badges de l’espace', () => {
  it('retient le dernier Labo (titre propre, chapitre pour le Labo léger)', () => {
    const riche = { id: 'gf-sig-caf', titre: 'Labo : SIG, CAF et ratios', matiere: 'gestion-finance' }
    const auto = { id: 'auto-droit-t5-0', auto: true, titre: 'Labo du chapitre : Le contrat', chapitre: 'Le contrat', matiere: 'droit' }
    expect(noterOuverture(vide, riche, '/labo/gf-sig-caf', J).dernier).toMatchObject({ id: 'gf-sig-caf', titre: 'SIG, CAF et ratios', adresse: '/labo/gf-sig-caf' })
    expect(noterOuverture(noterOuverture(vide, riche, '/labo/gf-sig-caf', J), auto, '/labo/auto/droit-t5/0', J).dernier).toMatchObject({ id: 'auto-droit-t5-0', titre: 'Le contrat' })
  })
  it('badges calculés : premier chapitre, cinq chapitres, séries', () => {
    const ob = (a) => badgesEspace(a).filter((b) => b.obtenu).map((b) => b.id)
    expect(ob({})).toEqual([])
    expect(ob({ maitrises: 1, serieJours: 3 })).toEqual(['premier-chapitre', 'serie-3'])
    expect(ob({ maitrises: 5, serieJours: 7 })).toEqual(['premier-chapitre', 'cinq-chapitres', 'serie-3', 'serie-7'])
  })
})

describe('Labo : stockage par compte, même bloqué', () => {
  beforeEach(() => { oublierProgression(); delete globalThis.localStorage })
  it('sans stockage : copie en mémoire, aucune exception', () => {
    ecrireProgression('a', fait(vide, 'x', 'qcm', 90))
    expect(etatLabo(lireProgression('a'), 'x', ['qcm']).etat).toBe('maitrise')
  })
  it('stockage qui lève des exceptions : la session reste cohérente', () => {
    globalThis.localStorage = { getItem() { throw new Error('bloqué') }, setItem() { throw new Error('bloqué') } }
    expect(() => ecrireProgression('a', fait(vide, 'x', 'qcm', 90))).not.toThrow()
    expect(lireProgression('a').labos.x.modules.qcm.meilleur).toBe(90)
  })
  it('chaque compte repart de zéro, et le contenu illisible est ignoré', () => {
    const magasin = {}
    globalThis.localStorage = { getItem: (k) => magasin[k] ?? null, setItem: (k, v) => { magasin[k] = v } }
    ecrireProgression('a', fait(vide, 'x', 'qcm', 90))
    expect(lireProgression('b')).toEqual(vide)
    oublierProgression()
    expect(lireProgression('a').labos.x.modules.qcm.meilleur).toBe(90)
    magasin[CLE_PROGRESSION] = '{pas du json'
    oublierProgression()
    expect(lireProgression('a')).toEqual(vide)
    magasin[CLE_PROGRESSION] = JSON.stringify({ a: { labos: { x: { modules: { qcm: { meilleur: 'zzz', parties: -4 } } }, y: 12 }, jours: ['n’importe quoi', J], dernier: { id: 3 } } })
    const p = lireProgression('a')
    expect(p.labos.x.modules.qcm).toEqual({ meilleur: 0, parties: 1 })
    expect(p.labos.y).toBeUndefined()
    expect(p.jours).toEqual([J])
    expect(p.dernier).toBeNull()
  })
})

describe('Labo : plan d’une matière', () => {
  it('Gestion-Finance : chapitres du programme, Labo riche (⭐) et Labos légers, sans doublon', async () => {
    expect(plan('gestion-finance')).toEqual([]) // contenu pas encore chargé
    await chargerMatiere('gestion-finance')
    const themes = plan('gestion-finance')
    expect(themes.length).toBeGreaterThan(0)
    const lignes = lignesDuPlan(themes)
    expect(new Set(lignes.map((l) => l.cle)).size).toBe(lignes.length)
    const riche = lignes.filter((l) => l.riche)
    expect(riche.map((l) => l.cle).sort()).toEqual(['gf-budgets-investissement', 'gf-compta-regles', 'gf-couts-decision', 'gf-equilibre', 'gf-facture-paie', 'gf-financement-solvabilite', 'gf-immos-inventaire', 'gf-seuil-rentabilite', 'gf-si', 'gf-sig-caf', 'gf-tva'])
    expect(themes.find((t) => t.themeId === 'gf-t2').groupes.some((g) => g.titre && g.lignes.some((l) => l.cle === 'gf-sig-caf'))).toBe(true)
    // les sections couvertes par le Labo riche n'ont pas de ligne « légère » en plus
    expect(lignes.some((l) => l.cle === 'auto-gf-t2-8')).toBe(false)
    expect(bilanMatiere(lignes, vide)).toEqual({ total: lignes.length, maitrises: 0, commences: 0, pct: 0 })
    const p = fait(vide, 'gf-sig-caf', 'qcm', 100)
    expect(bilanMatiere(lignes, p).commences).toBe(1)
  })
  it('la règle de maîtrise s’applique aux onze Labos riches de Gestion-Finance, quels que soient leurs modules', () => {
    for (const l of lignesDuPlan(plan('gestion-finance')).filter((x) => x.riche)) {
      const mods = l.labo.modules
      expect(criteres(mods).length, l.cle).toBeGreaterThan(0)
      let p = vide
      for (const m of mods) p = enregistrerResultat(p, l.cle, m, 100)
      expect(etatLabo(vide, l.cle, mods).etat, l.cle).toBe('pas-commence')
      expect(etatLabo(p, l.cle, mods).etat, l.cle).toBe('maitrise')
    }
  })
  it('une matière sans programme déclaré (philosophie) range ses Labos par thème, un par thème', async () => {
    await chargerMatiere('philosophie')
    const themes = plan('philosophie')
    expect(themes.length).toBeGreaterThan(0)
    for (const t of themes) { expect(t.groupes).toHaveLength(1); expect(t.groupes[0].titre).toBeNull() }
    const lignes = lignesDuPlan(themes)
    expect(lignes.every((l) => l.riche && !l.labo.auto)).toBe(true)
    expect(lignes).toHaveLength(themes.length)
  })
  it('l’EPS n’a pas d’espace Labo ; les langues en ont un (compréhension écrite)', () => {
    expect(matiereDuLabo(getSubject('langues'))).toBe(true)
    for (const id of ['eps']) { const m = getSubject(id); if (m) expect(matiereDuLabo(m)).toBe(false) }
    expect(matiereDuLabo(getSubject('droit'))).toBe(true)
    expect(plan('eps')).toEqual([])
  })
})
