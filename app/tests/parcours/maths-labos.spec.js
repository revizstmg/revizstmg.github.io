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
