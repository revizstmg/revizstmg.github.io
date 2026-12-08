import { describe, it, expect, beforeEach } from 'vitest'
import { ENTREES, PAR_LANGUE } from '../src/labo/registre/index.js'
import { getLabo, labosLecture, ongletParDefaut, ongletsDisponibles, aContenu, ONGLETS, MODULES } from '../src/labo/index.js'
import {
  LANGUES, NIVEAUX, candidatsJustification, decouper, entreeLecture, evaluer, idQuestion, nbMots, passageDe, phrasesJustes, planDuTexte,
  planValide, reprendreLecture, texteSuivant, toutesLesQuestions, trouverQuestion,
} from '../src/labo/lecture.js'
import {
  choisirNiveauLecture, criteres, enregistrerLecture, etapesParcours, etatLabo, jauge, lireProgression, ecrireProgression, niveauLecture,
  niveauxMaitrises, oublierProgression, reussisDuNiveau, resultatTexte, meilleurNiveauLecture,
} from '../src/labo/progression.js'
import { erreursDuLabo, noterReponse, oublierSuivi } from '../src/labo/suivi.js'
import { matiereLangues, plan } from '../src/labo/espace.js'
import { creerRng } from '../src/labo/saisie.js'
import { validerLecture } from './labo-validation.js'
import { DONNEES_LECTURE_AR_TEST, DONNEES_LECTURE_TEST, ENTREE_LECTURE_TEST, TEXTE_A2_MAIN } from './fixtures/lecture-test.js'

const fichiers = import.meta.glob('../src/labo/data/lng-*-lecture.json', { eager: true })

describe('contenu des Labos de compréhension écrite (fichiers lng-<l>-lecture.json présents)', () => {
  for (const [chemin, m] of Object.entries(fichiers)) {
    const id = /(lng-[a-z]+-lecture)\.json$/.exec(chemin)[1]
    it(`${id} : conforme au schéma (3 niveaux, 6 textes, longueurs, questions, justifications dans le texte)`, () => {
      expect(validerLecture(m.default, { id })).toEqual([])
    })
  }
  it('chaque entrée de registre de langue a son fichier de contenu, et inversement', () => {
    const ids = ENTREES.filter((e) => e.modules.includes('lecture')).map((e) => e.id).sort()
    const presents = Object.keys(fichiers).map((c) => /(lng-[a-z]+-lecture)\.json$/.exec(c)[1]).sort()
    expect(ids).toEqual(presents)
    for (const [l, liste] of Object.entries(PAR_LANGUE)) for (const e of liste) { expect(e.matiere).toBe('langues'); expect(e.langue).toBe(l); if (e.modules.includes('lecture')) expect(e.id).toBe(`lng-${l}-lecture`) }
  })
})

