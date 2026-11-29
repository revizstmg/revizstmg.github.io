import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { JEUX } from '../../src/data/jeuMaths.js'

// Jeu de maths : une entreprise qui grandit. Un seul geste par scène, de l'argent virtuel, des fiches d'aide puis de révision.
const caisse = (page) => page.locator('.jm-caisse')
const lireCaisse = async (page) => Number((await caisse(page).innerText()).replace(/\D/g, ''))

async function jouerScene(page, scene) {
  if (scene.type === 'dialogue') {
    await page.locator('.jm-dialogue').click()
  } else if (scene.type === 'choix') {
    const bonne = scene.cartes.findIndex((c) => c.ok)
    await page.locator('.jm-carte').nth(bonne).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  } else {
    await page.getByLabel(/Ta réponse/).fill(String(scene.reponse).replace('.', ','))
    await page.getByRole('button', { name: 'Valider' }).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  }
}

for (const theme of ['light', 'dark']) {
  test(`jeu de maths : une partie complète, de la création à la fiche de révision (${theme})`, async ({ page }) => {
    test.setTimeout(120000)
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.goto('./')
    await attendreAccueil(page)
    await page.goto('./#/subject/maths/theme/math-c1')
    await page.locator('[data-jeu-maths-entree]').click()
    // création de l'entreprise
    await page.getByLabel('Nom de ta boutique').fill('MiamBox')
    await page.getByRole('button', { name: /C’est parti/ }).click()
    await expect(page.locator('.jm-entete')).toContainText('MiamBox')
    const depart = await lireCaisse(page)
    // première scène : audit d'accessibilité
    await expect(page.locator('.jm-dialogue')).toBeVisible()
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity))
    const audit = await new AxeBuilder({ page }).include('.jm').withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(audit.violations).toEqual([])
    for (const scene of JEUX['math-c1'].scenes) await jouerScene(page, scene)
    await expect(page.getByRole('heading', { name: 'Mission réussie !' })).toBeVisible()
    expect(await lireCaisse(page)).toBe(depart + 3700)
    await page.getByRole('button', { name: /fiche de révision/ }).click()
    await expect(page.getByRole('heading', { name: /fiche de révision/ })).toBeVisible()
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity))
    const audit2 = await new AxeBuilder({ page }).include('.jm').withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(audit2.violations).toEqual([])
    expect(erreurs).toEqual([])
  })
}

test('jeu de maths : une mauvaise réponse donne un indice et la fiche d’aide, pas de gain', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto('./#/jeu-maths/math-c1')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await page.locator('.jm-dialogue').click() // Léa
  await page.locator('.jm-dialogue').click() // Karim
  const avant = await lireCaisse(page)
  await page.getByLabel(/Ta réponse/).fill('12')
  await page.getByRole('button', { name: 'Valider' }).click()
  await expect(page.getByText('essaie encore')).toBeVisible()
  expect(await lireCaisse(page)).toBe(avant)
  await page.getByRole('button', { name: 'Voir la fiche d’aide' }).click()
  await expect(page.getByRole('dialog', { name: 'Fiche d’aide' })).toContainText('Taux d’évolution')
  await page.getByRole('button', { name: 'Fermer' }).click()
  // le calcul s'écrit directement, la bonne réponse rapporte la moitié du gain au 2e essai
  await page.getByLabel(/Ta réponse/).fill('(92000-80000)/80000*100')
  await expect(page.locator('.jm-calcul')).toContainText('= 15')
  await page.getByRole('button', { name: 'Valider' }).click()
  await expect(page.getByText(/Bien joué/)).toBeVisible()
  expect(await lireCaisse(page)).toBe(avant + 150)
  expect(erreurs).toEqual([])
})
