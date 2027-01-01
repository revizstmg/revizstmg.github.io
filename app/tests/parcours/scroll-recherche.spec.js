import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, etat } from './eleve.js'

const LEA = '00000000-0000-4000-8000-000000000002', MEHDI = '00000000-0000-4000-8000-000000000003', MOI = '00000000-0000-4000-8000-000000000001'
const json = (route, corps, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(corps) })
// Deux amis et, au choix, des cartes reçues. `envois` garde ce que le site a écrit.
async function amis(page, recues = []) {
  const envois = []
  await page.route('**/rest/v1/friend_request*', (r) => json(r, [{ from_device: MOI, to_device: LEA }, { from_device: MEHDI, to_device: MOI }]))
  await page.route('**/rest/v1/friend_user*', (r) => json(r, [{ device_id: LEA, code: 'LEA234', name: 'Léa' }, { device_id: MEHDI, code: 'MEH234', name: 'Mehdi' }]))
  await page.route('**/rest/v1/revizstmg_partages*', (r) => {
    if (r.request().method() === 'GET') return json(r, recues)
    envois.push({ methode: r.request().method(), url: r.request().url(), corps: r.request().postDataJSON() })
    return r.fulfill({ status: 201, body: '' })
  })
  return envois
}
const ouvrir = async (page) => { await page.goto('./#/scroll'); const flux = page.getByRole('region', { name: 'Mode Scroll' }); await expect(flux.locator('.scroll-carte').first()).toBeVisible(); return flux }
const sansAxe = async (page, ou) => { await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running')); expect((await new AxeBuilder({ page }).include(ou).analyze()).violations.map((v) => `${v.id} ${v.nodes[0].html.slice(0, 120)}`)).toEqual([]) }
const tient = (page) => page.evaluate(() => [...document.querySelectorAll('.scroll-flux, .scroll-liste, .scroll-contenu, .scroll-carte, .scroll-feuille')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => `${e.className} ${e.dataset.genre || ''} ${[...e.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth).map((x) => x.outerHTML.slice(0, 80))[0] || e.textContent.slice(0, 200)}`))

test('on cherche « suite arithmérique » et un mini-cours défile, puis on revient au fil', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  const flux = await ouvrir(page)
  await flux.getByRole('button', { name: 'Chercher un sujet' }).click()
  const recherche = page.getByRole('dialog', { name: 'Encyclopédie' })
  await expect(recherche.getByRole('searchbox')).toBeFocused()
  await recherche.getByRole('searchbox').fill('suite arithmérique')
  const premier = recherche.locator('.scroll-resultat').first()
  await expect(premier).toContainText('Suite arithmétique')
  await sansAxe(page, '.scroll-panneau')
  await premier.click()
  const mini = page.getByRole('dialog', { name: 'Mini-cours' })
  const cartes = mini.locator('.scroll-carte')
  await expect(cartes.first()).toContainText('C’est quoi ?')
  await expect(cartes.first().getByRole('heading', { name: 'Suite arithmétique' })).toBeVisible()
  await sansAxe(page, '.scroll-dessus')
  const n = await cartes.count()
  expect(n).toBeGreaterThanOrEqual(4)
  await expect(cartes.nth(n - 2)).toContainText('Mini-quiz')
  await mini.locator('.scroll-liste').evaluate((l) => l.scrollTo({ top: l.scrollHeight }))
  await mini.getByRole('button', { name: 'Retour au fil' }).last().click()
  await expect(mini).toHaveCount(0)
  await expect(flux.locator('.scroll-carte').first()).toBeVisible()
  // rien trouvé : on propose d'autres sujets
  await flux.getByRole('button', { name: 'Chercher un sujet' }).click()
  await recherche.getByRole('searchbox').fill('zzzzzz')
  await expect(recherche.getByText(/Rien sur « zzzzzz »/)).toBeVisible({ timeout: 30000 })
  await expect(recherche.locator('.scroll-mots button').first()).toBeVisible()
  // le bouton Retour du téléphone ferme la recherche, pas Scroll
  await page.goBack()
  await expect(recherche).toHaveCount(0)
  await expect(page).toHaveURL(/#\/scroll$/)
  expect(erreurs).toEqual([])
})

test('un like se retrouve dans « Mes likes », et se retire', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  const flux = await ouvrir(page)
  const coeur = flux.getByRole('button', { name: 'J’aime' })
  await coeur.click()
  await expect(coeur).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(async () => (await etat(page)).likes?.length).toBe(1)
  await flux.getByRole('button', { name: 'Mes likes' }).click()
  const garde = page.getByRole('dialog', { name: 'Mes likes' })
  await sansAxe(page, '.scroll-panneau')
  await garde.locator('.scroll-resultat').click()
  const mini = page.getByRole('dialog', { name: 'Mini-cours' })
  await expect(mini.getByRole('button', { name: 'J’aime' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await flux.getByRole('button', { name: 'Mes likes' }).click()
  await garde.getByRole('button', { name: 'Retirer' }).click()
  await expect(garde.getByText(/Touche le cœur/)).toBeVisible()
  await expect.poll(async () => (await etat(page)).likes?.length).toBe(0)
  expect(erreurs).toEqual([])
})

test('partager : un ami reçoit la carte, et le lien ouvre la même carte', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const erreurs = await preparer(page, etatEleve())
  const envois = await amis(page)
  const flux = await ouvrir(page)
  await flux.getByRole('button', { name: 'Partager' }).click()
  const feuille = page.getByRole('dialog', { name: 'Envoyer cette carte' })
  await feuille.getByRole('button', { name: 'Envoyer : Léa' }).click()
  await expect(feuille.getByRole('button', { name: 'Envoyé ✓ : Léa' })).toBeDisabled()
  expect(envois).toHaveLength(1)
  expect(envois[0].corps).toEqual([{ a: LEA, carte: expect.stringMatching(/^(mot|carte):[A-Za-z0-9:/_.-]{3,140}$/) }])
  await sansAxe(page, '.scroll-feuille')
  await feuille.getByRole('button', { name: 'Copier le lien' }).click()
  await expect(feuille.getByRole('status')).toHaveText('Lien copié')
  const lien = await page.evaluate(() => navigator.clipboard.readText())
  await page.goto(lien.replace('#', '?nouveau=1#')) // vrai chargement de page, comme depuis WhatsApp
  await expect(page.locator(`[data-mini-cours="${envois[0].corps[0].carte}"] .scroll-carte`).first()).toBeVisible()
  await expect(page).toHaveURL(/#\/scroll$/)
  expect(erreurs).toEqual([])
})

test('un envoi refusé est dit clairement', async ({ page }) => {
  await preparer(page, etatEleve())
  await amis(page)
  await page.route('**/rest/v1/revizstmg_partages*', (r) => (r.request().method() === 'POST' ? json(r, { message: 'non' }, 403) : json(r, [])))
  const flux = await ouvrir(page)
  await flux.getByRole('button', { name: 'Partager' }).click()
  const feuille = page.getByRole('dialog', { name: 'Envoyer cette carte' })
  await feuille.getByRole('button', { name: 'Envoyer : Mehdi' }).click()
  await expect(feuille.getByRole('status')).toContainText('L’envoi n’a pas marché')
  await expect(feuille.getByRole('button', { name: 'Envoyer : Mehdi' })).toBeEnabled()
})

test('les cartes reçues s’annoncent, s’ouvrent et sont marquées comme lues ; une personne bloquée n’apparaît pas', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ amisBloques: [{ id: MEHDI, nom: 'Mehdi' }] }))
  const envois = await amis(page, [
    { id: 'aaaaaaaa-0000-4000-8000-000000000001', de: LEA, carte: 'mot:gestion-finance:tva', lu: false, le: '2027-01-01T10:00:00Z' },
    { id: 'aaaaaaaa-0000-4000-8000-000000000002', de: LEA, carte: 'mot:maths:suite-arithmetique', lu: false, le: '2027-01-01T09:00:00Z' },
    { id: 'aaaaaaaa-0000-4000-8000-000000000003', de: MEHDI, carte: 'mot:droit:contrat', lu: false, le: '2027-01-01T08:00:00Z' },
  ])
  const flux = await ouvrir(page)
  await flux.getByRole('button', { name: 'Léa t’a envoyé 2 cartes' }).click()
  const garde = page.getByRole('dialog', { name: 'Mes likes' })
  await expect(garde.locator('.scroll-resultat')).toHaveCount(2)
  await garde.locator('.scroll-resultat').first().click()
  const mini = page.getByRole('dialog', { name: 'Mini-cours' })
  await expect(mini.getByText('Léa t’a envoyé cette carte')).toBeVisible()
  await expect(mini.getByRole('heading', { name: 'TVA', exact: true })).toBeVisible()
  await expect.poll(() => envois.filter((e) => e.methode === 'PATCH').map((e) => e.corps)).toEqual([{ lu: true }])
  await mini.getByRole('button', { name: 'Retour au fil' }).first().click()
  await expect(flux.getByRole('button', { name: 'Léa t’a envoyé une carte' })).toBeVisible()
  expect(erreurs).toEqual([])
})

