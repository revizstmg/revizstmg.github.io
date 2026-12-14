import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { installerLaboTest, LABO_TEST, DONNEES_TEST } from './labo-fixture.js'

// Expérience du Labo : parcours guidé, reprise après changement d'onglet et rechargement, banque « À revoir »,
// retours précis, raccourcis clavier, première astuce, fin de partie, espace /labo. Labo de test : 8 flashcards, 8 QCM,
// 8 vrai/faux, 2 classer, 2 cas, calcul (aucun n'est dans le registre de production).
const COMPTE = '00000000-0000-4000-8000-000000000001'
const onglet = (page, nom) => page.locator(`[data-onglet="${nom}"]`).click()
const bonne = async (page) => { await page.locator('[data-choix="bonne"]').click(); await page.locator('[data-suite]').click() }
const aller = async (page, adresse = LABO_TEST) => { await page.goto(adresse); await attendreAccueil(page) }
const lireSuivi = (page) => page.evaluate((c) => JSON.parse(localStorage.getItem('stmg_labo_suivi_v1') || '{}')[c] || null, COMPTE)
const jouerQcm = async (page, fautes = 0) => {
  for (let i = 0; i < 8; i++) {
    await expect(page.locator('[data-qcm-compteur]')).toContainText(`Question ${i + 1} sur 8`)
    if (i < fautes) { await page.locator('[data-choix="mauvaise"]').first().click(); await page.locator('[data-suite]').click() } else await bonne(page)
  }
}

test.beforeEach(async ({ page }) => { await installerLaboTest(page) })

test('parcours : modules dans l’ordre, jauge, « Il te manque », Continuer mène à la prochaine étape', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await aller(page)
  await expect(page).toHaveURL(/#\/labo\/fixture-labo\/parcours$/)
  await expect(page.locator('[data-parcours-pct]')).toHaveText('0 %')
  await expect(page.locator('[data-parcours-manque]')).toContainText('Il te manque : le QCM à 80 %')
  await expect(page.locator('[data-parcours-manque]')).toContainText('le Vrai/Faux à 80 %')
  await expect(page.locator('[data-parcours-etape]').first()).toHaveAttribute('data-etat', 'a-faire')
  await expect(page.locator('[data-continuer]')).toContainText('Continuer')
  await expect(page.locator('[data-continuer]')).toHaveAttribute('data-continuer', 'flashcards')
  // Une demi-phrase par module, pas de long texte.
  await expect(page.locator('[data-parcours-etape="qcm"]')).toContainText('Teste-toi')
  // Un QCM sans faute : maîtrisé, meilleur score, la jauge monte, Continuer reste sur ce qui n'est pas fait.
  await onglet(page, 'qcm')
  await jouerQcm(page)
  await expect(page.locator('[data-qcm-fin]')).toContainText('8 sur 8')
  await page.locator('[data-vers-parcours]').click()
  await expect(page).toHaveURL(/\/parcours$/)
  await expect(page.locator('[data-parcours-etape="qcm"]')).toHaveAttribute('data-etat', 'maitrise')
  await expect(page.locator('[data-parcours-etape="qcm"]')).toContainText('Meilleur : 100 %')
  await expect(page.locator('[data-parcours-pct]')).not.toHaveText('0 %')
  await expect(page.locator('[data-parcours-manque]')).not.toContainText('QCM')
  await page.locator('[data-continuer]').click()
  await expect(page).toHaveURL(/\/flashcards$/)
  expect(erreurs).toEqual([])
})

