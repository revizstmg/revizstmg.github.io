import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { DONNEES_TEST, ENTREE_TEST, LABO_TEST } from './labo-fixture.js'

// La séance mélangée : niveau, nombre d'exercices, « Commencer », tous les types, reprise, bilan. Labo de test complété de deux réponses à écrire.
const donnees = { ...DONNEES_TEST, saisie: [
  { id: 's1', question: 'Un prix de 100 € HT, TVA à 20 %. Quel est le prix TTC ?', reponse: 120, unite: '€', indice: 'Ajoute la TVA au prix HT.', explication: '100 + 20 = 120 €.', section: 0, niveau: 4 },
  { id: 's2', question: 'Écris le contraire de « légal ».', accepte: ['illégal'], explication: 'On ajoute le préfixe « il ».', section: 0, niveau: 4 },
] }
const installer = (page) => page.addInitScript(({ entree, donnees }) => {
  window.__LABOS_TEST__ = { [entree.id]: { ...entree, modules: entree.modules.filter((m) => m !== 'calcul'), generateur: undefined, donnees: () => Promise.resolve({ default: donnees }) } }
}, { entree: ENTREE_TEST, donnees })
const ouvrir = async (page, niveau, taille = 5) => {
  await page.goto(LABO_TEST); await attendreAccueil(page)
  await page.locator(`[data-niveau="${niveau}"] input`).check()
  await page.locator(`[data-taille="${taille}"] input`).check()
  await page.locator('[data-commencer]').click()
  await expect(page).toHaveURL(/\/seance$/)
}
// Répond à l'exercice affiché (juste ou faux) et passe au suivant ; renvoie son type.
async function repondre(page, juste = true) {
  const tete = page.locator('[data-seance]')
  const [type, id] = [await tete.getAttribute('data-exo-type'), (await tete.getAttribute('data-exo')).split(':')[1]]
  await expect(page.locator('[data-consigne]')).not.toBeEmpty()
  if (type === 'qcm') await page.locator(`[data-choix="${juste ? 'bonne' : 'mauvaise'}"]`).first().click()
  if (type === 'vf') { const v = donnees.vraiFaux.find((x) => x.id === id).vrai === juste; await page.locator(`[data-vf-reponse="${v ? 'vrai' : 'faux'}"]`).click() }
  if (type === 'saisie') { const q = donnees.saisie.find((x) => x.id === id); await page.locator('[data-saisie]').fill(juste ? String(q.reponse ?? q.accepte[0]) : '7'); await page.locator('[data-verifier]').click() }
  if (type === 'classer') {
    const ex = donnees.classer.find((x) => x.id === id)
    for (const e of ex.elements) await page.locator(`[data-element="${e.id}"] [data-categorie="${juste ? e.categorie : ex.categories.find((c) => c.id !== e.categorie).id}"]`).click()
    await page.locator('[data-verifier]').click()
  }
  if (type === 'cas') {
    const n = donnees.cas.find((x) => x.id === id).etapes.length
    for (let k = 1; k <= n; k++) { await expect(page.locator('[data-cas-etape]')).toHaveText(`Question ${k} sur ${n}`); await page.locator(`[data-choix="${juste ? 'bonne' : 'mauvaise'}"]`).first().click(); if (k < n) await page.locator('[data-suite]').click() }
  }
  await page.locator('[data-suite]').click()
  return type
}

test('niveau, 5 exercices, bilan, compteur du chapitre, niveau suivant', async ({ page }) => {
  await installer(page)
  const erreurs = await preparer(page)
  await page.goto(LABO_TEST); await attendreAccueil(page)
  await expect(page.locator('[data-labo-exos]')).toContainText('0 / 22 exercices')
  await expect(page.locator('[data-niveau="1"] input')).toBeChecked()
  await expect(page.locator('[data-niveau-info]')).toContainText('Conseillé pour toi')
  await ouvrir(page, 1)
  for (let i = 1; i <= 5; i++) { await expect(page.locator('[data-seance-compteur]')).toContainText(`Exercice ${i} sur 5`); await repondre(page) }
  await expect(page.locator('[data-seance-fin]')).toContainText('Sans faute')
  await expect(page.locator('[data-seance-fin]')).toContainText('5 exercices réussis sur 22')
  await expect(page.locator('[data-seance-niveau="2"]')).toHaveText('Passer au niveau Moyen')
  await page.locator('[data-vers-parcours]').click()
  await expect(page.locator('[data-labo-exos]')).toContainText('5 / 22 exercices')
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-labo-exos]')).toContainText('5 / 22 exercices')
  await expect(page.locator('[data-taille="5"] input')).toBeChecked()
  expect(erreurs).toEqual([])
})

