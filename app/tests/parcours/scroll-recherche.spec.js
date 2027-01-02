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
const tient = (page) => page.evaluate(() => [...document.querySelectorAll('.scroll-flux, .scroll-decor, .scroll-fil, .scroll-pied, .scroll-haut, .scroll-liste, .scroll-contenu, .scroll-carte, .scroll-feuille')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => `${e.className} ${e.dataset.genre || ''} ${[...e.querySelectorAll('*')].filter((x) => x.getBoundingClientRect().right > innerWidth).map((x) => x.outerHTML.slice(0, 80))[0] || e.textContent.slice(0, 200)}`))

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

test('aimer, enregistrer et noter une carte ; tout se retrouve dans « Enregistrés »', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  const flux = await ouvrir(page)
  const actions = flux.getByRole('group', { name: 'Actions sur la carte' })
  // toucher deux fois la carte l'aime ; une deuxième fois ne retire pas le j'aime
  const carte = flux.locator('.scroll-carte').first()
  await carte.dblclick({ position: { x: 30, y: 12 } })
  await expect(actions.getByRole('button', { name: 'J’aime' })).toHaveAttribute('aria-pressed', 'true')
  await page.waitForTimeout(900)
  await carte.dblclick({ position: { x: 30, y: 12 } })
  await expect(actions.getByRole('button', { name: 'J’aime' })).toHaveAttribute('aria-pressed', 'true')
  await actions.getByRole('button', { name: 'Enregistrer' }).click()
  await actions.getByRole('button', { name: 'Ma note' }).click()
  const feuille = page.getByRole('dialog', { name: 'Ma note' })
  await feuille.getByRole('textbox').fill('À revoir jeudi')
  await sansAxe(page, '.scroll-feuille')
  await feuille.getByRole('button', { name: 'Enregistrer la note' }).click()
  await expect(feuille).toHaveCount(0)
  await expect.poll(async () => { const e = await etat(page); return [e.likes?.length, e.gardes?.length, e.notesCartes?.[0]?.texte] }).toEqual([1, 1, 'À revoir jeudi'])
  await flux.getByRole('button', { name: 'Enregistrés' }).click()
  await sansAxe(page, '.scroll-contenu')
  const filtres = flux.getByRole('group', { name: 'Enregistrés' })
  await filtres.getByRole('button', { name: /Notes/ }).click()
  await expect(flux.locator('.scroll-resultat')).toContainText('À revoir jeudi')
  await filtres.getByRole('button', { name: /Aimées/ }).click()
  await flux.locator('.scroll-resultat').click()
  const mini = page.getByRole('dialog', { name: 'Mini-cours' })
  await expect(mini.getByRole('button', { name: 'J’aime' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(mini).toHaveCount(0)
  await flux.getByRole('button', { name: 'Retirer' }).click()
  await expect(flux.getByText(/Touche deux fois une carte/)).toBeVisible()
  await expect.poll(async () => (await etat(page)).likes?.length).toBe(0)
  await flux.getByRole('button', { name: 'Pour toi' }).click()
  await expect(carte).toBeVisible()
  expect(erreurs).toEqual([])
})

test('les compteurs sont les vrais totaux, et ne comptent pas deux fois l’élève', async ({ page }) => {
  await preparer(page, etatEleve())
  const ecrits = []
  await page.route('**/rest/v1/rpc/revizstmg_compteurs*', (r) => json(r, r.request().postDataJSON().p_cartes.flatMap((carte) => [{ carte, genre: 'like', n: 12, moi: false }, { carte, genre: 'partage', n: 3, moi: false }])))
  await page.route('**/rest/v1/revizstmg_reactions*', (r) => { ecrits.push([r.request().method(), r.request().postDataJSON()?.[0]?.genre]); return r.fulfill({ status: 201, body: '' }) })
  const flux = await ouvrir(page)
  const actions = flux.getByRole('group', { name: 'Actions sur la carte' })
  await actions.getByRole('button', { name: 'J’aime (12)' }).click()
  await expect(actions.getByRole('button', { name: 'J’aime (13)' })).toHaveAttribute('aria-pressed', 'true')
  await expect(actions.getByRole('button', { name: 'Partager (3)' })).toBeVisible()
  await expect(actions.getByRole('button', { name: 'Enregistrer', exact: true })).toBeVisible() // à zéro : pas de chiffre
  await expect.poll(() => ecrits).toEqual([['POST', 'like']])
  await actions.getByRole('button', { name: 'J’aime (13)' }).click()
  await expect(actions.getByRole('button', { name: 'J’aime (12)' })).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => ecrits.length).toBe(2)
  expect(ecrits[1][0]).toBe('DELETE')
})

test('en bas, la recherche liée ouvre un mini-cours', async ({ page }) => {
  await preparer(page, etatEleve())
  const flux = await ouvrir(page)
  const lie = flux.locator('[data-ici] .scroll-lie')
  await expect(lie).toContainText('Recherche ·')
  const titre = (await lie.textContent()).split('· ')[1].replace('›', '')
  await lie.click()
  await expect(page.getByRole('dialog', { name: 'Mini-cours' }).locator('.scroll-champ')).toHaveText(titre)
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
  await flux.getByRole('button', { name: 'Amis 2 nouvelles cartes' }).click()
  await expect(flux.locator('.scroll-resultat')).toHaveCount(2)
  await sansAxe(page, '.scroll-contenu')
  await flux.locator('.scroll-resultat').first().click()
  const mini = page.getByRole('dialog', { name: 'Mini-cours' })
  await expect(mini.getByText('Léa t’a envoyé cette carte')).toBeVisible()
  await expect(mini.getByRole('heading', { name: 'TVA', exact: true })).toBeVisible()
  await expect.poll(() => envois.filter((e) => e.methode === 'PATCH').map((e) => e.corps)).toEqual([{ lu: true }])
  await mini.getByRole('button', { name: 'Retour au fil' }).first().click()
  await expect(flux.getByRole('button', { name: 'Amis 1 nouvelle carte' })).toBeVisible()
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
    await sansAxe(page, '.scroll-flux')
    await page.locator('.scroll-haut .scroll-rond').last().click()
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
  await expect(page.locator('[data-ici] .scroll-lie')).toContainText('Recherche')
  const m = await page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect(), milieu = (b) => Math.round(b.left + b.width / 2), un = (q) => document.querySelector(q)
    return {
      gauche: [un('.scroll-haut .scroll-rond:first-child svg'), un('[data-scroll-matiere]'), un('[data-ici] .scroll-lie svg'), ...un('.scroll-carte').children].map((e) => Math.round(r(e).left)),
      droite: [un('.scroll-haut .scroll-rond:last-child'), ...document.querySelectorAll('.scroll-actions > *')].map((e) => milieu(r(e))),
      haut: r(un('.scroll-haut .scroll-rond')).top,
      bas: [Math.round(r(un('[data-ici] .scroll-lie')).bottom), innerHeight],
      dessous: r(un('.scroll-actions')).bottom <= r(un('[data-ici] .scroll-lie')).top && r(un('.scroll-actions')).top >= r(un('.scroll-haut')).bottom,
    }
  })
  expect([...new Set(m.gauche)]).toEqual([20])
  expect(m.droite).toHaveLength(6)
  expect(Math.max(...m.droite) - Math.min(...m.droite)).toBeLessThanOrEqual(1)
  expect(m.haut).toBeGreaterThanOrEqual(84)
  expect(m.bas[0]).toBe(m.bas[1])
  expect(m.dessous).toBe(true)
  // aucune barre de défilement à droite, et le fil défile toujours
  expect(await page.locator('.scroll-liste, .scroll-carte').evaluateAll((l) => l.every((e) => getComputedStyle(e).scrollbarWidth === 'none' && e.offsetWidth === e.clientWidth))).toBe(true)
  await page.locator('.scroll-liste').evaluate((l) => l.scrollTo({ top: l.clientHeight }))
  await expect.poll(() => page.locator('.scroll-liste').evaluate((l) => Math.round(l.scrollTop / l.clientHeight))).toBe(1)
  if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/aligne.png` })
})

test('site en clair : les mots en gras restent blancs sur le fond sombre', async ({ page }) => {
  await preparer(page, etatEleve({ theme: 'light' }))
  await page.goto('./#/scroll')
  await expect.poll(() => page.locator('.scroll-carte strong').count(), { timeout: 20000 }).toBeGreaterThan(0)
  expect(await page.locator('.scroll-carte strong').evaluateAll((l) => [...new Set(l.map((e) => getComputedStyle(e).color))])).toEqual(['rgb(255, 255, 255)'])
})

test('Retour ferme une seule chose à la fois, et garde la note commencée', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  const flux = await ouvrir(page)
  await flux.locator('[data-ici] .scroll-lie:not([disabled])').click()
  const mini = page.getByRole('dialog', { name: 'Mini-cours' })
  await mini.getByRole('button', { name: 'Ma note' }).click()
  await page.getByRole('dialog', { name: 'Ma note' }).getByRole('textbox').fill('brouillon')
  await page.goBack()
  await expect(page.getByRole('dialog', { name: 'Ma note' })).toHaveCount(0)
  await expect(mini).toBeVisible()
  await expect.poll(async () => (await etat(page)).notesCartes?.[0]?.texte).toBe('brouillon')
  await expect.poll(() => page.evaluate(() => !!history.state?.fenetre)).toBe(true)
  await page.goBack()
  await expect(mini).toHaveCount(0)
  await expect(flux).toBeVisible()
  expect(erreurs).toEqual([])
})

test('après « Voir le cours », Retour ramène à la même carte', async ({ page }) => {
  await preparer(page, etatEleve())
  const flux = await ouvrir(page)
  const liste = flux.locator('.scroll-liste')
  await expect.poll(() => flux.locator('.scroll-carte').count()).toBeGreaterThan(3)
  await liste.evaluate((l) => l.scrollTo({ top: 2 * l.clientHeight }))
  const troisieme = flux.locator('.scroll-carte').nth(2)
  const texte = await troisieme.innerText()
  await page.waitForTimeout(400)
  await troisieme.getByRole('link', { name: 'Voir le cours' }).click()
  await expect(flux).toHaveCount(0)
  await page.goBack()
  await expect(flux.locator('.scroll-carte').nth(2)).toBeVisible()
  await expect.poll(() => liste.evaluate((l) => Math.round(l.scrollTop / l.clientHeight))).toBe(2)
  expect((await troisieme.innerText()).slice(0, 60)).toBe(texte.slice(0, 60))
})

test('petit écran : la correction est visible, et une carte trop longue s’efface en bas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await preparer(page, etatEleve())
  await page.goto('./#/scroll/gestion-finance/gf-t1/2')
  const cartes = page.locator('.scroll-carte[data-genre="qcm"]')
  await expect(cartes.first()).toBeAttached()
  let suites = 0
  for (let i = 0; i < Math.min(5, await cartes.count()); i++) {
    const c = cartes.nth(i)
    await c.evaluate((e) => { const l = e.closest('.scroll-liste'); l.scrollTo({ top: e.parentElement.offsetTop - l.offsetTop, behavior: 'instant' }) })
    suites += await c.evaluate((e) => new Promise((f) => setTimeout(() => f(e.dataset.suite && getComputedStyle(e).maskImage.includes('gradient') ? 1 : 0), 150)))
    await c.locator('.scroll-choix button').first().evaluate((b) => b.click())
    await expect.poll(() => c.evaluate((e) => { const f = e.querySelector('[role=status]').getBoundingClientRect(), b = e.getBoundingClientRect(); return f.height > b.height || f.bottom <= b.bottom + 1 })).toBe(true)
  }
  expect(suites).toBeGreaterThan(0)
  if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/petit.png` })
})