test('reprise du QCM : changement d’onglet, rechargement, puis « Recommencer »', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await aller(page, `${LABO_TEST}/qcm`)
  for (let i = 0; i < 3; i++) await bonne(page)
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 4 sur 8')
  const enonce = await page.locator('[data-qcm-question]').innerText()
  await onglet(page, 'flashcards')
  await onglet(page, 'qcm')
  await expect(page.locator('[data-reprendre]')).toHaveText(/Reprendre à la question 4\/8/)
  await page.locator('[data-reprendre]').click()
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 4 sur 8')
  await expect(page.locator('[data-qcm-question]')).toHaveText(enonce)
  // Le parcours indique où reprendre.
  await onglet(page, 'parcours')
  await expect(page.locator('[data-parcours-etape="qcm"]')).toContainText('Reprendre : question 4/8')
  // Rechargement complet de la page : la partie est toujours là.
  await page.reload(); await attendreAccueil(page)
  await onglet(page, 'qcm')
  await expect(page.locator('[data-reprendre]')).toHaveText(/Reprendre à la question 4\/8/)
  // Répondre sans valider la suite : la réponse donnée est gardée (pas de XP gagnée deux fois).
  await page.locator('[data-reprendre]').click()
  await page.locator('[data-choix="bonne"]').click()
  await onglet(page, 'vrai-faux'); await onglet(page, 'qcm')
  await page.locator('[data-reprendre]').click()
  await expect(page.locator('[data-explication]')).toBeVisible()
  await expect(page.locator('[data-choix]').first()).toBeDisabled()
  // Recommencer : une partie neuve.
  await onglet(page, 'flashcards'); await onglet(page, 'qcm')
  await page.locator('[data-recommencer]').click()
  await page.locator('[data-nb="toutes"]').click()
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 1 sur 8')
  expect(erreurs).toEqual([])
})

test('reprise des flashcards, de classer, des cas et du vrai/faux sans chrono', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  // Flashcards : 3 cartes vues, retour plus tard.
  await aller(page, `${LABO_TEST}/flashcards`)
  for (let i = 0; i < 3; i++) { await page.locator('[data-flash-carte]').click(); await page.locator('[data-flash-sais]').click() }
  await expect(page.locator('[data-flash-compteur]')).toContainText('Carte 4 sur 8')
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-flash-compteur]')).toContainText('Carte 4 sur 8')
  // Classer : deux éléments rangés, puis ailleurs, puis retour.
  await onglet(page, 'classer')
  await page.locator('[data-element="e1"] [data-categorie]').first().click()
  await page.locator('[data-element="e2"] [data-categorie]').nth(1).click()
  await expect(page.locator('#labo-panneau')).toContainText('2 sur 4 rangés')
  await onglet(page, 'qcm'); await onglet(page, 'classer')
  await expect(page.locator('#labo-panneau')).toContainText('2 sur 4 rangés')
  await expect(page.locator('[data-element="e1"] [aria-pressed="true"]')).toHaveCount(1)
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('#labo-panneau')).toContainText('2 sur 4 rangés')
  // Cas : première étape répondue, retour à la deuxième.
  await onglet(page, 'cas')
  await bonne(page)
  await expect(page.locator('[data-cas-etape]')).toContainText('Étape 2 sur 3')
  await onglet(page, 'flashcards'); await onglet(page, 'cas')
  await expect(page.locator('[data-cas-etape]')).toContainText('Étape 2 sur 3')
  // Vrai/faux sans chrono : 10 puis reprise.
  await onglet(page, 'vrai-faux')
  await page.locator('[data-vf-libre]').click()
  await page.locator('[data-nb="toutes"]').click()
  await page.locator('[data-vf-reponse="vrai"]').click()
  await page.locator('[data-suite]').click()
  await expect(page.locator('[data-vf-compteur]')).toContainText('Phrase 2 sur 8')
  await onglet(page, 'qcm'); await onglet(page, 'vrai-faux')
  await expect(page.locator('[data-reprendre]')).toContainText('Reprendre sans chrono (2/8)')
  await page.locator('[data-reprendre]').click()
  await expect(page.locator('[data-vf-compteur]')).toContainText('Phrase 2 sur 8')
  expect(erreurs).toEqual([])
})