for (const [nom, extra, largeur] of [['320 px', {}, 320], ['arabe', { lang: 'ar' }, 412], ['sombre', { theme: 'dark' }, 412]]) {
  test(`recherche, mini-cours et partage tiennent à l’écran : ${nom}`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: 640 })
    await preparer(page, etatEleve(extra))
    await amis(page)
    await page.goto('./#/scroll')
    await expect(page.locator('.scroll-carte').first()).toBeVisible()
    expect(await tient(page)).toEqual([])
    await page.locator('.scroll-champ').click()
    await page.locator('.scroll-champ input').fill('tva')
    await page.locator('.scroll-resultat').first().click()
    await expect(page.locator('.scroll-dessus .scroll-carte').first()).toBeVisible()
    expect(await tient(page)).toEqual([])
    await sansAxe(page, '.scroll-dessus')
    await page.locator('.scroll-dessus .scroll-actions button').last().click()
    await expect(page.locator('.scroll-amis li')).toHaveCount(2)
    expect(await tient(page)).toEqual([])
    await sansAxe(page, '.scroll-feuille')
  })
}

test('tout est aligné : une marge à gauche, une colonne à droite, et rien sous le flou d’iOS', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } })
  await page.setViewportSize({ width: 402, height: 870 })
  await preparer(page, etatEleve({ theme: 'dark' }))
  await ouvrir(page)
  await expect(page.locator('[data-scroll-matiere]')).not.toBeEmpty()
  const m = await page.evaluate(() => {
    const r = (q) => document.querySelector(q).getBoundingClientRect(), milieu = (b) => Math.round(b.left + b.width / 2)
    const carte = document.querySelector('.scroll-carte')
    return {
      gauche: [r('.scroll-champ'), r('[data-scroll-matiere]'), ...[...carte.children].map((e) => e.getBoundingClientRect())].map((b) => Math.round(b.left)),
      droite: [...document.querySelectorAll('.scroll-haut .scroll-rond:last-child, .scroll-actions button')].map((b) => milieu(b.getBoundingClientRect())),
      haut: r('.scroll-champ').top,
    }
  })
  expect([...new Set(m.gauche)]).toEqual([20])
  expect(m.droite).toHaveLength(3)
  expect(new Set(m.droite).size).toBe(1)
  expect(m.haut).toBeGreaterThanOrEqual(84)
  // aucune barre de défilement à droite, et le fil défile toujours
  expect(await page.locator('.scroll-liste, .scroll-carte').evaluateAll((l) => l.every((e) => getComputedStyle(e).scrollbarWidth === 'none' && e.offsetWidth === e.clientWidth))).toBe(true)
  await page.locator('.scroll-liste').evaluate((l) => l.scrollTo({ top: l.clientHeight }))
  await expect.poll(() => page.locator('.scroll-liste').evaluate((l) => Math.round(l.scrollTop / l.clientHeight))).toBe(1)
  if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/aligne.png` })
})
