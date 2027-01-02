import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { allerOnglet, sansLaboComplet } from './labo-fixture.js'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'

// Espace Labo : accueil /labo, page matière /labo/m/:matiere, progression propre au Labo, menu et onglet du bas.
const COMPTE = '00000000-0000-4000-8000-000000000001'
const MATIERE = './#/labo/m/gestion-finance'
// Les thèmes de la page matière sont repliés (sauf le premier à faire) : les tests qui visent une ligne les ouvrent d'abord.
const ouvrirThemes = async (page) => { await page.locator('[data-labo-theme-bloc]').first().waitFor(); await page.locator('[data-labo-theme-bloc]').evaluateAll((d) => d.forEach((x) => { x.open = true })) }
const ligneAuto = (page) => page.locator('[data-labo-ligne-type="auto"]').first()

// Progression déjà écrite pour le compte de test (jour d'aujourd'hui + hier : série de 2 jours).
async function semer(page, labos) {
  await page.addInitScript(([compte, labos]) => {
    if (sessionStorage.getItem('__labo_prog')) return
    sessionStorage.setItem('__labo_prog', '1')
    const d = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }
    localStorage.setItem('stmg_labo_prog_v1', JSON.stringify({ [compte]: { labos, jours: [d(1), d(0)], dernier: null } }))
  }, [COMPTE, labos])
}

test('compte gratuit : l’espace Labo et ses matières sont verrouillés', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve(), { abonnement: null })
  for (const adresse of ['./#/labo', MATIERE]) {
    await page.goto(adresse); await attendreAccueil(page)
    await expect(page.getByRole('heading', { name: 'Réservé aux abonnés' })).toBeVisible()
    await expect(page.locator('[data-labo-espace], [data-labo-matiere-page]')).toHaveCount(0)
  }
  expect(erreurs).toEqual([])
})

