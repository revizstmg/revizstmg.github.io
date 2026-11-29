import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'

// Les cours de maths s'ouvrent sur une maquette à manipuler (curseurs, boutons) : elle réagit et reste accessible.
const LABOS = [
  ['maths', 'math-c1', 0, 'Labo : taux d’évolution'],
  ['maths', 'math-c1', 1, 'Labo : évolutions successives'],
  ['maths', 'math-c2', 0, 'Labo : suites'],
  ['maths', 'math-c3', 0, 'Labo : dérivée et tangente'],
  ['maths', 'math-c4', 0, 'Labo : la meilleure droite'],
  ['maths', 'math-c5', 0, 'Labo : l’arbre pondéré'],
  ['maths', 'math-c6', 1, 'Labo : la loi binomiale'],
  ['maths', 'math-c8', 0, 'Labo : f(x) = aˣ'],
]

for (const theme of ['light', 'dark']) {
  test(`labos de maths Terminale : chacun s’affiche, bouge et passe l’audit (${theme})`, async ({ page }) => {
    test.setTimeout(120000)
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.goto('./')
    await attendreAccueil(page)
    for (const [sid, tid, idx, titre] of LABOS) {
      await page.goto(`./#/subject/${sid}/theme/${tid}/chapter/${idx}`)
      const labo = page.locator('[data-lab]').filter({ hasText: titre.replace('Labo : ', '') }).first()
      await expect(labo).toBeVisible({ timeout: 15000 })
      const avant = await labo.innerText()
      const curseur = labo.locator('input[type=range]').first()
      await curseur.focus()
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('ArrowRight')
      expect(await labo.innerText(), titre).not.toBe(avant)
      await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity))
      const audit = await new AxeBuilder({ page }).include('[data-lab]').withTags(['wcag2a', 'wcag2aa']).analyze()
      expect(audit.violations, titre).toEqual([])
    }
    expect(erreurs).toEqual([])
  })
}

test('labos de maths Première : parabole, statistiques et boucle', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ track: { level: 'premiere-stmg' } }))
  await page.goto('./')
  await attendreAccueil(page)
  for (const [sid, tid, idx, titre] of [['p1-maths', 'p1-math-c3', 0, 'la parabole'], ['p1-maths', 'p1-math-c5', 0, 'moyenne, médiane'], ['p1-maths', 'p1-math-c7', 0, 'boucle pas à pas']]) {
    await page.goto(`./#/subject/${sid}/theme/${tid}/chapter/${idx}`)
    const labo = page.locator('[data-lab]').filter({ hasText: titre }).first()
    await expect(labo).toBeVisible({ timeout: 15000 })
    const avant = await labo.innerText()
    const bouton = labo.locator('button').first()
    if (await bouton.count()) await bouton.click()
    else { await labo.locator('input[type=range]').first().focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight') }
    expect(await labo.innerText(), titre).not.toBe(avant)
  }
  expect(erreurs).toEqual([])
})

// Résolution pas à pas et remise en ordre : on dévoile / on réordonne, avec un retour immédiat.
for (const theme of ['light', 'dark']) {
  test(`maths : étape par étape et remise en ordre (${theme})`, async ({ page }) => {
    test.setTimeout(90000)
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.goto('./')
    await attendreAccueil(page)
    // « Exemple traité » : on dévoile les étapes une à une
    await page.goto('./#/subject/maths/theme/math-c1/chapter/3')
    const pas = page.locator('[data-lab]:visible').filter({ hasText: 'Étape par étape' }).first()
    await page.waitForSelector('.reader')
    for (let i = 0; i < 8 && !(await pas.count()); i++) await page.getByRole('button', { name: /Suivant/ }).first().click()
    await expect(pas).toBeVisible({ timeout: 15000 })
    await pas.getByRole('button', { name: /Dévoiler l’étape 1/ }).click()
    await expect(pas).toContainText('Étape 1')
    await expect(pas.getByRole('button', { name: /Dévoiler l’étape 2/ })).toBeVisible()
    // Méthode d'étude d'une fonction : remettre dans l'ordre
    await page.goto('./#/subject/maths/theme/math-c3/chapter/4')
    const ordre = page.locator('[data-lab]:visible').filter({ hasText: 'remets dans l’ordre' }).first()
    await page.waitForSelector('.reader')
    for (let i = 0; i < 8 && !(await ordre.count()); i++) await page.getByRole('button', { name: /Suivant/ }).first().click()
    await expect(ordre).toBeVisible({ timeout: 15000 })
    await ordre.getByRole('button', { name: 'Vérifier' }).click()
    await expect(ordre.getByRole('status')).toContainText(/bien placée|Parfait/)
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity))
    const audit = await new AxeBuilder({ page }).include('[data-lab]').withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(audit.violations).toEqual([])
    expect(erreurs).toEqual([])
  })
}
