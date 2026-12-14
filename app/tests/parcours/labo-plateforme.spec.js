import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { installerLaboTest, LABO_TEST, DONNEES_TEST } from './labo-fixture.js'

// Plateforme des Labos : Labo léger automatique de chaque chapitre, modules génériques « classer », « cas » et « calcul »
// (sur un Labo de test, hors registre de production), onglets pilotés par les données, accès Premium, 360 px, clair/sombre, clavier.
const CHAPITRE = './#/subject/droit/theme/droit-t5/chapter/0'
const AUTO = './#/labo/auto/droit-t5/0'
const xpAffiche = (page) => page.locator('[data-labo-niveau]').innerText().then((t) => Number(/(\d+) XP/.exec(t)[1]))
// Onglets des exercices (le parcours et la banque « À revoir » sont à part).
const onglets = async (page) => { await page.locator('[role="tab"]:not([data-onglet="parcours"]):not([data-onglet="erreurs"])').first().waitFor(); return page.getByRole('tab').evaluateAll((l) => l.map((e) => e.dataset.onglet).filter((o) => o !== 'parcours' && o !== 'erreurs')) }
const lancerQcm = async (page) => { await page.locator('[data-qcm-debut], [data-qcm-compteur]').first().waitFor(); if (await page.locator('[data-choix-nombre]').count()) await page.locator('[data-nb="10"], [data-nb="toutes"]').first().click() }

