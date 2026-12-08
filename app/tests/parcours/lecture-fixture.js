import { ENTREE_LECTURE_TEST, DONNEES_LECTURE_TEST, ENTREE_LECTURE_AR_TEST, DONNEES_LECTURE_AR_TEST } from '../fixtures/lecture-test.js'

// Déclare les Labos de lecture de TEST (anglais et arabe) dans la page, sur localhost seulement : ils ne sont pas dans le registre de
// production. À appeler avant page.goto.
export async function installerLecture(page) {
  await page.addInitScript((labos) => {
    window.__LABOS_TEST__ = { ...(window.__LABOS_TEST__ || {}), ...Object.fromEntries(labos.map(({ entree, donnees }) => [entree.id, { ...entree, donnees: () => Promise.resolve({ default: donnees }) }])) }
  }, [{ entree: ENTREE_LECTURE_TEST, donnees: DONNEES_LECTURE_TEST }, { entree: ENTREE_LECTURE_AR_TEST, donnees: DONNEES_LECTURE_AR_TEST }])
}
export const LECTURE = './#/labo/fixture-lecture'
export const LECTURE_AR = './#/labo/fixture-lecture-ar'
export { ENTREE_LECTURE_TEST, DONNEES_LECTURE_TEST }
