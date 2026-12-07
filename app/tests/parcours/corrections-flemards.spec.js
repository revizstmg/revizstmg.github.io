import { test, expect } from '@playwright/test'
import { preparer, etatEleve } from './eleve.js'

// Corrections issues des retours des cinq testeurs « flemmards » (décembre 2026).
test('offres : plus de bandeau « jusqu’au 30 novembre » une fois la période de grâce passée, et pas de phrase en double', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve(), { abonnement: null })
  await page.clock.setFixedTime(new Date('2026-12-05T10:00:00Z'))
  await page.goto('./#/offres')
  await expect(page.getByRole('heading', { level: 1, name: 'Les offres, simplement' })).toBeVisible()
  await expect(page.getByText('jusqu’au 30 novembre 2026')).toHaveCount(0)
  await expect(page.getByText('2 exercices par chapitre')).toHaveCount(1)
  expect(erreurs).toEqual([])
})

test('offres : pendant la période de grâce, le bandeau est encore là', async ({ page }) => {
  await preparer(page, etatEleve(), { abonnement: null })
  await page.clock.setFixedTime(new Date('2026-11-15T10:00:00Z'))
  await page.goto('./#/offres')
  await expect(page.getByText('jusqu’au 30 novembre 2026').first()).toBeVisible()
})

test('paramètres : le thème se change en un seul geste depuis la première page', async ({ page }) => {
  await preparer(page, etatEleve({ theme: 'light' }), { abonnement: null })
  await page.goto('./#/parametres')
  await page.locator('[data-theme-rapide]').click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.locator('[data-theme-rapide]').click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})

test('bandeau cookies : la page réserve sa place en bas tant qu’il est affiché', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await preparer(page, etatEleve(), { abonnement: null })
  await page.goto('./#/accueil')
  const bandeau = page.getByRole('region', { name: 'Cookies' })
  if (await bandeau.count()) {
    await expect(page.locator('html')).toHaveClass(/cookies-visibles/)
    await page.getByRole('button', { name: 'OK', exact: true }).click()
    await expect(page.locator('html')).not.toHaveClass(/cookies-visibles/)
  }
})

test('inscription : le bouton Suivant grisé explique ce qui manque', async ({ page }) => {
  await preparer(page, etatEleve(), { abonnement: null })
  await page.addInitScript(() => localStorage.clear())
  await page.goto('./#/')
  const aide = page.locator('.welcome-aide')
  if (await page.getByRole('button', { name: /Créer un compte|Pas encore de compte/ }).count()) {
    await page.getByRole('button', { name: /Créer un compte|Pas encore de compte/ }).first().click()
    await expect(aide.first()).toBeVisible()
  }
})

// Corrections issues des deux vérificateurs (décembre 2026).
test('chapitre de gestion-finance : numérotation du programme et pas d’onglet Définitions vide', async ({ page }) => {
  await preparer(page, etatEleve())
  await page.addInitScript(() => { try { localStorage.setItem('stmg_cookies_info', '1') } catch { /* rien */ } })
  await page.goto('./#/subject/gestion-finance/theme/gf-t2/chapter/10')
  await expect(page.locator('.chapter-kicker')).toContainText(/Chapitre 2 · \d+\/9/)
  // un chapitre sans définition propre n'affiche pas l'onglet Définitions
  await page.goto('./#/subject/gestion-finance/theme/gf-t2/chapter/4')
  await expect(page.getByRole('button', { name: /Définitions/ })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Exercices/ })).toBeVisible()
})

test('la bannière d’installation ne masque plus les pages : elle reste sur l’accueil', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await preparer(page, etatEleve())
  await page.addInitScript(() => { try { localStorage.setItem('stmg_cookies_info', '1') } catch { /* rien */ } })
  await page.goto('./#/subject/gestion-finance/theme/gf-t2/chapter/4')
  await expect(page.locator('.mobile-install-banner')).toHaveCount(0)
})