describe('validateur du schéma « niveaux » : le fixture est conforme, chaque défaut est repéré', () => {
  const v = (d, options) => validerLecture(d, { id: d.id, ...options })
  it('fixtures anglais et arabe conformes', () => {
    expect(v(DONNEES_LECTURE_TEST)).toEqual([])
    expect(v(DONNEES_LECTURE_AR_TEST)).toEqual([])
    expect(nbMots(TEXTE_A2_MAIN)).toBeGreaterThanOrEqual(120)
  })
  it('repère chaque défaut', () => {
    const faute = (maj, attendu, options) => { const d = structuredClone(DONNEES_LECTURE_TEST); maj(d); expect(v(d, options).join('\n'), attendu).toContain(attendu) }
    const t = (d) => d.niveaux.A2[0]
    faute((d) => { delete d.niveaux.B2 }, 'exactement A2, B1 et B2')
    faute((d) => { d.niveaux.B1.pop() }, 'minimum 6')
    faute((d) => { d.niveaux.B1.pop() }, 'minimum 6', { minTextes: 6 })
    faute((d) => { t(d).texte = ['Trop court.'] }, 'mots, attendu de 120 à 200')
    faute((d) => { d.niveaux.B2[0].texte = [d.niveaux.B2[0].texte.join(' ') + ' ' + d.niveaux.B2[0].texte.join(' ')] }, 'attendu de 320 à 450')
    faute((d) => { t(d).questions.pop(); t(d).questions.length = 5 }, 'attendu de 6 à 8')
    faute((d) => { t(d).questions.push(...t(d).questions.slice(0, 2)) }, 'attendu de 6 à 8')
    faute((d) => { t(d).questions[0].choix[1] = t(d).questions[0].choix[0] }, 'choix en double')
    faute((d) => { t(d).questions[0].bonne = 9 }, '« bonne »')
    faute((d) => { t(d).questions[1].justification = 'Une phrase qui n’est pas dans le texte du tout.' }, 'mot pour mot')
    faute((d) => { t(d).questions[2].mot = 'introuvable' }, 'n’est pas dans le texte')
    faute((d) => { t(d).questions[3].elements = ['Un', 'Deux'] }, 'de 3 à 6 éléments')
    faute((d) => { t(d).questions[3].elements[1] = t(d).questions[3].elements[0] }, 'éléments distincts')
    faute((d) => { t(d).questions[0].type = 'autre' }, 'inconnu')
    faute((d) => { d.niveaux.A2[1].id = d.niveaux.A2[0].id }, 'identifiant de texte')
    faute((d) => { t(d).glossaire = t(d).glossaire.slice(0, 2) }, 'glossaire invalide')
    faute((d) => { delete d.niveaux.B1[0].glossaire }, 'glossaire manquant')
    faute((d) => { t(d).axe = '' }, 'axe culturel manquant')
    faute((d) => { t(d).questions[0].explication = '' }, 'explication vide')
    faute((d) => { t(d).questions[0].q += ' — tiret long' }, 'tiret long')
    faute((d) => { d.dir = 'rtl' }, '« dir » doit valoir ltr')
    faute((d) => { d.langue = 'xx' }, '« langue »')
  })
  it('le glossaire est facultatif en B2 ; le nombre de textes est paramétrable', () => {
    const d = structuredClone(DONNEES_LECTURE_TEST)
    d.niveaux.B2.forEach((x) => { delete x.glossaire })
    expect(v(d)).toEqual([])
    d.niveaux.A2.length = 4
    expect(v(d).join('\n')).toContain('minimum 6')
    expect(v(d, { minTextes: 4 })).toEqual([])
  })
})

describe('texte : phrases, justification, passage', () => {
  const phrases = decouper(TEXTE_A2_MAIN.texte)
  it('découpe en phrases sans couper les abréviations ni les ordinaux', () => {
    expect(phrases[0].texte).toBe('Tom works at the market in his town.')
    expect(phrases.every((s) => /[.!?]$/.test(s.texte))).toBe(true)
    expect(decouper(['Mr. Smith arrive le 3. Mai. Il est là ! Vraiment ?'] ).map((s) => s.texte)).toEqual(['Mr. Smith arrive le 3. Mai.', 'Il est là !', 'Vraiment ?'])
    expect(decouper(['هذا نص. هل فهمت؟ نعم!']).map((s) => s.texte)).toEqual(['هذا نص.', 'هل فهمت؟', 'نعم!'])
  })
  it('retrouve la phrase d’une justification, même si elle n’en couvre qu’une partie ou deux', () => {
    const j = phrasesJustes(TEXTE_A2_MAIN, 'The market opens at eight o’clock every morning.')
    expect(j).toHaveLength(1)
    expect(phrases[j[0]].texte).toContain('opens at eight')
    expect(phrasesJustes(TEXTE_A2_MAIN, 'opens at eight o’clock')).toEqual(j)
    expect(phrasesJustes(TEXTE_A2_MAIN, 'Tom sells fruit and vegetables. His stall is next to the bakery.')).toHaveLength(2)
    expect(phrasesJustes(TEXTE_A2_MAIN, 'phrase absente')).toEqual([])
  })
  it('« Revoir dans le texte » : justification (vf), mot (vocab), citation de l’explication, repli par recoupement', () => {
    const phrase = (i) => phrases[i].texte
    const q = TEXTE_A2_MAIN.questions
    expect(passageDe(TEXTE_A2_MAIN, q[1]).map(phrase)).toEqual(['The market opens at eight o’clock every morning.'])
    expect(passageDe(TEXTE_A2_MAIN, q[2]).map(phrase)[0]).toContain('stall')
    expect(passageDe(TEXTE_A2_MAIN, q[0]).map(phrase)).toEqual(['Tom works at the market in his town.']) // citation « Tom works at the market in his town »
    expect(passageDe(TEXTE_A2_MAIN, q[4]).map(phrase)[0]).toContain('cheap') // citation « because they are cheap today »
    expect(passageDe(TEXTE_A2_MAIN, q[3])).toEqual([]) // remise en ordre : pas de passage
    expect(passageDe(TEXTE_A2_MAIN, { ...q[0], explication: 'Aucune citation.', passage: 'She works in the bakery.' }).map(phrase)).toEqual(['She works in the bakery.'])
  })
})

