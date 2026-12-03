import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { JEUX } from '../../src/data/jeuMaths.js'
import { CHAPITRES } from '../../src/data/jeuChapitres.js'
import { instancier, primeNotion, OBJECTIF_NOTION as OBJECTIF } from '../../src/data/jeuModeles.js'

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

// Avec Math.random figé à 0, le premier modèle de chaque notion donne toujours la même question : on connaît la réponse.
const reponsesModeles = (chap, perso) => Object.fromEntries(chap.notions.flatMap((n) => n.modeles).map((m) => { const q = instancier(m, perso, () => 0); return q ? [q.question, q.reponse] : null }).filter(Boolean))
async function validerNotions(page, chap, perso) {
  const connues = reponsesModeles(chap, perso)
  await page.locator('[data-valider]').click()
  for (let essai = 0; essai < 60; essai++) {
    if (await page.getByRole('heading', { name: 'Chapitre validé !' }).count()) return
    const question = (await page.locator('.jm-question').first().innerText()).trim()
    expect(connues[question], `réponse connue pour : ${question}`).not.toBeUndefined()
    await page.getByLabel(/Ta réponse/).fill(String(connues[question]).replace('.', ','))
    await page.getByRole('button', { name: 'Valider' }).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  }
  throw new Error('validation trop longue')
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

// Jouer les chapitres un par un : chaque chapitre est une tranche de la mission ; l'argent arrive quand les notions sont validées (6 bonnes réponses),
// et le badge du métier quand tous les chapitres sont validés.
test('jeu de maths : on choisit ses chapitres un par un, on valide les notions, le badge arrive au dernier', async ({ page }) => {
  test.setTimeout(240000)
  const tid = 'p1-math-c3'
  await page.addInitScript(() => { Math.random = () => 0 })
  const erreurs = await preparer(page, etatEleve({ track: { level: 'premiere-stmg' } }))
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto(`./#/jeu-maths/${tid}/0`)
  await page.getByLabel('Nom de ta boutique').fill('MiamBox')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  const parties = CHAPITRES[tid]
  const perso = JEUX[tid].metier.perso
  for (const [k, p] of parties.entries()) {
    if (k > 0 && !(await page.getByText(p.probleme).count())) await page.getByRole('link', { name: /Chapitre suivant/ }).click()
    await expect(page.getByText(p.probleme)).toBeVisible()
    if (k === 0) await page.getByRole('button', { name: /Rencontrer/ }).click() // la fiche du métier n'apparaît qu'à la première visite du thème
    const avant = await lireCaisse(page)
    for (const scene of (p.scenes || JEUX[tid].scenes.slice(p.debut, p.fin))) await jouerScene(page, scene)
    await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
    if (p.notions?.length) {
      const primes = p.notions.reduce((a, n) => a + primeNotion(p, n), 0)
      expect(await lireCaisse(page) - avant, 'pas d’argent par question : seulement des primes de notions déjà validées').toBeLessThan(primes)
      await expect(page.locator('[data-notions-bilan]')).toBeVisible()
      await validerNotions(page, p, perso)
      expect(await lireCaisse(page) - avant, 'toutes les primes de notions sont versées, une seule fois').toBe(primes)
      if (k < parties.length - 1) await page.getByRole('link', { name: /Chapitre suivant/ }).click()
      else await page.getByRole('button', { name: /Retour au bilan/ }).click()
    } else if (k < parties.length - 1) await expect(page.getByText(/Chapitre suivant :/)).toBeVisible()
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

// Une fois la situation jouée, on ne refait pas les conversations : juste les exercices, sans le personnage.
test('jeu de maths : en rejouant un chapitre, seulement les exercices (pas de conversation)', async ({ page }) => {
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
  await expect(page.locator('.jm-dialogue')).toBeVisible() // première fois : la situation avec le personnage
  for (const scene of chap.scenes) await jouerScene(page, scene)
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  // Rejouer dans la foulée, puis revenir plus tard : plus de conversation, plus de fiche du métier, plus de personnage
  await page.getByRole('button', { name: 'Rejouer' }).click()
  await expect(page.locator('.jm-dialogue')).toHaveCount(0)
  await expect(page.locator('.jm-question').first()).toBeVisible()
  await expect(page.locator('.jm-scene .jm-avatar')).toHaveCount(0)
  // revenir plus tard : le chapitre déjà joué s'ouvre sur son bilan, et « Rejouer » ne propose que les exercices
  await page.goto(`./#/jeu-maths/${tid}/${idx}`)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  await page.getByRole('button', { name: 'Rejouer' }).click()
  await expect(page.getByRole('button', { name: /Rencontrer/ })).toHaveCount(0)
  await expect(page.locator('.jm-dialogue')).toHaveCount(0)
  await expect(page.locator('.jm-question').first()).toBeVisible()
  const exercices = chap.scenes.filter((s) => s.type !== 'dialogue')
  for (const scene of exercices) await jouerScene(page, scene)
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  expect(erreurs).toEqual([])
})

// Mode « Réviser » : choix à l'ouverture des maths, formules + exercices sans entreprise, valeurs changeables à l'infini, progression partagée.
test('maths : choix du format, puis révision sans le monde de l’entreprise', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page, etatEleve())
  await page.addInitScript(() => { try { localStorage.removeItem('stmg_maths_mode') } catch { /* rien */ } })
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto('./#/subject/maths')
  await expect(page.getByRole('heading', { name: /Comment veux-tu travailler les maths/ })).toBeVisible()
  await page.locator('[data-mode="reviser"]').click()
  await expect(page.getByRole('heading', { name: /Réviser les maths/ })).toBeVisible()
  await page.locator('[data-theme-resume="math-c3"]').click()
  await page.locator('[data-revision^="math-c3::"]').first().click()
  await expect(page.getByText(/Retiens les formules/)).toBeVisible()
  await expect(page.locator('.jm-dialogue')).toHaveCount(0)
  const ex = page.locator('[data-exercice]').first()
  const avant = await ex.locator('.jm-question').innerText()
  // changer les valeurs : l'énoncé change (en quelques essais), jamais d'erreur
  let change = false
  for (let i = 0; i < 12 && !change; i++) { await ex.locator('[data-nouvelles-valeurs]').click(); change = (await ex.locator('.jm-question').innerText()) !== avant }
  expect(change).toBe(true)
  await ex.getByRole('button', { name: 'Voir la correction' }).click()
  await expect(ex.getByRole('status')).toContainText('La réponse est')
  // le choix est mémorisé : rouvrir les maths mène directement à la révision
  await page.goto('./#/subject/maths')
  await expect(page.getByRole('heading', { name: /Réviser les maths/ })).toBeVisible()
  await page.locator('[data-vers-entreprise]').click()
  await expect(page.getByRole('heading', { name: /Mon entreprise|Tu lances ton entreprise/ })).toBeVisible()
  expect(erreurs).toEqual([])
})

/* ───────── Corrections après les rapports des testeurs (03/12/2026) ───────── */

async function ouvrirChapitre(page, tid, idx, { rencontrer = true } = {}) {
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto(`./#/jeu-maths/${tid}/${idx}`)
  await page.getByLabel('Nom de ta boutique').fill('MiamBox')
  await page.getByRole('button', { name: /C’est parti/ }).click()
  if (rencontrer) await page.getByRole('button', { name: /Rencontrer/ }).click()
}

// Une scène jouée volontairement faux (deux essais pour une saisie), jusqu'à la correction.
async function rater(page, scene) {
  if (scene.type === 'dialogue') await page.locator('.jm-dialogue').click()
  else if (scene.type === 'choix') {
    await page.locator('.jm-carte').nth(scene.cartes.findIndex((c) => !c.ok)).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  } else if (scene.type === 'curseur') {
    await page.locator('input[type=range]').fill(String(scene.reponse === scene.min ? scene.max : scene.min))
    await page.getByRole('button', { name: 'Valider' }).click()
    if (await page.getByRole('button', { name: 'Valider' }).count()) await page.getByRole('button', { name: 'Valider' }).click()
    await page.getByRole('button', { name: /Suite/ }).click()
  } else {
    for (let essai = 0; essai < 2; essai++) { await page.getByLabel(/Ta réponse/).fill('12345'); await page.getByRole('button', { name: 'Valider' }).click() }
    await page.getByRole('button', { name: /Suite/ }).click()
  }
}

test('jeu de maths : un chapitre déjà joué s’ouvre sur son bilan (valider, revoir, rejouer, fiche), et le retour du navigateur revient au chapitre', async ({ page }) => {
  test.setTimeout(180000)
  const tid = 'math-c3'
  const idx = CHAPITRES[tid].findIndex((c) => c.scenes)
  const chap = CHAPITRES[tid][idx]
  await page.addInitScript(() => { Math.random = () => 0 })
  const erreurs = await preparer(page, etatEleve())
  await ouvrirChapitre(page, tid, idx)
  for (const scene of chap.scenes) await jouerScene(page, scene)
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  // la carte : « à valider »
  await page.goto('./#/jeu-maths')
  await page.locator(`[data-theme-resume="${tid}"]`).click()
  await expect(page.locator(`[data-chapitre="${tid}::${idx}"]`)).toContainText('à valider')
  // rouvrir le chapitre : le bilan, pas la scène 1
  await page.locator(`[data-chapitre="${tid}::${idx}"]`).click()
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  await expect(page.locator('[data-valider]')).toBeVisible()
  await expect(page.locator('[data-revoir]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Rejouer' })).toBeVisible()
  await expect(page.locator('[data-fiche]')).toBeVisible()
  await expect(page.locator('.jm-dialogue')).toHaveCount(0)
  await attendreCalme(page)
  await audit(page)
  // depuis « Revoir » ou « Valider », le retour du navigateur ramène au bilan du chapitre (pas à la carte)
  await page.locator('[data-revoir]').click()
  await expect(page.getByRole('heading', { name: 'Qu’est-ce que tu veux revoir ?' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  await page.locator('[data-valider]').click()
  await expect(page.locator('[data-jeu-validation]')).toBeVisible()
  await page.reload() // un rechargement garde l'écran
  await expect(page.locator('[data-jeu-validation]')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  // chapitre validé : il s'ouvre aussi sur le bilan, avec « Rejouer » mais sans « Valider mes notions »
  await validerNotions(page, chap, JEUX[tid].metier.perso)
  await page.goto('./#/jeu-maths')
  await page.locator(`[data-theme-resume="${tid}"]`).click()
  await expect(page.locator(`[data-chapitre="${tid}::${idx}"]`)).toContainText('validé')
  await page.locator(`[data-chapitre="${tid}::${idx}"]`).click()
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  await expect(page.locator('[data-valider]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Rejouer' })).toBeVisible()
  expect(erreurs).toEqual([])
})

test('jeu de maths : un chapitre rendu avec toutes les réponses fausses n’est pas terminé (pas d’étoile), on recommence', async ({ page }) => {
  test.setTimeout(180000)
  const tid = 'math-c3'
  const idx = CHAPITRES[tid].findIndex((c) => c.scenes)
  const chap = CHAPITRES[tid][idx]
  const erreurs = await preparer(page, etatEleve())
  await ouvrirChapitre(page, tid, idx)
  for (const scene of chap.scenes) await rater(page, scene)
  await expect(page.getByRole('heading', { name: 'Pas encore' })).toBeVisible()
  await expect(page.getByText('Pas encore : relis la fiche et réessaie.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toHaveCount(0)
  await expect(page.locator('[data-echec]')).not.toContainText('⭐')
  await attendreCalme(page)
  await audit(page)
  // la carte : ni étoile ni « à valider »
  await page.goto('./#/jeu-maths')
  await page.locator(`[data-theme-resume="${tid}"]`).click()
  await expect(page.locator(`[data-chapitre="${tid}::${idx}"]`)).not.toContainText('⭐')
  await expect(page.locator(`[data-chapitre="${tid}::${idx}"]`)).not.toContainText('à valider')
  // rouvrir : on rejoue depuis le début ; « Recommencer » repart de la première scène
  await page.locator(`[data-chapitre="${tid}::${idx}"]`).click()
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toHaveCount(0)
  expect(erreurs).toEqual([])
})

test('jeu de maths : « Recommencer » après un échec repart de la première scène, puis des réponses justes terminent le chapitre', async ({ page }) => {
  test.setTimeout(180000)
  const tid = 'math-c3'
  const idx = CHAPITRES[tid].findIndex((c) => c.scenes)
  const chap = CHAPITRES[tid][idx]
  const erreurs = await preparer(page, etatEleve())
  await ouvrirChapitre(page, tid, idx)
  for (const scene of chap.scenes) await rater(page, scene)
  await page.locator('[data-recommencer]').click()
  await expect(page.locator('.jm-dialogue')).toBeVisible() // première scène : la situation avec le personnage
  for (const scene of chap.scenes) await jouerScene(page, scene)
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  expect(erreurs).toEqual([])
})

test('jeu de maths : une notion ne compte que pour une bonne réponse du premier coup (scènes, validation)', async ({ page }) => {
  test.setTimeout(180000)
  const tid = 'math-c3'
  const idx = CHAPITRES[tid].findIndex((c) => c.scenes)
  const chap = CHAPITRES[tid][idx]
  await page.addInitScript(() => { Math.random = () => 0 })
  const erreurs = await preparer(page, etatEleve())
  await ouvrirChapitre(page, tid, idx)
  const premiere = chap.scenes.find((sc) => sc.type === 'saisie' && sc.aide)
  const notion = chap.notions.find((n) => n.id === premiere.aide)
  const attendu = chap.scenes.filter((sc) => sc.type !== 'dialogue' && sc.aide === notion.id).length - 1
  let fait = false
  for (const scene of chap.scenes) {
    if (!fait && scene === premiere) { // fausse au premier essai, juste au second : ne compte pas
      fait = true
      await page.getByLabel(/Ta réponse/).fill('12345')
      await page.getByRole('button', { name: 'Valider' }).click()
      await page.getByLabel(/Ta réponse/).fill(String(scene.reponse).replace('.', ','))
      await page.getByRole('button', { name: 'Valider' }).click()
      await expect(page.getByText('ne compte pas pour la notion')).toBeVisible()
      await page.getByRole('button', { name: /Suite/ }).click()
    } else await jouerScene(page, scene)
  }
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  const puce = page.locator('[data-notions-bilan] .jm-puce', { hasText: notion.titre })
  await expect(puce).toContainText(`${Math.min(attendu, OBJECTIF)}/${OBJECTIF}`)
  // validation : fausse puis juste → le total ne bouge pas ; juste du premier coup → +1
  await page.locator('[data-valider]').click()
  const total = async () => (await page.locator('[data-jeu-validation] .jm-puces .jm-puce b').allInnerTexts()).reduce((a, t) => a + Number(t.split('/')[0]), 0)
  const connues = reponsesModeles(chap, JEUX[tid].metier.perso)
  const question = async () => (await page.locator('.jm-question').first().innerText()).trim()
  const avant = await total()
  const q1 = await question()
  await page.getByLabel(/Ta réponse/).fill('12345')
  await page.getByRole('button', { name: 'Valider' }).click()
  await page.getByLabel(/Ta réponse/).fill(String(connues[q1]).replace('.', ','))
  await page.getByRole('button', { name: 'Valider' }).click()
  await expect(page.getByText('ne compte pas pour la notion')).toBeVisible()
  await page.getByRole('button', { name: /Suite/ }).click()
  expect(await total()).toBe(avant)
  const q2 = await question()
  await page.getByLabel(/Ta réponse/).fill(String(connues[q2]).replace('.', ','))
  await page.getByRole('button', { name: 'Valider' }).click()
  await page.getByRole('button', { name: /Suite/ }).click()
  expect(await total()).toBe(avant + 1)
  expect(erreurs).toEqual([])
})

test('jeu de maths : un rechargement en pleine partie reprend à la scène en cours', async ({ page }) => {
  test.setTimeout(120000)
  const tid = 'math-c3'
  const idx = CHAPITRES[tid].findIndex((c) => c.scenes)
  const chap = CHAPITRES[tid][idx]
  const erreurs = await preparer(page, etatEleve())
  await ouvrirChapitre(page, tid, idx)
  for (const scene of chap.scenes.slice(0, 4)) await jouerScene(page, scene)
  const progression = async () => page.locator('.jm-entete [role=progressbar][aria-label]').last().getAttribute('aria-valuenow')
  const avant = await progression()
  expect(Number(avant)).toBeGreaterThan(0)
  await page.reload()
  await expect(page.locator('[data-jeu-maths]')).toBeVisible()
  expect(await progression()).toBe(avant)
  // la suite se joue normalement jusqu'au bilan
  for (const scene of chap.scenes.slice(4)) await jouerScene(page, scene)
  await expect(page.getByRole('heading', { name: 'Chapitre terminé !' })).toBeVisible()
  expect(erreurs).toEqual([])
})

// Mode Réviser : un exercice à la fois, fiche d'exercices qui garde le mode, mise en page mobile.
for (const theme of ['light', 'dark']) {
  test(`maths Réviser : un exercice à la fois par notion avec précédent/suivant, sans carte dans une carte, sans débordement à 320 px (${theme})`, async ({ page }) => {
    test.setTimeout(120000)
    const tid = 'math-c3'
    const idx = CHAPITRES[tid].findIndex((c) => c.notions?.length)
    const chap = CHAPITRES[tid][idx]
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('./')
    await attendreAccueil(page)
    await page.goto(`./#/maths-reviser/${tid}/${idx}`)
    await expect(page.getByText(/Retiens les formules/)).toBeVisible()
    const sections = page.locator('[data-notion]')
    await expect(sections).toHaveCount(chap.notions.length)
    for (let k = 0; k < chap.notions.length; k++) {
      const sec = sections.nth(k)
      const n = chap.notions[k].modeles.length
      await expect(sec.locator('[data-exercice]:visible')).toHaveCount(1)
      await expect(sec.locator('[data-exo-compteur]')).toHaveText(`1/${n}`)
      await expect(sec.locator('[data-exo-precedent]')).toBeDisabled()
      await sec.locator('[data-exo-suivant]').click()
      await expect(sec.locator('[data-exo-compteur]')).toHaveText(`2/${n}`)
      await expect(sec.locator('[data-exercice]:visible')).toContainText(`Exercice 2/${n}`)
      await sec.locator('[data-exo-precedent]').click()
      await expect(sec.locator('[data-exo-compteur]')).toHaveText(`1/${n}`)
    }
    await expect(page.locator('.jm-scene .jm-scene')).toHaveCount(0) // plus de cartes emboîtées
    // « Nouvelles valeurs » reste là
    await expect(sections.first().locator('[data-nouvelles-valeurs]:visible')).toBeVisible()
    // une page courte : un exercice par notion, pas neuf à la suite
    for (let k = 0; k < chap.notions.length; k++) expect((await sections.nth(k).boundingBox()).height, `notion ${k + 1} : fiche et un seul exercice`).toBeLessThan(1700)
    // la zone de réponse tient dans l'écran à 320 px
    const champ = sections.first().locator('.jm-saisie:visible')
    const boite = await champ.boundingBox()
    expect(boite.x).toBeGreaterThanOrEqual(0)
    expect(boite.x + boite.width).toBeLessThanOrEqual(320)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await attendreCalme(page)
    await audit(page)
    expect(erreurs).toEqual([])
  })
}

for (const theme of ['light', 'dark']) {
  test(`maths Réviser : la flèche d’un thème est dans sa carte, comme dans le jeu (mobile) (${theme})`, async ({ page }) => {
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('./')
    await attendreAccueil(page)
    await page.goto('./#/maths-reviser/math-c3')
    const resume = page.locator('[data-theme-resume="math-c3"]')
    await expect(resume).toBeVisible()
    const fleche = await resume.locator('.jm-theme-fleche').boundingBox()
    const texte = await resume.locator('.jm-probleme-corps > span').first().boundingBox()
    const titre = await resume.locator('.jm-probleme-chapitre').boundingBox()
    expect(fleche.y).toBeGreaterThanOrEqual(titre.y + titre.height - 1) // sous le bandeau de titre, dans la carte
    expect(Math.abs((fleche.y + fleche.height / 2) - (texte.y + texte.height / 2))).toBeLessThan(texte.height + 8) // sur la même ligne que le texte, pas seule dans une bande vide
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await attendreCalme(page)
    await audit(page)
    expect(erreurs).toEqual([])
  })
}

test('maths Réviser : la fiche d’exercices garde le mode (adresse, retour, textes neutres)', async ({ page }) => {
  test.setTimeout(120000)
  const tid = 'math-c3'
  const idx = CHAPITRES[tid].findIndex((c) => c.notions?.length && c.exercices?.length)
  const chap = CHAPITRES[tid][idx]
  const erreurs = await preparer(page, etatEleve())
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto(`./#/maths-reviser/${tid}/${idx}`)
  await page.locator('[data-fiche-reviser]').click()
  await expect(page).toHaveURL(new RegExp(`#/maths-reviser/${tid}/${idx}/fiche$`))
  await expect(page.getByRole('heading', { name: chap.titre })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Corrigé' })).toBeVisible()
  const entete = await page.locator('.jm-fiche-entete').innerText()
  expect(entete).not.toMatch(/entreprise|probl[eè]me|Karim|Léa|poste|stand|mission/i)
  // les exercices écrits pour l'entreprise ne sont pas repris
  for (const e of chap.exercices) await expect(page.locator('.jm-fiche')).not.toContainText(e.enonce.replace(/\{nom\}/g, 'MiamBox').slice(0, 40))
  expect(await page.locator('.jm-fiche-exo').count()).toBeGreaterThan(0)
  await attendreCalme(page)
  await audit(page)
  await page.locator('[data-retour-chapitre]').click()
  await expect(page).toHaveURL(new RegExp(`#/maths-reviser/${tid}/${idx}$`))
  await expect(page.getByText(/Retiens les formules/)).toBeVisible()
  // la fiche ouverte depuis le jeu reste celle du jeu
  await page.goto(`./#/jeu-maths/${tid}/${idx}/fiche`)
  await expect(page.locator('.jm-fiche-entete')).toContainText('problème de l’entreprise')
  await expect(page.locator('[data-retour-chapitre]')).toHaveAttribute('href', new RegExp(`#/jeu-maths/${tid}/${idx}$`))
  expect(erreurs).toEqual([])
})
