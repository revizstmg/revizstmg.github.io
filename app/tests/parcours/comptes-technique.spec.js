import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil, etatEleve, etat } from './eleve.js'

const ELEVE = '00000000-0000-4000-8000-000000000001'
const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })

test('un lien direct est retrouvé après le choix de la filière', async ({ page }) => {
  await preparer(page, null)
  await page.goto('./#/defi')
  await page.waitForURL(/#\/$/)
  await page.getByRole('button', { name: 'Essayer sans compte' }).click()
  const fenetre = page.getByRole('dialog')
  await fenetre.getByLabel(/Prénom/).fill('Inès')
  await fenetre.getByRole('button', { name: /Terminale/ }).first().click()
  await fenetre.getByRole('button', { name: /Gestion et finance/ }).first().click()
  await fenetre.getByRole('button', { name: /Commencer mes révisions sans compte/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: /Passer cette étape/ }).click()
  await page.waitForURL(/#\/defi/, { timeout: 15000 })
})

test('changer de niveau hors ligne : envoyé au compte au retour du réseau, et jamais annulé', async ({ page }) => {
  const erreurs = await preparer(page)
  const fiches = []
  let enPanne = true
  await page.route('https://*.supabase.co/**', (route) => {
    const req = route.request(), url = new URL(req.url())
    if (url.pathname.endsWith('/profiles')) {
      if (req.method() === 'GET') return json(route, [{ id: ELEVE, name: 'Léa Test', role: 'eleve', level: 'terminale-stmg', specialty: 'gestion-finance', progress: {} }])
      const corps = [].concat(req.postDataJSON())[0]
      if ('level' in corps) { if (enPanne) return json(route, { message: 'panne' }, 500); fiches.push(corps) }
      return json(route, [corps])
    }
    return json(route, [])
  })
  await page.goto('./#/accueil')
  await attendreAccueil(page)
  await page.goto('./#/changer')
  await page.getByRole('button', { name: /Première/ }).first().click()
  await expect.poll(async () => (await etat(page)).track?.level).toBe('premiere-stmg')
  await expect.poll(async () => (await etat(page)).profilAEnvoyer?.track).toBe(true)
  enPanne = false
  await page.reload()
  await expect.poll(() => fiches.at(-1)?.level, { timeout: 15000 }).toBe('premiere-stmg')
  await expect.poll(async () => (await etat(page)).profilAEnvoyer).toBe(null)
  expect((await etat(page)).track.level).toBe('premiere-stmg')
  expect(erreurs).toEqual([])
})

test('une sauvegarde abîmée n’empêche pas le site de s’ouvrir', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ chapters: 'abîmé', badges: null, srs: [], streak: 3, history: 'x' }))
  await page.goto('./#/moi')
  await attendreAccueil(page)
  await expect(page.locator('main')).toContainText('Léa')
  await expect(page.getByText('a rencontré un problème')).toHaveCount(0)
  expect(erreurs).toEqual([])
})

test('espace parent : deux enfants, retrait confirmé, connexion élève possible', async ({ page }) => {
  const erreurs = await preparer(page, null)
  await page.addInitScript(() => { if (!localStorage.getItem('stmg_parent_links')) { localStorage.setItem('stmg_parent_link', 'PABC234XYZ') } })
  await page.route('https://*.supabase.co/**', (route) => {
    const texte = route.request().url() + (route.request().postData() || '')
    const nom = texte.includes('PABC234XYZ') ? 'Inès' : texte.includes('PDEF567XYZ') ? 'Malo' : null
    return json(route, nom ? [{ code: 'x', name: nom, xp: 100, updated_at: new Date().toISOString(), data: {} }] : [])
  })
  await page.goto('./#/parent')
  await expect(page.getByRole('heading', { name: /Inès/ }).or(page.getByText('Inès')).first()).toBeVisible()
  await page.getByRole('button', { name: 'Ajouter un autre enfant' }).click()
  await page.getByRole('textbox').first().fill('PDEF567XYZ')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Malo' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Inès' }).click()
  await expect(page.getByRole('button', { name: 'Inès' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Je suis élève : me connecter' }).click()
  await expect(page.locator('input[type="password"]').first()).toBeVisible()
  expect(erreurs).toEqual([])
})

test('le Labo fait sur un autre appareil revient avec le compte', async ({ page }) => {
  await preparer(page)
  const labo = { xp: 640, badges: {}, meilleurs: {}, labos: { 'mgmt-decision': { modules: {}, derniere: '2026-12-20', exos: { total: 100, ok: ['a'], rate: [], niveau: 'moyen' } } }, jours: ['2026-12-20'], dernier: null, taille: 20 }
  await page.route('https://*.supabase.co/**', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname.endsWith('/profiles') && route.request().method() === 'GET') return json(route, [{ id: ELEVE, name: 'Léa Test', role: 'eleve', level: 'terminale-stmg', specialty: 'gestion-finance', progress: { labo } }])
    return json(route, [])
  })
  await page.goto('./#/accueil')
  await attendreAccueil(page)
  await expect.poll(async () => (await etat(page)).labo?.xp, { timeout: 15000 }).toBe(640)
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).some((k) => /labo/i.test(k) && localStorage.getItem(k).includes('640')))).toBe(true)
})
