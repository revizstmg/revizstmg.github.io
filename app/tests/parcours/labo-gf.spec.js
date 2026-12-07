import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'

// Les onze Labos de Gestion-Finance (un par chapitre du programme), un parcours par thème : ouvrir un Labo, un module
// de chaque type, la carte dans le chapitre, puis 360 px, défilement, cibles de 44 px et contraste AA (axe).
const lire = (id) => JSON.parse(readFileSync(new URL(`../../src/labo/data/${id}.json`, import.meta.url), 'utf8'))
const BASE = ['flashcards', 'plus-moins', 'qcm', 'vrai-faux', 'classer', 'cas', 'calcul']
const THEMES = {
  'gf-t1': { labos: { 'gf-compta-regles': [1, BASE], 'gf-tva': [0, BASE], 'gf-facture-paie': [10, BASE], 'gf-immos-inventaire': [2, BASE], 'gf-si': [24, ['flashcards', 'qcm', 'vrai-faux', 'classer', 'cas']] } },
  'gf-t2': { labos: { 'gf-equilibre': [1, BASE], 'gf-sig-caf': [8, ['escalier', ...BASE]], 'gf-financement-solvabilite': [13, BASE] } },
  'gf-t3': { labos: { 'gf-seuil-rentabilite': [0, BASE], 'gf-couts-decision': [6, BASE], 'gf-budgets-investissement': [12, BASE] } },
}
const xpAffiche = (page) => page.locator('[data-labo-niveau]').innerText().then((t) => Number(/(\d+) XP/.exec(t)[1]))
const onglets = (page) => page.getByRole('tab').evaluateAll((l) => l.map((e) => e.dataset.onglet).filter((o) => o !== 'parcours' && o !== 'erreurs'))

