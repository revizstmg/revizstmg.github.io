import { afterEach, describe, expect, it, vi } from 'vitest'
import { assainir, avecVersionServeur, detacherEssai, etudeGestionVide, grandOralVide, mergeProgress, modifierDossier, noter } from '../src/progression.js'
import { garderReprise, repriseDe, reprisesDe, retirerReprise } from '../src/labo/suivi.js'
import { effacerDonneesAppareil } from '../src/store.jsx'
import { partDuCompte } from '../src/pages/Profile.jsx'
import { messageAuth } from '../src/auth.js'

const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222'
afterEach(() => vi.unstubAllGlobals())

describe('deux appareils ouverts en même temps', () => {
  const base = (x = {}) => ({ xp: 0, coins: 0, freezes: 0, grandOral: grandOralVide(), ...x })
  it('Grand Oral : la question écrite sur l’un et les sources ajoutées sur l’autre restent', () => {
    const depart = noter({}, base(), { appareil: 'x', maintenant: 1 })
    const tel = { ...depart, grandOral: modifierDossier(depart.grandOral, { ...depart.grandOral, q1: 'Question 1' }, 100) }
    const ordi = { ...depart, grandOral: modifierDossier(depart.grandOral, { ...depart.grandOral, sources: [{ t: 'Insee' }] }, 200) }
    for (const f of [mergeProgress(tel, ordi), mergeProgress(ordi, tel)]) expect(f.grandOral).toMatchObject({ q1: 'Question 1', sources: [{ t: 'Insee' }] })
    // Un champ vidé exprès reste vide.
    const vide = { ...tel, grandOral: modifierDossier(tel.grandOral, { ...tel.grandOral, q1: '' }, 300) }
    expect(mergeProgress(tel, vide).grandOral.q1).toBe('')
  })
  it('étude de gestion : une copie de l’ancienne version de l’application n’efface pas les champs écrits depuis', () => {
    const ancien = base({ etudeGestion: { ...etudeGestionVide(), theme: 'Ancien', maj: 50 } })
    const neuf = base({ etudeGestion: modifierDossier({ ...etudeGestionVide(), theme: 'Ancien', maj: 50 }, { ...etudeGestionVide(), theme: 'Ancien', problematique: 'P', maj: 50 }, 90) })
    expect(mergeProgress(ancien, neuf).etudeGestion).toMatchObject({ theme: 'Ancien', problematique: 'P' })
  })
  it('horloge en avance : une correction faite ensuite l’emporte', () => {
    const avance = modifierDossier(grandOralVide(), { ...grandOralVide(), q1: 'faux' }, 1e15)
    const apres = modifierDossier(avance, { ...avance, q1: 'juste' }, 1000)
    expect(mergeProgress(base({ grandOral: avance }), base({ grandOral: apres })).grandOral.q1).toBe('juste')
  })
  it('récompense du jour reçue sur deux appareils : créditée une fois', () => {
    const depart = noter({}, base({ xp: 100, coins: 100 }), { appareil: 'x' })
    const jour = (s, ici) => noter(s, { ...s, xp: s.xp + 20, coins: s.coins + 20, _uniques: [{ nom: 'j~261226', xp: [20, 0], coins: [20, 0] }] }, { appareil: ici })
    const tel = jour(depart, 'tel'), ordi = noter(jour(depart, 'ordi'), { ...jour(depart, 'ordi'), xp: 130, coins: 130 }, { appareil: 'ordi' })
    expect(tel._uniques).toBeUndefined()
    expect(tel).toMatchObject({ xp: 120, coins: 120 })
    const f = mergeProgress(tel, ordi)
    expect(f).toMatchObject({ xp: 130, coins: 130 })
    expect(mergeProgress(f, tel)).toMatchObject({ xp: 130, coins: 130 })
  })
  it('solde ramené à zéro après deux achats hors ligne : les deux appareils retombent d’accord', () => {
    const depart = noter({}, base({ coins: 100 }), { appareil: 'x' })
    const a = noter(depart, { ...depart, coins: 20 }, { appareil: 'a' }), b = noter(depart, { ...depart, coins: 10 }, { appareil: 'b' })
    const f = mergeProgress(a, b)
    expect(f.coins).toBe(0)
    const gagne = noter(f, { ...f, coins: 30 }, { appareil: 'a' })
    expect(mergeProgress(gagne, b).coins).toBe(30)
    expect(mergeProgress(b, gagne).coins).toBe(30)
  })
  it('valeurs abîmées et série datée du futur : réparées sans rien perdre d’autre', () => {
    const t = new Date(2027, 0, 10, 12).getTime()
    const s = assainir({ xp: 5, badges: ['a', null, 3], erreurs: [null, { id: 'e' }], chapters: { t1: null, t2: { quiz: 50 }, t3: { games: { g: 80 } } }, streak: { count: 4, last: '2031-01-01' } }, t)
    expect(s).toEqual({ xp: 5, badges: ['a'], erreurs: [{ id: 'e' }], chapters: { t2: { quiz: 50, games: {} }, t3: { games: { g: 80 } } }, streak: { count: 4, last: '2027-01-10' } })
    expect(assainir({ streak: { count: 2, last: '2027-01-11' } }, t).streak.last).toBe('2027-01-11')
  })
  it('un essai rattaché à un compte garde ses gains', () => {
    const essai = noter({}, base(), { appareil: 'x' })
    const joue = noter(essai, { ...essai, xp: 40 }, { appareil: 'x' })
    expect(mergeProgress(detacherEssai(joue), avecVersionServeur(noter({}, base({ xp: 10 }), { appareil: 'x' }), 1)).xp).toBeGreaterThanOrEqual(40)
  })
})

