import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil, etatEleve } from './eleve.js'

const json = (route, body) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) })
const MOI = '00000000-0000-4000-8000-000000000001'

test('le bouton Retour du téléphone ferme le menu et reste sur la page', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto('./#/accueil')
  await attendreAccueil(page)
  await page.goto('./#/cours')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const menu = page.locator('.site-menu-panel')
  await expect(menu).toBeVisible()
  await page.goBack()
  await expect(menu).toBeHidden()
  await expect(page).toHaveURL(/#\/cours$/)
  // Fermé à la main, puis Retour : on revient bien à la page d'avant, sans étape de trop.
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await expect(menu).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await page.waitForTimeout(300)
  await page.goBack()
  await expect(page).toHaveURL(/#\/accueil$/)
  expect(erreurs).toEqual([])
})

test('un lien du menu mène à sa page', async ({ page }) => {
  await preparer(page)
  await page.goto('./#/accueil')
  await attendreAccueil(page)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const lien = page.locator('.site-menu-panel a[href]').nth(1)
  const cible = await lien.getAttribute('href')
  await lien.click()
  await page.waitForTimeout(500)
  expect(new URL(page.url()).hash.split('?')[0]).toBe(cible.replace(/^.*#/, '#').split('?')[0])
  await expect(page.locator('.site-menu-panel')).toBeHidden()
})

test('classe : l’onglet ouvert est retrouvé après un rechargement, les noms longs sont lisibles', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ classCode: 'ABC234' }))
  const membres = [{ device_id: MOI, name: 'Léa Test', role: 'eleve', xp: 10, courses_week: 1, subjects: {} }, { device_id: 'b', name: 'Marie-Antoinette de La Rochefoucauld', role: 'eleve', xp: 900, courses_week: 4, subjects: {} }]
  await page.route('https://*.supabase.co/**', (route) => {
    const u = new URL(route.request().url())
    if (u.pathname.endsWith('/class_member')) return json(route, membres.map((m) => ({ ...m, class_code: 'ABC234' })))
    if (u.pathname.includes('revizstmg_classe')) return json(route, [{ code: 'ABC234', label: 'T1', owner_id: 'p' }])
    return json(route, [])
  })
  await page.goto('./#/classe?vue=rank')
  await attendreAccueil(page)
  const nom = page.getByText('Marie-Antoinette de La Rochefoucauld').first()
  await expect(nom).toBeVisible()
  expect(await nom.evaluate((e) => e.scrollHeight <= e.clientHeight + 2)).toBe(true)
  await page.reload()
  await expect(nom).toBeVisible()
  await expect(page).toHaveURL(/vue=rank/)
  expect(erreurs).toEqual([])
})

test('le bandeau cookies laisse la barre d’onglets utilisable', async ({ page }) => {
  await preparer(page)
  await page.addInitScript(() => { for (const k of Object.keys(localStorage)) if (/cookie/i.test(k)) localStorage.removeItem(k) })
  await page.goto('./#/cours')
  await attendreAccueil(page)
  const bandeau = page.locator('.mobile-cookie-notice')
  await expect(bandeau).toBeVisible({ timeout: 20000 })
  const b = await bandeau.boundingBox(), n = await page.locator('.mobile-bottom-nav').boundingBox()
  expect(b.y + b.height).toBeLessThanOrEqual(n.y + 1)
})
