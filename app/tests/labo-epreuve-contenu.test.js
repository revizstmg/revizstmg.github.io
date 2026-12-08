import { describe, it, expect } from 'vitest'
import { ENTREES } from '../src/labo/registre/index.js'
import { aEpreuve } from '../src/labo/index.js'
import { validerFichierEpreuves } from '../src/labo/epreuve/epreuve.js'
import { ALL_CHAPTERS } from '../src/data/index.js'

// Qualité des épreuves de tout Labo du registre qui en déclare une (schéma : docs/LABO.md § 13).
const avecEpreuve = ENTREES.filter(aEpreuve)
describe('épreuves du registre', () => {
  it('chaque entrée déclarant « epreuve » fournit un fichier d’épreuves', () => {
    for (const e of ENTREES) if (e.modules.includes('epreuve')) expect(typeof e.epreuves, e.id).toBe('function')
  })
  for (const e of avecEpreuve) {
    it(`${e.id} : épreuves valides`, async () => {
      const donnees = (await e.epreuves()).default
      const nb = ALL_CHAPTERS[e.theme]?.sections?.length ?? null
      expect(validerFichierEpreuves(donnees, { id: e.id, sections: nb })).toEqual([])
    })
  }
})
