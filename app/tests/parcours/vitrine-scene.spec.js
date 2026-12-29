import { test, expect } from '@playwright/test'
import { preparer } from './eleve.js'

// Rendu WebGL par le processeur : lent mais suffisant pour vérifier la scène image par image.
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } })
const defiler = (page, ecrans) => page.evaluate((n) => { const r = document.querySelector('.welcome-root'); r.scrollTop = n * document.querySelector('.vitrine-scene').clientHeight }, ecrans)

test('elle se dessine, suit le défilement, se met en pause et se libère', async ({ page }) => {
  test.setTimeout(90_000)
  const erreurs = await preparer(page, null)
  await page.addInitScript(() => { window.__SCENE_TEST__ = true })
  await page.goto('./#/')
  await expect(page.locator('.vitrine.est-anime')).toBeVisible({ timeout: 60_000 })
  // Quatre étapes, quatre images différentes, dessinées en peu d'appels.
  const vues = []
  for (const e of [0, 1, 2, 3]) vues.push(await page.evaluate((n) => { const i = window.__SCENE__.image(14, n); return { appels: i.calls, image: document.querySelector('.vitrine-scene canvas').toDataURL('image/webp', 0.3) } }, e))
  expect(new Set(vues.map((v) => v.image)).size).toBe(4)
  for (const v of vues) { expect(v.image.length).toBeGreaterThan(4000); expect(v.appels).toBeLessThan(60) }
  // Aucune réponse du quiz sous le bouton pause.
  await defiler(page, 2)
  const pause = await page.locator('.vitrine-pause').boundingBox()
  for (const c of await page.locator('.vitrine-choix button').all()) {
    const b = await c.boundingBox()
    expect(b.y >= pause.y + pause.height || b.y + b.height <= pause.y || b.x + b.width <= pause.x).toBe(true)
  }
  // Répondre ne déplace pas la question.
  const haut = () => page.locator('.vitrine-question').evaluate((e) => Math.round(e.offsetTop + e.offsetParent.offsetTop))
  await page.waitForTimeout(600)
  const avant = await haut()
  await page.getByRole('button', { name: 'nul' }).click()
  await expect(page.getByText('Exact !')).toBeVisible()
  expect(Math.abs(await haut() - avant)).toBeLessThanOrEqual(1)
  await page.getByRole('button', { name: 'Mettre l’animation en pause' }).click()
  await expect(page.getByRole('button', { name: 'Relancer l’animation' })).toHaveAttribute('aria-pressed', 'true')
  await defiler(page, 2)
  await expect(page.getByRole('heading', { name: 'À toi de jouer.' }).locator('..')).toHaveCSS('opacity', '1')
  await expect(page.getByRole('heading', { name: 'Comprends enfin tes cours.' }).locator('..')).toHaveCSS('opacity', '0')
  await defiler(page, 0)
  await page.getByRole('button', { name: 'Commencer à réviser' }).click()
  await expect(page.locator('canvas')).toHaveCount(0)
  expect(erreurs).toEqual([])
})
