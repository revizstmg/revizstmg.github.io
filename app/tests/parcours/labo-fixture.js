import { ENTREE_TEST, DONNEES_TEST, genererTva } from '../fixtures/labo-test.js'

// Déclare le Labo riche de TEST dans la page (sur localhost seulement : le site ne lit window.__LABOS_TEST__ qu'ici).
// Il n'est pas dans le registre de production. À appeler avant page.goto.
export async function installerLaboTest(page) {
  await page.addInitScript(({ entree, donnees, generateur }) => {
    window.__LABOS_TEST__ = { [entree.id]: { ...entree, donnees: () => Promise.resolve({ default: donnees }) } }
    window.__GENERATEURS_TEST__ = { fixtureTva: { generer: new Function(`return ${generateur}`)() } }
  }, { entree: ENTREE_TEST, donnees: DONNEES_TEST, generateur: genererTva.toString() })
}
export const LABO_TEST = `./#/labo/${ENTREE_TEST.id}`
export { ENTREE_TEST, DONNEES_TEST }
