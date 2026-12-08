import { describe, it, expect, beforeEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { sigCaf, verifierEntreprise, corriger, ORDRE_CALCULS, GENERATEURS, getGenerateur } from '../src/labo/generateurs/index.js'
import { creerRng, lireNombre, estJuste, tolerance, fmtNombre, fmtEuro, melanger, remplir } from '../src/labo/saisie.js'
import { TITRES, BADGES, titreDe, lireLabo, ecrireLabo, gagnerXp, debloquerBadge, noterMeilleur, oublierCopie, CLE_LABO } from '../src/labo/xp.js'
import { LABOS, ONGLETS, laboDuChapitre, labosDuTheme, getLabo, adresseCours } from '../src/labo/index.js'

const donnees = JSON.parse(readFileSync(new URL('../src/labo/data/gf-sig-caf.json', import.meta.url), 'utf8'))
const entreprises = Array.from({ length: 200 }, (_, i) => sigCaf(creerRng(1000 + i)))

describe('Labo : générateur sigCaf (200 entreprises)', () => {
  it('chaque entreprise a une cascade des SIG cohérente et deux CAF égales', () => {
    for (const e of entreprises) {
      expect(verifierEntreprise(e), e.nom).toEqual([])
      const v = e.valeurs
      expect(v.cafAdd, e.nom).toBe(v.cafSous)
      // résultat d'exploitation = produits d'exploitation − charges d'exploitation
      const prod = v.ca + v.ps + v.pi + v.subv + v.reprises + v.pc + v.autresProduits
      const ch = v.achats + v.varStock + v.autresAchats + v.impots + v.personnel + v.dot + v.vnc + v.autresCharges
      expect(prod - ch).toBe(v.re)
      // VA et EBE refaits à la main
      expect(v.va).toBe(v.ca + v.ps + v.pi - (v.achats + v.varStock + v.autresAchats))
      expect(v.ebe).toBe(v.va + v.subv - v.impots - v.personnel)
      expect(v.rn).toBe(v.rcai + v.rex - v.part - v.is)
    }
  })
  it('respecte les fourchettes du cahier des charges', () => {
    for (const e of entreprises) {
      const v = e.valeurs
      expect(v.ca).toBeGreaterThanOrEqual(500000)
      expect(v.ca).toBeLessThanOrEqual(60000000)
      expect(v.ca % 1000).toBe(0)
      const ci = (v.achats + v.varStock + v.autresAchats) / v.ca
      expect(ci).toBeGreaterThan(0.349)
      expect(ci).toBeLessThan(0.601)
      expect(v.personnel / v.ca).toBeGreaterThan(0.24)
      expect(v.personnel / v.ca).toBeLessThan(0.41)
      expect(v.dot / v.ca).toBeGreaterThan(0.029)
      expect(v.dot / v.ca).toBeLessThan(0.101)
      expect(v.caN1).toBeGreaterThan(0)
      expect(e.nom).toBeTruthy()
    }
  })
  it('contient des variations de stocks et des productions stockées négatives, des cessions, des subventions', () => {
    expect(entreprises.some((e) => e.valeurs.ps < 0)).toBe(true)
    expect(entreprises.some((e) => e.valeurs.varStock < 0)).toBe(true)
    expect(entreprises.some((e) => e.valeurs.ps > 0)).toBe(true)
  })
  it('statistiques : environ 20 % de résultats nets négatifs, cession 1 fois sur 2, subventions 1 fois sur 3', () => {
    const n = entreprises.length
    const part = (f) => entreprises.filter(f).length / n
    expect(part((e) => e.valeurs.rn < 0)).toBeGreaterThan(0.1)
    expect(part((e) => e.valeurs.rn < 0)).toBeLessThan(0.3)
    expect(part((e) => e.valeurs.pc > 0)).toBeGreaterThan(0.38)
    expect(part((e) => e.valeurs.pc > 0)).toBeLessThan(0.62)
    expect(part((e) => e.valeurs.subv > 0)).toBeGreaterThan(0.22)
    expect(part((e) => e.valeurs.subv > 0)).toBeLessThan(0.45)
    expect(entreprises.some((e) => e.valeurs.rn < 0 && e.valeurs.cafAdd > 0)).toBe(true) // « RN négatif mais CAF positive »
  })
  it('un jeu de lignes complet, dans l’ordre demandé, avec indice et solution', () => {
    const e = entreprises[0]
    expect(e.lignes.map((l) => l.id)).toEqual(ORDRE_CALCULS)
    expect(e.lignes).toHaveLength(15)
    for (const l of e.lignes) {
      expect(l.formule).toContain('=')
      expect(l.chiffres.length).toBeGreaterThan(0)
      expect(l.calcul).toContain('=')
      expect(Number.isFinite(l.attendu)).toBe(true)
    }
    expect(e.escalier.map((b) => b.id)).toEqual(['ca', 'production', 'va', 'ebe', 're', 'rcai', 'rn'])
    expect(e.caf.montant).toBe(e.valeurs.cafAdd)
  })
  it('le même germe donne la même entreprise', () => {
    expect(sigCaf(creerRng(5)).valeurs).toEqual(sigCaf(creerRng(5)).valeurs)
    expect(sigCaf(creerRng(5)).valeurs).not.toEqual(sigCaf(creerRng(6)).valeurs)
  })
  it('la vérification repère une incohérence', () => {
    const e = structuredClone(entreprises[0])
    e.valeurs.cafSous += 1000
    expect(verifierEntreprise(e).join()).toContain('CAF')
    const f = structuredClone(entreprises[1])
    f.valeurs.re += 1000
    expect(verifierEntreprise(f).join()).toContain('exploitation')
  })
  it('les réponses attendues sont acceptées dans toutes les écritures usuelles', () => {
    for (const e of entreprises.slice(0, 60)) {
      for (const l of e.lignes) {
        const attendu = l.attendu
        const formes = l.unite === '€'
          ? [String(attendu), `${fmtNombre(attendu)} €`, `${attendu} euros`, String(attendu).replace('-', '−'), `${attendu + 0.6}`, `${attendu - 0.9}`]
          : [attendu.toFixed(1), attendu.toFixed(1).replace('.', ',') + ' %', attendu.toFixed(2), attendu.toFixed(2).replace('.', ',') + '%']
        for (const f of formes) {
          const n = lireNombre(f, { entier: l.unite === '€' })
          expect(corriger(l, n).statut, `${e.nom} ${l.id} « ${f} »`).toBe('juste')
        }
        const faux = l.unite === '€' ? attendu + 5 : attendu + 0.2
        expect(corriger(l, faux).statut).toBe('faux')
      }
    }
  })
  it('les erreurs classiques reçoivent un message ciblé', () => {
    let nbStocks = 0, nbCaf = 0
    for (const e of entreprises) {
      const v = e.valeurs
      const L = Object.fromEntries(e.lignes.map((l) => [l.id, l]))
      if (v.ps < 0) { nbStocks++; expect(corriger(L.production, v.ca + Math.abs(v.ps) + v.pi).message).toMatch(/signe/) }
      if (v.varStock !== 0) expect(corriger(L.ci, v.achats - v.varStock + v.autresAchats).message).toMatch(/signe/)
      // CA saisi à la place du RN dans la CAF
      const r = corriger(L.cafAdd, v.ca + v.dot - v.reprises - v.pc + v.vnc)
      if (r.statut === 'faux') { nbCaf++; expect(r.message).toMatch(/chiffre d’affaires/) }
      if (Math.abs(((v.ca - v.caN1) / v.ca) * 100 - v.tVarCA) > 0.06) expect(corriger(L.tVarCA, ((v.ca - v.caN1) / v.ca) * 100).message).toMatch(/N−1/)
    }
    expect(nbStocks).toBeGreaterThan(10)
    expect(nbCaf).toBeGreaterThan(100)
  })
  it('les propositions d’analyse : exactement 3 justes parmi 6, une par thème', () => {
    const g = getGenerateur('sigCaf')
    for (const e of entreprises) {
      const vraies = donnees.analyse.propositions.filter((p) => g.conditions[p.cond](e))
      expect(vraies).toHaveLength(3)
      expect(g.cas(e) in donnees.analyse.modele.conclusions).toBe(true)
      const vars = g.variables(e)
      for (const p of vraies) expect(remplir(p.texte, vars)).not.toMatch(/\{\w+\}/)
      expect(remplir(donnees.analyse.modele.conclusions[g.cas(e)], vars)).not.toMatch(/\{\w+\}/)
    }
  })
})

describe('Labo : lecture tolérante des saisies', () => {
  it('espaces, symboles, virgule ou point', () => {
    expect(lireNombre('1 234 567 €', { entier: true })).toBe(1234567)
    expect(lireNombre('1 234 567')).toBe(1234567)
    expect(lireNombre('12,5 %')).toBe(12.5)
    expect(lireNombre('12.5%')).toBe(12.5)
    expect(lireNombre('−3 200')).toBe(-3200)
    expect(lireNombre('- 3200 euros')).toBe(-3200)
    expect(lireNombre('+45,0')).toBe(45)
    expect(lireNombre('1.234.567', { entier: true })).toBe(1234567)
    expect(lireNombre('1.234,50')).toBe(1234.5)
    expect(lireNombre('1,234.50')).toBe(1234.5)
    expect(lireNombre('(1 200)')).toBe(-1200)
    expect(lireNombre('0,05')).toBe(0.05)
  })
  it('refuse ce qui n’est pas un nombre', () => {
    for (const s of ['', '  ', 'abc', '12abc', '1,2,3x', '--5', '€', '1.2.3', '12 34 a']) expect(lireNombre(s), s).toBeNull()
  })
  it('tolérances : ±1 € et ±0,05 point', () => {
    expect(tolerance('€')).toBe(1)
    expect(tolerance('%')).toBe(0.05)
    expect(estJuste(1000, 1001, '€')).toBe(true)
    expect(estJuste(1000, 1001.5, '€')).toBe(false)
    expect(estJuste(23.5, 23.456, '%')).toBe(true)
    expect(estJuste(23.4, 23.456, '%')).toBe(false)
    expect(estJuste(NaN, 1, '€')).toBe(false)
  })
  it('affichage à la française', () => {
    expect(fmtNombre(1234567)).toBe('1 234 567')
    expect(fmtNombre(-1500)).toBe('−1 500')
    expect(fmtNombre(12.345, 1)).toBe('12,3')
    expect(fmtEuro(0)).toBe('0 €')
    expect(fmtNombre(-0.04, 1)).toBe('0,0')
  })
  it('mélange sans perdre d’élément', () => {
    const l = [1, 2, 3, 4, 5, 6]
    expect([...melanger(l, creerRng(3))].sort()).toEqual(l)
  })
})

describe('Labo : contenu pédagogique', () => {
  const sansTiretLong = (o) => !/[—–]/.test(JSON.stringify(o))
  it('volumes demandés', () => {
    expect(donnees.flashcards.length).toBeGreaterThanOrEqual(14)
    expect(donnees.plusMoins.length).toBeGreaterThanOrEqual(5)
    expect(donnees.qcm.length).toBeGreaterThanOrEqual(15)
    expect(donnees.vraiFaux.length).toBeGreaterThanOrEqual(16)
    expect(donnees.analyse.propositions).toHaveLength(6)
    expect(sansTiretLong(donnees)).toBe(true)
  })
  it('identifiants uniques', () => {
    for (const k of ['flashcards', 'plusMoins', 'qcm', 'vraiFaux']) {
      const ids = donnees[k].map((x) => x.id)
      expect(new Set(ids).size, k).toBe(ids.length)
    }
    const els = donnees.plusMoins.flatMap((f) => f.elements.map((e) => e.id))
    expect(new Set(els).size).toBe(els.length)
  })
  it('QCM : une seule bonne réponse, quatre choix distincts, indice et explication', () => {
    for (const q of donnees.qcm) {
      expect(q.choix, q.id).toHaveLength(4)
      expect(new Set(q.choix).size, q.id).toBe(4)
      expect(Number.isInteger(q.bonne) && q.bonne >= 0 && q.bonne < 4, q.id).toBe(true)
      expect(q.indice.length, q.id).toBeGreaterThan(10)
      expect(q.explication.length, q.id).toBeGreaterThan(10)
      expect(q.notion, q.id).toBeTruthy()
    }
  })
  it('QCM chiffrés : la bonne réponse est bien le résultat du calcul', () => {
    const q = (id) => donnees.qcm.find((x) => x.id === id)
    const bonne = (id) => q(id).choix[q(id).bonne]
    expect(bonne('q2')).toMatch(/^300 000/)
    expect(800000 - 500000).toBe(300000)
    expect(bonne('q4')).toMatch(/^150 000/)
    expect(520000 + 30000 - 20000 - 380000).toBe(150000)
    expect(bonne('q7')).toMatch(/^130 000/)
    expect(60000 + 90000 - 10000 - 25000 + 15000).toBe(130000)
    expect(bonne('q9')).toBe('+20 %')
    expect(((2400000 - 2000000) / 2000000) * 100).toBe(20)
    expect(bonne('q14')).toMatch(/^160 000/)
    expect(200000 + (10000 - 50000)).toBe(160000)
    // les distracteurs ne sont pas des bonnes réponses déguisées
    expect(q('q4').choix).not.toContain('130 000 €')
    expect(q('q7').choix.filter((c) => /^130 000/.test(c))).toHaveLength(1)
  })
  it('vrai/faux : énoncés uniques, booléens, explications', () => {
    for (const v of donnees.vraiFaux) {
      expect(typeof v.vrai, v.id).toBe('boolean')
      expect(v.explication.length, v.id).toBeGreaterThan(10)
    }
    expect(new Set(donnees.vraiFaux.map((v) => v.texte)).size).toBe(donnees.vraiFaux.length)
    expect(donnees.vraiFaux.some((v) => v.vrai)).toBe(true)
    expect(donnees.vraiFaux.some((v) => !v.vrai)).toBe(true)
  })
  it('+ ou − : formules de référence, pièges et signes valides', () => {
    expect(donnees.plusMoins.map((f) => f.id)).toEqual(expect.arrayContaining(['va', 'ebe', 're', 'cafadd', 'cafsous']))
    for (const f of donnees.plusMoins) {
      expect(f.formule).toContain('=')
      expect(f.elements.some((e) => e.signe === 'x'), f.id).toBe(true) // au moins un piège
      expect(f.elements.some((e) => e.signe === '+'), f.id).toBe(true)
      for (const e of f.elements) expect(['+', '-', 'x']).toContain(e.signe)
    }
    const f = (id) => donnees.plusMoins.find((x) => x.id === id)
    const signes = (id) => Object.fromEntries(f(id).elements.map((e) => [e.id.replace(`${id}-`, ''), e.signe]))
    expect(signes('va')).toMatchObject({ mc: '+', prod: '+', ci: '-', pers: 'x' })
    expect(signes('ebe')).toMatchObject({ va: '+', subv: '+', imp: '-', pers: '-', dot: 'x' })
    expect(signes('re')).toMatchObject({ ebe: '+', rep: '+', pc: '+', ap: '+', dot: '-', vnc: '-', ac: '-' })
    expect(signes('cafadd')).toMatchObject({ rn: '+', dot: '+', rep: '-', pc: '-', vnc: '+' })
    expect(signes('cafsous')).toMatchObject({ ebe: '+', ap: '+', pf: '+', pex: '+', ac: '-', cf: '-', cex: '-', part: '-', is: '-', dot: 'x' })
  })
})

describe('Labo : XP, titres et badges', () => {
  beforeEach(() => { oublierCopie(); delete globalThis.localStorage })
  it('titres aux seuils annoncés', () => {
    expect(TITRES.map((t) => [t.seuil, t.nom])).toEqual([[0, 'Stagiaire'], [80, 'Comptable junior'], [200, 'Analyste financier'], [380, 'Contrôleur de gestion'], [600, 'DAF']])
    expect(titreDe(0).nom).toBe('Stagiaire')
    expect(titreDe(79).nom).toBe('Stagiaire')
    expect(titreDe(80).nom).toBe('Comptable junior')
    expect(titreDe(379).nom).toBe('Analyste financier')
    expect(titreDe(600).nom).toBe('DAF')
    expect(titreDe(600).suivant).toBeNull()
    expect(titreDe(100).reste).toBe(100)
    expect(BADGES.map((b) => b.nom)).toEqual(['Sans-faute QCM', '15+ en Vrai/Faux', 'Entreprise bouclée sans indice'])
  })
  it('gain, passage de niveau, badges et meilleurs scores', () => {
    let e = lireLabo('a')
    const r = gagnerXp(e, 75)
    expect(r.nouveauTitre).toBeNull()
    const r2 = gagnerXp(r.etat, 10)
    expect(r2.nouveauTitre).toBe('Comptable junior')
    expect(r2.etat.xp).toBe(85)
    expect(gagnerXp(r2.etat, -5).etat.xp).toBe(85)
    const b = debloquerBadge(r2.etat, 'vf-15')
    expect(b.nouveau).toBe(true)
    expect(debloquerBadge(b.etat, 'vf-15').nouveau).toBe(false)
    expect(debloquerBadge(b.etat, 'inconnu').nouveau).toBe(false)
    const m = noterMeilleur(b.etat, 'vf', 9)
    expect(m.record).toBe(true)
    expect(noterMeilleur(m.etat, 'vf', 5).record).toBe(false)
  })
  it('marche stockage bloqué : tout reste cohérent en mémoire', () => {
    globalThis.localStorage = { getItem() { throw new Error('bloqué') }, setItem() { throw new Error('bloqué') } }
    const e = ecrireLabo('a', gagnerXp(lireLabo('a'), 50).etat)
    expect(e.xp).toBe(50)
    expect(lireLabo('a').xp).toBe(50)
    expect(lireLabo('b').xp).toBe(0) // chaque compte repart de zéro
  })
  it('une seule clé de stockage, par compte, tolérante à un contenu abîmé', () => {
    const magasin = {}
    globalThis.localStorage = { getItem: (k) => magasin[k] ?? null, setItem: (k, v) => { magasin[k] = v } }
    ecrireLabo('a', gagnerXp(lireLabo('a'), 30).etat)
    ecrireLabo('b', gagnerXp(lireLabo('b'), 70).etat)
    expect(Object.keys(magasin)).toEqual([CLE_LABO])
    oublierCopie()
    expect(lireLabo('a').xp).toBe(30)
    expect(lireLabo('b').xp).toBe(70)
    magasin[CLE_LABO] = '{pas du json'
    oublierCopie()
    expect(lireLabo('a').xp).toBe(0)
  })
})

describe('Labo : registre', () => {
  it('le Labo SIG/CAF est relié à toutes les sections de son chapitre (8, 9, 10, 15, 17, 6, 11, 12, 18) de gf-t2', () => {
    const l = getLabo('gf-sig-caf')
    expect(l.theme).toBe('gf-t2')
    expect(l.matiere).toBe('gestion-finance')
    for (const idx of [8, 9, 10, 15, 17, 6, 11, 12, 18]) expect(laboDuChapitre('gf-t2', idx)?.id).toBe('gf-sig-caf')
    for (const idx of [0, 1, 13, 14]) expect(laboDuChapitre('gf-t2', idx)?.id).not.toBe('gf-sig-caf')
    expect(laboDuChapitre('gf-t1', 8)?.id).toBe('gf-compta-regles')
    expect(labosDuTheme('gf-t2')).toHaveLength(3)
    expect(labosDuTheme('autre')).toHaveLength(0)
    expect(adresseCours(l, l.cours[0].idx)).toBe('/subject/gestion-finance/theme/gf-t2/chapter/8')
    expect(l.cours.map((c) => c.idx)).toEqual([8, 10, 18])
  })
  it('chaque Labo qui nomme un générateur en a un, et le moteur connaît huit onglets d’exercices et la lecture', () => {
    for (const l of Object.values(LABOS)) if (l.generateur) expect(GENERATEURS[l.generateur]).toBeTruthy()
    expect(ONGLETS.map((o) => o.id)).toEqual(['escalier', 'flashcards', 'plus-moins', 'qcm', 'vrai-faux', 'classer', 'cas', 'calcul', 'lecture', 'epreuve'])
    // Le Labo SIG/CAF déclare ses huit modules, dans l'ordre des onglets
    expect(getLabo('gf-sig-caf').modules).toEqual(['escalier', 'flashcards', 'plusMoins', 'qcm', 'vraiFaux', 'classer', 'cas', 'calcul'])
  })
})
