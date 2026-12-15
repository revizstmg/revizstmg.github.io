import { describe, expect, it, beforeEach } from 'vitest'
import { IDS_THEMES, THEMES, ecrireTheme, lireTheme, themeEffectif } from '../src/labo/themes.js'

beforeEach(() => { globalThis.localStorage?.clear?.() })

describe('thèmes du Labo', () => {
  it('la liste est cohérente : ids uniques, noms et textes renseignés', () => {
    expect(IDS_THEMES).toEqual(['carte', 'chimie', 'examen', 'observatoire', 'quete', 'sobre'])
    expect(new Set(IDS_THEMES).size).toBe(IDS_THEMES.length)
    for (const t of THEMES) { expect(t.nom.length).toBeGreaterThan(2); expect(t.info.length).toBeGreaterThan(5) }
  })
  it('automatique : la carte d’exploration partout, le sujet de bac pour l’épreuve', () => {
    for (const o of ['qcm', 'vraiFaux', 'flashcards', 'classer', 'cas', 'calcul', 'escalier', 'plusMoins', 'parcours', 'lecture', 'erreurs']) expect(themeEffectif('auto', o)).toBe('carte')
    expect(themeEffectif('auto', 'epreuve')).toBe('sujet') // l'épreuve garde l'allure d'un vrai sujet
  })
  it('le choix de l’élève l’emporte partout ; un choix inconnu retombe sur l’automatique', () => {
    expect(themeEffectif('quete', 'epreuve')).toBe('quete')
    expect(themeEffectif('chimie', 'qcm')).toBe('chimie')
    expect(themeEffectif('n’importe quoi', 'qcm')).toBe('carte')
    expect(themeEffectif(undefined, 'cas')).toBe('carte')
  })
  it('le choix est mémorisé par compte', () => {
    const store = {}
    globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v } }
    expect(lireTheme('a')).toBe('auto')
    ecrireTheme('a', 'examen'); ecrireTheme('b', 'sobre'); ecrireTheme('a', 'inconnu')
    expect(lireTheme('a')).toBe('examen')
    expect(lireTheme('b')).toBe('sobre')
    expect(lireTheme('c')).toBe('auto')
    store.stmg_labo_theme_v1 = JSON.stringify({ d: 'tele' }) // ancien thème supprimé : retombe sur l'automatique
    expect(lireTheme('d')).toBe('auto')
  })
})