test('stockage bloqué : la partie survit au changement d’onglet (mémoire), sans erreur', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.addInitScript(() => {
    const lire = Storage.prototype.getItem
    const ecrire = Storage.prototype.setItem
    Storage.prototype.getItem = function (k) { if (String(k).startsWith('stmg_labo')) throw new DOMException('bloqué', 'SecurityError'); return lire.call(this, k) }
    Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('stmg_labo')) throw new DOMException('bloqué', 'SecurityError'); return ecrire.call(this, k, v) }
  })
  await aller(page, `${LABO_TEST}/qcm`)
  await bonne(page); await bonne(page)
  await onglet(page, 'flashcards'); await onglet(page, 'qcm')
  await expect(page.locator('[data-reprendre]')).toHaveText(/Reprendre à la question 3\/8/)
  await onglet(page, 'parcours')
  await expect(page.locator('[data-parcours]')).toBeVisible()
  expect(erreurs).toEqual([])
})

test('stockage corrompu : le Labo repart proprement', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.addInitScript(() => { for (const k of ['stmg_labo_suivi_v1', 'stmg_labo_prog_v1', 'stmg_labo_v1']) localStorage.setItem(k, '{pas du json') })
  await aller(page)
  await expect(page.locator('[data-parcours]')).toBeVisible()
  await onglet(page, 'qcm')
  await bonne(page)
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 2 sur 8')
  expect(erreurs).toEqual([])
})

test('retours précis : l’explication de la réponse choisie, sinon l’explication générale, et le lien vers le cours', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await aller(page, `${LABO_TEST}/qcm`)
  let vuCible = false, vuGenerale = false
  for (let i = 0; i < 8; i++) {
    const q = await page.locator('[data-qcm-question]').innerText()
    if (/numéro 1 :/.test(q)) {
      await page.getByRole('button', { name: /Piège B 1/ }).click()
      await expect(page.locator('[data-explication]')).toContainText('Retour ciblé du piège B de la question 1.')
      await expect(page.locator('[data-explication]')).not.toContainText('car le cours le dit')
      vuCible = true
    } else if (/numéro 2 :/.test(q)) {
      await page.locator('[data-choix="mauvaise"]').first().click() // pas de retours sur cette question
      await expect(page.locator('[data-explication]')).toContainText('car le cours le dit')
      vuGenerale = true
    } else await page.locator('[data-choix="bonne"]').click()
    const lien = page.locator('[data-explication] [data-revoir-cours]')
    await expect(lien).toHaveText('Revoir dans le cours')
    await expect(lien).toHaveAttribute('href', /#\/subject\/droit\/theme\/droit-t5\/chapter\/[01]$/)
    await page.locator('[data-suite]').click()
  }
  expect(vuCible && vuGenerale).toBe(true)
  // Les deux fautes sont dans la banque.
  const suivi = await lireSuivi(page)
  expect(Object.keys(suivi.erreurs['fixture-labo']).sort()).toEqual(['qcm:q1', 'qcm:q2'])
  expect(erreurs).toEqual([])
})

