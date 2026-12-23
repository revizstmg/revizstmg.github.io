import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { acceptDuel, createQuiz, deviceId, fetchBans, updateMemberships, validQuestion } from '../src/classroom.js'
import { consumeOAuthRedirect, getSession } from '../src/auth.js'
import { aJour } from '../src/pages/Parent.jsx'
import { xpParJour } from '../src/pages/Admin.jsx'
import { corrigerSaisie } from '../src/labo/exercices.js'
import { estActif } from '../../supabase/functions/revizstmg-paiement/logique.js'

const stockage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) } }
const json = (v, status = 200) => new Response(JSON.stringify(v), { status })
beforeEach(() => {
  vi.stubGlobal('localStorage', stockage())
  localStorage.setItem('stmg_session', JSON.stringify({ token: 'a', refresh: 'b', user: { id: 'moi' }, expires_at: 9999999999 }))
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

describe('classe', () => {
  test('un choix vide ne décale pas la bonne réponse, et une bonne réponse vide est refusée', async () => {
    const f = vi.fn(async () => json([{ id: 'q' }], 201)); vi.stubGlobal('fetch', f)
    await createQuiz({ classCode: 'abcd', title: 'T', questions: [{ q: 'A ?', choices: ['', 'x', 'y'], answer: 2 }, { q: 'B ?', choices: ['', 'x', 'y'], answer: 0 }] })
    const { questions } = JSON.parse(f.mock.calls[0][1].body)[0]
    expect(questions).toHaveLength(1)
    expect(questions[0].choices[questions[0].answer]).toBe('y')
    expect(validQuestion({ q: 'B ?', choices: ['', 'x', 'y'], answer: 0 })).toBe(false)
  })
  test('duel déjà relevé par un camarade : erreur ; réessai du même élève : accepté', async () => {
    let adversaire = 'autre'
    vi.stubGlobal('fetch', vi.fn(async (u, o) => json(o?.method === 'PATCH' ? [] : [{ opponent_device: adversaire }])))
    await expect(acceptDuel({ id: 'd', name: 'A', score: 1, total: 2 })).rejects.toThrow('duel_pris')
    adversaire = deviceId()
    await expect(acceptDuel({ id: 'd', name: 'A', score: 1, total: 2 })).resolves.toBeUndefined()
  })
  test('exclus : fonctionne avec ou sans le nom', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json([{ device_id: 'a' }, { device_id: 'b', name: 'Zoé' }])))
    expect(await fetchBans('abcd')).toEqual([{ id: 'a', nom: '' }, { id: 'b', nom: 'Zoé' }])
  })
  test('activité envoyée à toutes les classes de l’élève seulement', async () => {
    const f = vi.fn(async () => json([])); vi.stubGlobal('fetch', f)
    await updateMemberships({ accountId: 'compte-1', xp: 10, streak: 2, coursesWeek: 3, subjects: {} })
    expect(f.mock.calls[0][0]).toContain('class_member?device_id=eq.compte-1')
    expect(f.mock.calls[0][1].method).toBe('PATCH')
  })
})

describe('connexion', () => {
  test('un lien de connexion non demandé ne remplace pas le compte ouvert', async () => {
    vi.stubGlobal('window', { location: { hash: '#access_token=x&refresh_token=y', pathname: '/', search: '' }, dispatchEvent: vi.fn() })
    vi.stubGlobal('history', { replaceState: vi.fn() })
    vi.stubGlobal('fetch', vi.fn(async () => json({ id: 'pirate' })))
    expect(await consumeOAuthRedirect()).toHaveProperty('error')
    expect(getSession().user.id).toBe('moi')
  })
})

test('espace parent : série rompue et semaine passée remises à zéro', () => {
  const vieux = new Date(Date.now() - 20 * 86400000).toISOString()
  expect(aJour({ last_active: vieux, streak: 9, courses_week: 4 })).toMatchObject({ streak: 0, courses_week: 0 })
  expect(aJour({ last_active: new Date().toISOString(), streak: 9, courses_week: 4 })).toMatchObject({ streak: 9, courses_week: 4 })
  expect(aJour(null)).toBeNull()
})
test('admin : gain du jour, pas seulement le total', () => {
  expect(xpParJour({ '2026-12-02': 150, '2026-12-01': 100 })).toEqual([{ jour: '2026-12-02', total: 150, gagne: 50 }, { jour: '2026-12-01', total: 100, gagne: null }])
})
test('Labo : l’article oublié est accepté, sauf en langues', () => {
  const item = { reponse: 'la norme', accepte: ['la norme'] }
  expect(corrigerSaisie(item, 'norme')).toBe('juste')
  expect(corrigerSaisie(item, 'norme', NaN, { langue: true })).toBe('faux')
})
test('paiement : une offre donnée et terminée ne bloque plus l’abonnement', () => {
  expect(estActif({ statut: 'active', periode_fin: new Date(Date.now() - 3 * 86400000).toISOString() })).toBe(false)
  expect(estActif({ statut: 'active', periode_fin: null })).toBe(true)
})
