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

test('compte existant sans réponse : la question est posée une seule fois', async ({ page }) => {
  const erreurs = await preparer(page, undefined, { source: true })
  const id = '00000000-0000-4000-8000-000000000001'
  const puts = []
  await page.route('https://*.supabase.co/**', (route) => {
    const req = route.request(), path = new URL(req.url()).pathname
    const json = (b) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(b) })
    if (path.endsWith('/auth/v1/user') && req.method() === 'PUT') { puts.push(req.postDataJSON()); return json({ id, email: 'lea@test.fr', user_metadata: req.postDataJSON().data }) }
    return json([])
  })
  await page.addInitScript((uid) => {
    localStorage.setItem('stmg_cookies_info', '1'); localStorage.setItem('stmg_session', JSON.stringify({ token: 'jeton-de-test-assez-long-123456', refresh: 'r', expires_at: Math.floor(Date.now() / 1000) + 3000, user: { id: uid, email: 'lea@test.fr' } }))
  }, id)
  await page.goto('./')
  const fenetre = page.getByRole('dialog', { name: /Comment as-tu entendu parler de nous/ })
  await fenetre.getByRole('button', { name: 'Instagram' }).click()
  await fenetre.getByRole('button', { name: 'Envoyer' }).click()
  await expect(fenetre).toHaveCount(0)
  await expect.poll(() => puts.length).toBe(1)
  expect(puts[0]).toEqual({ data: { source: 'instagram' } })
  await page.reload()
  await attendreAccueil(page)
  await expect(page.getByRole('dialog', { name: /Comment as-tu entendu parler de nous/ })).toHaveCount(0)
  expect(erreurs).toEqual([])
})