describe('Labo : une copie par épreuve', () => {
  it('ouvrir une autre version garde la copie commencée', () => {
    let s = garderReprise({}, 'l', 'epreuve', { vid: 'v1', reponses: { a: 1 }, repondues: 1 })
    s = garderReprise(s, 'l', 'epreuve', { vid: 'v2', reponses: {}, repondues: 0 })
    expect(repriseDe(s, 'l', 'epreuve', 'v1').reponses).toEqual({ a: 1 })
    expect(reprisesDe(s, 'l', 'epreuve').map((r) => r.vid)).toEqual(['v2', 'v1'])
    s = garderReprise(s, 'l', 'epreuve', { vid: 'v1', reponses: { a: 1, b: 2 }, repondues: 2 })
    expect(reprisesDe(s, 'l', 'epreuve').map((r) => r.vid)).toEqual(['v1']) // v2, restée vide, n'est pas gardée
    expect(reprisesDe(retirerReprise(s, 'l', 'epreuve', 'v1'), 'l', 'epreuve')).toEqual([])
  })
  it('au plus sept copies en cours par Labo', () => {
    let s = {}
    for (let i = 0; i < 12; i++) s = garderReprise(s, 'l', 'lecture', { texteId: `t${i}`, i: 1 })
    expect(reprisesDe(s, 'l', 'lecture').map((r) => r.texteId)).toEqual(['t11', 't10', 't9', 't8', 't7', 't6', 't5'])
  })
})

describe('appareil partagé', () => {
  it('suppression du compte : le travail d’un autre élève reste, le reste part', () => {
    const m = new Map(Object.entries({ [`stmg_attente:${B}`]: '{"xp":1}', [`stmg_attente:${A}`]: '{}', stmg_session: '{}', stmg_progress_v2: '{}', stmg_labo_v1: JSON.stringify({ [A]: { xp: 1 }, [B]: { xp: 2 } }) }))
    const stockage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); stockage[k] = v }, removeItem: (k) => { m.delete(k); delete stockage[k] } }
    for (const m2 of ['getItem', 'setItem', 'removeItem']) Object.defineProperty(stockage, m2, { enumerable: false })
    for (const [k, v] of m) stockage[k] = v
    vi.stubGlobal('localStorage', stockage); vi.stubGlobal('sessionStorage', { clear() {} })
    effacerDonneesAppareil(A)
    expect(Object.fromEntries(m)).toEqual({ [`stmg_attente:${B}`]: '{"xp":1}', stmg_labo_v1: JSON.stringify({ [B]: { xp: 2 } }) })
  })
  it('« Télécharger mes données » : rien d’un autre compte', () => {
    expect(partDuCompte(`stmg_eps_preparation_v1:${B}`, '{}', A)).toBeUndefined()
    expect(partDuCompte(`stmg_eps_preparation_v1:${A}`, '{"x":1}', A)).toEqual({ x: 1 })
    expect(partDuCompte('stmg_labo_v1', JSON.stringify({ [A]: 1, [B]: 2 }), A)).toEqual({ [A]: 1 })
    expect(partDuCompte('stmg_visite', 'oui', A)).toBe('oui')
  })
})

it('messages de connexion : toujours en français', () => {
  for (const brut of ['Failed to fetch', 'Email link is invalid or has expired', 'Error sending confirmation email', 'Database error querying schema', '']) {
    expect(messageAuth(500, brut)).toMatch(/[éè]|lien|Pas de connexion/)
    expect(messageAuth(500, brut)).not.toMatch(/invalid|error|fetch/i)
  }
  expect(messageAuth(0, 'Email link is invalid or has expired')).toMatch(/lien n’est plus valable/)
})