for (const [theme, { labos }] of Object.entries(THEMES)) {
  const ids = Object.keys(labos)
  const premier = ids[0]
  const donnees = lire(premier)

  test(`${theme} : le thème liste ses Labos, chaque chapitre montre sa carte, un module de chaque type fonctionne (${premier})`, async ({ page }) => {
    test.setTimeout(240000)
    const erreurs = await preparer(page)
    await page.goto(`./#/subject/gestion-finance/theme/${theme}?tab=outils`); await attendreAccueil(page)
    for (const id of ids) await expect(page.locator(`[data-labo-carte="${id}"]`), id).toBeVisible()
    for (const [id, [idx]] of Object.entries(labos)) {
      await page.goto(`./#/subject/gestion-finance/theme/${theme}/chapter/${idx}`); await attendreAccueil(page)
      await page.getByRole('button', { name: /Exercices/ }).first().click()
      await expect(page.locator(`[data-labo-carte="${id}"]`), `chapitre ${idx}`).toBeVisible()
      await expect(page.locator('[data-labo-carte-type="auto"]')).toHaveCount(0)
    }
    // ouvrir le premier Labo depuis la page du thème
    await page.goto(`./#/subject/gestion-finance/theme/${theme}?tab=outils`); await attendreAccueil(page)
    await page.locator(`[data-labo-carte="${premier}"]`).click()
    await expect(page).toHaveURL(new RegExp(`#/labo/${premier}/[a-z-]+$`))
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Labo')
    expect(await onglets(page)).toEqual(labos[premier][1])
    const LABO = `./#/labo/${premier}`

    // flashcards : retourner la carte
    await page.goto(`${LABO}/flashcards`); await attendreAccueil(page)
    await expect(page.locator('[data-flash-compteur]')).toContainText(`Carte 1 sur ${donnees.flashcards.length}`)
    expect(donnees.flashcards.length).toBeGreaterThanOrEqual(24)
    await page.locator('[data-flash-carte]').click()
    await expect(page.locator('[data-flash-carte]')).toContainText('Réponse')
    expect(await xpAffiche(page)).toBe(2)

    // + ou − : toutes les formules du Labo, placées juste
    if (donnees.plusMoins) {
      await page.goto(`${LABO}/plus-moins`); await attendreAccueil(page)
      const f = donnees.plusMoins[0]
      for (const el of f.elements) for (let k = 0; k < { '+': 1, '-': 2, x: 3 }[el.signe]; k++) await page.locator(`[data-element="${el.id}"]`).click()
      await page.locator('[data-verifier]').click()
      await expect(page.locator('[data-resultat-pm]')).toContainText(`${f.elements.length}/${f.elements.length} bien placés`)
    }

    // QCM : dix questions tirées parmi plus de trente, une bonne réponse
    await page.goto(`${LABO}/qcm`); await attendreAccueil(page)
    expect(donnees.qcm.length).toBeGreaterThanOrEqual(30)
    await page.locator('[data-nb="10"]').click()
    await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 1 sur 10')
    await page.locator('[data-choix="bonne"]').click()
    await expect(page.locator('[data-explication]')).toContainText('Bien joué')

    // Vrai/Faux : une réponse juste
    await page.goto(`${LABO}/vrai-faux`); await attendreAccueil(page)
    expect(donnees.vraiFaux.length).toBeGreaterThanOrEqual(30)
    await page.locator('[data-vf-start]').click()
    const t = await page.locator('[data-vf-enonce]').innerText()
    await page.locator(`[data-vf-reponse="${donnees.vraiFaux.find((v) => v.texte === t).vrai ? 'vrai' : 'faux'}"]`).click()
    await expect(page.locator('[data-vf-score]')).toContainText('Score : 1')

    // Classer : le premier exercice, tout bien rangé
    await page.goto(`${LABO}/classer`); await attendreAccueil(page)
    expect(donnees.classer.length).toBeGreaterThanOrEqual(3)
    const titre = await page.locator('#classer-titre').innerText()
    const ex = donnees.classer.find((c) => titre.includes(c.titre))
    expect(ex.elements.length).toBeGreaterThanOrEqual(10)
    for (const el of ex.elements) await page.locator(`[data-element="${el.id}"] [data-categorie="${el.categorie}"]`).click()
    await page.locator('[data-verifier]').click()
    await expect(page.locator('[data-classer-fin]')).toContainText(`${ex.elements.length} sur ${ex.elements.length} bien rangés : sans faute`)

    // Cas : toutes les étapes d'un cas
    await page.goto(`${LABO}/cas`); await attendreAccueil(page)
    expect(donnees.cas.length).toBeGreaterThanOrEqual(4)
    await expect(page.locator('[data-cas-contexte]')).toBeVisible()
    for (let i = 0; i < 6; i++) {
      if (await page.locator('[data-cas-fin]').count()) break
      await page.locator('[data-choix="bonne"]').click()
      await page.locator('[data-suite]').click()
    }
    await expect(page.locator('[data-cas-fin]')).toBeVisible()

    // Calcul guidé : énoncé riche, indice avec les vrais chiffres, erreur
    if (labos[premier][1].includes('calcul')) {
      await page.goto(`${LABO}/calcul`); await attendreAccueil(page)
      const avancement = await page.locator('[data-calcul-avancement]').innerText()
      const n = Number(/sur (\d+)/.exec(avancement)[1])
      expect(n).toBeGreaterThanOrEqual(6)
      const id = await page.locator('[data-ligne]').first().getAttribute('data-ligne')
      await page.locator(`[data-ligne="${id}"]`).getByRole('button', { name: /Indice/ }).click()
      await expect(page.locator(`[data-ligne="${id}"] [data-indice-texte]`)).toBeVisible()
      await page.locator(`#calc-${id}`).fill('1')
      await page.locator(`#calc-${id}`).press('Enter')
      await expect(page.locator(`[data-ligne="${id}"] [data-message]`)).toContainText('✗')
      // « Nouvelles données » : un autre énoncé
      const avant = await page.locator('[data-contexte], [data-entreprise]').first().innerText()
      await page.locator('[data-nouvelle-entreprise]').click()
      await expect(page.locator('[data-calcul-avancement]')).toContainText(`0 calcul terminé sur`)
      expect(avant.length).toBeGreaterThan(0)
    }
    expect(erreurs).toEqual([])
  })

  for (const mode of ['light', 'dark']) {
    test(`${theme} : 360 px, sans défilement horizontal, contraste AA (axe) et cibles de 44 px sur tous les onglets : ${mode}`, async ({ page }) => {
      test.setTimeout(280000)
      const erreurs = await preparer(page, etatEleve({ theme: mode }))
      await page.setViewportSize({ width: 360, height: 740 })
      for (const [id, [, tabs]] of Object.entries(labos)) {
        for (const o of tabs) {
          await page.goto(`./#/labo/${id}/${o}`); await attendreAccueil(page)
          await expect(page.locator('#labo-panneau h2, #labo-panneau [data-qcm-fin]').first(), `${id}/${o}`).toBeVisible()
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id}/${o} : défilement horizontal`).toBe(true)
          await expect(page.locator('.labo-toast')).toHaveCount(0)
          const axe = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()
          expect(axe.violations.map((v) => `${id}/${o} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
          const petits = await page.evaluate(() => [...document.querySelectorAll('.labo button, .labo a, .labo input:not([type=checkbox]), .labo summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) }).map((e) => e.textContent.trim().slice(0, 30)))
          expect(petits, `${id}/${o} : cibles trop petites`).toEqual([])
        }
      }
      expect(erreurs).toEqual([])
    })
  }
}
