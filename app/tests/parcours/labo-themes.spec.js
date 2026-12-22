import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { installerLaboTest, LABO_TEST } from './labo-fixture.js'
import { installerEpreuve, EPREUVE } from './epreuve-fixture.js'

// Thèmes visuels du Labo : automatique par exercice, choix mémorisé, contraste AA et pas de débordement à 360 px, clair et sombre.
const THEMES = ['carte', 'chimie', 'examen', 'observatoire', 'quete', 'sobre']
const theme = (page) => page.locator('#labo-panneau').getAttribute('data-labo-theme')
const choisir = async (page, id) => { await page.locator('[data-labo-reglages]').click(); await page.locator(`[data-univers-vignette="${id}"]`).click(); await page.keyboard.press('Escape'); await expect(page.locator('[data-labo-ambiance]')).toHaveCount(0); await page.waitForTimeout(500) } // laisse finir les transitions de couleur avant de mesurer le contraste

test.beforeEach(async ({ page }) => { await installerLaboTest(page); await installerEpreuve(page) })

test('automatique : carte d’exploration partout, sujet de bac à l’épreuve ; le choix est mémorisé', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await page.goto(`${LABO_TEST}/qcm`); await attendreAccueil(page)
  await expect(page.locator('#labo-panneau')).toHaveAttribute('data-labo-theme', 'carte')
  await page.goto(`${LABO_TEST}/cas`); await attendreAccueil(page)
  await expect(page.locator('#labo-panneau')).toHaveAttribute('data-labo-theme', 'carte')
  await page.goto(EPREUVE); await attendreAccueil(page)
  await expect(page.locator('#labo-panneau')).toHaveAttribute('data-labo-theme', 'sujet')
  await choisir(page, 'observatoire')
  await expect(page.locator('#labo-panneau')).toHaveAttribute('data-labo-theme', 'observatoire')
  await page.goto(`${LABO_TEST}/qcm`); await attendreAccueil(page)
  await expect(page.locator('#labo-panneau')).toHaveAttribute('data-labo-theme', 'observatoire') // mémorisé
  expect(erreurs).toEqual([])
})

for (const mode of ['light', 'dark']) {
  test(`chaque thème, QCM en cours, 360 px : contraste AA, sans défilement horizontal, cibles de 44 px : ${mode}`, async ({ page }) => {
    test.setTimeout(180000)
    const erreurs = await preparer(page, etatEleve({ theme: mode }))
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto(`${LABO_TEST}/qcm`); await attendreAccueil(page)
    await expect(page.locator('[data-qcm-question]')).toBeVisible()
    for (const id of THEMES) {
      await choisir(page, id)
      expect(await theme(page)).toBe(id)
      for (const etape of ['question', 'reponse']) {
        if (etape === 'reponse') await page.locator('[data-choix="mauvaise"]').first().click()
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} ${etape} : défilement horizontal`).toBe(true)
        const r = await new AxeBuilder({ page }).include('#labo-panneau').withTags(['wcag2a', 'wcag2aa']).analyze()
        expect(r.violations.map((v) => `${id} ${etape} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
        const petits = await page.evaluate(() => [...document.querySelectorAll('#labo-panneau button')].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.height < 44) }).map((e) => e.textContent.slice(0, 30)))
        expect(petits, `${id} ${etape} : cibles trop petites`).toEqual([])
      }
      // revenir à la question suivante pour le thème suivant
      await page.locator('[data-suite]').click()
    }
    expect(erreurs).toEqual([])
  })
}
