import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { JEUX } from '../../src/data/jeuMaths.js'
import { CHAPITRES } from '../../src/data/jeuChapitres.js'

// Jeu de maths : une entreprise qui grandit. Un seul geste par scène, de l'argent virtuel, des fiches d'aide puis de révision.
const caisse = (page) => page.locator('.jm-caisse')
const lireCaisse = async (page) => Number((await caisse(page).innerText()).replace(/\D/g, ''))

async function jouerScene(page, scene) {
  if (scene.type === 'dialogue') {
    await page.locator('.jm-dialogue').click()
  } else if (scene.type === 'choix') {
    const bonne = scene.cartes.findIndex((c) => c.ok)
    await page.locator('.jm-carte').nth(bonne).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  } else if (scene.type === 'curseur') {
    await page.locator('input[type=range]').fill(String(scene.reponse))
    await page.getByRole('button', { name: 'Valider' }).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  } else {
    await page.getByLabel(/Ta réponse/).fill(String(scene.reponse).replace('.', ','))
    await page.getByRole('button', { name: 'Valider' }).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  }
}

const attendreCalme = (page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity))
const audit = async (page) => expect((await new AxeBuilder({ page }).include('.jm').withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([])

for (const theme of ['light', 'dark']) {
  test(`jeu de maths : une partie complète, de la création au métier, au badge et à la fiche de révision (${theme})`, async ({ page }) => {
    test.setTimeout(120000)
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.goto('./')
    await attendreAccueil(page)
    // le jeu est imposé : le chapitre de maths ouvre directement la mission
    await page.goto('./#/subject/maths/theme/math-c1')
    // création de l'entreprise
    await page.getByLabel('Nom de ta boutique').fill('MiamBox')
    await page.getByRole('button', { name: /C’est parti/ }).click()
    await expect(page.locator('.jm-entete')).toContainText('MiamBox')
    // épisode puis carte du métier
    await expect(page.getByText(/Problème : /)).toBeVisible()
    await attendreCalme(page)
    await audit(page)
    await page.getByRole('button', { name: /Continuer/ }).click()
    await expect(page.getByRole('heading', { name: /Comptable · Karim/ })).toBeVisible()
    await expect(page.getByText('Pourquoi c’est crucial')).toBeVisible()
    await attendreCalme(page)
    await audit(page)
    await page.getByRole('button', { name: /Rencontrer Karim/ }).click()
    const depart = await lireCaisse(page)
    await expect(page.locator('.jm-dialogue')).toBeVisible()
    await attendreCalme(page)
    await audit(page)
    for (const scene of JEUX['math-c1'].scenes) await jouerScene(page, scene)
    await expect(page.getByRole('heading', { name: 'Mission réussie !' })).toBeVisible()
    await expect(page.getByText(/Badge obtenu : « Comptable confirmé »/)).toBeVisible()
    expect(await lireCaisse(page)).toBe(depart + JEUX['math-c1'].scenes.reduce((a, sc) => a + (sc.gain || 0), 0))
    await page.getByRole('button', { name: /fiche de révision/ }).click()
    await expect(page.getByRole('heading', { name: /fiche de révision/ })).toBeVisible()
    await expect(page.getByText('Le métier du chapitre')).toBeVisible()
    await attendreCalme(page)
    await audit(page)
    expect(erreurs).toEqual([])
  })
}

// Chaque chapitre de maths a sa mission, son métier, son badge : on les joue toutes (réponses justes) sans erreur.
for (const tid of Object.keys(JEUX)) {
  test(`jeu de maths : la mission ${tid} se joue jusqu’au badge`, async ({ page }) => {
    test.setTimeout(120000)
    const m = JEUX[tid]
    const erreurs = await preparer(page, etatEleve())
    await page.goto('./')
    await attendreAccueil(page)
    await page.goto(`./#/jeu-maths/${tid}`)
    await page.getByLabel('Nom de ta boutique').fill('MiamBox')
    await page.getByRole('button', { name: /C’est parti/ }).click()
    await page.getByRole('button', { name: /Continuer/ }).click()
    await expect(page.getByRole('heading', { name: new RegExp(`${m.metier.poste} · `) })).toBeVisible()
    await attendreCalme(page)
    await audit(page)
    await page.getByRole('button', { name: /Rencontrer/ }).click()
    for (const scene of m.scenes) await jouerScene(page, scene)
    await expect(page.getByRole('heading', { name: 'Mission réussie !' })).toBeVisible()
    await expect(page.getByText(new RegExp(`Badge obtenu : « ${m.metier.badge.nom}`))).toBeVisible()
    await attendreCalme(page)
    await audit(page)
    expect(erreurs).toEqual([])
  })
}

test('jeu de maths : une mauvaise réponse donne un indice et la fiche d’aide, pas de gain', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto('./#/jeu-maths/math-c1')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await page.getByRole('button', { name: /Continuer/ }).click()
  await page.getByRole('button', { name: /Rencontrer Karim/ }).click()
  await page.locator('.jm-dialogue').click() // Léa
  await page.locator('.jm-dialogue').click() // Karim
  const avant = await lireCaisse(page)
  await page.getByLabel(/Ta réponse/).fill('12')
  await page.getByRole('button', { name: 'Valider' }).click()
  await expect(page.getByText('essaie encore')).toBeVisible()
  expect(await lireCaisse(page)).toBe(avant)
  await page.getByRole('button', { name: 'Voir la fiche d’aide' }).click()
  await expect(page.getByRole('dialog', { name: 'Fiche d’aide' })).toContainText('Taux d’évolution')
  await page.getByRole('button', { name: 'Fermer' }).click()
  // le calcul s'écrit directement, la bonne réponse rapporte la moitié du gain au 2e essai
  await page.getByLabel(/Ta réponse/).fill('(92000-80000)/80000*100')
  await expect(page.locator('.jm-calcul')).toContainText('= 15')
  await page.getByRole('button', { name: 'Valider' }).click()
  await expect(page.getByText(/Bien joué/)).toBeVisible()
  expect(await lireCaisse(page)).toBe(avant + 150)
  expect(erreurs).toEqual([])
})

test('jeu de maths : épisode suivant, défi de 3 minutes, carte « Mon entreprise »', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto('./#/jeu-maths/math-c1')
  await page.getByLabel('Nom de ta boutique').fill('MiamBox')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await expect(page.getByText(/Problème : /)).toBeVisible()
  await page.getByRole('button', { name: /Continuer/ }).click()
  await page.getByRole('button', { name: /Rencontrer/ }).click()
  for (const scene of JEUX['math-c1'].scenes) await jouerScene(page, scene)
  await expect(page.getByRole('heading', { name: 'Mission réussie !' })).toBeVisible()
  await expect(page.getByText(/Autre problème à résoudre/)).toBeVisible()
  // défi de 3 minutes : 5 questions, chaque bonne réponse rapporte 100 €
  await page.getByRole('button', { name: /Défi 3 minutes/ }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  for (let k = 0; k < 5; k++) {
    if (await page.locator('input[type=range]').count()) {
      await page.locator('input[type=range]').fill(String(await page.locator('input[type=range]').getAttribute('min')))
      await page.getByRole('button', { name: 'Valider' }).click()
      if (await page.getByRole('button', { name: 'Valider' }).count()) await page.getByRole('button', { name: 'Valider' }).click()
      await page.getByRole('button', { name: /Suite/ }).click()
    } else if (await page.locator('.jm-carte').count()) {
      await page.locator('.jm-carte').first().click()
      await page.getByRole('button', { name: /Suite/ }).click()
    } else {
      await page.getByLabel(/Ta réponse/).fill('0')
      await page.getByRole('button', { name: 'Valider' }).click()
      await page.getByLabel(/Ta réponse/).fill('1')
      await page.getByRole('button', { name: 'Valider' }).click()
      await page.getByRole('button', { name: /Suite/ }).click()
    }
  }
  await expect(page.getByRole('heading', { name: /Défi terminé/ })).toBeVisible()
  await page.getByRole('button', { name: /Retour au bilan/ }).click()
  // carte de l'entreprise
  await page.goto('./#/jeu-maths')
  await expect(page.getByRole('heading', { name: 'Mon entreprise' })).toBeVisible()
  await expect(page.getByText(/1 problème résolu sur 7/)).toBeVisible()
  await attendreCalme(page)
  await audit(page)
  expect(erreurs).toEqual([])
})

test('jeu de maths : imposé à l’élève (matière et chapitre), le cours reste ouvert avec ?cours pour les profs', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./')
  await attendreAccueil(page)
  // la matière ouvre la liste des problèmes de l'entreprise (après le nom de la boutique), l'élève choisit son chapitre
  await page.goto('./#/subject/maths')
  await page.getByLabel('Nom de ta boutique').fill('MiamBox')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await expect(page.getByRole('heading', { name: 'Mon entreprise' })).toBeVisible()
  await expect(page.locator('[data-theme-resume]')).toHaveCount(7)
  await expect(page.locator('[data-theme-resume="math-c4"]')).toContainText('Chapitre 4')
  await expect(page.locator('[data-theme-resume="math-c4"]')).toContainText('Problème :')
  await expect(page.locator('[data-theme-resume="math-c4"]')).toContainText('Statistiques à deux variables')
  // on déplie un thème : ses chapitres s'affichent, chacun avec son problème, et on choisit celui qu'on veut
  await page.locator('[data-theme-resume="math-c4"]').click()
  await expect(page.locator('[data-chapitre^="math-c4::"]')).toHaveCount(CHAPITRES['math-c4'].length)
  await attendreCalme(page)
  await audit(page)
  // l'ancienne page du thème (cours, exercices…) reste accessible
  await page.locator('[data-cours="math-c4"]').click()
  await expect(page).toHaveURL(/subject\/maths\/theme\/math-c4/)
  await expect(page.locator('main')).toContainText('Statistiques à deux variables')
  await page.goBack()
  await page.locator('[data-theme-resume="math-c4"]').click()
  await page.locator('[data-chapitre="math-c4::2"]').click()
  await expect(page.getByText(CHAPITRES['math-c4'][2].probleme)).toBeVisible()
  await expect(page.getByRole('button', { name: /Rencontrer/ })).toBeVisible()
  await page.goto('./#/subject/maths')
  await expect(page.locator('[data-theme-resume]')).toHaveCount(7) // une fois la boutique nommée, on arrive directement à la liste
  await page.goto('./#/subject/maths/theme/math-c2') // un chapitre précis ouvre directement sa mission
  await expect(page.getByRole('button', { name: /Continuer/ })).toBeVisible()
  await page.goto('./#/subject/maths/theme/math-c2?cours=1')
  await expect(page.locator('[data-jeu-maths-entree]')).toContainText('Responsable logistique')
  expect(erreurs).toEqual([])
})

