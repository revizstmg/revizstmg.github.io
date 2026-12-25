import { describe, it, expect, beforeEach, vi } from 'vitest'
import { encodeDeck, decodeDeck } from '../src/deckShare.js'
import { lireCodeClasse } from '../src/classroom.js'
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
