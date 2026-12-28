import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer } from './eleve.js'

test('sans 3D (mouvement réduit) : image fixe, tout le récit lisible, aucun code 3D téléchargé', async ({ page }) => {
  const erreurs = await preparer(page, null)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let scene = 0; page.on('request', (r) => { if (/scene3d/.test(r.url())) scene++ })
  await page.goto('./#/')
  await expect(page.locator('.vitrine.est-fixe')).toBeVisible()
  await expect(page.locator('.vitrine-scene img')).toBeVisible()
  await expect(page.locator('.vitrine-pause')).toHaveCount(0)
  for (const t of ['Un cours clair, page après page.', 'Retiens en te testant.', 'Vois ce que tu maîtrises.']) await expect(page.getByRole('heading', { name: t })).toHaveCSS('opacity', '1')
  const a = await new AxeBuilder({ page }).include('.welcome-root').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(a.violations.map((v) => `${v.id} ${v.nodes[0].target}`)).toEqual([])
  expect(await page.evaluate(() => { const r = document.querySelector('.welcome-root'); return r.scrollWidth <= r.clientWidth })).toBe(true)
  expect(scene).toBe(0); expect(erreurs).toEqual([])
})

test('la connexion reste à un geste, et les formulaires quittent la vitrine', async ({ page }) => {
  await preparer(page, null)
  await page.goto('./#/')
  await page.getByRole('button', { name: 'J’ai déjà un compte' }).click()
  await expect(page.locator('#w-email')).toBeFocused()
  await expect(page.locator('#w-email')).toBeInViewport()
  await page.evaluate(() => { document.querySelector('.welcome-root').scrollTop = 0 })
  await page.getByRole('button', { name: 'Commencer à réviser' }).click()
  await expect(page.getByRole('heading', { name: 'Essayer sans compte' })).toBeInViewport()
  await expect(page.locator('.vitrine')).toHaveCount(0)
  await page.getByRole('button', { name: 'Retour à la connexion' }).click()
  await expect(page.locator('.vitrine')).toHaveCount(0)
  await expect(page.locator('#w-email')).toBeVisible()
})