// Jouer les chapitres un par un : chaque chapitre est une tranche de la mission, le badge arrive quand tous sont faits.
test('jeu de maths : on choisit ses chapitres un par un, le badge arrive au dernier', async ({ page }) => {
  test.setTimeout(150000)
  const tid = 'p1-math-c3'
  const erreurs = await preparer(page, etatEleve({ track: { level: 'premiere-stmg' } }))
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto(`./#/jeu-maths/${tid}/0`)
  await page.getByLabel('Nom de ta boutique').fill('MiamBox')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  const parties = CHAPITRES[tid]
  for (const [k, p] of parties.entries()) {
    if (k > 0) await page.getByRole('link', { name: /Chapitre suivant/ }).click()
    await expect(page.getByText(p.probleme)).toBeVisible()
    await page.getByRole('button', { name: /Rencontrer/ }).click()
    for (const scene of (p.scenes || JEUX[tid].scenes.slice(p.debut, p.fin))) await jouerScene(page, scene)
    await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
    if (k < parties.length - 1) await expect(page.getByText(/Chapitre suivant :/)).toBeVisible()
  }
  await expect(page.getByText(new RegExp(`Badge obtenu : « ${JEUX[tid].metier.badge.nom}`))).toBeVisible()
  await page.goto('./#/jeu-maths')
  await expect(page.locator('[data-theme-resume]')).toHaveCount(7)
  expect(erreurs).toEqual([])
})

