import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil, etatEleve } from './eleve.js'

// Tous les outils sont visibles sur l’accueil, en tuiles, et dans le menu, sans rien déplier.
test('accueil en tuiles, outils visibles dans le menu', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ favorites: ['gf-t1'] }))
  await page.goto('./#/accueil')
  await attendreAccueil(page)
  await expect(page.locator('.home-tuile')).toHaveCount(18)
  await expect(page.locator('.home-tuile[href="#/favoris"]')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Réviser & réussir' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const menu = page.getByRole('dialog', { name: 'Menu', exact: true })
  await expect(menu.getByRole('heading', { name: 'Mes outils' })).toBeVisible()
  await expect(menu.getByRole('link', { name: /Favoris/ })).toHaveAttribute('href', '#/favoris')
  await expect(menu.getByRole('link', { name: /Atelier de formules/ })).toHaveAttribute('href', '#/atelier-formules')
  await menu.getByRole('link', { name: 'Bac blanc', exact: true }).click()
  await expect(page).toHaveURL(/#\/bac-blanc/)
  expect(erreurs).toEqual([])
})
