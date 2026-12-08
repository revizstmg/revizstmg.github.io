import { describe, expect, it } from 'vitest'
import { chercher, normaliser } from '../src/labo/espace.js'

const plans = [{
  matiere: { id: 'gestion-finance', short: 'Gestion-Finance' },
  themes: [{ themeId: 't1', titre: 'Financement', groupes: [{ titre: '', lignes: [
    { cle: 'a', titre: 'La capacité d’autofinancement (CAF)', labo: { id: 'x' } },
    { cle: 'b', titre: 'Le seuil de rentabilité', labo: { id: 'y' } },
  ] }] }],
}]

describe('recherche de chapitre du Labo', () => {
  it('ignore accents, casse et ponctuation', () => {
    expect(normaliser('  Capacité d’Autofinancement ')).toBe('capacite d autofinancement')
  })
  it('trouve par titre, sans accent', () => {
    expect(chercher(plans, 'capacite').map((r) => r.ligne.cle)).toEqual(['a'])
    expect(chercher(plans, 'CAF').map((r) => r.ligne.cle)).toEqual(['a'])
  })
  it('trouve par thème ou matière, tous les mots requis', () => {
    expect(chercher(plans, 'financement')).toHaveLength(2)
    expect(chercher(plans, 'gestion seuil').map((r) => r.ligne.cle)).toEqual(['b'])
    expect(chercher(plans, 'seuil caf')).toEqual([])
  })
  it('tolère une faute de frappe (mots de 4 lettres et plus)', () => {
    expect(chercher(plans, 'sueil').map((r) => r.ligne.cle)).toEqual(['b'])
    expect(chercher(plans, 'rentabilte').map((r) => r.ligne.cle)).toEqual(['b'])
    expect(chercher(plans, 'xyz')).toEqual([])
  })
  it('requête vide : aucun résultat', () => {
    expect(chercher(plans, '  ')).toEqual([])
  })
})
