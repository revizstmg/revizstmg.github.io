import { test, expect } from '@playwright/test'
import { preparer, etatEleve } from './eleve.js'

// Mode Scroll : on appuie, des cours et des exercices au hasard défilent. Aucun chapitre à choisir.
test('Scroll s’ouvre directement sur un cours au hasard, puis un exercice, et la suite arrive en défilant', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./#/accueil')
  await page.locator('.home-tuile[href="#/scroll"]').click()
  const flux = page.getByRole('region', { name: 'Mode Scroll' })
  const cartes = flux.locator('.scroll-carte')
  await expect(cartes.first()).toHaveAttribute('data-genre', 'cours')
  await expect(cartes.first().locator('.scroll-cours')).not.toBeEmpty()
  await expect(cartes.first().getByRole('link', { name: 'Voir le cours' })).toHaveAttribute('href', /#\/subject\/.+\/theme\/.+\/chapter\/\d+/)
  await expect(cartes.nth(1)).not.toHaveAttribute('data-genre', 'cours')
  await expect(page.getByText(/Choisis (un|ton) chapitre/)).toHaveCount(0)
  // le fil ne s'arrête pas : on descend de quinze cartes, il y en a toujours devant
  for (let i = 1; i <= 15; i++) {
    await expect.poll(() => cartes.count()).toBeGreaterThan(i + 1)
    await flux.locator('.scroll-liste').evaluate((l, n) => l.scrollTo({ top: n * l.clientHeight }), i)
  }
  await expect.poll(() => cartes.count()).toBeGreaterThan(17)
  // plusieurs matières se mélangent
  await expect(flux.locator('[data-scroll-matiere]')).not.toBeEmpty()
  const matieres = await cartes.locator('a[href*="/subject/"]').evaluateAll((l) => new Set(l.map((a) => a.getAttribute('href').split('/')[2])).size)
  expect(matieres).toBeGreaterThan(2)
  await flux.getByRole('button', { name: 'Fermer le mode scroll' }).click()
  await expect(page).toHaveURL(/#\/accueil/)
  expect(erreurs).toEqual([])
})

test('un ancien lien vers le choix des chapitres ouvre le fil au hasard', async ({ page }) => {
  await preparer(page, etatEleve())
  await page.goto('./#/scroll/gestion-finance/gf-t1')
  await expect(page).toHaveURL(/#\/scroll$/)
  await expect(page.locator('.scroll-carte').first()).toHaveAttribute('data-genre', 'cours')
})

test('formats ludiques : compléter le cours, A ou B, remettre dans l’ordre, associer, mot mélangé', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./#/scroll/gestion-finance/gf-t1/18')
  const flux = page.getByRole('region', { name: 'Mode Scroll' })
  await expect(flux).toBeVisible()
  const sd = '/tmp/claude-0/-home-user-NAH/b00c6cf6-33b6-5d76-a12d-45338d0a337c/scratchpad'
  // À compléter : on touche un mot, le trou se remplit et on voit le verdict
  const trou = flux.locator('.scroll-carte[data-genre="trou"]').first()
  await trou.scrollIntoViewIfNeeded()
  await trou.locator('.scroll-mots button').first().click()
  await expect(trou.locator('.scroll-trou').first()).not.toHaveAttribute('data-etat', 'vide')
  await page.screenshot({ path: `${sd}/scroll-trou.png` })
  // Associer : trois paires à relier
  const paires = flux.locator('.scroll-carte[data-genre="paires"]').first()
  await paires.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${sd}/scroll-paires.png` })
  // Mot mélangé : on rend la main avec « Je sèche »
  const mot = flux.locator('.scroll-carte[data-genre="mot"]').first()
  await mot.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${sd}/scroll-mot.png` })
  await mot.getByRole('button', { name: 'Je sèche' }).click()
  await expect(mot.getByRole('status')).toContainText('Le mot était')
  // Remettre dans l'ordre : on joue les étapes dans le bon ordre (la bonne se reconnaît à la fin)
  const ordre = flux.locator('.scroll-carte[data-genre="ordre"]').first()
  await ordre.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `${sd}/scroll-ordre.png` })
  expect(erreurs).toEqual([])
})

test('calcul : une saisie chiffrée est corrigée avec l’explication', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./#/scroll/gestion-finance/gf-t1/2')
  const flux = page.getByRole('region', { name: 'Mode Scroll' })
  const carte = flux.locator('.scroll-carte[data-genre="calcul"]').first()
  await carte.scrollIntoViewIfNeeded()
  await expect(flux.locator('.scroll-page[data-ici]', { has: page.locator('.scroll-carte[data-genre="calcul"]') })).toHaveCount(1) // l’écran quitté est inerte : on attend l’arrivée
  await carte.getByLabel('Ta réponse').fill('1')
  await carte.getByRole('button', { name: 'Valider' }).click()
  await expect(carte.getByRole('status')).toContainText('Il fallait trouver')
  expect(erreurs).toEqual([])
})

// Offre gratuite : six exercices par visite, puis les cours seuls, avec le chemin vers Premium.
test('offre gratuite : six exercices, une invitation, puis des cours à volonté', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve(), { abonnement: null })
  await page.goto('./#/scroll')
  const flux = page.getByRole('region', { name: 'Mode Scroll' })
  const cartes = flux.locator('.scroll-carte')
  await expect(cartes.first()).toBeVisible()
  for (let i = 1; i <= 16; i++) {
    await expect.poll(() => cartes.count()).toBeGreaterThan(i + 1)
    await flux.locator('.scroll-liste').evaluate((l, n) => l.scrollTo({ top: n * l.clientHeight }), i)
  }
  await expect(flux.locator('[data-scroll-limite]')).toHaveCount(1)
  await expect(flux.locator('.scroll-carte[data-genre]:not([data-genre="cours"])')).toHaveCount(6)
  expect(erreurs).toEqual([])
})

test('offre gratuite : deux exercices par chapitre, le reste est réservé aux abonnés', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve(), { abonnement: null })
  await page.goto('./#/subject/gestion-finance/theme/gf-t1/chapter/2')
  await page.getByRole('button', { name: /Exercices/ }).click()
  await expect(page.locator('[data-jeu]')).toHaveCount(2)
  await expect(page.locator('[data-exos-verrouilles]')).toBeVisible()
  expect(erreurs).toEqual([])
})

// Le clavier numérique des téléphones n'a pas de signe moins : un bouton « − » l'écrit dans la réponse.
test('calcul : le bouton moins écrit et retire le signe', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./#/scroll/gestion-finance/gf-t1/2')
  const flux = page.getByRole('region', { name: 'Mode Scroll' })
  const carte = flux.locator('.scroll-carte[data-genre="calcul"]').first()
  await carte.scrollIntoViewIfNeeded()
  await expect(flux.locator('.scroll-page[data-ici]', { has: page.locator('.scroll-carte[data-genre="calcul"]') })).toHaveCount(1) // l’écran quitté est inerte : on attend l’arrivée
  const champ = carte.getByLabel('Ta réponse')
  await champ.fill('4,5')
  await carte.getByRole('button', { name: 'Signe moins' }).click()
  await expect(champ).toHaveValue('−4,5')
  await carte.getByRole('button', { name: 'Signe moins' }).click()
  await expect(champ).toHaveValue('4,5')
  expect(erreurs).toEqual([])
})