test('reprise après rechargement : l’exercice déjà répondu ne revient pas ; fautes dans « Revoir mes erreurs »', async ({ page }) => {
  await installer(page)
  const erreurs = await preparer(page)
  await ouvrir(page, 2)
  await repondre(page, false); await repondre(page, false)
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-seance-compteur]')).toContainText('Exercice 3 sur 5')
  await page.locator('[data-labo-retour]').click()
  await expect(page.locator('[data-seance-reprendre]')).toHaveText('Reprendre (3/5)')
  await expect(page.locator('[data-parcours-erreurs]')).toContainText('Revoir mes erreurs (2)')
  await page.locator('[data-seance-reprendre]').click()
  for (let i = 3; i <= 5; i++) await repondre(page, false)
  await expect(page.locator('[data-seance-fin]')).toContainText('0 / 5')
  await expect(page.locator('[data-seance-niveau="1"]')).toHaveText('Essayer le niveau Facile')
  await page.locator('[data-vers-parcours]').click()
  await expect(page.locator('[data-seance-reprendre]')).toHaveCount(0)
  expect(erreurs).toEqual([])
})

test('réponse à écrire : saisie illisible non comptée, accent signalé ; niveau trop court annoncé ; cas complets', async ({ page }) => {
  await installer(page)
  const erreurs = await preparer(page)
  await page.goto(LABO_TEST); await attendreAccueil(page)
  await page.locator('[data-niveau="4"] input').check()
  await expect(page.locator('[data-depart]')).toContainText('Ce niveau compte 2 exercices')
  await page.locator('[data-commencer]').click()
  for (let i = 0; i < 2; i++) {
    if ((await page.locator('[data-seance]').getAttribute('data-exo')) === 'saisie:s1') {
      await page.locator('[data-saisie]').fill('cent'); await page.locator('[data-verifier]').click()
      await expect(page.locator('[data-seance]')).toContainText('Écris seulement un nombre')
      await page.locator('[data-saisie]').fill('120 €'); await page.keyboard.press('Enter')
      await expect(page.locator('[data-saisie-attendu]')).toHaveText('Réponse : 120 €')
    } else {
      await page.locator('[data-saisie]').fill('Illegal'); await page.keyboard.press('Enter')
      await expect(page.locator('[data-saisie-attendu]')).toContainText('attention à l’accent : illégal')
    }
    await expect(page.locator('[data-explication]')).toContainText('Bien joué')
    await expect(page.locator('[data-suite]')).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('[data-seance-fin]')).toContainText('Sans faute')
  await ouvrir(page, 3)
  const types = []
  for (let i = 0; i < 4; i++) types.push(await repondre(page))
  expect(types.sort()).toEqual(['cas', 'cas', 'qcm', 'qcm'])
  await expect(page.locator('[data-seance-fin]')).toContainText('4 / 4')
  // Une séance ouverte sans avoir été lancée renvoie à la page du chapitre.
  await page.locator('[data-vers-parcours]').click()
  await page.locator('[data-commencer]').waitFor()
  await page.goto(`${LABO_TEST}/seance`)
  await expect(page).toHaveURL(/\/parcours$/)
  expect(erreurs).toEqual([])
})

for (const theme of ['light', 'dark']) {
  test(`360 px : page du chapitre, séance et bilan sans débordement, contraste AA, cibles de 44 px (${theme})`, async ({ page }) => {
    test.setTimeout(150000)
    await installer(page)
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.setViewportSize({ width: 360, height: 740 })
    const verifier = async (nom) => {
      await expect(page.locator('.labo-toast')).toHaveCount(0); await page.waitForTimeout(400)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), nom).toBe(true)
      const r = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()
      expect(r.violations.map((v) => `${nom} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
      expect(await page.evaluate(() => [...document.querySelectorAll('.labo button, .labo a, .labo input:not([type=checkbox]), .labo summary')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 43.5 || b.width < 43.5) }).map((e) => e.outerHTML.slice(0, 80))), nom).toEqual([])
    }
    await page.goto(LABO_TEST); await attendreAccueil(page); await verifier('chapitre')
    await page.locator('[data-parcours-types] > summary').click(); await verifier('types')
    await page.locator('[data-labo-reglages]').click(); await verifier('réglages'); await page.keyboard.press('Escape')
    for (const n of [4, 2]) {
      await ouvrir(page, n); await verifier(`niveau ${n}`)
      while (await page.locator('[data-seance]').count()) { const juste = n === 4; await repondre(page, juste); await page.waitForTimeout(50) }
      await verifier(`bilan ${n}`)
    }
    expect(erreurs).toEqual([])
  })
}
