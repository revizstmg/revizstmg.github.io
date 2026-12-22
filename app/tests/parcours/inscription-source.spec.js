import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil } from './eleve.js'

// Inscription : « Comment as-tu entendu parler de nous ? » (facultatif), gardé dans les métadonnées du compte.
const remplir = async (page, corps) => {
  const id = '00000000-0000-4000-8000-000000000001'
  await page.route('https://*.supabase.co/**', (route) => {
    const req = route.request(), path = new URL(req.url()).pathname
    const json = (b) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(b) })
    if (path.endsWith('/signup')) { corps.push(req.postDataJSON()); return json({ access_token: 'test-token', refresh_token: 'test-r', expires_in: 3600, user: { id, email: 'lea@test.fr' } }) }
    if (path.endsWith('/profiles') && req.method() === 'POST') return json(req.postDataJSON())
    return json([])
  })
  await page.goto('./')
  const form = page.getByRole('dialog')
  await form.getByRole('button', { name: /Pas encore de compte/ }).click()
  await form.locator('#w-email').fill('lea@test.fr')
  await form.locator('#w-pass').fill('Motdepasse123')
  await form.getByRole('button', { name: 'Suivant', exact: true }).click()
  await form.locator('#w-first').fill('Léa')
  await form.getByRole('button', { name: 'Suivant', exact: true }).click()
  await form.getByRole('button', { name: /Terminale STMG/ }).click()
  await form.getByRole('button', { name: /Gestion et finance/ }).click()
  return form
}

test('inscription : la source est proposée, facultative, et envoyée avec le compte', async ({ page }) => {
  const erreurs = await preparer(page, null)
  const corps = []
  const form = await remplir(page, corps)
  const groupe = form.getByRole('group', { name: /Comment as-tu entendu parler de nous/ })
  for (const nom of ['Une IA', 'TikTok', 'Instagram', 'Bouche à oreille', 'Recherche Google']) await expect(groupe.getByRole('button', { name: new RegExp(nom) })).toBeVisible()
  await groupe.getByRole('button', { name: 'TikTok' }).click()
  await expect(groupe.getByRole('button', { name: 'TikTok' })).toHaveAttribute('aria-pressed', 'true')
  await form.getByRole('checkbox').check()
  await page.waitForTimeout(3100)
  await form.getByRole('button', { name: 'Créer mon compte', exact: true }).click()
  await expect.poll(() => corps.length).toBe(1)
  expect(corps[0].data).toEqual({ source: 'tiktok' })
  expect(erreurs).toEqual([])
})

test('inscription : sans réponse, le compte se crée quand même (aucune métadonnée)', async ({ page }) => {
  const erreurs = await preparer(page, null)
  const corps = []
  const form = await remplir(page, corps)
  await form.getByRole('checkbox').check()
  await page.waitForTimeout(3100)
  await form.getByRole('button', { name: 'Créer mon compte', exact: true }).click()
  await expect.poll(() => corps.length).toBe(1)
  expect(corps[0].data).toBeUndefined()
  expect(erreurs).toEqual([])
})
