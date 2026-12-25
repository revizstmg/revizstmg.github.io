import { test, expect } from '@playwright/test'
import { preparer, etatEleve, attendreAccueil, etat, AUJOURDHUI } from './eleve.js'
import { addDays } from '../../src/data/srs.js'

const A = '00000000-0000-4000-8000-000000000001'
const B = '00000000-0000-4000-8000-000000000002'
const json = (r, x, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(x) })

test('nouveau compte sur un appareil où traîne un autre élève : rien n’est repris', async ({ page }) => {
  await preparer(page, etatEleve({ xp: 900, notes: { 'gf-t1': 'note privée' }, profile: { firstName: 'Léa', lastName: 'Test', photo: 'data:image/png;base64,AA' } }))
  const profils = []
  await page.route('https://*.supabase.co/**', (r) => {
    const u = new URL(r.request().url())
    if (u.pathname.endsWith('/auth/v1/signup')) return json(r, { access_token: 'jeton-b', refresh_token: 'r', expires_in: 3600, user: { id: B, email: 'b@test.fr' } })
    if (u.pathname.endsWith('/token')) return json(r, {}, 400) // session de Léa expirée
    if (u.pathname.endsWith('/profiles') && r.request().method() === 'POST') { profils.push(r.request().postDataJSON()[0]); return json(r, r.request().postDataJSON()) }
    return json(r, [])
  })
  await page.goto('./#/')
  await attendreAccueil(page)
  await page.evaluate(() => { localStorage.removeItem('stmg_session'); window.dispatchEvent(new CustomEvent('stmg-creer-compte')) })
  await page.locator('#w-email').fill('b@test.fr')
  await page.locator('#w-pass').fill('motdepasse1')
  await page.waitForTimeout(3500) // protection anti-robots
  await page.getByRole('button', { name: 'Suivant', exact: true }).click()
  await page.locator('#w-first').fill('Bob')
  await page.locator('#w-last').fill('Autre')
  await page.getByRole('button', { name: 'Suivant', exact: true }).click()
  await page.getByRole('checkbox').last().check()
  await page.getByRole('button', { name: 'Créer mon compte', exact: true }).click()
  await expect.poll(() => profils.length).toBeGreaterThan(0)
  expect(profils[0]).toMatchObject({ id: B, photo: null })
  const s = await etat(page)
  expect(s.account.id).toBe(B)
  expect(s.xp).toBeLessThan(900)
  expect(s.notes?.['gf-t1']).toBeUndefined()
})

test('après déconnexion, l’e-mail et le mot de passe ne restent pas dans le formulaire', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await preparer(page, null)
  await page.route('https://*.supabase.co/**', (r) => {
    const u = new URL(r.request().url())
    if (u.pathname.endsWith('/token')) return json(r, { access_token: 'jeton-a', refresh_token: 'r', expires_in: 3600, user: { id: A, email: 'lea@test.fr' } })
    if (u.pathname.endsWith('/profiles') && r.request().method() === 'GET') return json(r, [{ id: A, name: 'Léa Test', role: 'eleve', level: 'terminale-stmg', specialty: 'gestion-finance', progress: {} }])
    if (u.pathname.endsWith('/profiles')) return json(r, [{ id: A }])
    return json(r, [])
  })
  await page.goto('./')
  await page.locator('#w-email').fill('lea@test.fr')
  await page.locator('#w-pass').fill('motdepasse1')
  await page.getByRole('button', { name: 'Se connecter', exact: true }).last().click()
  await expect.poll(async () => (await etat(page)).account?.id).toBe(A)
  await page.waitForTimeout(6000)
  await page.getByRole('button', { name: 'Mon menu', exact: true }).click()
  await page.getByRole('button', { name: 'Se déconnecter', exact: true }).click()
  await expect(page.locator('#w-email')).toBeVisible({ timeout: 15000 })
  await expect(page.locator('#w-email')).toHaveValue('')
  await expect(page.locator('#w-pass')).toHaveValue('')
})

test('suivi parent : un nouvel appareil reprend le partage du compte sans le couper', async ({ page }) => {
  await preparer(page)
  const appels = []
  await page.route('https://*.supabase.co/rest/**', (r) => {
    const u = new URL(r.request().url())
    if (u.pathname.endsWith('/child_stats')) { appels.push(r.request().method()); return json(r, [{ code: 'PABCDEFGHJ' }]) }
    return json(r, [])
  })
  await page.goto('./#/parametres?rubrique=donnees&reglage=parents')
  await attendreAccueil(page)
  await expect(page.getByRole('switch', { name: /Partager ma progression/ })).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByText('PABCDEFGHJ')).toBeVisible()
  expect(appels).not.toContain('DELETE')
})

test('la série du compte est lue avant de compter le jour', async ({ page }) => {
  const hier = addDays(AUJOURDHUI, -1)
  await preparer(page, etatEleve({ streak: { count: 2, last: addDays(AUJOURDHUI, -20) } }))
  await page.route('https://*.supabase.co/rest/**', async (r) => {
    const u = new URL(r.request().url())
    if (u.pathname.endsWith('/profiles') && r.request().method() === 'GET') {
      await new Promise((ok) => setTimeout(ok, 1500))
      return json(r, [{ id: A, name: 'Léa Test', role: 'eleve', level: 'terminale-stmg', specialty: 'gestion-finance', progress: { streak: { count: 30, last: hier } } }])
    }
    return json(r, [])
  })
  await page.goto('./')
  await attendreAccueil(page)
  await expect.poll(async () => (await etat(page)).streak, { timeout: 8000 }).toEqual({ count: 31, last: AUJOURDHUI })
})

test('professeur inscrit avec Google : le choix du rôle est proposé au retour', async ({ page }) => {
  await preparer(page, null)
  await page.addInitScript(() => sessionStorage.setItem('stmg_oauth_role', 'prof'))
  await page.route('https://*.supabase.co/**', (r) => new URL(r.request().url()).pathname === '/auth/v1/user' ? json(r, { id: B, email: 'prof@test.fr', user_metadata: {} }) : json(r, []))
  await page.goto('/#access_token=t&refresh_token=r&expires_in=3600&token_type=bearer')
  await expect(page.getByRole('button', { name: /Professeur/ })).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#w-first').fill('Alex')
  await page.locator('#w-last').fill('Martin')
  await page.getByRole('button', { name: 'Suivant', exact: true }).click()
  await expect(page.locator('#w-cc')).toHaveCount(0)
})

test('compte illisible au retour de Google : pas d’inscription à refaire', async ({ page }) => {
  await preparer(page, null)
  await page.route('https://*.supabase.co/**', (r) => {
    const p = new URL(r.request().url()).pathname
    if (p === '/auth/v1/user') return json(r, { id: A, email: 'lea@test.fr', user_metadata: {} })
    if (p.endsWith('/profiles')) return json(r, { message: 'panne' }, 503)
    return json(r, [])
  })
  await page.goto('/#access_token=t&refresh_token=r&expires_in=3600&token_type=bearer')
  await expect(page.getByRole('alert').filter({ hasText: 'n’a pas pu être lu' })).toBeVisible()
  await expect(page.locator('#w-first')).toHaveCount(0)
})