describe('tirage et évaluation des questions', () => {
  const texte = TEXTE_A2_MAIN
  it('le plan mélange les choix, propose 4 phrases dont la bonne, et ne donne jamais l’ordre juste', () => {
    for (let graine = 1; graine <= 30; graine++) {
      const plan = planDuTexte(texte, creerRng(graine))
      expect(planValide(texte, plan)).toBe(true)
      expect(plan[0].ordre).toHaveLength(4)
      const cands = plan[1].cands
      expect(cands).toHaveLength(4)
      expect(new Set(cands).size).toBe(4)
      expect(cands.some((i) => phrasesJustes(texte, texte.questions[1].justification).includes(i))).toBe(true)
      expect(plan[3].depart).not.toEqual([0, 1, 2, 3])
    }
    expect(candidatsJustification(texte, texte.questions[1], creerRng(3))).toHaveLength(4)
  })
  it('un plan qui ne correspond plus au texte est refusé', () => {
    const plan = planDuTexte(texte, creerRng(1))
    expect(planValide(texte, plan.slice(1))).toBe(false)
    expect(planValide(texte, [{ ordre: [0, 0, 1, 2] }, ...plan.slice(1)])).toBe(false)
  })
  it('qcm, vrai/faux en deux temps, remise en ordre', () => {
    const q = texte.questions
    expect(evaluer(texte, q[0], null)).toEqual({ fini: false, juste: null })
    expect(evaluer(texte, q[0], { k: 1 })).toEqual({ fini: true, juste: true })
    expect(evaluer(texte, q[0], { k: 0 })).toEqual({ fini: true, juste: false })
    // vf (affirmation fausse) : la valeur d'abord, puis la phrase
    const bonnePhrase = phrasesJustes(texte, q[1].justification)[0]
    expect(evaluer(texte, q[1], { v: true })).toEqual({ fini: true, juste: false }) // mauvaise valeur : fini
    expect(evaluer(texte, q[1], { v: false })).toEqual({ fini: false, juste: null }) // bonne valeur : reste la phrase
    expect(evaluer(texte, q[1], { v: false, j: bonnePhrase })).toEqual({ fini: true, juste: true })
    expect(evaluer(texte, q[1], { v: false, j: bonnePhrase + 1 })).toEqual({ fini: true, juste: false })
    expect(evaluer(texte, q[3], { ordre: [0, 1, 2, 3], verifie: false }).fini).toBe(false)
    expect(evaluer(texte, q[3], { ordre: [0, 1, 2, 3], verifie: true })).toEqual({ fini: true, juste: true })
    expect(evaluer(texte, q[3], { ordre: [1, 0, 2, 3], verifie: true })).toEqual({ fini: true, juste: false })
  })
  it('identifiants de questions, recherche, reprise valide ou refusée, texte suivant', () => {
    const d = DONNEES_LECTURE_TEST
    const toutes = toutesLesQuestions(d)
    expect(new Set(toutes.map((x) => x.id)).size).toBe(toutes.length)
    expect(idQuestion(texte, 0)).toBe('en-a2-1.1')
    expect(trouverQuestion(d, 'en-a2-1.2').question).toBe(texte.questions[1])
    expect(trouverQuestion(d, 'inconnu.1')).toBeNull()
    const plan = planDuTexte(texte, creerRng(5))
    const r = { niveau: 'A2', texteId: 'en-a2-1', plan, i: 2, rep: { k: 1 }, score: 2, ratees: [0] }
    expect(reprendreLecture(d, r)).toMatchObject({ i: 2, score: 2, ratees: [0] })
    expect(reprendreLecture(d, { ...r, i: 99 })).toBeNull()
    expect(reprendreLecture(d, { ...r, texteId: 'absent' })).toBeNull()
    expect(reprendreLecture(d, { ...r, plan: plan.slice(1) })).toBeNull()
    expect(reprendreLecture(d, null)).toBeNull()
    expect(texteSuivant(d, 'A2', 'en-a2-1', () => false).id).toBe('en-a2-2')
    expect(texteSuivant(d, 'A2', 'en-a2-6', (id) => id !== 'en-a2-3').id).toBe('en-a2-3')
    expect(texteSuivant(d, 'A2', 'en-a2-1', () => true)).toBeNull()
  })
})

