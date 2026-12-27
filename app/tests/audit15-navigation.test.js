import { afterEach, describe, expect, it, vi } from 'vitest'
import { corrigerSaisie, nombreSaisi } from '../src/labo/exercices.js'
import { lireNombre } from '../src/labo/saisie.js'
import { chargerMatieres, search, SUBJECTS } from '../src/data/index.js'
import { lignesDuPlan, plan } from '../src/labo/espace.js'
import { lireSeance } from '../src/labo/modules/Seance.jsx'

const q = (question, ...accepte) => ({ question, accepte })
describe('réponses à écrire : les bonnes formulations passent', () => {
  it.each([
    [q('Écris le sigle du comité élu qui représente les salariés.', 'CSE'), 'C.S.E.', 'juste'],
    [q('Complète : les sommes versées s’appellent des dommages-…', 'intérêts', 'dommages-intérêts'), 'dommages et intérêts', 'juste'],
    [q("C'est la responsabilité du fait d'…", 'autrui'), "fait d'autrui", 'juste'],
    [q('Quel adjectif qualifie un licenciement sans cause réelle et sérieuse ?', 'abusif'), 'licenciement abusif', 'juste'],
    [q("les compétences d'une personne forment son capital…", 'humain'), 'capital humain', 'juste'],
    [q('des maillons de la … de valeur.', 'chaîne'), 'la chaîne de valeur', 'juste'],
    [q('des maillons de la … de valeur.', 'chaîne', 'chaine'), 'chaine de valeur', 'juste'],
    [q('une donation ? Un contrat…', 'unilatéral'), 'contrat unilatéral', 'juste'],
    [q('Mot français pour greenwashing', 'éco-blanchiment'), 'écoblanchiment', 'juste'],
    [q('Écris le sigle du comité élu.', 'CSE'), 'pas CSE', 'faux'],
    [q('Quel adjectif qualifie un licenciement ?', 'abusif'), 'non abusif', 'faux'],
    [q('Quel adjectif qualifie un licenciement ?', 'abusif'), 'licenciement', 'faux'],
    [q('Écris le sigle.', 'CSE'), 'CSEE', 'faux'],
  ])('%o ← %s : %s', (item, saisie, attendu) => expect(corrigerSaisie(item, saisie)).toBe(attendu))
  it('en langues, rien n’est assoupli', () => expect(corrigerSaisie(q('He … (go)', 'went'), 'he went', null, { langue: true })).toBe('faux'))
  it('un nombre suivi de l’unité attendue est lu, jamais une autre unité', () => {
    const lire = (v) => lireNombre(v, { entier: true })
    expect(nombreSaisi({ question: 'Durée, en années', reponse: 5, unite: 'ans' }, '5 ans', lire)).toBe(5)
    expect(nombreSaisi({ question: 'Résultat', reponse: 112, unite: 'k€' }, '112 k€', lire)).toBe(112)
    expect(nombreSaisi({ question: 'Calcule le déficit, en milliards d’euros.', reponse: 30 }, '30 milliards', lire)).toBe(30)
    expect(nombreSaisi({ question: 'Calcule la CAF, en euros.', reponse: 112000, unite: '€' }, '112 k€', lire)).toBe(null)
    expect(nombreSaisi({ question: 'x', reponse: 1200 }, '1 200', lire)).toBe(1200)
  })
})

it('les épreuves de coûts ont leur ligne dans le menu du Labo', async () => {
  await chargerMatieres(['management'])
  const ids = lignesDuPlan(plan('management')).map((l) => l.labo.id)
  expect(ids).toContain('mgmt-couts')
  expect(new Set(ids).size).toBe(ids.length)
})

describe('recherche', () => {
  const noms = (texte, ids) => (search(texte, ids).pages || search(texte, ids)).map((r) => r.to)
  const de = (p) => SUBJECTS.map((s) => s.id).filter((id) => id.startsWith('p1-') === p)
  it('trouve les outils, et seulement ceux du niveau', () => {
    expect(noms('mot de passe', de(false))).toContain('/parametres')
    expect(noms('badges', de(false))).toContain('/badges')
    expect(noms('étude de gestion', de(true))).toContain('/etude-de-gestion')
    expect(noms('étude de gestion', de(false))).not.toContain('/etude-de-gestion')
    expect(noms('grand oral', de(true))).not.toContain('/grand-oral')
  })
})

it('le bilan d’une séance finie survit au rechargement', () => {
  const exos = [{ cle: 'a' }, { cle: 'b' }]
  expect(lireSeance({ cles: ['a', 'b'], i: 2, rates: ['b'], niveau: 1 }, exos)).toMatchObject({ i: 2, rates: ['b'] })
  expect(lireSeance({ cles: ['a', 'b'], i: 3 }, exos)).toBe(null)
})

describe('duels entre amis', () => {
  afterEach(() => { vi.doUnmock('../src/reseau.js'); vi.resetModules() })
  const avec = async (send, getJSON = async () => []) => {
    vi.resetModules()
    vi.doMock('../src/reseau.js', () => ({ rest: (x) => x, enc: encodeURIComponent, getJSON, send, rpc: vi.fn() }))
    return import('../src/friends.js')
  }
  it('une réponse perdue ne crée pas deux duels', async () => {
    const ids = []
    const send = vi.fn(async (_m, _p, corps) => {
      ids.push(corps[0].id)
      if (ids.length === 1) throw new TypeError('réseau')
      throw Object.assign(new Error('existe déjà'), { status: 409 })
    })
    const { createDuelInvite } = await avec(send)
    const id = await createDuelInvite({ friendDevice: 'b', friendName: 'B', questions: [] }).catch((e) => e)
    expect(ids).toHaveLength(2); expect(ids[0]).toBe(ids[1]); expect(id).toBe(ids[0])
  })
  it('un duel joué par les deux mais resté ouvert est terminé', async () => {
    const send = vi.fn(async () => ({}))
    const m = await avec(send, async () => [{ id: 'd', a_device: 'a', b_device: 'b', a_done: true, b_done: true, status: 'live' }])
    expect((await m.liveDuels())[0].status).toBe('done')
    expect(send.mock.calls[0][2].status).toBe('done')
  })
})
