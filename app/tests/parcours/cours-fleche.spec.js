import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil } from './eleve.js'

// Flèche « page suivante » du cours : on reste sur la feuille de cours, on ne remonte pas en haut de toute la page.
test('la flèche suivante garde le début de la feuille de cours à l’écran (360 px)', async ({ page }) => {
  test.setTimeout(90000)
  const erreurs = await preparer(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('./#/subject/gestion-finance/theme/gf-t1/chapter/1'); await attendreAccueil(page)
  const feuille = page.locator('section.reader').first()
  await expect(feuille).toBeVisible()
  const suivant = page.locator('.reader-pagination button').last()
  const pages = await page.locator('.reader-pagination span.text-\\[11px\\]').first().innerText()
  test.skip(/\/ 1$/.test(pages.trim()), 'une seule feuille dans ce chapitre')
  await suivant.scrollIntoViewIfNeeded()
  await page.evaluate(() => window.scrollBy(0, 400))
  const avant = await page.evaluate(() => window.scrollY)
  expect(avant).toBeGreaterThan(300)
  await suivant.click()
  await page.waitForTimeout(1200)
  const apres = await page.evaluate(() => window.scrollY)
  const haut = await feuille.evaluate((e) => e.getBoundingClientRect().top)
  expect(apres, 'la page ne remonte pas tout en haut').toBeGreaterThan(50)
  expect(haut).toBeGreaterThanOrEqual(0)
  expect(haut).toBeLessThan(300)
  expect(erreurs).toEqual([])
})