test('Premium : accueil du Labo, matière, chapitre, Labo léger, fil d’Ariane, fiche de cours en lien secondaire', async ({ page }) => {
  const erreurs = await preparer(page)
  await sansLaboComplet(page)
  await page.goto('./#/labo'); await attendreAccueil(page)
  await expect(page.getByRole('heading', { level: 1, name: /Labo/ })).toBeVisible()
  await expect(page.locator('[data-labo-niveau]')).toContainText('Débutant')
  await expect(page.locator('[data-labo-reprendre]')).toHaveCount(0) // rien d'ouvert pour l'instant
  const cartes = page.locator('[data-labo-matiere]')
  await expect(cartes.first()).toBeVisible()
  const ids = await cartes.evaluateAll((l) => l.map((e) => e.dataset.laboMatiere))
  expect(ids).toContain('gestion-finance')
  expect(ids.filter((i) => /eps/.test(i))).toEqual([]) // pas de Labo pour l'EPS (les langues ont la compréhension écrite)
  await expect(page.locator('[data-labo-matiere="gestion-finance"] [data-labo-compte]')).toContainText(/0 sur \d+ maîtrisé/)
  await page.locator('[data-labo-matiere="gestion-finance"]').click()
  await expect(page).toHaveURL(/#\/labo\/m\/gestion-finance$/)
  await expect(page.locator('[data-labo-matiere-page]')).toBeVisible()
  await ouvrirThemes(page)
  const riche = page.locator('[data-labo-ligne="gf-sig-caf"]')
  await expect(riche).toHaveAttribute('data-etat', 'pas-commence')
  // Gestion-Finance : les onze Labos riches couvrent tous les chapitres du programme, aucun Labo léger.
  expect(await page.locator('[data-labo-ligne-type="riche"]').count()).toBe(11)
  await expect(page.locator('[data-labo-ligne-type="auto"]')).toHaveCount(0)
  await page.goto('./#/labo/m/philosophie'); await attendreAccueil(page); await ouvrirThemes(page)
  await ligneAuto(page).click()
  await expect(page).toHaveURL(/#\/labo\/auto\/[a-z0-9-]+\/\d+\/[a-z-]+$/)
  await expect(page.locator('[data-labo]')).toHaveAttribute('data-labo-auto', '')
  // Fil d'Ariane : Labo > Matière > Chapitre, dans l'espace Labo.
  const fil = page.locator('[data-labo-fil]')
  await expect(fil.getByRole('link')).toHaveCount(2)
  await expect(fil.locator('[aria-current="page"]')).toHaveCount(1)
  await expect(fil.getByRole('link').nth(0)).toHaveAttribute('href', /#\/labo$/)
  await expect(fil.getByRole('link').nth(1)).toHaveAttribute('href', /#\/labo\/m\/philosophie$/)
  await expect(page.locator('[data-labo-cours="principal"]')).toContainText('fiche de cours')
  await page.goto(MATIERE); await attendreAccueil(page); await ouvrirThemes(page)
  // On rejoue depuis l'espace, sans passer par un cours : le Labo riche s'ouvre aussi.
  await riche.click()
  await expect(page).toHaveURL(/#\/labo\/gf-sig-caf\/[a-z-]+$/)
  expect(erreurs).toEqual([])
})

test('progression : un QCM fait passe le chapitre « en cours », la série et « Reprendre » apparaissent', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await sansLaboComplet(page)
  await page.goto('./#/labo/m/philosophie'); await attendreAccueil(page); await ouvrirThemes(page)
  const ligne = ligneAuto(page)
  const id = await ligne.getAttribute('data-labo-ligne')
  const titre = (await ligne.locator('span').first().innerText()).trim()
  await ligne.click()
  await allerOnglet(page, 'qcm')
  // Un chapitre court commence tout de suite, sans choix du nombre de questions.
  await page.locator('[data-qcm-debut], [data-qcm-compteur]').first().waitFor()
  if (await page.locator('[data-choix-nombre]').count()) await page.locator('[data-nb="10"], [data-nb="toutes"]').first().click()
  for (let i = 0; i < 12; i++) {
    if (await page.locator('[data-qcm-fin]').count()) break
    await page.locator('[data-choix="bonne"]').first().click()
    await page.locator('[data-suite]').click()
  }
  await expect(page.locator('[data-qcm-fin]')).toBeVisible()
  await page.goto('./#/labo/m/philosophie')
  const apres = page.locator(`[data-labo-ligne="${id}"]`)
  await expect(apres).toHaveAttribute('data-etat', /en-cours|maitrise/)
  await page.goto('./#/labo')
  await expect(page.locator('[data-labo-serie]')).toContainText('1 jour')
  const reprendre = page.locator('[data-labo-reprendre]')
  await expect(reprendre).toContainText(titre)
  await reprendre.click()
  await expect(page).toHaveURL(new RegExp(`#/labo/auto/.+`))
  await expect(page.locator('[data-labo]')).toBeVisible()
  expect(erreurs).toEqual([])
})

test('chapitres maîtrisés, série et badges d’après la progression enregistrée', async ({ page }) => {
  const erreurs = await preparer(page)
  await semer(page, { 'gf-sig-caf': { modules: { qcm: { meilleur: 90, parties: 1 }, vraiFaux: { meilleur: 85, parties: 1 }, calcul: { meilleur: 100, parties: 1 } }, derniere: '2026-12-01' } })
  await page.goto(MATIERE); await attendreAccueil(page)
  const riche = page.locator('[data-labo-ligne="gf-sig-caf"]')
  await expect(riche).toHaveAttribute('data-etat', 'maitrise')
  await expect(riche).toContainText('Maîtrisé')
  await expect(page.locator('[data-labo-matiere-page] [data-labo-compte]')).toContainText('1 maîtrisé sur')
  await page.goto('./#/labo')
  await expect(page.locator('[data-labo-maitrises]')).toContainText('1 chapitre maîtrisé')
  await expect(page.locator('[data-labo-serie]')).toContainText('2 jours')
  await expect(page.locator('[data-labo-matiere="gestion-finance"] [data-labo-compte]')).toContainText('1 sur')
  await page.locator('[data-labo-badges-espace] summary').click()
  await expect(page.locator('[data-labo-badges-espace]')).toContainText('Premier chapitre maîtrisé')
  await expect(page.locator('[data-labo-badges-espace]').getByText('(obtenu)')).toHaveCount(1)
  expect(erreurs).toEqual([])
})

test('routes : /labo/m/… n’est pas un Labo, les anciennes adresses marchent encore', async ({ page }) => {
  await preparer(page)
  await page.goto('./#/labo/gf-sig-caf'); await attendreAccueil(page)
  await expect(page).toHaveURL(/#\/labo\/gf-sig-caf\/parcours$/)
  await expect(page.locator('[data-labo]')).toBeVisible()
  await page.goto('./#/labo/auto/droit-t5/0')
  await expect(page).toHaveURL(/#\/labo\/auto\/droit-t5\/0\/[a-z-]+$/)
  await expect(page.locator('[data-labo]')).toBeVisible()
  await page.goto('./#/labo/m/philosophie')
  await expect(page.locator('[data-labo-matiere-page]')).toBeVisible()
  await expect(page.locator('[data-labo]')).toHaveCount(0)
  await page.goto('./#/labo/m/eps')
  await expect(page.locator('[data-labo-matiere-page]')).toHaveCount(0)
  await page.goto('./#/labo/m/nimporte-quoi')
  await expect(page.locator('[data-labo-matiere-page]')).toHaveCount(0)
  await page.goto('./#/labo/m')
  await expect(page).toHaveURL(/#\/labo$/)
})

test('menu et barre du bas : entrée « Labo » dans le menu, onglet activable dans les réglages', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./#/accueil'); await attendreAccueil(page)
  await expect(page.locator('.mobile-bottom-nav').getByRole('link', { name: /Labo/ })).toHaveCount(0) // pas dans les onglets par défaut
  await expect(page.locator('.home-tuile[href="#/labo"]')).toBeVisible()
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const menu = page.getByRole('dialog', { name: 'Menu', exact: true })
  await menu.getByRole('button', { name: 'Choisir mes onglets', exact: true }).click()
  const editeur = menu.locator('.navigation-tabs-editor')
  await editeur.getByRole('button', { name: 'Retirer Scroll', exact: true }).click()
  await editeur.getByLabel('Ajouter un onglet', { exact: true }).selectOption('labo')
  await page.keyboard.press('Escape')
  const barre = page.locator('.mobile-bottom-nav')
  await expect(barre.getByRole('link', { name: /Labo/ })).toBeVisible()
  await barre.getByRole('link', { name: /Labo/ }).click()
  await expect(page).toHaveURL(/#\/labo$/)
  // Dans l'espace Labo, la barre du site laisse la place à la barre d'instruments (carte, reprise, erreurs, badges, sortie).
  await expect(page.locator('[data-labo-instruments]')).toBeVisible()
  await expect(barre.getByRole('link', { name: 'Carte du Labo' })).toHaveAttribute('aria-current', 'page')
  await barre.getByRole('link', { name: 'Quitter le Labo' }).click()
  await expect(page).toHaveURL(/#\/accueil$/)
  await expect(page.locator('[data-labo-instruments]')).toHaveCount(0)
  await page.goto('./#/accueil')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await menu.getByRole('link', { name: /^Labo/ }).click()
  await expect(page).toHaveURL(/#\/labo$/)
  expect(erreurs).toEqual([])
})

test('clavier : choisir une matière puis un chapitre sans souris', async ({ page }) => {
  await preparer(page)
  await page.goto('./#/labo'); await attendreAccueil(page)
  const carte = page.locator('[data-labo-matiere="gestion-finance"]')
  await carte.focus()
  await expect(carte).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/labo\/m\/gestion-finance$/)
  const ligne = page.locator('[data-labo-ligne-type="riche"]').first()
  await ligne.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#\/labo\/gf-[a-z-]+\//)
})

for (const theme of ['light', 'dark']) {
  test(`360 px : accueil et matière, sans défilement horizontal, contraste AA, cibles de 44 px : ${theme}`, async ({ page }) => {
    test.setTimeout(120000)
    await page.emulateMedia({ reducedMotion: 'reduce' }) // contraste mesuré hors animation d'arrivée
    const erreurs = await preparer(page, etatEleve({ theme }))
    await semer(page, { 'gf-sig-caf': { modules: { qcm: { meilleur: 90, parties: 1 } }, derniere: '2026-12-01' } })
    await page.setViewportSize({ width: 360, height: 740 })
    for (const adresse of ['./#/labo', MATIERE]) {
      await page.goto(adresse); await attendreAccueil(page)
      await expect(page.locator('[data-labo-matiere]:has([data-labo-compte])').first().or(page.locator('[data-labo-ligne]').first())).toBeVisible()
      await expect(page.locator('[data-labo-compte]').first()).not.toHaveText('Chargement…', { timeout: 20000 })
      await page.waitForFunction(() => ![...document.querySelectorAll('[data-labo-compte]')].some((e) => e.textContent === 'Chargement…'), null, { timeout: 30000 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${adresse} : défilement horizontal`).toBe(true)
      const resultat = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()
      expect(resultat.violations.map((v) => `${adresse} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
      const petits = await page.evaluate(() => [...document.querySelectorAll('.labo button, .labo a, .labo summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) }).map((e) => e.textContent.trim().slice(0, 30)))
      expect(petits, `${adresse} : cibles trop petites`).toEqual([])
    }
    expect(erreurs).toEqual([])
  })
}

test('Premium : l’élève cherche un chapitre dans le Labo et l’ouvre (clavier, 360 px, axe)', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('./#/labo'); await attendreAccueil(page)
  const champ = page.locator('[data-labo-recherche-champ]')
  await expect(champ).toBeVisible()
  await expect(page.locator('[data-labo-recherche-resultats]')).toHaveCount(0)
  await champ.fill('zzzqqq')
  await expect(page.locator('[data-labo-recherche-vide]')).toBeVisible()
  await champ.fill('seuil')
  const premiere = page.locator('[data-labo-recherche-ligne] [data-labo-ligne]').first()
  await expect(premiere).toBeVisible()
  const cache = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(cache).toBe(false)
  const axe = await new AxeBuilder({ page }).include('[data-labo-recherche]').analyze()
  expect(axe.violations).toEqual([])
  await premiere.click()
  await expect(page).toHaveURL(/#\/labo\//)
  expect(erreurs).toEqual([])
})

test('Langues : plusieurs Labos d’exercices par langue, ouverture d’un Labo anglais et d’un Labo arabe (RTL, axe, 360 px)', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('./#/labo/m/langues'); await attendreAccueil(page)
  const lignes = page.locator('[data-labo-ligne]')
  await expect(lignes.first()).toBeVisible()
  expect(await lignes.count()).toBeGreaterThan(40)
  expect(await page.locator('[data-labo-ligne="lng-en-lecture"]').count()).toBe(1)
  expect(await page.locator('[data-labo-ligne^="lng-en-"]').count()).toBeGreaterThan(10)
  expect(await page.locator('[data-labo-ligne^="lng-ar-"]').count()).toBeGreaterThan(10)
  for (const id of ['lng-en-business', 'lng-ar-travail']) {
    await page.goto(`./#/labo/${id}/qcm`); await attendreAccueil(page)
    await expect(page.locator('#labo-panneau')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false)
    const axe = await new AxeBuilder({ page }).analyze()
    expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([])
    if (id.includes('-ar-')) await page.getByRole('button', { name: /^Toutes/ }).click()
    if (id.includes('-ar-')) expect(await page.locator('[dir="rtl"][lang="ar"]').count()).toBeGreaterThan(0)
  }
  expect(erreurs).toEqual([])
})

test('carte : le bateau navigue, la carte zoome puis la matière s’ouvre ; la barre d’instruments ramène aux erreurs et aux badges', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto('./#/labo'); await attendreAccueil(page)
  await expect(page.locator('[data-labo-carte]')).toBeVisible()
  await expect(page.locator('[data-labo-matiere]').first()).toHaveAttribute('data-labo-ile-etat', 'brume')
  await page.locator('[data-labo-matiere="droit"]').click()
  await expect(page).toHaveURL(/#\/labo\/m\/droit$/, { timeout: 10000 })
  await expect(page.locator('[data-labo-instruments]')).toBeVisible()
  await expect(page.locator('[data-instrument="route"]')).toHaveAttribute('aria-disabled', 'true')
  await page.locator('[data-labo-instruments]').getByRole('link', { name: 'Mes badges' }).click()
  await expect(page).toHaveURL(/#\/labo$/)
  await expect(page.locator('#labo-badges')).toHaveJSProperty('open', true)
  expect(erreurs).toEqual([])
})

test('ambiance : le choix d’un univers sur l’accueil change l’accueil, la matière, le chapitre et la barre du bas ; il est mémorisé', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await page.goto('./#/labo'); await attendreAccueil(page)
  await expect(page.locator('[data-labo-espace]')).toHaveAttribute('data-univers', 'carte')
  const bloc = page.locator('[data-labo-ambiance]')
  await expect(bloc).toHaveCount(0) // rangée derrière la roue
  await page.locator('[data-labo-reglages]').click()
  await expect(bloc.locator('[data-univers-vignette]')).toHaveCount(6)
  await bloc.locator('[data-univers-vignette="chimie"]').click()
  await expect(bloc.locator('[data-univers-vignette="chimie"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-labo-espace]')).toHaveAttribute('data-univers', 'chimie')
  await expect(page.locator('[data-labo-carte]')).toHaveAttribute('data-univers', 'chimie')
  await expect(page.locator('[data-labo-instruments]')).toHaveAttribute('data-univers', 'chimie')
  await expect(page.locator('[data-labo-matiere]').first()).toBeVisible()
  // Sobre : plus de décor, la carte reste utilisable.
  await bloc.locator('[data-univers-vignette="sobre"]').click()
  await expect(page.locator('[data-labo-carte]')).toHaveAttribute('data-univers', 'sobre')
  await page.keyboard.press('Escape')
  await page.locator('[data-labo-matiere="droit"]').click()
  await expect(page).toHaveURL(/#\/labo\/m\/droit$/, { timeout: 10000 })
  await expect(page.locator('[data-labo-matiere-page]')).toHaveAttribute('data-univers', 'sobre')
  // Mémorisé après rechargement.
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-labo-matiere-page]')).toHaveAttribute('data-univers', 'sobre')
  expect(erreurs).toEqual([])
})