test('arrêté entre deux cartes, le fil se recale seul, et la légende suit sa carte', async ({ page }) => {
  await preparer(page, etatEleve())
  const flux = await ouvrir(page)
  const liste = flux.locator('.scroll-liste')
  await expect.poll(() => flux.locator('.scroll-page').count()).toBeGreaterThan(4)
  // Safari peut oublier d'aimanter : on coupe l'aimant du navigateur pour ne tester que le nôtre.
  await page.addStyleTag({ content: '.scroll-liste { scroll-snap-type: none !important; }' })
  for (const part of [1.35, 2.6, 0.55]) {
    await liste.evaluate((l, p) => l.scrollTo({ top: p * l.clientHeight }), part)
    await expect.poll(() => liste.evaluate((l) => Math.abs(l.scrollTop / l.clientHeight - Math.round(l.scrollTop / l.clientHeight)) < 0.004 ? Math.round(l.scrollTop / l.clientHeight) : -1)).toBe(Math.round(part))
  }
  // chaque carte porte sa propre légende, en bas de son écran : jamais par-dessus la carte voisine
  expect(await liste.evaluate((l) => [...l.children].every((e) => { const c = e.querySelector('.scroll-carte').getBoundingClientRect(), p = e.querySelector('.scroll-pied').getBoundingClientRect(), b = e.getBoundingClientRect(); return Math.abs(b.height - l.clientHeight) < 1 && c.bottom <= p.top + 1 && Math.abs(p.bottom - b.bottom) < 1 }))).toBe(true)
  // le téléphone tourne : on reste sur la même carte
  const avant = await flux.locator('[data-ici] .scroll-carte').innerText()
  await page.setViewportSize({ width: 800, height: 380 })
  await expect.poll(() => liste.evaluate((l) => Math.round((l.scrollTop / l.clientHeight) * 100) / 100)).toBe(1)
  expect(await flux.locator('[data-ici] .scroll-carte').innerText()).toBe(avant)
})