test('banque « À revoir » : erreurs mémorisées, rejeu, deux bonnes réponses de suite la vident', async ({ page }) => {
  test.setTimeout(150000)
  const erreurs = await preparer(page)
  await aller(page, `${LABO_TEST}/flashcards`)
  // Une flashcard ratée, un QCM raté, un vrai/faux raté.
  await page.locator('[data-flash-carte]').click()
  await page.locator('[data-flash-sais-pas]').click()
  await onglet(page, 'qcm')
  await page.locator('[data-choix="mauvaise"]').first().click()
  await page.locator('[data-suite]').click()
  await onglet(page, 'vrai-faux')
  await page.locator('[data-vf-libre]').click()
  await page.locator('[data-nb="toutes"]').click()
  const enonce = await page.locator('[data-vf-enonce]').innerText()
  const vrai = DONNEES_TEST.vraiFaux.find((v) => enonce.includes(v.texte)).vrai
  await page.locator(`[data-vf-reponse="${vrai ? 'faux' : 'vrai'}"]`).click()
  await onglet(page, 'classer')
  for (const e of ['e1', 'e2', 'e3', 'e4']) await page.locator(`[data-element="${e}"] [data-categorie]`).first().click() // au moins une erreur
  await page.locator('[data-verifier]').click()
  const nb = Object.keys((await lireSuivi(page)).erreurs['fixture-labo']).length
  expect(nb).toBe(4)
  // Parcours : le compteur et la rangée.
  await onglet(page, 'parcours')
  await expect(page.locator('[data-parcours-erreurs]')).toContainText('Revoir mes erreurs (4)')
  await expect(page.locator('[data-onglet="erreurs"]')).toContainText('À revoir (4)')
  // Rejeu : chaque item deux fois, tous réussis.
  await page.locator('[data-parcours-erreurs]').click()
  await expect(page).toHaveURL(/\/erreurs$/)
  const reglees = []
  for (let guard = 0; guard < 20; guard++) {
    if (await page.locator('[data-erreurs-fin]').count()) break
    if (await page.locator('[data-qcm-question]').count()) {
      await page.locator('[data-choix="bonne"]').click(); await page.locator('[data-suite]').click(); reglees.push('qcm')
    } else if (await page.locator('[data-vf-enonce]').count()) {
      const t = await page.locator('[data-vf-enonce]').innerText()
      const v = DONNEES_TEST.vraiFaux.find((x) => t.includes(x.texte)).vrai
      await page.locator(`[data-vf-reponse="${v ? 'vrai' : 'faux'}"]`).click(); await page.locator('[data-suite]').click(); reglees.push('vf')
    } else if (await page.locator('[data-flash-carte]').count()) {
      await page.locator('[data-flash-carte]').click(); await page.locator('[data-flash-sais]').click(); reglees.push('flash')
    } else if (await page.locator('[data-classer-liste]').count()) {
      const ex = await page.locator('#classer-titre').innerText()
      const cas = DONNEES_TEST.classer.find((c) => ex.includes(c.titre || '###')) || DONNEES_TEST.classer[0]
      for (const el of cas.elements) await page.locator(`[data-element="${el.id}"] [data-categorie="${el.categorie}"]`).click()
      await page.locator('[data-verifier]').click(); await page.locator('[data-suite]').click(); reglees.push('classer')
    }
  }
  await expect(page.locator('[data-erreurs-fin]')).toContainText('4 erreurs réglées')
  expect(reglees.length).toBe(8) // chaque item vu deux fois : juste, puis juste de nouveau
  expect((await lireSuivi(page)).erreurs).toEqual({})
  await expect(page.locator('[data-onglet="erreurs"]')).toHaveCount(1) // l'onglet reste le temps de la séance
  await onglet(page, 'parcours')
  await expect(page.locator('[data-parcours-erreurs]')).toHaveCount(0)
  await expect(page.locator('[data-onglet="erreurs"]')).toHaveCount(0)
  // Une erreur refaite au rejeu remet la série à zéro.
  await page.goto(`${LABO_TEST}/erreurs`)
  await expect(page.locator('[data-erreurs-fin]')).toContainText('Rien à revoir')
  expect(erreurs).toEqual([])
})

test('fin de partie : la prochaine étape est proposée, jamais de cul-de-sac', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await aller(page, `${LABO_TEST}/flashcards`)
  for (let i = 0; i < 8; i++) { await page.locator('[data-flash-carte]').click(); await page.locator('[data-flash-sais]').click() }
  await expect(page.locator('[data-flash-fin]')).toBeVisible()
  await expect(page.locator('[data-prochaine-etape]')).toContainText('Suite : QCM')
  await expect(page.locator('[data-vers-parcours]')).toBeVisible()
  await expect(page.locator('[data-rejouer]')).toBeVisible()
  await page.locator('[data-prochaine-etape]').click()
  await expect(page).toHaveURL(/\/qcm$/)
  // QCM avec fautes : la suite proposée mène à l'étape suivante, et les erreurs sont proposées.
  await jouerQcm(page, 2)
  await expect(page.locator('[data-qcm-fin]')).toContainText('6 sur 8')
  await expect(page.locator('[data-vers-erreurs]')).toContainText('Revoir mes erreurs (2)')
  await page.locator('[data-vers-erreurs]').click()
  await expect(page).toHaveURL(/\/erreurs$/)
  expect(erreurs).toEqual([])
})

