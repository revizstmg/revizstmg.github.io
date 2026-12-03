import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, attendreAccueil } from './eleve.js'

const ID = '00000000-0000-4000-8000-000000000001'
const CHAPITRE = './#/subject/gestion-finance/theme/gf-t1/chapter/0'
const connecte = (page) => page.addInitScript((id) => localStorage.setItem('stmg_session', JSON.stringify({ token: 'test', refresh: 'r', expires_at: 9999999999, user: { id } })), ID)

test('pas à pas (Premium) : j’ai compris fait avancer, la progression est reprise, l’IA explique quand on n’a pas compris', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await connecte(page)
  const demandes = []
  await page.route('https://*.supabase.co/**', async (route) => {
    const url = new URL(route.request().url())
    const repondre = (d) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(d) })
    if (url.pathname.endsWith('/examen-blanc')) { demandes.push(route.request().postDataJSON()); return repondre({ tutor: { reply: 'Reprenons doucement : imagine un petit magasin. Tu vois l’idée ?' } }) }
    return repondre([])
  })
  await page.goto(CHAPITRE); await attendreAccueil(page)
  await page.getByRole('button', { name: /Pas à pas/ }).first().click()
  await expect(page.getByRole('heading', { name: /Le chapitre pas à pas/ })).toBeVisible()
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await expect(page.getByText(/Étape 1 sur \d+/)).toBeVisible()
  await page.locator('[data-compris]').click()
  await expect(page.getByText(/Étape 2 sur \d+/)).toBeVisible()
  // Rechargement : on reprend à l'étape 2, sans repasser par l'introduction
  await page.reload(); await attendreAccueil(page)
  await page.getByRole('button', { name: /Pas à pas/ }).first().click()
  await expect(page.getByText(/Étape 2 sur \d+/)).toBeVisible()
  // Pas compris : l'IA explique cette étape
  await page.locator('[data-pas-compris]').click()
  await expect(page.locator('[data-aide]')).toContainText('Reprenons doucement')
  expect(demandes).toHaveLength(1)
  expect(demandes[0].action).toBe('tutor')
  expect(demandes[0].messages[0].text).toContain('Je n’ai pas compris')
  expect((await new AxeBuilder({ page }).include('[data-pas-a-pas]').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([])
  await page.locator('[data-compris-apres]').click()
  await expect(page.getByText(/Étape 3 sur \d+/)).toBeVisible()
  // On va jusqu'au bout
  for (let k = 0; k < 80 && !(await page.locator('[data-pas-fini]').count()); k++) await page.locator('[data-compris]').click()
  await expect(page.getByRole('heading', { name: /Chapitre terminé/ })).toBeVisible()
  await expect(page.locator('[data-pas-fini]')).toContainText('À revoir avant le contrôle : étape 2')
  expect(erreurs).toEqual([])
})

test('pas à pas (gratuit) : pas d’IA, une invitation à découvrir les offres', async ({ page }) => {
  await preparer(page, undefined, { abonnement: null })
  await connecte(page)
  const demandes = []
  await page.route('**/functions/v1/examen-blanc', (route) => { demandes.push(1); return route.fulfill({ status: 402, contentType: 'application/json', body: '{}' }) })
  await page.goto(CHAPITRE); await attendreAccueil(page)
  await page.getByRole('button', { name: /Pas à pas/ }).first().click()
  await expect(page.getByText(/Premium/).first()).toBeVisible()
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await page.locator('[data-pas-compris]').click()
  await expect(page.locator('[data-aide]')).toContainText('réservée aux abonnés')
  await expect(page.locator('[data-aide]').getByRole('link', { name: 'Voir les offres' })).toBeVisible()
  expect(demandes).toHaveLength(0)
  await page.locator('[data-compris-apres]').click()
  await expect(page.getByText(/Étape 2 sur \d+/)).toBeVisible()
})

test('pas à pas : on peut écrire sa question pendant que le tuteur répond, et annuler une attente trop longue', async ({ page }) => {
  await preparer(page)
  await connecte(page)
  await page.route('**/functions/v1/examen-blanc', () => { /* la réponse n'arrive jamais */ })
  await page.goto(CHAPITRE); await attendreAccueil(page)
  await page.getByRole('button', { name: /Pas à pas/ }).first().click()
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await page.locator('[data-pas-compris]').click()
  await expect(page.getByText('Le tuteur prépare une explication')).toBeVisible()
  const champ = page.getByLabel('Une question précise ?')
  await expect(champ).toBeEnabled()
  await champ.fill('Je ne vois pas la différence entre BFR et FRNG')
  await expect(champ).toHaveValue('Je ne vois pas la différence entre BFR et FRNG')
  await page.locator('[data-annuler]').click()
  await expect(page.getByRole('alert')).toContainText(/trop de temps|pas disponible/)
  await expect(champ).toHaveValue('Je ne vois pas la différence entre BFR et FRNG')
})
