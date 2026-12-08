import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil } from './eleve.js'

// Contenus réels des 5 langues : chaque Labo s'ouvre, propose les trois niveaux et six textes par niveau, un texte se lit sans erreur.
for (const [l, dir] of [['en', 'ltr'], ['es', 'ltr'], ['de', 'ltr'], ['it', 'ltr'], ['ar', 'rtl']]) {
  test(`Labo compréhension écrite (${l}) : niveaux, six textes, lecture`, async ({ page }) => {
    const erreurs = await preparer(page)
    await page.addInitScript(() => { try { localStorage.setItem('stmg_cookies_info', '1') } catch { /* rien */ } })
    await page.goto(`./#/labo/lng-${l}-lecture/lecture`); await attendreAccueil(page)
    for (const n of ['A2', 'B1', 'B2']) await expect(page.locator(`[data-niveau="${n}"]`)).toBeVisible()
    await page.locator('[data-niveau="B1"]').click()
    await expect(page.locator('[data-niveau-actuel]')).toHaveText('B1')
    await expect(page.locator('[data-texte]')).toHaveCount(6)
    await page.locator('[data-texte]').first().click()
    await expect(page.locator(`[lang="${l}"]:visible`).first()).toBeVisible()
    if (dir === 'rtl') await expect(page.locator('[dir="rtl"]:visible').first()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
    expect(erreurs).toEqual([])
  })
}