// Chapitre complet : 10 questions, une erreur volontaire, puis « Revoir certaines notions », série à chiffres tirés au hasard et fiche d'exercices.
test('jeu de maths : revoir des notions après un chapitre, séries à chiffres au hasard, fiche d’exercices', async ({ page }) => {
  test.setTimeout(150000)
  const tid = 'math-c3'
  const idx = CHAPITRES[tid].findIndex((c) => c.scenes)
  const chap = CHAPITRES[tid][idx]
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto(`./#/jeu-maths/${tid}/${idx}`)
  await page.getByLabel('Nom de ta boutique').fill('MiamBox')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await page.getByRole('button', { name: /Rencontrer/ }).click()
  let rate = false
  for (const scene of chap.scenes) {
    if (!rate && scene.type === 'saisie') {
      rate = true
      for (let essai = 0; essai < 2; essai++) { await page.getByLabel(/Ta réponse/).fill('12345'); await page.getByRole('button', { name: 'Valider' }).click() }
      await page.getByRole('button', { name: /Suite/ }).click()
    } else await jouerScene(page, scene)
  }
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  await page.locator('[data-revoir]').click()
  await expect(page.getByRole('heading', { name: 'Qu’est-ce que tu veux revoir ?' })).toBeVisible()
  await expect(page.getByText('· à revoir')).toBeVisible() // la notion de la question manquée est déjà cochée
  await attendreCalme(page)
  await audit(page)
  await page.locator('[data-lancer-serie]').click()
  await expect(page.locator('[data-jeu-serie]')).toBeVisible()
  const premiere = await page.locator('.jm-question').first().innerText()
  for (let q = 0; q < 9; q++) {
    if (!(await page.locator('[data-jeu-serie]').count())) break
    await page.getByLabel(/Ta réponse/).fill('0')
    await page.getByRole('button', { name: 'Valider' }).click()
    if (await page.getByRole('button', { name: 'Valider' }).count()) await page.getByRole('button', { name: 'Valider' }).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  }
  await expect(page.getByRole('heading', { name: /Entraînement : \d+ sur \d+/ })).toBeVisible()
  await page.locator('[data-encore]').click()
  await expect(page.locator('[data-jeu-serie]')).toBeVisible()
  void premiere
  // fiche d'exercices imprimable avec corrigé
  await page.goto(`./#/jeu-maths/${tid}/${idx}/fiche`)
  await expect(page.getByRole('heading', { name: chap.titre })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Corrigé' })).toBeVisible()
  await expect(page.locator('[data-imprimer]')).toBeVisible()
  expect(await page.locator('.jm-fiche-exo').count()).toBe(chap.exercices.length * 2)
  await attendreCalme(page)
  await audit(page)
  expect(erreurs).toEqual([])
})
