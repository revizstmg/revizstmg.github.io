import { describe, it, expect, beforeAll } from 'vitest'
import { ALL_CHAPTERS, SUBJECTS, chargerTout } from '../src/data/index.js'
import { ENTREES, PAR_MATIERE } from '../src/labo/registre/index.js'
import { PAR_MATIERE as GENERATEURS_PAR_MATIERE } from '../src/labo/generateurs/index.js'
import { GENERATEURS, getGenerateur } from '../src/labo/generateurs/index.js'
import { LABOS, getLabo, MODULES, ONGLETS, ongletsDeclares, ongletsDisponibles, ongletParDefaut, premierOnglet, aContenu } from '../src/labo/index.js'
import { normaliserCalcul, verifierCalcul, corrigerLigne, toleranceParDefaut } from '../src/labo/calcul.js'
import { creerRng } from '../src/labo/saisie.js'
import { ENTREE_TEST, DONNEES_TEST, genererTva } from './fixtures/labo-test.js'
import { validerLabo, valeursInvalides, MINIMUMS } from './labo-validation.js'

beforeAll(async () => { await chargerTout() }, 120000)

describe('registre des Labos : un fichier par matière', () => {
  it('chaque fichier ne contient que des Labos de sa matière, identifiants uniques, matières existantes', () => {
    const matieres = new Set(SUBJECTS.map((s) => s.id))
    for (const [matiere, entrees] of Object.entries(PAR_MATIERE)) {
      expect(matieres.has(matiere), `matière ${matiere} inconnue`).toBe(true)
      expect(Array.isArray(entrees), matiere).toBe(true)
      for (const e of entrees) expect(e.matiere, `${e.id} est dans le fichier de ${matiere}`).toBe(matiere)
    }
    const ids = ENTREES.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(Object.keys(LABOS).sort()).toEqual([...ids].sort())
  })
  it('les générateurs ont les mêmes fichiers par matière que le registre', () => {
    expect(Object.keys(GENERATEURS_PAR_MATIERE).sort()).toEqual(Object.keys(PAR_MATIERE).sort())
  })
  it('Gestion-Finance a ses onze Labos riches (un par chapitre du programme), le management ses Labos de chapitre et ses épreuves de coûts, les langues ont leurs Labos d’exercices, et aucun Labo de test n’est en production', () => {
    // Les Labos de compréhension écrite des langues (module « lecture ») ont leur propre validation : tests/labo-lecture.test.js.
    const riches = ENTREES.filter((e) => !e.modules.includes('lecture') && e.matiere !== 'langues')
    expect(riches.every((e) => ['gestion-finance', 'management', 'droit', 'economie'].includes(e.matiere))).toBe(true)
    expect(riches.filter((e) => e.matiere === 'gestion-finance')).toHaveLength(11)
    expect(getLabo(ENTREE_TEST.id)).toBeNull()
  })
})

describe('Labos riches de production : qualité du contenu', () => {
  for (const entree of ENTREES.filter((e) => !e.modules.includes('lecture'))) {
    it(`${entree.id} : conforme (QCM à une seule bonne réponse, indices, sections, doublons, minimums)`, async () => {
      const donnees = (await entree.donnees()).default
      const pb = validerLabo(entree, donnees, { theme: ALL_CHAPTERS[entree.theme], generateurs: GENERATEURS })
      expect(pb).toEqual([])
    })
    if (entree.generateur) {
      it(`${entree.id} : son générateur respecte le contrat (100 tirages, aucune valeur invalide)`, async () => {
        const donnees = (await entree.donnees()).default
        const g = getGenerateur(entree.generateur)
        expect(typeof g.generer).toBe('function')
        for (let i = 0; i < 100; i++) {
          const e = g.generer(creerRng(500 + i))
          expect(verifierCalcul(e), `tirage ${i}`).toEqual([])
          expect(aContenu('calcul', donnees, normaliserCalcul(e))).toBe(true)
          if (entree.modules.includes('escalier')) expect(aContenu('escalier', donnees, e)).toBe(true)
        }
      })
    }
  }
})

