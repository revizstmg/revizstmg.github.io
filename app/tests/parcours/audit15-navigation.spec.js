import { test, expect } from '@playwright/test'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'

test('le bouton Retour ferme l’exercice sans quitter le chapitre', async ({ page }) => {
  await preparer(page, etatEleve({ account: { id: '00000000-0000-4000-8000-000000000001' } }))
  await page.goto('/#/')
  await attendreAccueil(page)
  await page.goto('/#/subject/gestion-finance/theme/gf-t1/chapter/0')
  const adresse = page.url()
  await page.getByRole('button', { name: /Exercices/ }).click()
  const plie = page.locator('.chapter-memorisation')
  if (await plie.count()) await plie.evaluate((el) => { el.open = true })
  const jouer = { click: async () => {
    const entrainement = page.getByRole('button', { name: /Entraînement/ })
    if (!(await entrainement.count())) await page.getByRole('button', { name: /QCM - (les )?notions/ }).first().click()
    await entrainement.click()
  } }
  await jouer.click()
  await expect(page.locator('[data-exercice]')).toBeVisible()
  await page.goBack()
  await expect(page.locator('[data-exercice]')).toHaveCount(0)
  expect(page.url()).toBe(adresse)
  // Fermé par « Quitter » : l'étape ajoutée disparaît, un seul Retour suffit pour revenir en arrière.
  await jouer.click()
  await expect(page.locator('[data-exercice]')).toBeVisible()
  await page.locator('[data-exercice]').getByRole('button', { name: /Quitter/ }).first().click()
  await expect(page.locator('[data-exercice]')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => !!history.state?.exercice)).toBe(false)
  await page.goBack()
  await expect(page).not.toHaveURL(adresse)
})

test('« Reprendre » suit le dernier thème travaillé, et l’onglet porte le nom de la page', async ({ page }) => {
  await preparer(page, etatEleve())
  await page.goto('/#/scroll/gestion-finance/gf-t2/0')
  await expect(page).toHaveTitle(/Scroll/)
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('stmg_progress_v2')).lastChapter?.chapterId)).toBe('gf-t2')
})

test('Calcul guidé : les chiffres et les réponses reviennent après un rechargement', async ({ page }) => {
  await preparer(page, etatEleve())
  await page.goto('/#/labo/gf-sig-caf/calcul')
  const nom = page.locator('[data-entreprise]')
  await expect(nom).toBeVisible()
  const avant = await nom.innerText()
  const champ = page.locator('#labo-panneau input').first()
  await champ.fill('1234')
  await page.reload()
  await expect(nom).toHaveText(avant)
  await expect(page.locator('#labo-panneau input').first()).toHaveValue('1234')
})
