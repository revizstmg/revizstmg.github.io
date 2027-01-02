import { ENTREE_TEST, DONNEES_TEST, genererTva } from '../fixtures/labo-test.js'

// Déclare le Labo riche de TEST dans la page (sur localhost seulement : le site ne lit window.__LABOS_TEST__ qu'ici).
// Il n'est pas dans le registre de production. À appeler avant page.goto.
export async function installerLaboTest(page) {
  await page.addInitScript(({ entree, donnees, generateur }) => {
    window.__LABOS_TEST__ = { [entree.id]: { ...entree, donnees: () => Promise.resolve({ default: donnees }) } }
    window.__GENERATEURS_TEST__ = { fixtureTva: { generer: new Function(`return ${generateur}`)() } }
  }, { entree: ENTREE_TEST, donnees: DONNEES_TEST, generateur: genererTva.toString() })
}
// Tous les chapitres finissent par avoir un Labo complet : les tests du Labo automatique cachent ceux d'un thème.
export const sansLaboComplet = (page, theme = 'philo-art') => page.addInitScript((t) => { window.__LABO_AUTO_TEST__ = t }, theme)
export const LABO_TEST = `./#/labo/${ENTREE_TEST.id}`
export { ENTREE_TEST, DONNEES_TEST }

// Ouvre une page du Labo déjà affiché (parcours, qcm, erreurs…) sans recharger : la mémoire de la visite est gardée.
export async function allerOnglet(page, nom) {
  await page.evaluate((n) => { const h = location.hash.replace(/\?.*/, ''); location.hash = /^#\/labo\/(auto\/[^/]+\/\d+|(?!auto\/)[^/]+)$/.test(h) ? `${h}/${n}` : h.replace(/\/[^/]+$/, `/${n}`) }, nom)
  await page.locator(`[data-labo][data-page="${nom}"]`).waitFor()
}
// Types d'exercices proposés par la page du chapitre (« Choisir un type d'exercice »), en noms de page.
export const typesProposes = async (page) => {
  await page.locator('[data-parcours-etape]').first().waitFor({ state: 'attached' })
  return page.locator('[data-parcours-etape]').evaluateAll((l) => l.map((e) => e.getAttribute('href').split('/').pop()))
}
// Déplie « Choisir un type d'exercice ».
export const ouvrirTypes = async (page) => { const d = page.locator('[data-parcours-types]'); await d.waitFor(); if (!(await d.evaluate((x) => x.open))) await d.locator('summary').first().click() }