describe('Labo de test (fixture) : sert de modèle et de banc d’essai du validateur', () => {
  const theme = () => ALL_CHAPTERS[ENTREE_TEST.theme]
  const valider = (donnees, entree = ENTREE_TEST) => validerLabo(entree, donnees, { theme: theme(), generateurs: { fixtureTva: genererTva } })
  it('est conforme', () => { expect(valider(DONNEES_TEST)).toEqual([]) })
  it('le validateur repère chaque défaut', () => {
    const faute = (maj, attendu, entree) => { const d = structuredClone(DONNEES_TEST); maj(d); expect(valider(d, entree).join('\n'), attendu).toContain(attendu) }
    faute((d) => { d.qcm[0].choix[1] = d.qcm[0].choix[0] }, 'choix en double')
    faute((d) => { d.qcm[0].bonne = 7 }, '« bonne »')
    faute((d) => { d.qcm[2].indice = '' }, 'indice vide')
    faute((d) => { d.qcm[2].explication = ' ' }, 'explication vide')
    faute((d) => { d.qcm[3].question = d.qcm[4].question }, 'doublon')
    faute((d) => { d.qcm[3].section = 99 }, 'section 99 inexistante')
    faute((d) => { d.qcm.pop() }, 'minimum 8')
    faute((d) => { d.flashcards = d.flashcards.slice(0, 7) }, 'minimum 8')
    faute((d) => { d.vraiFaux.forEach((x) => { x.vrai = true }) }, 'vrais ET des énoncés faux')
    faute((d) => { d.vraiFaux[0].explication = '' }, 'explication vide')
    faute((d) => { d.classer[0].elements[0].categorie = 'inconnue' }, 'catégorie « inconnue » inconnue')
    faute((d) => { d.classer[0].elements.pop() }, 'au moins 4 éléments')
    faute((d) => { d.cas[0].etapes = d.cas[0].etapes.slice(0, 1) }, 'de 2 à 5 étapes')
    faute((d) => { d.cas[0].etapes[0].explication = '' }, 'explication vide')
    faute((d) => { d.cas[0].contexte = 'Court' }, 'contexte vide ou trop court')
    faute((d) => { d.qcm[0].question += ' — tiret long' }, 'tiret long')
    faute((d) => { d.id = 'autre' }, 'champ « id » du JSON')
    faute(() => {}, 'sections', { ...ENTREE_TEST, sections: [0, 999] })
    faute(() => {}, 'matière', { ...ENTREE_TEST, matiere: 'maths' })
    faute(() => {}, 'modules', { ...ENTREE_TEST, modules: ['qcm', 'inconnu'] })
    faute(() => {}, 'générateur', { ...ENTREE_TEST, generateur: 'absent' })
  })
  it('son générateur respecte le contrat', () => {
    for (let i = 0; i < 100; i++) {
      const e = genererTva(creerRng(i + 1))
      expect(verifierCalcul(e), `tirage ${i}`).toEqual([])
      expect(valeursInvalides(e)).toEqual([])
    }
  })
  it('le contrat de calcul : tolérances, erreurs classiques, anciens noms', () => {
    expect(toleranceParDefaut('€')).toBe(1)
    expect(toleranceParDefaut('€', 2)).toBe(0.01) // « 1 € » n'est pas « 2 € »
    expect(toleranceParDefaut('€', 22.4)).toBe(0.5) // arrondi à l'euro accepté
    expect(toleranceParDefaut('€', 1234.5)).toBe(1)
    expect(toleranceParDefaut('%')).toBe(0.05)
    expect(toleranceParDefaut('')).toBe(0.01)
    const e = normaliserCalcul(genererTva(creerRng(3)))
    const [tva, ttc, coef] = e.lignes
    expect(corrigerLigne(tva, tva.reponse).statut).toBe('juste')
    expect(corrigerLigne(tva, tva.reponse + 1).statut).toBe('juste') // ±1 €
    expect(corrigerLigne(tva, tva.reponse + 5).statut).toBe('faux')
    expect(corrigerLigne(ttc, ttc.erreursClassiques[0].valeur).message).toBe('Tu as oublié d’ajouter la TVA.')
    expect(corrigerLigne(coef, 1.2004).statut).toBe('juste') // tolérance propre à la ligne
    expect(corrigerLigne(coef, 1.21).statut).toBe('faux')
    // anciens noms (Gestion-Finance)
    const [ancien] = normaliserCalcul({ lignes: [{ id: 'x', label: 'Une ligne', attendu: 10, unite: '€', formule: 'a = b', pieges: [{ valeur: 20, message: 'piège' }] }] }).lignes
    expect(ancien).toMatchObject({ libelle: 'Une ligne', reponse: 10, entier: true })
    expect(corrigerLigne(ancien, 20).message).toBe('piège')
    // un contrat violé est signalé
    expect(verifierCalcul({ lignes: [{ id: 'a', libelle: 'x', formule: 'f', reponse: NaN, unite: '€' }] }).join()).toContain('non numérique')
    expect(verifierCalcul({ lignes: [] })).toEqual(['aucune ligne de calcul'])
  })
})

describe('moteur : onglets pilotés par les données', () => {
  it('les dix modules (huit exercices de chapitre, la lecture des langues, l’épreuve) ont un onglet ; l’onglet par défaut est le parcours, le premier exercice le premier module déclaré', () => {
    expect(MODULES).toEqual(['escalier', 'flashcards', 'plusMoins', 'qcm', 'vraiFaux', 'classer', 'cas', 'calcul', 'lecture', 'epreuve'])
    expect(new Set(ONGLETS.map((o) => o.id)).size).toBe(10)
    expect(premierOnglet(getLabo('gf-sig-caf'))).toBe('escalier')
    expect(premierOnglet({ modules: ['qcm', 'cas'] })).toBe('qcm')
    expect(ongletParDefaut(getLabo('gf-sig-caf'))).toBe('parcours')
    expect(ongletsDeclares({ modules: ['cas', 'flashcards'] }).map((o) => o.id)).toEqual(['cas', 'flashcards'])
  })
  it('un module déclaré mais vide n’a pas d’onglet ; l’escalier n’existe que si le générateur en fournit un', () => {
    const labo = { modules: ['escalier', 'flashcards', 'qcm', 'classer', 'calcul'] }
    const donnees = { flashcards: [{}], qcm: [], classer: undefined }
    expect(ongletsDisponibles(labo, donnees, { lignes: [{}] }).map((o) => o.id)).toEqual(['flashcards', 'calcul'])
    expect(ongletsDisponibles(labo, donnees, { escalier: [{}], lignes: [{}] }).map((o) => o.id)).toEqual(['escalier', 'flashcards', 'calcul'])
    expect(ongletsDisponibles(labo, donnees, null).map((o) => o.id)).toEqual(['flashcards'])
  })
  it('les minimums annoncés', () => { expect(MINIMUMS).toMatchObject({ flashcards: 8, qcm: 8, vraiFaux: 8 }) })
})
