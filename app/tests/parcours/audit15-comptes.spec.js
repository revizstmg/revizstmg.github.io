import { test, expect } from '@playwright/test'
import { preparer, etatEleve } from './eleve.js'

const ID = '00000000-0000-4000-8000-000000000001'
const user = { id: ID, email: 'lea@test.fr', user_metadata: {} }
const RETOUR = '/#access_token=jeton&refresh_token=r&expires_in=3600&token_type=bearer'
const essai = () => { const s = etatEleve({ xp: 70 }); s.account = null; return s }
// Serveur simulé : `fiche` est la ligne du compte, `refus` le nombre d'enregistrements qui échouent.
async function serveur(page, { fiche = null, refus = 0 } = {}) {
  const vu = { fiche, posts: [], mdp: [] }
  await page.route('https://*.supabase.co/**', (route) => {
    const req = route.request(), path = new URL(req.url()).pathname, m = req.method()
    if (path === '/auth/v1/user') { if (m === 'PUT') vu.mdp.push(req.postDataJSON()); return route.fulfill({ json: user }) }
    if (path === '/auth/v1/signup') return route.fulfill({ json: { access_token: 'jeton', refresh_token: 'r', expires_in: 3600, user } })
    if (path === '/auth/v1/settings') return route.fulfill({ json: { external: { google: true } } })
    if (path === '/rest/v1/profiles') {
      if (m === 'GET') return route.fulfill({ json: vu.fiche ? [vu.fiche] : [] })
      if (m === 'POST') {
        if (refus-- > 0) return route.fulfill({ status: 503, json: { message: 'Service Unavailable' } })
        const ligne = req.postDataJSON()[0]; vu.posts.push(ligne); vu.fiche = { ...vu.fiche, ...ligne }
        return route.fulfill({ json: [vu.fiche] })
      }
      if (m === 'PATCH') { if (!vu.fiche) return route.fulfill({ json: [] }); vu.fiche = { ...vu.fiche, ...req.postDataJSON() }; return route.fulfill({ json: [{ id: ID }] }) }
    }
    return route.fulfill({ json: [] })
  })
  return vu
}
const compte = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('stmg_progress_v2') || '{}'))

test('Google après un essai : l’inscription se termine et la progression de l’essai suit', async ({ page }) => {
  await preparer(page, essai())
  const vu = await serveur(page)
  await page.goto(RETOUR)
  const form = page.getByRole('dialog')
  await expect(form.locator('#w-first')).toHaveValue('Léa')
  await form.getByRole('button', { name: 'Suivant', exact: true }).click()
  await form.getByRole('checkbox').check()
  await form.getByRole('button', { name: /Terminer/ }).click()
  await expect.poll(() => vu.posts.length).toBe(1)
  await expect.poll(async () => { const s = await compte(page); return [s.account?.id, s.xp >= 70] }).toEqual([ID, true])
})

test('Google sur l’appareil d’un parent : le formulaire s’ouvre quand même', async ({ page }) => {
  await preparer(page, null)
  await page.addInitScript(() => localStorage.setItem('stmg_parent_link', 'CODE'))
  await serveur(page)
  await page.goto(RETOUR)
  await expect(page.locator('#w-first')).toBeVisible()
})

test('lien périmé de l’e-mail : une phrase en français', async ({ page }) => {
  await preparer(page, null)
  await serveur(page)
  await page.goto('/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired')
  await expect(page.getByRole('alert').filter({ hasText: 'Ce lien n’est plus valable' })).toBeVisible()
})

test('lien « mot de passe oublié » : on choisit le nouveau mot de passe, puis on entre', async ({ page }) => {
  await preparer(page, null)
  const vu = await serveur(page, { fiche: { id: ID, name: 'Léa Test', role: 'eleve', level: 'terminale-stmg', specialty: 'gestion-finance', progress: {} } })
  await page.goto(`${RETOUR}&type=recovery`)
  await expect(page.locator('#w-code')).toHaveCount(0)
  await page.locator('#w-newpass').fill('Nouveau2027')
  await page.locator('.welcome-cta').click()
  await expect.poll(() => vu.mdp).toEqual([{ password: 'Nouveau2027' }])
  await expect.poll(async () => (await compte(page)).account?.id).toBe(ID)
})

test('fiche refusée pendant l’inscription : rien n’est perdu et un second essai suffit', async ({ page }) => {
  await preparer(page, essai())
  const vu = await serveur(page, { refus: 1 })
  await page.goto(RETOUR)
  const form = page.getByRole('dialog')
  await form.getByRole('button', { name: 'Suivant', exact: true }).click()
  await form.getByRole('checkbox').check()
  await form.getByRole('button', { name: /Terminer/ }).click()
  await expect(form.getByRole('alert')).toContainText('n’a pas pu être enregistrée')
  expect((await compte(page)).account).toBeNull()
  await form.getByRole('button', { name: /Terminer/ }).click()
  await expect.poll(async () => (await compte(page)).account?.id).toBe(ID)
  expect(vu.posts).toHaveLength(1)
})

test('session expirée : pas de bouton « Essayer sans compte » à la reconnexion', async ({ page }) => {
  await preparer(page, etatEleve({ xp: 90 }))
  await serveur(page)
  await page.addInitScript(() => localStorage.removeItem('stmg_session'))
  await page.goto('/#/amis')
  await page.getByRole('button', { name: 'Me reconnecter' }).click()
  await expect(page.locator('#w-pass')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Essayer sans compte' })).toHaveCount(0)
})

for (const [chemin, titre] of [['/cgu', /Conditions/], ['/confidentialite', /confidentialité/i]]) {
  test(`sans compte, ${chemin} se lit`, async ({ page }) => {
    await preparer(page, null)
    await serveur(page)
    await page.goto(`/#${chemin}`)
    await expect(page.locator('main h1')).toContainText(titre)
    await expect(page.locator('.welcome-root')).toHaveCount(0)
  })
}

test('invitation d’un professeur : le code de classe reste dans le formulaire', async ({ page }) => {
  await preparer(page, null)
  await serveur(page)
  await page.goto('/#/classe?code=stmg-a3k9p')
  await page.getByRole('button', { name: /Pas encore de compte/ }).click()
  await page.locator('#w-email').fill('lea@test.fr')
  await page.locator('#w-pass').fill('Motdepasse123')
  await page.getByRole('button', { name: 'Suivant', exact: true }).click()
  await page.locator('#w-first').fill('Léa')
  await page.getByRole('button', { name: 'Suivant', exact: true }).click()
  await expect(page.locator('#w-cc')).toHaveValue(/a3k9p/i)
})

test('séance du jour : les questions ne changent pas pendant l’exercice', async ({ page }) => {
  await preparer(page, etatEleve({ xp: 90 }))
  await serveur(page)
  await page.clock.install()
  await page.goto('/#/seance')
  const zone = page.locator('[data-exercice]')
  await expect(zone).toBeVisible()
  await page.clock.runFor(1500)
  const avant = await zone.innerText()
  await page.clock.runFor(45000)
  expect(await zone.innerText()).toBe(avant)
})
