import { test, expect } from '@playwright/test'
import { preparer, etatEleve } from './eleve.js'

// Le suivi des plantages ne s'active qu'à l'adresse publique : elle est simulée ici (servie par la version
// compilée locale) et l'envoi vers Sentry est intercepté. Rien ne sort de l'ordinateur.
test.use({ serviceWorkers: 'block' })
const SITE = 'https://revizstmg.github.io'

async function ouvrir(page, chemin, remplacer = {}) {
  await preparer(page, etatEleve())
  const envois = []
  await page.route(`${SITE}/**`, async (route) => {
    const url = new URL(route.request().url())
    if (remplacer[url.pathname]) return route.fulfill({ contentType: 'text/javascript', body: remplacer[url.pathname] })
    for (const [motif, body] of Object.entries(remplacer)) if (url.pathname.startsWith(motif)) return route.fulfill({ contentType: 'text/javascript', body })
    const r = await route.fetch({ url: `http://localhost:4173${url.pathname}` })
    return route.fulfill({ response: r })
  })
  await page.route('**/*.sentry.io/**', (route) => { envois.push(route.request().postData() || ''); return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }) })
  await page.goto(`${SITE}/${chemin}`)
  return envois
}

test('un plantage envoie un rapport sans donnée personnelle, une seule fois', async ({ page }) => {
  const envois = await ouvrir(page, '#/classe?code=ABC123', { '/panne.js': "function panne(){ throw new Error('panne simulée pour lea@test.fr') }\nsetTimeout(panne); setTimeout(panne, 300)" })
  await expect(page.getByRole('heading').first()).toBeVisible()
  expect(envois).toHaveLength(0)
  await page.addScriptTag({ url: `${SITE}/panne.js` })
  await expect.poll(() => envois.length).toBe(1)
  await page.waitForTimeout(800)
  expect(envois).toHaveLength(1)
  const [entete, , corps] = envois[0].split('\n').map((l) => JSON.parse(l))
  expect(corps.exception.values[0].value).toBe('panne simulée pour [e-mail]')
  expect(corps.tags.ecran).toBe('/classe')
  expect(corps.release).toMatch(/^revizstmg@[0-9a-f]{10}$/)
  expect(corps.user).toEqual({ geo: {} })
  expect(corps.sdk.settings.infer_ip).toBe('never')
  expect(entete.event_id).toBeTruthy()
  for (const secret of ['lea@test.fr', 'Léa', 'ABC123', '00000000-0000-4000', 'jeton-fictif']) expect(envois[0]).not.toContain(secret)
})

test('une page qui plante affiche l’écran de secours et envoie un rapport', async ({ page }) => {
  const envois = await ouvrir(page, '#/faq', { '/assets/FAQ-': "export default function Panne(){ throw new Error('page cassée') }", '/assets/Faq-': "export default function Panne(){ throw new Error('page cassée') }" })
  await expect(page.getByRole('alert')).toBeVisible()
  await expect.poll(() => envois.length).toBe(1)
  expect(envois[0]).toContain('page cassée')
  expect(envois[0]).toContain('"page_plantee":"oui"')
})

test('rien ne part si le navigateur demande à ne pas être suivi', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { get: () => '1' }))
  const envois = await ouvrir(page, '#/accueil', { '/panne.js': "setTimeout(() => { throw new Error('panne') })" })
  await expect(page.getByRole('heading').first()).toBeVisible()
  await page.addScriptTag({ url: `${SITE}/panne.js` })
  await page.waitForTimeout(1200)
  expect(envois).toHaveLength(0)
})
