import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, attendreAccueil, etatEleve } from './eleve.js'

// Feuille d'exercices des coûts (management) : lien depuis la matière, deux exercices, réinitialiser change la situation,
// correction = note sur 20 uniquement, 360 px clair et sombre sans débordement.
for (const mode of ['light', 'dark']) {
  test(`feuille des coûts : accès, correction, réinitialisation, 360 px : ${mode}`, async ({ page }) => {
    test.setTimeout(120000)
    const erreurs = await preparer(page, etatEleve({ theme: mode, track: { level: 'terminale-stmg', specialty: 'management' } }))
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto('./#/labo/m/management'); await attendreAccueil(page)
    await page.locator('[data-labo-se-tester] summary').click()
    await page.locator('[data-labo-couts-lien]').click()
    await expect(page).toHaveURL(/#\/labo\/outils\/couts$/)
    const f = page.frameLocator('[data-labo-couts-cadre]')
    await expect(f.getByText('N°1')).toBeVisible()
    await expect(f.getByText('N°2')).toBeVisible()
    const avant = await f.locator('#exA').innerText()
    await f.locator('#exA').getByRole('button', { name: 'Correction' }).click()
    await expect(f.locator('#exA .note')).toContainText('Note : 0,0 / 20')
    await f.locator('#exA').getByRole('button', { name: 'Réinitialiser cet exercice' }).click()
    await expect(f.locator('#exA .note')).toHaveText('')
    expect(await f.locator('#exA').innerText()).not.toBe(avant)
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(debord).toBeLessThanOrEqual(0)
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(axe.violations.map((v) => v.id + ' ' + v.nodes.length)).toEqual([])
    expect(erreurs).toEqual([])
  })
}