test('première visite : une astuce courte, fermable, qui ne revient pas', async ({ page }) => {
  const erreurs = await preparer(page)
  await aller(page, `${LABO_TEST}/qcm`)
  const astuce = page.locator('[data-labo-astuce="qcm"]')
  await expect(astuce).toBeVisible()
  expect((await astuce.innerText()).length).toBeLessThan(90)
  await astuce.getByRole('button', { name: 'Compris' }).click()
  await expect(astuce).toHaveCount(0)
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-labo-astuce="qcm"]')).toHaveCount(0)
  await onglet(page, 'flashcards')
  await expect(page.locator('[data-labo-astuce="flashcards"]')).toBeVisible() // chaque module a la sienne
  expect(erreurs).toEqual([])
})

test('clavier : 1 à 4 pour répondre, Entrée pour continuer, Espace et flèches pour les flashcards, V et F', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await aller(page, `${LABO_TEST}/qcm`)
  await page.keyboard.press('2')
  await expect(page.locator('[data-explication]')).toBeVisible()
  await expect(page.locator('[data-choix]').nth(1)).toBeDisabled()
  await page.keyboard.press('3') // déjà répondu : sans effet
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 2 sur 8')
  await expect(page.locator('[data-explication]')).toHaveCount(0)
  // Flashcards : Espace retourne, → « je savais », ← « je ne savais pas ».
  await onglet(page, 'flashcards')
  await page.locator('body').click({ position: { x: 5, y: 300 } })
  await page.keyboard.press('Space')
  await expect(page.locator('[data-flash-carte]')).toContainText('Réponse')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-flash-compteur]')).toContainText('Carte 2 sur 8')
  await page.keyboard.press('ArrowRight') // carte non retournée : sans effet
  await expect(page.locator('[data-flash-compteur]')).toContainText('Carte 2 sur 8')
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('[data-flash-compteur]')).toContainText('Carte 3 sur 9')
  // Vrai/faux sans chrono : V et F, Entrée.
  await onglet(page, 'vrai-faux')
  await page.locator('[data-vf-libre]').click()
  await page.locator('[data-nb="toutes"]').click()
  await page.locator('body').click({ position: { x: 5, y: 300 } })
  await page.keyboard.press('v')
  await expect(page.locator('[data-explication]')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-vf-compteur]')).toContainText('Phrase 2 sur 8')
  expect(erreurs).toEqual([])
})

test.describe('avec un clavier (souris précise)', () => {
  test.use({ isMobile: false, hasTouch: false, viewport: { width: 900, height: 800 } })
  test('les raccourcis sont affichés près des boutons', async ({ page }) => {
    const erreurs = await preparer(page)
    await aller(page, `${LABO_TEST}/qcm`)
    await expect(page.locator('[data-choix]').first().locator('kbd')).toBeVisible()
    await expect(page.locator('[data-choix]').first().locator('kbd')).toHaveText('1')
    await page.keyboard.press('1')
    await expect(page.locator('[data-suite] kbd')).toHaveText('Entrée')
    await onglet(page, 'flashcards')
    await page.locator('[data-flash-carte]').click()
    await expect(page.locator('[data-flash-sais-pas] kbd')).toHaveText('←')
    await expect(page.locator('[data-flash-sais] kbd')).toHaveText('→')
    expect(erreurs).toEqual([])
  })
})

test('barre d’action collée en bas : « Suivant » reste visible sans défiler (360 px)', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.setViewportSize({ width: 360, height: 640 })
  await aller(page, `${LABO_TEST}/classer`)
  const bouton = page.locator('[data-verifier]')
  await expect(bouton).toBeVisible()
  const boite = await bouton.boundingBox()
  expect(boite.y + boite.height).toBeLessThanOrEqual(640)
  expect(boite.height).toBeGreaterThanOrEqual(44)
  expect(erreurs).toEqual([])
})

test('la pastille d’XP ne bloque pas les boutons de la barre d’action', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await aller(page, `${LABO_TEST}/flashcards`)
  await page.locator('[data-flash-carte]').click()
  await expect(page.locator('.labo-toast').first()).toBeVisible()
  await page.locator('[data-flash-sais]').click() // la pastille laisse passer le toucher
  await expect(page.locator('[data-flash-compteur]')).toContainText('Carte 2 sur 8')
  expect(erreurs).toEqual([])
})

