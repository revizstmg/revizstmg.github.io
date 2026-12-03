import { test, expect } from '@playwright/test'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'

// Tous les chapitres de chaque thème doivent être atteignables EN CLIQUANT (liste de la page du thème, catégories dépliées),
// pas seulement par la recherche. On part de la liste des matières du parcours de l'élève, puis de chaque thème.
const PARCOURS = [
  ['terminale gestion-finance', { level: 'terminale-stmg', specialty: 'gestion-finance' }],
  ['terminale mercatique', { level: 'terminale-stmg', specialty: 'mercatique' }],
  ['terminale rh-communication', { level: 'terminale-stmg', specialty: 'rh-communication' }],
  ['terminale sig', { level: 'terminale-stmg', specialty: 'sig' }],
  ['première', { level: 'premiere-stmg' }],
]
for (const [nom, track] of PARCOURS) {
  test(`tous les chapitres sont atteignables en cliquant : ${nom}`, async ({ page }) => {
    test.setTimeout(240000)
    const erreurs = await preparer(page, etatEleve({ track }))
    await page.addInitScript(() => { try { localStorage.setItem('stmg_cookies_info', '1') } catch { /* rien */ } })
    await page.goto('./#/cours'); await attendreAccueil(page)
    const matieres = [...new Set(await page.locator('main a[href*="#/subject/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')).filter((h) => /#\/subject\/[^/]+$/.test(h))))]
    expect(matieres.length).toBeGreaterThan(0)
    let themesVus = 0
    const manquants = []
    for (const m of matieres) {
      if (/langues|eps|maths/.test(m)) continue // langues et maths ont leur propre parcours (hub, jeu)
      await page.goto('./' + m); await attendreAccueil(page)
      const themes = [...new Set(await page.locator('main a[href*="/theme/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href')).filter((h) => /\/theme\/[^/]+$/.test(h))))]
      for (const t of themes) {
        await page.goto('./' + t); await attendreAccueil(page)
        const liste = page.locator('[data-total-chapitres]')
        if (!(await liste.count())) continue
        const attendu = Number(await liste.getAttribute('data-total-chapitres'))
        const replie = page.locator('[data-total-chapitres] button[aria-expanded="false"]')
        while (await replie.count()) await replie.first().click()
        const liens = new Set(await page.locator('[data-total-chapitres] a[href*="/chapter/"]').evaluateAll((a) => a.map((x) => x.getAttribute('href'))))
        themesVus++
        if (liens.size !== attendu) manquants.push(`${t} : ${liens.size} chapitres cliquables sur ${attendu}`)
      }
    }
    expect(themesVus).toBeGreaterThan(5)
    expect(manquants).toEqual([])
    expect(erreurs).toEqual([])
  })
}

test('gestion-finance : les SIG et la CAF sont des chapitres visibles du thème 2, sans ouvrir de catégorie ni chercher', async ({ page }) => {
  await preparer(page, etatEleve())
  await page.addInitScript(() => { try { localStorage.setItem('stmg_cookies_info', '1') } catch { /* rien */ } })
  await page.goto('./#/cours'); await attendreAccueil(page)
  await page.locator('main a[href$="#/subject/gestion-finance"]').first().click()
  await page.locator('main a[href$="/theme/gf-t2"]').first().click()
  await expect(page.getByRole('heading', { name: /Mesurer la performance/ })).toBeVisible()
  await expect(page.locator('main a[href$="/theme/gf-t2/chapter/10"]')).toBeVisible() // CAF
  await expect(page.locator('main a[href$="/theme/gf-t2/chapter/8"]')).toBeVisible() // SIG
  await page.locator('main a[href$="/theme/gf-t2/chapter/10"]').click()
  await expect(page.getByRole('heading', { name: /capacité d’autofinancement/i }).first()).toBeVisible()
})