describe('progression : niveau choisi, résultat par texte, maîtrise d’un niveau', () => {
  const ID = 'lng-en-lecture'
  beforeEach(() => {
    oublierProgression(); oublierSuivi()
    const m = new Map()
    globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), clear: () => m.clear() }
  })
  const fait = (p, niveau, n, score = 100) => enregistrerLecture(p, ID, niveau, `en-${niveau.toLowerCase()}-${n}`, score, '2026-12-01')
  it('le niveau se mémorise par Labo et par compte, et se change à tout moment', () => {
    let p = lireProgression('a')
    expect(niveauLecture(p, ID)).toBeNull()
    p = ecrireProgression('a', choisirNiveauLecture(p, ID, 'B1'))
    expect(niveauLecture(lireProgression('a'), ID)).toBe('B1')
    expect(niveauLecture(lireProgression('b'), ID)).toBeNull()
    expect(niveauLecture(lireProgression('a'), 'lng-es-lecture')).toBeNull()
    p = ecrireProgression('a', choisirNiveauLecture(lireProgression('a'), ID, 'A2'))
    expect(niveauLecture(lireProgression('a'), ID)).toBe('A2')
    expect(niveauLecture(choisirNiveauLecture(p, ID, 'C2'), ID)).toBe('A2') // niveau inconnu : ignoré
    expect(etatLabo(lireProgression('a'), ID, ['lecture']).etat).toBe('pas-commence') // choisir un niveau n'est pas lire
  })
  it('maîtrise d’un niveau : au moins 4 textes de ce niveau à 80 % ou plus (règle documentée)', () => {
    let p = lireProgression('a')
    p = fait(p, 'A2', 1, 100); p = fait(p, 'A2', 2, 80); p = fait(p, 'A2', 3, 79); p = fait(p, 'B1', 1, 100)
    expect(reussisDuNiveau(p, ID, 'A2')).toBe(2)
    expect(niveauxMaitrises(p, ID)).toEqual([])
    expect(etatLabo(p, ID, ['lecture']).etat).toBe('en-cours')
    expect(jauge(p, ID, ['lecture']).maitrise).toBe(false)
    expect(jauge(p, ID, ['lecture']).pct).toBe(50)
    expect(jauge(p, ID, ['lecture']).manque[0]).toContain('4 textes à 80 %')
    p = fait(p, 'A2', 3, 85) // le meilleur score compte
    expect(resultatTexte(p, ID, 'en-a2-3')).toMatchObject({ meilleur: 85, parties: 2, niveau: 'A2' })
    p = fait(p, 'A2', 4, 90)
    expect(reussisDuNiveau(p, ID, 'A2')).toBe(4)
    expect(niveauxMaitrises(p, ID)).toEqual(['A2'])
    expect(etatLabo(p, ID, ['lecture']).etat).toBe('maitrise')
    expect(jauge(p, ID, ['lecture'])).toMatchObject({ pct: 100, maitrise: true })
    // un texte retiré du contenu ne compte plus quand on fournit les textes présents
    expect(reussisDuNiveau(p, ID, 'A2', ['en-a2-1', 'en-a2-2'])).toBe(2)
    expect(meilleurNiveauLecture(p, ID)).toEqual({ niveau: 'A2', reussis: 4 })
  })
  it('les textes de deux niveaux ne se mélangent pas ; le parcours n’a qu’une étape « lecture »', () => {
    let p = lireProgression('a')
    for (let n = 1; n <= 3; n++) p = fait(p, 'A2', n)
    p = fait(p, 'B1', 1)
    expect(niveauxMaitrises(p, ID)).toEqual([])
    const etapes = etapesParcours(p, ID, ['lecture'])
    expect(etapes).toHaveLength(1)
    expect(etapes[0]).toMatchObject({ module: 'lecture', etat: 'en-cours' })
    expect(etapesParcours(fait(p, 'A2', 4), ID, ['lecture'])[0].etat).toBe('maitrise')
    expect(criteres(['lecture'])).toHaveLength(1)
  })
  it('survit à un stockage corrompu (données de lecture invalides ignorées)', () => {
    localStorage.setItem('stmg_labo_prog_v1', JSON.stringify({ a: { labos: { [ID]: { modules: {}, lecture: { niveau: 'Z9', textes: { x: { niveau: 'A2', meilleur: 'abc' }, y: 'n', z: { niveau: 'Q1', meilleur: 90 } } } } }, jours: [], dernier: null } }))
    const p = lireProgression('a')
    expect(niveauLecture(p, ID)).toBeNull()
    expect(reussisDuNiveau(p, ID, 'A2')).toBe(0)
  })
  it('les erreurs de lecture entrent dans la banque « À revoir » et en sortent après deux bonnes réponses', () => {
    let s = noterReponse({ erreurs: {}, reprises: {}, astuces: {} }, ID, 'lecture', 'en-a2-1.2', false)
    expect(erreursDuLabo(s, ID)).toHaveLength(1)
    s = noterReponse(s, ID, 'lecture', 'en-a2-1.2', true)
    s = noterReponse(s, ID, 'lecture', 'en-a2-1.2', true)
    expect(erreursDuLabo(s, ID)).toHaveLength(0)
  })
})