for (const theme of ['light', 'dark']) {
  test(`360 px, axe, cibles de 44 px, sans défilement horizontal : parcours, modules, reprise, À revoir (${theme})`, async ({ page }) => {
    test.setTimeout(240000)
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.setViewportSize({ width: 360, height: 740 })
    const verifier = async (nom) => {
      await expect(page.locator('.labo-toast')).toHaveCount(0)
      await page.waitForTimeout(450) // fin du fondu d'apparition de la page
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nom} : défilement horizontal`).toBe(true)
      const res = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()
      expect(res.violations.map((v) => `${nom} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`), nom).toEqual([])
      const petits = await page.evaluate(() => [...document.querySelectorAll('.labo button, .labo a, .labo input:not([type=checkbox]), .labo summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) }).map((e) => e.textContent.trim().slice(0, 30)))
      expect(petits, `${nom} : cibles trop petites`).toEqual([])
    }
    await aller(page)
    await verifier('parcours')
    await onglet(page, 'qcm'); await expect(page.locator('[data-labo-astuce="qcm"]')).toBeVisible(); await verifier('qcm (astuce)')
    await page.locator('[data-choix="mauvaise"]').first().click(); await verifier('qcm répondu')
    await page.locator('[data-suite]').click()
    await onglet(page, 'qcm'); await verifier('qcm reprise')
    await onglet(page, 'vrai-faux'); await verifier('vrai/faux accueil')
    await page.locator('[data-vf-libre]').click(); await verifier('vrai/faux taille')
    await page.locator('[data-nb="toutes"]').click(); await verifier('vrai/faux sans chrono')
    await page.locator('[data-vf-reponse="vrai"]').click(); await verifier('vrai/faux répondu')
    await onglet(page, 'flashcards'); await verifier('flashcards')
    await page.locator('[data-flash-carte]').click(); await verifier('flashcards retournée')
    await page.locator('[data-flash-sais-pas]').click()
    await onglet(page, 'classer'); await verifier('classer')
    await onglet(page, 'cas'); await verifier('cas')
    await onglet(page, 'erreurs'); await verifier('à revoir')
    await onglet(page, 'parcours'); await verifier('parcours avec erreurs')
    expect(erreurs).toEqual([])
  })
}

// ----- Espace /labo -----
const semer = async (page, labos, suivi) => {
  await page.addInitScript(([compte, labos, suivi]) => {
    if (sessionStorage.getItem('__labo_semis')) return
    sessionStorage.setItem('__labo_semis', '1')
    const d = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }
    const prog = Object.fromEntries(Object.entries(labos).map(([id, l]) => [id, { modules: l.modules, derniere: d(l.il_y_a) }]))
    localStorage.setItem('stmg_labo_prog_v1', JSON.stringify({ [compte]: { labos: prog, jours: [d(1), d(0)], dernier: null } }))
    if (suivi) localStorage.setItem('stmg_labo_suivi_v1', JSON.stringify({ [compte]: { erreurs: { 'gf-sig-caf': Object.fromEntries(suivi.map((id) => [`qcm:${id}`, { m: 'qcm', id, suite: 0, vu: d(0) }])) }, reprises: {}, astuces: {} } }))
  }, [COMPTE, labos, suivi])
}

test('espace /labo : maîtrise réelle, chapitre à revoir, mes erreurs à revoir', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await semer(page, {
    'gf-sig-caf': { modules: { qcm: { meilleur: 90, parties: 1 }, vraiFaux: { meilleur: 85, parties: 1 }, calcul: { meilleur: 100, parties: 1 } }, il_y_a: 40 },
    'gf-tva': { modules: { qcm: { meilleur: 40, parties: 1 } }, il_y_a: 1 },
  }, ['q1', 'q2', 'q3'])
  await aller(page, './#/labo/m/gestion-finance')
  const ancien = page.locator('[data-labo-ligne="gf-sig-caf"]')
  await expect(ancien).toHaveAttribute('data-etat', 'maitrise')
  await expect(ancien.locator('[data-labo-a-revoir]')).toContainText('À revoir')
  await expect(ancien.locator('[data-labo-a-revoir]')).toHaveAttribute('data-labo-a-revoir', 'erreurs') // 3 erreurs en attente d'abord
  await expect(ancien.locator('[data-labo-a-revoir]')).toContainText('3 erreurs')
  const encours = page.locator('[data-labo-ligne="gf-tva"]')
  await expect(encours).toHaveAttribute('data-etat', 'en-cours')
  await expect(encours).toContainText(/En cours · \d+ %/)
  await expect(encours.locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow', /^(?!0$)\d+$/)
  await aller(page, './#/labo')
  await expect(page.locator('[data-labo-erreurs] h2')).toContainText('Mes erreurs à revoir (3)')
  const ligne = page.locator('[data-labo-erreurs-ligne="gf-sig-caf"]')
  await expect(ligne).toContainText('3')
  await expect(page.locator('[data-labo-matiere="gestion-finance"] [role="progressbar"]')).toHaveAttribute('aria-valuenow', /^(?!0$)\d+$/)
  await ligne.click()
  await expect(page).toHaveURL(/#\/labo\/gf-sig-caf\/erreurs$/)
  await expect(page.locator('[data-erreurs]')).toBeVisible()
  expect(erreurs).toEqual([])
})

test('espace /labo : un chapitre maîtrisé depuis longtemps est signalé « à revoir » (sans erreur en attente)', async ({ page }) => {
  const erreurs = await preparer(page)
  await semer(page, { 'gf-sig-caf': { modules: { qcm: { meilleur: 90, parties: 1 }, vraiFaux: { meilleur: 85, parties: 1 }, calcul: { meilleur: 100, parties: 1 } }, il_y_a: 40 } }, null)
  await aller(page, './#/labo/m/gestion-finance')
  const l = page.locator('[data-labo-ligne="gf-sig-caf"] [data-labo-a-revoir]')
  await expect(l).toHaveAttribute('data-labo-a-revoir', 'ancien')
  await expect(l).toContainText('fait il y a 6 sem.')
  await aller(page, './#/labo')
  await expect(page.locator('[data-labo-erreurs]')).toHaveCount(0)
  expect(erreurs).toEqual([])
})

test('erreurs de plusieurs Labos : agrégées dans l’espace', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await page.addInitScript(([compte]) => {
    if (sessionStorage.getItem('__labo_semis2')) return
    sessionStorage.setItem('__labo_semis2', '1')
    const e = (id) => ({ m: 'qcm', id, suite: 0, vu: '2026-12-01' })
    localStorage.setItem('stmg_labo_suivi_v1', JSON.stringify({ [compte]: { erreurs: { 'gf-sig-caf': { 'qcm:q1': e('q1') }, 'gf-tva': { 'qcm:q1': e('q1'), 'qcm:q2': e('q2') } }, reprises: {}, astuces: {} } }))
  }, [COMPTE])
  await aller(page, './#/labo')
  await expect(page.locator('[data-labo-erreurs] h2')).toContainText('Mes erreurs à revoir (3)')
  await expect(page.locator('[data-labo-erreurs-ligne]')).toHaveCount(2)
  expect(erreurs).toEqual([])
})

test('sons : désactivés par défaut, l’élève peut les activer dans Apparence (choix mémorisé)', async ({ page }) => {
  await installerLaboTest(page)
  await preparer(page)
  await page.goto(`${LABO_TEST}/qcm`); await attendreAccueil(page)
  await page.locator('[data-labo-apparence] summary').click()
  const sons = page.locator('[data-labo-sons]')
  await expect(sons).not.toBeChecked()
  await sons.check()
  await page.reload(); await attendreAccueil(page)
  await page.locator('[data-labo-apparence] summary').click()
  await expect(page.locator('[data-labo-sons]')).toBeChecked()
})
