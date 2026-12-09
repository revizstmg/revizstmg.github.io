import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, attendreAccueil, etatEleve } from './eleve.js'

// Épreuves de contrôle des coûts (management) : parcours réel du Labo « mgmt-couts », exercice A et B, 360 px clair et sombre.
const ADRESSE = './#/labo/mgmt-couts/epreuve'

for (const mode of ['light', 'dark']) {
  test(`exercice A : copie, saisie des tableaux, correction, 360 px sans débordement et sans défaut d’accessibilité : ${mode}`, async ({ page }) => {
    test.setTimeout(120000)
    const erreurs = await preparer(page, etatEleve({ theme: mode }))
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto(ADRESSE); await attendreAccueil(page)
    await expect(page.locator('[data-ep-version]')).toHaveCount(2)
    await page.locator('[data-ep-version="A"]').click()
    await expect(page.locator('[data-ep-compteur]')).toContainText('répondues')
    await expect(page.getByText('TOTAL CV')).toBeVisible()
    const premier = page.locator('[data-question="q-a-q1a"], [data-question="q-a-q1"]').first()
    await premier.locator('input').first().fill('1')
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(debord).toBeLessThanOrEqual(0)
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(axe.violations.map((v) => v.id + ' ' + v.nodes.length)).toEqual([])
    await page.locator('[data-ep-rendre]').click()
    const confirmer = page.getByRole('button', { name: /rendre quand même|oui/i })
    if (await confirmer.count()) await confirmer.first().click()
    await expect(page.locator('[data-epreuve-correction]')).toBeVisible()
    expect(erreurs).toEqual([])
  })
}
