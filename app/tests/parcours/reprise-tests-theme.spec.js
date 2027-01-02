import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil } from './eleve.js'

// Test et bac blanc d'un thème : ni un rechargement ni « Retour » ne font perdre le travail sans prévenir.
test('test du thème : la partie rédigée reprend à la même question, réponse comprise', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto('./#/accueil'); await attendreAccueil(page)
  await page.goto('./#/subject/gestion-finance/theme/gf-t1?tab=test')
  await page.getByRole('button', { name: 'Commencer le test' }).click()
  for (let i = 0; i < 80; i++) {
    if (await page.locator('textarea').count()) break
    const suite = page.getByRole('button', { name: /^(?![A-D] ).*(suivante|score|résultat)/i, disabled: false })
    const choix = page.getByRole('button', { name: /^[A-D] /, disabled: false })
    if (await suite.count()) await suite.first().click()
    else if (await choix.count()) await choix.first().click()
  }
  await page.getByRole('button', { name: /Voir le corrigé/i }).click()
  await page.getByRole('button', { name: /❌/ }).click()
  await page.locator('textarea').fill('Ma réponse en cours')
  await expect(page.getByText(/^2 \/ \d+$/)).toBeVisible()
  await page.reload()
  await expect(page.getByText(/^2 \/ \d+$/)).toBeVisible()
  await expect(page.locator('textarea')).toHaveValue('Ma réponse en cours')
  // « Retour » ferme le test et reste sur le thème.
  await page.goBack()
  await expect(page).toHaveURL(/theme\/gf-t1/)
  await expect(page.locator('textarea')).toHaveCount(0)
  expect(erreurs).toEqual([])
})

test('bac blanc de thème : question avant de quitter, réponses gardées après un rechargement', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto('./#/accueil'); await attendreAccueil(page)
  await page.goto('./#/subject/gestion-finance/theme/gf-t1?tab=outils')
  await page.getByRole('button', { name: /Bac blanc/ }).first().click()
  const repondues = page.getByText(/^\d+ \/ \d+ .*Rendre|^1 \/ \d+ /)
  await page.locator('.card .grid button').first().click()
  await expect(repondues.first()).toContainText(/^1 \//)
  await page.reload()
  await expect(repondues.first()).toContainText(/^1 \//)
  const messages = []
  page.once('dialog', (d) => { messages.push(d.message()); d.dismiss() })
  await page.goBack()
  await expect(repondues.first()).toBeVisible()
  page.once('dialog', (d) => { messages.push(d.message()); d.accept() })
  await page.goBack()
  await expect(repondues).toHaveCount(0)
  await expect(page).toHaveURL(/theme\/gf-t1/)
  expect(messages).toEqual(Array(2).fill('Quitter le bac blanc ? Tes réponses seront perdues.'))
  expect(erreurs).toEqual([])
})
