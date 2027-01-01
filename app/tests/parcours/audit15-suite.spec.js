import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil, etatEleve } from './eleve.js'

test('Grand Oral : une source commencée est retrouvée après un rechargement', async ({ page }) => {
  await preparer(page)
  await page.goto('./#/grand-oral'); await attendreAccueil(page)
  await page.getByRole('tab', { name: /Mes sources/ }).click()
  await page.getByLabel('Titre *').fill('Les délais de paiement')
  await page.reload(); await attendreAccueil(page)
  await page.getByRole('tab', { name: /Mes sources/ }).click()
  await expect(page.getByLabel('Titre *')).toHaveValue('Les délais de paiement')
})

test('date du bac : une année en cours de frappe n’est pas enregistrée', async ({ page }) => {
  await preparer(page, etatEleve({ bacDate: '2027-06-14' }))
  await page.goto('./#/parametres?rubrique=revision&reglage=examen'); await attendreAccueil(page)
  const champ = page.locator('input[type=date]').first()
  await champ.fill('0002-06-14')
  await champ.blur()
  await expect(champ).toHaveValue('2027-06-14')
})

test('petit écran : la fenêtre Accessibilité se ferme et se parcourt en entier', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 420 })
  await preparer(page)
  await page.goto('./#/accueil'); await attendreAccueil(page)
  await page.getByRole('button', { name: /Accessibilité/ }).last().click()
  const fenetre = page.getByRole('dialog', { name: /Accessibilité/ })
  // La fenêtre grandit pendant son apparition : on attend sa taille finale.
  await expect.poll(async () => { const c = await fenetre.getByRole('button').first().boundingBox(); return Math.min(c.width, c.height) }).toBeGreaterThanOrEqual(43.9)
  const dernier = fenetre.getByRole('switch').last()
  await dernier.scrollIntoViewIfNeeded()
  await expect(dernier).toBeInViewport({ ratio: 0.9 })
})

test('arabe : une phrase avec une valeur se lit de droite à gauche', async ({ page }) => {
  await preparer(page, etatEleve({ lang: 'ar' }))
  await page.goto('./#/accueil'); await attendreAccueil(page)
  await expect.poll(() => page.locator('main bdi').count()).toBeGreaterThan(0)
  expect(await page.locator('main bdi').evaluateAll((l) => l.filter((b) => !b.parentElement.closest('bdi')).every((b) => getComputedStyle(b).direction === 'rtl'))).toBe(true)
})

test('images : seules celles du site et de l’élève sont admises', async ({ page }) => {
  await preparer(page)
  await page.goto('./#/accueil'); await attendreAccueil(page)
  const bloquee = await page.evaluate(() => new Promise((ok) => {
    document.addEventListener('securitypolicyviolation', (e) => ok(e.effectiveDirective))
    new Image().src = 'https://exemple.test/pixel.png'
    setTimeout(() => ok('admise'), 3000)
  }))
  expect(bloquee).toBe('img-src')
})

test('administration : une progression abîmée n’empêche pas d’ouvrir la fiche', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.addInitScript(() => localStorage.setItem('stmg_session', JSON.stringify({ token: 'jeton-fictif', refresh: 'r', user: { id: '00000000-0000-4000-8000-000000000001', email: 'admin@exemple.fr' }, expires_at: 9999999999 })))
  const compte = { id: 'c1', nom: 'Compte abîmé', email: 'x@exemple.fr', role: 'eleve', niveau: 'terminale-stmg', cree: '2026-11-19T10:00:00Z' }
  const rep = { revizstmg_admin_comptes: [compte], revizstmg_admin_compte: { ...compte, progression: { xp: { a: 1 }, badges: 'texte', favorites: { a: 1 }, studyLanguages: 3, history: 'x', themeTime: { t: { n: 1 } }, chapters: { c: { games: 4, quiz: 'a' } }, lastChapter: { chapterId: { a: 1 } } }, ia: 'x' } }
  await page.route('**/rest/v1/rpc/revizstmg_est_admin', (r) => r.fulfill({ contentType: 'application/json', body: 'true' }))
  await page.route('**/rest/v1/rpc/revizstmg_admin_*', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(rep[new URL(r.request().url()).pathname.split('/').pop()] ?? {}) }))
  await page.goto('./#/admin')
  await page.getByRole('button', { name: /Comptes/ }).first().click()
  await page.locator('.adm-ligne').first().click()
  await expect(page.getByRole('heading', { name: 'Compte abîmé' })).toBeVisible()
  await expect(page.getByText('0 XP · 0 pièces')).toBeVisible()
  expect(erreurs.filter((e) => e.startsWith('exception'))).toEqual([])
})
