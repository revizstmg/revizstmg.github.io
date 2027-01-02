import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { consumeOAuthRedirect, getSession } from '../src/auth.js'
import { normParentCode } from '../src/parent.js'
import { normFriendCode } from '../src/friends.js'
import { mergeProgress } from '../src/progression.js'

beforeEach(() => {
  const m = new Map()
  vi.stubGlobal('localStorage', { getItem: (k) => m.get(k) || null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) })
  vi.stubGlobal('window', { location: { hash: '#access_token=x&refresh_token=y', pathname: '/', search: '' }, dispatchEvent: vi.fn() })
  vi.stubGlobal('history', { replaceState: vi.fn() })
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ id: 'quelqu-un', email: 'x@test.fr' }))))
})
afterEach(() => vi.unstubAllGlobals())

test('un lien de connexion que personne n’a demandé dit quel compte il ouvre', async () => {
  const question = vi.fn(() => false)
  expect(await consumeOAuthRedirect(question)).toHaveProperty('error')
  expect(question).toHaveBeenCalledWith('x@test.fr')
  expect(getSession()).toBe(null)
  localStorage.setItem('stmg_oauth_demande', String(Date.now() + 60000))
  expect(await consumeOAuthRedirect(question)).toMatchObject({ ok: true })
  expect(question).toHaveBeenCalledTimes(1)
})

test('un code collé avec son texte est retrouvé', () => {
  expect(normParentCode('Code : PABCDEFGH2')).toBe('PABCDEFGH2')
  expect(normParentCode('pabc-defgh2')).toBe('PABCDEFGH2')
  expect(normFriendCode('Code : ABC234')).toBe('ABC234')
  expect(normFriendCode('Ajoute-moi avec le code XKCDAB !')).toBe('XKCDAB')
  expect(normFriendCode('abc 234')).toBe('ABC234')
  expect(normFriendCode('ab')).toBe('AB')
})

test('fusion des cartes de Scroll : les plus récentes d’abord', () => {
  const carte = (ref) => ({ ref, sid: 'droit', titre: ref })
  const a = { xp: 0, likes: [carte('vieux')] }, b = { xp: 0, likes: [carte('neuf')] }
  const r = mergeProgress(a, b)
  expect(r.likes.map((x) => x.ref).sort()).toEqual(['neuf', 'vieux'])
})
