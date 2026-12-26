import { describe, it, expect, beforeEach, vi } from 'vitest'
import { encodeDeck, decodeDeck } from '../src/deckShare.js'
import { lireCodeClasse } from '../src/classroom.js'
import { fusionSeries, mergeProgress, grandOralVide } from '../src/progression.js'
import { restoreAccountState } from '../src/store.jsx'
import { purchaseItem, SHOP_ITEMS } from '../src/data/shop.js'
import { noter, chargeUtile } from '../src/progression.js'
import { uuid } from '../src/uuid.js'
import { problemeMessage, noterMessage, oublierMessage } from '../src/formulaires.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('corrections du second contrôle', () => {
  it('un code de paquet coupé en lignes ou entouré de texte reste lisible', () => {
    const code = encodeDeck({ title: 'Droit', cards: [...Array(30)].map((_, i) => ({ front: `Question ${i} été`, back: `Réponse ${i}` })) })
    const coupe = code.match(/.{1,76}/g)
    for (const texte of [code, coupe.join('\n'), coupe.join('\r\n'), coupe.join(' '), `Voici : ${code} bonne révision à tous`, `Voici :\n${coupe.join('\n')}\nbonne chance`]) {
      expect(decodeDeck(texte)?.cards.length, texte.slice(0, 20)).toBe(30)
    }
    expect(decodeDeck('RSTMG1: rien du tout')).toBe(null)
  })
  it('le vrai code de classe est retrouvé dans un texte qui cite RévizSTMG', () => {
    expect(lireCodeClasse('Rejoins la classe RévizSTMG droit T1 : stmg-abc23')).toBe('stmg-abc23')
    expect(lireCodeClasse('stmg abc23')).toBe('stmg-abc23')
    expect(lireCodeClasse('abcd2345')).toBe('stmg-abcd2345')
  })
  it('un gel de série ne gonfle pas la série à la synchronisation', () => {
    const avant = { count: 10, last: '2027-01-12' }, apres = { count: 11, last: '2027-01-15', geles: 2 }
    expect(fusionSeries(avant, apres)).toEqual(apres)
    expect(fusionSeries(apres, avant)).toEqual(apres)
    // Un autre appareil reparti à 1 le lendemain continue bien la série.
    expect(fusionSeries(apres, { count: 1, last: '2027-01-16' }).count).toBe(12)
    expect(fusionSeries(avant, { count: 1, last: '2027-01-20' }).count).toBe(1)
  })
  it('après une remise à zéro faite ailleurs, le Grand Oral reste complet', () => {
    const autre = { xp: 5, grandOral: { ...grandOralVide(), q1: 'Ma question', sources: [{ t: 'x' }] }, _sync: { v: 1, champs: {} } }
    const vide = { xp: 0, grandOral: grandOralVide(), _sync: { v: 1, champs: { raz: 2 } } }
    // La remise à zéro n'efface pas ce que l'élève a écrit : le Grand Oral de l'autre appareil reste.
    expect(mergeProgress(autre, vide).grandOral).toMatchObject({ q1: 'Ma question', sources: [{ t: 'x' }] })
    expect(Object.values(mergeProgress(autre, { ...vide, grandOral: {} }).grandOral)).not.toContain(undefined)
    expect(mergeProgress({ grandOral: {} }, { xp: 1, grandOral: { q1: 'Ancienne' } }).grandOral).toEqual({ q1: 'Ancienne' })
  })
  it('session expirée : la progression non envoyée est gardée pour le retour de son propriétaire', () => {
    const stock = new Map()
    vi.stubGlobal('localStorage', { getItem: (k) => stock.get(k) ?? null, setItem: (k, v) => stock.set(k, String(v)), removeItem: (k) => stock.delete(k) })
    const profil = (id, xp) => [{ id, name: id, role: 'eleve', level: 'terminale-stmg', progress: { xp } }, { user: { id, email: `${id}@test.fr` } }]
    const a = { ...restoreAccountState({ account: null }, ...profil('a', 100)), xp: 777 }
    const b = restoreAccountState(a, ...profil('b', 5))
    expect(b.xp).toBe(5)
    const retour = restoreAccountState(b, ...profil('a', 100))
    expect(retour.xp).toBe(777)
    expect(retour.account.id).toBe('a')
    vi.unstubAllGlobals()
  })
  it('un objet acheté sur deux appareils en même temps n’est payé qu’une fois', () => {
    const objet = SHOP_ITEMS.find((i) => i.type !== 'consumable' && !i.rewardOnly && !(i.minXp > 5000) && i.price > 0)
    const depart = { xp: 5000, coins: 5000, owned: [], chapters: {} }
    const surAppareil = (id) => {
      vi.stubGlobal('localStorage', { getItem: (k) => (k === 'stmg_appareil' ? id : null), setItem() {}, removeItem() {} })
      const s = { ...depart, _sync: chargeUtile(depart)._sync }
      const apres = noter(s, purchaseItem(s, objet.id))
      vi.unstubAllGlobals()
      return apres
    }
    const a = surAppareil('tel'), b = surAppareil('pc')
    expect(a.coins).toBe(5000 - objet.price)
    const f = mergeProgress(a, b)
    expect(f.coins).toBe(5000 - objet.price)
    expect(f.owned).toEqual([objet.id])
    // Refusionner, dans un sens ou dans l'autre, ne rend rien de plus.
    expect(mergeProgress(f, b).coins).toBe(5000 - objet.price)
    expect(mergeProgress(a, f).coins).toBe(5000 - objet.price)
    expect(mergeProgress(f, f).coins).toBe(5000 - objet.price)
  })
  it('un identifiant valide existe même sans crypto.randomUUID (Safari avant 15.4)', () => {
    expect(uuid()).toMatch(UUID)
    vi.stubGlobal('crypto', { getRandomValues: (a) => a.map((_, i) => (i * 37) % 256) })
    expect(uuid()).toMatch(UUID)
    vi.unstubAllGlobals()
  })
  it('un message supprimé peut être republié sans attendre', () => {
    noterMessage('mur:test', 'Bonjour')
    expect(problemeMessage('mur:test', 'Bonjour')).toBeTruthy()
    oublierMessage('mur:test')
    expect(problemeMessage('mur:test', 'Bonjour')).toBe(null)
  })
})