describe('registre, entrées et espace Labo', () => {
  it('le module « lecture » est déclaré, ouvert par défaut pour un Labo de lecture, et se remplit avec les données', () => {
    expect(MODULES).toContain('lecture')
    expect(ONGLETS.find((o) => o.id === 'lecture').module).toBe('lecture')
    const labo = { ...ENTREE_LECTURE_TEST }
    expect(ongletParDefaut(labo)).toBe('lecture')
    expect(ongletParDefaut({ modules: ['qcm'] })).toBe('parcours')
    expect(ongletParDefaut()).toBe('parcours')
    expect(aContenu('lecture', DONNEES_LECTURE_TEST)).toBe(true)
    expect(aContenu('lecture', { niveaux: { A2: [], B1: [], B2: [] } })).toBe(false)
    expect(ongletsDisponibles(labo, DONNEES_LECTURE_TEST).map((o) => o.id)).toEqual(['lecture'])
  })
  it('entreeLecture fabrique l’entrée d’une langue : id lng-<l>-lecture, matière langues, thèmes de compréhension', () => {
    for (const l of Object.keys(LANGUES)) {
      const e = entreeLecture(l)
      expect(e).toMatchObject({ id: `lng-${l}-lecture`, matiere: 'langues', langue: l, modules: ['lecture'] })
      expect(typeof e.donnees).toBe('function')
    }
    expect(entreeLecture('ar').themes).toEqual(['lng-ar-comp', 'lng-ar-p1-comp'])
    expect(entreeLecture('de').themes).toEqual([])
    expect(LANGUES.ar.dir).toBe('rtl')
    expect(() => entreeLecture('xx')).toThrow()
  })
  it('aucun Labo de lecture n’est déclaré tant que les contenus ne sont pas là ; le plan des langues est vide', () => {
    expect(labosLecture().filter((l) => !ENTREES.includes(l))).toEqual([])
    expect(getLabo(ENTREE_LECTURE_TEST.id)).toBeNull()
    expect(matiereLangues('langues')).toBe(true)
    expect(matiereLangues('p1-langues')).toBe(true)
    expect(matiereLangues('eps')).toBe(false)
    if (!ENTREES.some((e) => e.modules.includes('lecture'))) expect(plan('langues')).toEqual([])
  })
  it('chaque niveau de NIVEAUX a un libellé', () => { expect(NIVEAUX).toEqual(['A2', 'B1', 'B2']) })
})
