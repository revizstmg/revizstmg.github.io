import { test, expect } from '@playwright/test'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'

// Corrections du 03/12/2026 : hub des langues, reprise du défi, révision préremplie, accueil après un défi.
const PREMIERE = { level: 'premiere-stmg' }

test('langues à 320 px : « Jouer maintenant » visible, boutons équilibrés, mode ouvert en haut', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ track: PREMIERE }))
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('./#/subject/p1-langues'); await attendreAccueil(page)
  const boutons = page.locator('.language-choices button')
  const boites = await boutons.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), width: Math.round(r.width) } }))
  expect(boites).toHaveLength(5)
  // 3 puis 2 : Allemand n'est plus seul sur une 3e ligne.
  expect(new Set(boites.slice(0, 3).map((b) => b.top)).size).toBe(1)
  expect(boites[3].top).toBe(boites[4].top)
  expect(boites[3].top).toBeGreaterThan(boites[0].top)
  const jouer = page.getByRole('button', { name: 'Jouer maintenant' })
  await expect(jouer).toBeVisible()
  const bas = await jouer.evaluate((e) => e.getBoundingClientRect().bottom)
  expect(bas).toBeLessThanOrEqual(640)
  expect((await jouer.boundingBox()).height).toBeGreaterThanOrEqual(44)
  // Le bloc du guide PDF est replié par défaut.
  await expect(page.locator('.language-guide-details')).not.toHaveAttribute('open', '')
  await jouer.click()
  await expect(page.getByText(/^Mode \d+ sur 10 · en cours$/)).toBeVisible()
  const titre = page.locator('#langues-modes').locator('xpath=ancestor::section[1]')
  expect((await titre.boundingBox()).y).toBeGreaterThanOrEqual(-2)
  expect((await titre.boundingBox()).y).toBeLessThan(200)
  // Le titre du mode a toute la largeur : il n'est pas écrasé par « Tous les modes ».
  const h3 = page.locator('section[aria-labelledby="langues-modes"] h3').first()
  expect((await h3.boundingBox()).width).toBeGreaterThan(180)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
  expect(erreurs).toEqual([])
})

test('l’adresse d’un cours de langue ouvre le hub sur la bonne langue', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ track: PREMIERE, studyLanguages: ['ar'] }))
  await page.goto('./#/subject/p1-langues/theme/p1-lng-en'); await attendreAccueil(page)
  await expect(page.getByRole('button', { name: /Anglais/ })).toHaveAttribute('aria-pressed', 'true')
  await page.goto('./#/subject/p1-langues/theme/lng-it-p1-gram/chapter/0')
  await expect(page.getByRole('button', { name: /Italien/ })).toHaveAttribute('aria-pressed', 'true')
  expect(erreurs).toEqual([])
})

test('défi : recharger en plein défi reprend à la même question, puis l’accueil reconnaît les XP', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ track: PREMIERE }))
  await page.goto('./#/defi'); await attendreAccueil(page)
  await page.getByRole('button', { name: /Commencer/ }).click()
  const enonce1 = await page.locator('h3').first().innerText()
  await page.locator('button.choice-in').first().click()
  await page.getByRole('button', { name: /→$/ }).click()
  await expect(page.getByText(/2 \/ 6/)).toBeVisible()
  const enonce2 = await page.locator('h3').first().innerText()
  await page.reload(); await attendreAccueil(page)
  await expect(page.getByText(/2 \/ 6/)).toBeVisible()
  expect(await page.locator('h3').first().innerText()).toBe(enonce2)
  expect(enonce2).not.toBe(enonce1)
  expect(erreurs).toEqual([])
})

test('révision des acquis : la matière est présélectionnée', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ track: PREMIERE }))
  await page.goto('./#/revision'); await attendreAccueil(page)
  await page.getByRole('button', { name: 'Réviser mes acquis', exact: true }).click()
  await expect(page.getByLabel('Matière', { exact: true })).not.toHaveValue('')
  expect(erreurs).toEqual([])
})

test('accueil : après un défi, plus de « rien commencé »', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ track: PREMIERE, xp: 60, dailyChallenge: { last: '2020-01-01', streak: 1, best: 1 } }))
  await page.goto('./#/accueil'); await attendreAccueil(page)
  await expect(page.getByText(/Tu n’as encore rien commencé/)).toHaveCount(0)
  await expect(page.getByText(/premiers XP sont là/)).toBeVisible()
  expect(erreurs).toEqual([])
})
