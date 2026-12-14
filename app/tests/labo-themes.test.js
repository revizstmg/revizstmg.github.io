import { describe, expect, it, beforeEach } from 'vitest'
import { IDS_THEMES, THEMES, ecrireTheme, lireTheme, themeEffectif } from '../src/labo/themes.js'

beforeEach(() => { globalThis.localStorage?.clear?.() })

describe('thèmes du Labo', () => {
  it('la liste est cohérente : ids uniques, « auto » en premier, noms et textes renseignés', () => {
    expect(IDS_THEMES[0]).toBe('auto')
    expect(new Set(IDS_THEMES).size).toBe(IDS_THEMES.length)
    for (const t of THEMES) { expect(t.nom.length).toBeGreaterThan(2); expect(t.info.length).toBeGreaterThan(5) }
  })
  it('automatique : le sobre sujet de bac pour tous les exercices, l’apparence du site pour le parcours et la lecture', () => {
    for (const o of ['qcm', 'vraiFaux', 'flashcards', 'classer', 'cas', 'calcul', 'escalier', 'plusMoins', 'epreuve']) expect(themeEffectif('auto', o)).toBe('sujet')
    expect(themeEffectif('auto', 'parcours')).toBe('classique')
    expect(themeEffectif('auto', 'lecture')).toBe('classique') // un texte long se lit sur fond calme
  })
  it('le choix de l’élève l’emporte partout ; un choix inconnu retombe sur l’automatique', () => {
    expect(themeEffectif('nuit', 'epreuve')).toBe('nuit')
    expect(themeEffectif('epure', 'qcm')).toBe('epure')
    expect(themeEffectif('n’importe quoi', 'qcm')).toBe('sujet')
    expect(themeEffectif(undefined, 'cas')).toBe('sujet')
  })
  it('le choix est mémorisé par compte', () => {
    const store = {}
    globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v } }
    expect(lireTheme('a')).toBe('auto')
    ecrireTheme('a', 'tele'); ecrireTheme('b', 'nuit'); ecrireTheme('a', 'inconnu')
    expect(lireTheme('a')).toBe('tele')
    expect(lireTheme('b')).toBe('nuit')
    expect(lireTheme('c')).toBe('auto')
  })
})