test.describe('Labo léger automatique', () => {
  test('Premium : la carte « Labo du chapitre » est dans l’onglet Exercices d’un chapitre hors Gestion-Finance et ouvre le Labo', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(CHAPITRE); await attendreAccueil(page)
    await page.getByRole('button', { name: /Exercices/ }).first().click()
    const carte = page.locator('[data-labo-carte-type="auto"]')
    await expect(carte).toBeVisible()
    await expect(carte).toContainText('Labo du chapitre')
    await carte.click()
    await expect(page).toHaveURL(/#\/labo\/auto\/droit-t5\/0\/[a-z-]+$/)
    await expect(page.locator('[data-labo]')).toHaveAttribute('data-labo-auto', '')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Labo du chapitre')
    const tous = await onglets(page)
    expect(tous.length).toBeGreaterThanOrEqual(1)
    expect(tous).not.toContain('escalier')
    expect(tous).not.toContain('calcul')
    // titre générique (pas de métier de la comptabilité en droit)
    await expect(page.locator('[data-labo-niveau]')).toContainText('Débutant')
    // la fiche de cours ramène au chapitre
    await page.locator('[data-labo-cours="principal"]').click()
    await expect(page).toHaveURL(/#\/subject\/droit\/theme\/droit-t5\/chapter\/0$/)
    expect(erreurs).toEqual([])
  })

  test('adresse sans onglet : premier onglet ; chapitre ou thème inconnu : page introuvable', async ({ page }) => {
    await preparer(page)
    await page.goto(AUTO); await attendreAccueil(page)
    await expect(page).toHaveURL(/#\/labo\/auto\/droit-t5\/0\/[a-z-]+$/)
    await expect(page.locator('[data-labo]')).toBeVisible()
    await page.goto(`${AUTO}/escalier`)
    await expect(page).toHaveURL(/#\/labo\/auto\/droit-t5\/0\/[a-z-]+$/) // onglet absent : repli sur le premier
    await expect(page.locator('[data-labo]')).toBeVisible()
    await page.goto('./#/labo/auto/droit-t5/999/qcm')
    await expect(page.locator('[data-labo]')).toHaveCount(0)
    await page.goto('./#/labo/auto/theme-inconnu/0/qcm')
    await expect(page.locator('[data-labo]')).toHaveCount(0)
    await page.goto('./#/labo/auto/droit-t5/abc')
    await expect(page.locator('[data-labo]')).toHaveCount(0)
  })

  test('les modules viennent du chapitre : flashcards, QCM sans indice inventé, vrai/faux, +XP et titres génériques', async ({ page }) => {
    test.setTimeout(120000)
    const erreurs = await preparer(page)
    await page.goto(AUTO); await attendreAccueil(page)
    const tous = await onglets(page)
    expect(tous).toEqual(expect.arrayContaining(['flashcards', 'qcm']))
    await page.locator('[data-onglet="flashcards"]').click()
    await expect(page.locator('[data-flash-compteur]')).toContainText(/Carte 1 sur \d+/)
    await page.locator('[data-flash-carte]').click()
    await expect(page.locator('[data-flash-carte]')).toContainText('Réponse')
    expect(await xpAffiche(page)).toBe(2)
    await page.locator('[data-onglet="qcm"]').click()
    await lancerQcm(page)
    await expect(page.locator('[data-qcm-compteur]')).toContainText(/Question 1 sur \d+/)
    await expect(page.locator('[data-indice]')).toHaveCount(0) // le contenu du chapitre n'a pas d'indice : rien d'inventé
    await page.locator('[data-choix="bonne"]').click()
    await expect(page.locator('[data-explication]')).toContainText('Bien joué')
    expect(await xpAffiche(page)).toBe(12)
    expect(erreurs).toEqual([])
  })

  test('compte gratuit : verrou Premium sur la page et ligne vers les offres dans le chapitre', async ({ page }) => {
    const erreurs = await preparer(page, etatEleve(), { abonnement: null })
    await page.goto(`${AUTO}/qcm`); await attendreAccueil(page)
    await expect(page.getByRole('heading', { name: 'Réservé aux abonnés' })).toBeVisible()
    await expect(page.locator('[data-labo]')).toHaveCount(0)
    await page.goto(CHAPITRE); await attendreAccueil(page)
    await page.getByRole('button', { name: /Exercices/ }).first().click()
    await expect(page.locator('[data-labo-carte]')).toHaveCount(0)
    const ligne = page.getByRole('link', { name: /Labo du chapitre/ })
    await expect(ligne).toBeVisible()
    await ligne.click()
    await expect(page).toHaveURL(/#\/offres$/)
    expect(erreurs).toEqual([])
  })

  test('un chapitre de Gestion-Finance qui a un Labo riche garde la carte riche', async ({ page }) => {
    await preparer(page)
    await page.goto('./#/subject/gestion-finance/theme/gf-t2/chapter/8'); await attendreAccueil(page)
    await page.getByRole('button', { name: /Exercices/ }).first().click()
    await expect(page.locator('[data-labo-carte="gf-sig-caf"]')).toBeVisible()
    await expect(page.locator('[data-labo-carte-type="auto"]')).toHaveCount(0)
  })

  for (const theme of ['light', 'dark']) {
    test(`360 px, sans erreur console, sans défilement horizontal, contraste AA (axe), cibles de 44 px : ${theme}`, async ({ page }) => {
      test.setTimeout(150000)
      const erreurs = await preparer(page, etatEleve({ theme }))
      await page.setViewportSize({ width: 360, height: 740 })
      await page.goto(AUTO); await attendreAccueil(page)
      for (const o of await onglets(page)) {
        await page.goto(`${AUTO}/${o}`); await attendreAccueil(page)
        await expect(page.locator('#labo-panneau h2, #labo-panneau [data-qcm-fin]').first()).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${o} : défilement horizontal`).toBe(true)
        await expect(page.locator('.labo-toast')).toHaveCount(0) // pas d'XP en train d'apparaître (fondu) pendant la mesure
        const resultat = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()
        expect(resultat.violations.map((v) => `${o} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`), o).toEqual([])
        const petits = await page.evaluate(() => [...document.querySelectorAll('.labo button, .labo a, .labo input:not([type=checkbox]), .labo summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) }).map((e) => e.textContent.trim().slice(0, 30)))
        expect(petits, `${o} : cibles trop petites`).toEqual([])
      }
      expect(erreurs).toEqual([])
    })
  }
})

test.describe('Labo riche de test : modules génériques', () => {
  test.beforeEach(async ({ page }) => { await installerLaboTest(page) })

  test('les onglets viennent des données : pas d’escalier, parcours par défaut, onglet non déclaré refusé', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(LABO_TEST); await attendreAccueil(page)
    await expect(page).toHaveURL(/#\/labo\/fixture-labo\/parcours$/)
    expect(await onglets(page)).toEqual(['flashcards', 'qcm', 'vrai-faux', 'classer', 'cas', 'calcul'])
    // Le parcours propose les modules dans l'ordre pédagogique, et « Continuer » mène au premier.
    await expect(page.locator('[data-parcours-etape]')).toHaveCount(6)
    expect(await page.locator('[data-parcours-etape]').evaluateAll((l) => l.map((e) => e.dataset.parcoursEtape))).toEqual(['flashcards', 'qcm', 'vraiFaux', 'classer', 'cas', 'calcul'])
    await expect(page.locator('[data-continuer]')).toHaveAttribute('data-continuer', 'flashcards')
    await page.goto(`${LABO_TEST}/escalier`)
    await expect(page).toHaveURL(/#\/labo\/fixture-labo\/parcours$/)
    await page.goto(`${LABO_TEST}/plus-moins`)
    await expect(page).toHaveURL(/#\/labo\/fixture-labo\/parcours$/)
    await expect(page.locator('[data-labo-niveau]')).toContainText('Débutant') // matière droit : titres génériques
    await page.locator('[data-labo-badges] summary').click()
    await expect(page.locator('[data-labo-badges]')).toContainText('Tout bien rangé')
    await expect(page.locator('[data-labo-badges]')).toContainText('Cas résolu')
    await expect(page.locator('[data-labo-badges] summary')).toContainText('0 sur 5')
    expect(erreurs).toEqual([])
  })

  test('classer : vérification bloquée tant que tout n’est pas rangé, vert/rouge, X sur Y, XP et badge une seule fois', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(`${LABO_TEST}/classer`); await attendreAccueil(page)
    const c1 = DONNEES_TEST.classer[0]
    const categorieDe = Object.fromEntries(c1.elements.map((e) => [e.texte, e.categorie]))
    await expect(page.locator('[data-classer-compteur]')).toContainText('Exercice 1 sur 2')
    await expect(page.locator('[data-verifier]')).toBeDisabled()
    const lignes = page.locator('[data-element]')
    await expect(lignes).toHaveCount(4)
    // rangement complet et juste
    for (let i = 0; i < 4; i++) {
      const ligne = lignes.nth(i)
      const texte = await ligne.locator('p').first().innerText()
      await ligne.locator(`[data-categorie="${categorieDe[texte]}"]`).click()
      await expect(ligne.locator(`[data-categorie="${categorieDe[texte]}"]`)).toHaveAttribute('aria-pressed', 'true')
    }
    await expect(page.locator('[data-verifier]')).toBeEnabled()
    await page.locator('[data-verifier]').click()
    await expect(page.locator('[data-classer-fin]')).toContainText('4 sur 4 bien rangés')
    await expect(page.locator('.labo-classer-element.labo-juste')).toHaveCount(4)
    await expect(page.locator('[data-resultat-element]').first()).toContainText('Bien rangé')
    expect(await xpAffiche(page)).toBe(4 * 2 + 5)
    await expect(page.locator('[data-labo-toasts], .labo-toasts')).toContainText('Badge obtenu : Tout bien rangé')
    // recommencer avec une erreur : rouge, bonne catégorie indiquée, pas de nouvel XP
    await page.locator('[data-recommencer]').click()
    for (let i = 0; i < 4; i++) {
      const ligne = lignes.nth(i)
      const texte = await ligne.locator('p').first().innerText()
      const autre = c1.categories.find((c) => c.id !== categorieDe[texte]).id
      await ligne.locator(`[data-categorie="${i === 0 ? autre : categorieDe[texte]}"]`).click()
    }
    await page.locator('[data-verifier]').click()
    await expect(page.locator('[data-classer-fin]')).toContainText('3 sur 4 bien rangés')
    await expect(page.locator('.labo-classer-element.labo-faux')).toHaveCount(1)
    await expect(page.locator('.labo-classer-element.labo-faux [data-resultat-element]')).toContainText('C’était :')
    expect(await xpAffiche(page)).toBe(13)
    // exercice suivant : trois catégories
    await page.locator('[data-suivant]').click()
    await expect(page.locator('[data-classer-compteur]')).toContainText('Exercice 2 sur 2')
    await expect(page.locator('[data-element]').first().locator('[data-categorie]')).toHaveCount(3)
    expect(erreurs).toEqual([])
  })

  test('classer : au clavier seul', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(`${LABO_TEST}/classer`); await attendreAccueil(page)
    const premier = page.locator('[data-element]').first().locator('[data-categorie]').first()
    await premier.focus()
    await page.keyboard.press('Enter')
    await expect(premier).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Space')
    await expect(premier).toHaveAttribute('aria-pressed', 'true')
    expect(erreurs).toEqual([])
  })

  test('cas : contexte, étapes à choix unique, correction par étape, score final, XP et badge', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(`${LABO_TEST}/cas`); await attendreAccueil(page)
    await expect(page.locator('[data-cas-contexte]')).toContainText('Inès achète un vélo')
    await expect(page.locator('[data-cas-etape]')).toContainText('Étape 1 sur 3 : Qualifier les faits')
    // sans faute
    for (let k = 1; k <= 3; k++) {
      await expect(page.locator('[data-cas-etape]')).toContainText(`Étape ${k} sur 3`)
      await page.locator('[data-choix="bonne"]').click()
      await expect(page.locator('[data-explication]')).toContainText('Bien joué')
      await expect(page.locator('[data-suite]')).toBeFocused()
      await page.locator('[data-suite]').click()
    }
    await expect(page.locator('[data-cas-fin]')).toContainText('3 étapes réussies sur 3')
    await expect.poll(() => xpAffiche(page)).toBe(3 * 6 + 10) // le bonus est ajouté juste après l'affichage du score
    await expect(page.locator('.labo-toasts')).toContainText('Badge obtenu : Cas résolu')
    // cas suivant avec une erreur : « À revoir »
    await page.locator('[data-suivant]').click()
    await expect(page.locator('[data-cas-compteur]')).toContainText('Cas 2 sur 2')
    await page.locator('[data-choix="mauvaise"]').first().click()
    await expect(page.locator('[data-explication]')).toContainText('Pas tout à fait')
    await page.locator('[data-suite]').click()
    await page.locator('[data-choix="bonne"]').click()
    await page.locator('[data-suite]').click()
    await expect(page.locator('[data-cas-fin]')).toContainText('1 étape réussie sur 2')
    await expect(page.locator('[data-cas-fin]')).toContainText('À revoir')
    await page.locator('[data-rejouer]').click()
    await expect(page.locator('[data-cas-etape]')).toContainText('Étape 1 sur 2')
    expect(erreurs).toEqual([])
  })

  test('calcul générique : données de l’énoncé, indice, erreur classique, tolérance, commentaire final', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(`${LABO_TEST}/calcul`); await attendreAccueil(page)
    await expect(page.locator('[data-entreprise]')).toContainText('Facture de test')
    await expect(page.locator('[data-compte]')).toHaveCount(0)
    const ligneHt = page.locator('[data-contexte] tr').filter({ hasText: 'Prix hors taxes' })
    const ht = Number((await ligneHt.locator('td').innerText()).replace(/[^\d]/g, ''))
    expect(ht).toBeGreaterThanOrEqual(100)
    const tva = ht * 0.2
    const saisir = async (id, valeur) => { await page.locator(`#calc-${id}`).fill(String(valeur)); await page.locator(`[data-ligne="${id}"] button[type="submit"]`).click() }
    // erreur classique
    await saisir('tva', ht)
    await expect(page.locator('[data-ligne="tva"] [data-message]')).toContainText('Tu as recopié le prix HT.')
    await page.locator('[data-ligne="tva"] [data-indice]').click()
    await expect(page.locator('[data-ligne="tva"] [data-indice-texte]')).toContainText(`${ht} × 20 % = ${tva} €`)
    await saisir('tva', tva + 1) // ±1 €
    await expect(page.locator('[data-ligne="tva"] [data-message]')).toContainText('Juste')
    await saisir('ttc', ht + tva)
    await expect(page.locator('[data-ligne="ttc"] [data-message]')).toContainText('Juste')
    // ligne sans unité : tolérance propre (±0,001), virgule décimale
    await saisir('coef', '1,25')
    await expect(page.locator('[data-ligne="coef"] [data-message]')).toContainText('Ce n’est pas la bonne valeur')
    await saisir('coef', '1,2')
    await expect(page.locator('[data-calcul-avancement]')).toContainText('3 calculs terminés sur 3')
    // commentaire final : 2 phrases justes sur 3
    const analyse = page.locator('[data-analyse]')
    await expect(analyse).toContainText('Choisis les 2 phrases justes sur cette facture')
    await analyse.locator('[data-phrase="a"]').check()
    await analyse.locator('[data-phrase="b"]').check()
    await expect(analyse.locator('[data-phrase="c"]')).toBeDisabled()
    await analyse.locator('[data-valider-analyse]').click()
    await expect(analyse).toContainText('2 sur 2 phrases justes')
    await expect(analyse).toContainText('Analyse modèle')
    await expect(page.locator('[data-nouvelle-entreprise]')).toContainText('Nouvelles données')
    expect(erreurs).toEqual([])
  })

  test('flashcards, QCM et vrai/faux du Labo riche : indice présent, mêmes règles que le Labo de Gestion-Finance', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(`${LABO_TEST}/qcm`); await attendreAccueil(page)
    await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 1 sur 8')
    await page.locator('[data-indice]').click()
    await expect(page.locator('[data-indice-texte]')).toContainText('Pense à la notion')
    await page.locator('[data-choix="bonne"]').click()
    expect(await xpAffiche(page)).toBe(5)
    await page.goto(`${LABO_TEST}/vrai-faux`)
    await expect(page.locator('[data-vf-start]')).toBeVisible()
    expect(erreurs).toEqual([])
  })

  for (const theme of ['light', 'dark']) {
    test(`360 px, sans erreur console, sans défilement horizontal, contraste AA (axe), cibles de 44 px, tous les onglets : ${theme}`, async ({ page }) => {
      test.setTimeout(150000)
      const erreurs = await preparer(page, etatEleve({ theme }))
      await page.setViewportSize({ width: 360, height: 740 })
      for (const o of ['flashcards', 'qcm', 'vrai-faux', 'classer', 'cas', 'calcul']) {
        await page.goto(`${LABO_TEST}/${o}`); await attendreAccueil(page)
        await expect(page.locator('#labo-panneau h2, #labo-panneau [data-qcm-fin]').first()).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${o} : défilement horizontal`).toBe(true)
        // un état « corrigé » pour le contraste des vert/rouge
        if (o === 'classer') { for (const l of await page.locator('[data-element]').all()) await l.locator('[data-categorie]').first().click(); await page.locator('[data-verifier]').click() }
        if (o === 'cas') { await page.locator('[data-choix="mauvaise"]').first().click() }
        if (o === 'qcm') { await page.locator('[data-choix="mauvaise"]').first().click() }
        await page.waitForTimeout(3200) // laisse disparaître les messages d'XP (fondu) avant la mesure de contraste
        await expect(page.locator('.labo-toast')).toHaveCount(0)
        const resultat = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()
        expect(resultat.violations.map((v) => `${o} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`), o).toEqual([])
        const petits = await page.evaluate(() => [...document.querySelectorAll('.labo button, .labo a, .labo input:not([type=checkbox]), .labo summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) }).map((e) => e.textContent.trim().slice(0, 30)))
        expect(petits, `${o} : cibles trop petites`).toEqual([])
      }
      expect(erreurs).toEqual([])
    })
  }

  test('clavier : flèches entre les onglets du Labo de test (parcours compris)', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.goto(LABO_TEST); await attendreAccueil(page)
    await page.locator('[data-onglet="parcours"]').focus()
    for (const [touche, attendu] of [['ArrowRight', 'flashcards'], ['ArrowRight', 'qcm'], ['ArrowRight', 'vrai-faux'], ['ArrowRight', 'classer'], ['ArrowRight', 'cas'], ['ArrowRight', 'calcul'], ['ArrowRight', 'parcours'], ['End', 'calcul'], ['Home', 'parcours'], ['ArrowLeft', 'calcul']]) {
      await page.keyboard.press(touche)
      await expect(page).toHaveURL(new RegExp(`#/labo/fixture-labo/${attendu}$`))
      await expect(page.locator(`[data-onglet="${attendu}"]`)).toBeFocused()
    }
    expect(erreurs).toEqual([])
  })

  test('stockage bloqué (celui du Labo) : le Labo de test fonctionne sans erreur', async ({ page }) => {
    const erreurs = await preparer(page)
    await page.addInitScript(() => {
      const lire = Storage.prototype.getItem
      const ecrire = Storage.prototype.setItem
      Storage.prototype.getItem = function (k) { if (String(k).startsWith('stmg_labo')) throw new DOMException('bloqué', 'SecurityError'); return lire.call(this, k) }
      Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('stmg_labo')) throw new DOMException('bloqué', 'SecurityError'); return ecrire.call(this, k, v) }
    })
    await page.goto(`${LABO_TEST}/cas`); await attendreAccueil(page)
    await page.locator('[data-choix="bonne"]').click()
    await expect(page.getByText('+6 XP')).toBeVisible()
    expect(await xpAffiche(page)).toBe(6)
    for (const o of ['flashcards', 'classer', 'calcul']) {
      await page.locator(`[data-onglet="${o}"]`).click()
      await expect(page.locator('#labo-panneau h2').first()).toBeVisible()
    }
    expect(erreurs).toEqual([])
  })
})
