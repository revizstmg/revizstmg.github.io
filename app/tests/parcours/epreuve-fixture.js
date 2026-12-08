import { ENTREE_EPREUVE, EPREUVES_TEST, genererB } from '../fixtures/epreuve-test.js'

// Déclare le Labo d'épreuves de TEST dans la page (sur localhost seulement). À appeler avant page.goto.
export async function installerEpreuve(page) {
  await page.addInitScript(({ entree, epreuves, generateur }) => {
    window.__LABOS_TEST__ = { ...(window.__LABOS_TEST__ || {}), [entree.id]: { ...entree, donnees: () => Promise.resolve({ default: { id: entree.id } }), epreuves: () => Promise.resolve({ default: epreuves }) } }
    window.__GENERATEURS_TEST__ = { ...(window.__GENERATEURS_TEST__ || {}), fixtureEpreuveB: { generer: new Function(`return ${generateur}`)() } }
  }, { entree: ENTREE_EPREUVE, epreuves: EPREUVES_TEST, generateur: genererB.toString() })
}
export const EPREUVE = './#/labo/fixture-epreuve/epreuve'
export { ENTREE_EPREUVE, EPREUVES_TEST }
