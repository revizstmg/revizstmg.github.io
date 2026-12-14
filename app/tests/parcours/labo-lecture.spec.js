import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'
import { installerLecture, LECTURE, LECTURE_AR } from './lecture-fixture.js'

// Labo « Compréhension écrite » (langues) : accès Premium, choix et mémoire du niveau, lecture complète d'un texte A2 avec chaque
// type de question, texte toujours accessible, 360 px clair et sombre, arabe de droite à gauche, clavier, reprise, espace Labo.
const REGLES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const axe = async (page) => {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))))
  const r = await new AxeBuilder({ page }).withTags(REGLES).analyze()
  const infos = await page.evaluate(() => { const o = (e) => e ? `${e.tagName}.${String(e.className).slice(0, 40)}` : 'null'; return [...document.querySelectorAll('[data-lec-vue]')].map((b) => { const r = b.getBoundingClientRect(); return `${b.dataset.lecVue}@${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)}x${Math.round(r.height)} sy=${Math.round(scrollY)} h=${Math.round(document.querySelector('.mobile-site-header')?.getBoundingClientRect().height || 0)} top=${o(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))}` }).join(' ; ') })
  return r.violations.map((v) => `${v.id} (${v.nodes.length}) : ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}${v.id === 'target-size' ? ' DIAG ' + infos + ' ' + JSON.stringify(v.nodes.map((n) => n.any.map((a) => a.message))) : ''}`)
}
const sansDefilement = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
const ouvrir = async (page, adresse = LECTURE) => { await page.goto(adresse); await attendreAccueil(page) }
const niveau = (page, n) => page.locator(`[data-niveau="${n}"]`)
const texte = (page, id) => page.locator(`[data-texte="${id}"]`)
const suite = (page) => page.locator('[data-suite]')

// Remet les éléments d'une question « ordre » dans l'ordre juste avec les boutons monter / descendre.
async function ordonner(page) {
  for (let essai = 0; essai < 20; essai++) {
    const ordre = await page.locator('[data-ordre-element]').evaluateAll((l) => l.map((e) => Number(e.dataset.ordreElement)))
    const faux = ordre.findIndex((el, pos) => el !== pos)
    if (faux < 0) return
    await page.locator(`[data-monter="${faux}"]`).click()
  }
  throw new Error('ordre introuvable')
}

test('compte gratuit : le Labo de lecture est verrouillé', async ({ page }) => {
  await preparer(page, etatEleve(), { abonnement: null })
  await installerLecture(page)
  await ouvrir(page, `${LECTURE}/lecture`)
  await expect(page.getByRole('heading', { name: 'Réservé aux abonnés' })).toBeVisible()
  await expect(page.locator('[data-lecture-niveau], [data-lecture-liste]')).toHaveCount(0)
})

test('choix du niveau : trois cartes, niveau mémorisé par langue, modifiable à tout moment', async ({ page }) => {
  const erreurs = await preparer(page)
  await installerLecture(page)
  await ouvrir(page)
  await expect(page).toHaveURL(/#\/labo\/(fixture-lecture|lng-en-lecture)\/lecture$/) // l'adresse sans onglet ouvre directement la lecture
  for (const n of ['A2', 'B1', 'B2']) await expect(niveau(page, n)).toBeVisible()
  await expect(page.locator('[data-lecture-liste]')).toHaveCount(0) // pas de niveau choisi : on demande
  await niveau(page, 'B1').click()
  await expect(page.locator('[data-niveau-actuel]')).toHaveText('B1')
  await expect(page.locator('[data-lec-textes] li')).toHaveCount(6)
  await expect(texte(page, 'en-b1-1')).toHaveAttribute('data-etat', 'a-lire')
  // Le niveau survit au rechargement, et il est propre à ce Labo : l'arabe n'a rien choisi.
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-niveau-actuel]')).toHaveText('B1')
  await ouvrir(page, LECTURE_AR)
  await expect(niveau(page, 'A2')).toBeVisible()
  await ouvrir(page)
  await page.locator('[data-changer-niveau]').click()
  await niveau(page, 'A2').click()
  await expect(page.locator('[data-niveau-actuel]')).toHaveText('A2')
  await expect(texte(page, 'en-a2-1')).toContainText('A day at the market')
  await expect(texte(page, 'en-a2-1')).toContainText('mots')
  expect(erreurs).toEqual([])
})

test('lecture complète d’un texte A2 : chaque type de question, surbrillance, résultat, niveau supérieur proposé', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await installerLecture(page)
  await ouvrir(page)
  await niveau(page, 'A2').click()
  await texte(page, 'en-a2-1').click()
  await expect(page.locator('[data-lec-compteur]')).toContainText('Question 1 sur 7')
  await expect(page.locator('[data-lec-corps]')).toContainText('Tom works at the market')
  await expect(page.locator('[data-lec-corps]')).toHaveAttribute('lang', 'en')
  await expect(page.locator('[data-lec-corps]')).toHaveAttribute('dir', 'ltr')

  // 1. qcm : bonne réponse, explication, « Revoir dans le texte » surligne le passage
  await page.locator('[data-choix="bonne"]').click()
  await expect(page.locator('[data-explication]')).toContainText('Bien joué')
  await page.locator('[data-revoir-texte]').click()
  await expect(page.locator('mark.labo-lec-surligne')).toContainText('Tom works at the market in his town.')
  await suite(page).click()
  // 2. vrai/faux : « Faux » (juste), puis la phrase qui le prouve parmi les phrases du texte
  await expect(page.locator('[data-lec-question="vf"]')).toBeVisible()
  await page.locator('[data-vf="faux"]').click()
  await expect(page.locator('[data-vf-justification]')).toBeVisible()
  await expect(page.locator('[data-phrase-choix]')).toHaveCount(4)
  await page.locator('[data-phrase-choix="bonne"]').click()
  await expect(page.locator('[data-explication]')).toContainText('Bien joué')
  await expect(page.locator('mark.labo-lec-surligne')).toContainText('The market opens at eight o’clock every morning.') // phrase juste en surbrillance
  await suite(page).click()
  // 3. vocabulaire
  await expect(page.locator('[data-lec-question="vocab"]')).toContainText('stall')
  await page.locator('[data-choix="bonne"]').click()
  await suite(page).click()
  // 4. ordre : monter / descendre, vérifier
  await expect(page.locator('[data-lec-question="ordre"]')).toBeVisible()
  await ordonner(page)
  await page.locator('[data-verifier]').click()
  await expect(page.locator('[data-explication]')).toContainText('Bien joué')
  await suite(page).click()
  // 5. inférence
  await expect(page.locator('[data-lec-question="inference"]')).toBeVisible()
  await page.locator('[data-choix="bonne"]').click()
  await suite(page).click()
  // 6. vrai/faux : une valeur juste mais une mauvaise phrase compte comme faux
  await page.locator('[data-vf="vrai"]').click()
  await page.locator('[data-phrase-choix="mauvaise"]').first().click()
  await expect(page.locator('[data-explication]')).toContainText('pas la bonne phrase')
  await suite(page).click()
  // 7. dernier qcm
  await page.locator('[data-choix="bonne"]').click()
  await expect(suite(page)).toContainText('Voir mon résultat')
  await suite(page).click()
  await expect(page.locator('[data-lecture-fin]')).toBeVisible()
  await expect(page.locator('[data-lec-score-final]')).toHaveText('6 sur 7')
  await expect(page.locator('[data-monter-niveau]')).toBeVisible() // 86 % : on propose, sans rien imposer
  await expect(page.locator('[data-niveau-sup="B1"]')).toBeVisible()
  await expect(page.locator('[data-texte-suivant]')).toContainText('texte A2 2')
  await expect(page.locator('[data-vers-erreurs]')).toContainText('Revoir mes erreurs (1)')
  expect(erreurs).toEqual([])
  // Le résultat est enregistré : texte réussi, meilleur score ; le niveau n'a pas changé.
  await page.locator('[data-vers-liste]').first().click()
  await expect(texte(page, 'en-a2-1')).toHaveAttribute('data-etat', 'reussi')
  await expect(texte(page, 'en-a2-1')).toContainText('Meilleur : 86 %')
  await expect(page.locator('[data-niveau-actuel]')).toHaveText('A2')
  await expect(page.locator('[data-lec-reussis]')).toHaveText('1/6')
  // Banque « À revoir » : la question ratée revient, avec le texte à côté
  await page.getByRole('tab', { name: /À revoir/ }).click()
  await expect(page.locator('[data-erreurs-compteur]')).toContainText('Lecture')
  await expect(page.locator('[data-lec-corps]')).toContainText('Tom works at the market')
  await expect(page.locator('[data-lec-question="vf"]')).toBeVisible()
  // Parcours : une seule étape « Lire et répondre » avec le niveau
  await page.getByRole('tab', { name: /Parcours/ }).click()
  await expect(page.locator('[data-parcours-liste] [data-parcours-etape]')).toHaveCount(1)
  await expect(page.locator('[data-parcours-etape="lecture"]')).toContainText('Lire et répondre')
  await expect(page.locator('[data-parcours-etape="lecture"]')).toContainText('Niveau A2 · 1 sur 4 textes réussis')
})

test('mobile 360 px : onglets Texte / Question, le texte n’est jamais rechargé ni perdu, taille et glossaire', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  const erreurs = await preparer(page)
  await installerLecture(page)
  await ouvrir(page)
  await niveau(page, 'A2').click()
  await texte(page, 'en-a2-1').click()
  await sansDefilement(page)
  await expect(page.locator('[data-lec-texte]')).toBeHidden() // vue « Question » au départ : l'onglet du texte est juste au-dessus
  await expect(page.locator('[data-lec-vue="texte"]')).toBeVisible()
  await page.locator('[data-lec-corps]').evaluate((e) => { e.dataset.marque = 'meme-noeud' })
  await page.locator('[data-lec-vue="texte"]').click()
  await expect(page.locator('[data-lec-texte]')).toBeVisible()
  await expect(page.locator('[data-lec-questions]')).toBeHidden()
  await sansDefilement(page)
  // Taille du texte réglable, mémorisée ; glossaire replié puis déplié
  const taille = () => page.locator('[data-lec-corps]').evaluate((e) => parseFloat(getComputedStyle(e).fontSize))
  const t0 = await taille()
  await page.locator('[data-taille="plus"]').click()
  expect(await taille()).toBeGreaterThan(t0)
  await page.locator('[data-taille="moins"]').click()
  await page.locator('[data-taille="moins"]').click()
  expect(await taille()).toBeLessThan(t0)
  await expect(page.locator('[data-glossaire]')).toHaveCount(0)
  await page.locator('[data-glossaire-bouton]').click()
  await expect(page.locator('[data-glossaire]')).toContainText('étal')
  // Répondre puis « Revoir dans le texte » : on passe au texte, passage surligné, retour à la question
  await page.locator('[data-lec-vue="questions"]').click()
  await page.locator('[data-choix="bonne"]').click()
  await page.locator('[data-revoir-texte]').click()
  await expect(page.locator('[data-lec-texte]')).toBeVisible()
  await expect(page.locator('mark.labo-lec-surligne')).toBeInViewport()
  await expect(page.locator('[data-lec-corps]')).toHaveAttribute('data-marque', 'meme-noeud') // même nœud : le texte n'a pas été rechargé
  await page.locator('[data-lec-vue="questions"]').click()
  await suite(page).click()
  await expect(page.locator('[data-lec-compteur]')).toContainText('Question 2 sur 7')
  await expect(page.locator('[data-lec-corps]')).toHaveAttribute('data-marque', 'meme-noeud')
  // Cibles tactiles d'au moins 44 px
  const petites = await page.locator('[data-lecteur] button:visible').evaluateAll((l) => l.map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim().slice(0, 20), w: r.width, h: r.height } }).filter((b) => b.h < 43.5 || b.w < 43.5))
  expect(petites).toEqual([])
  expect(erreurs).toEqual([])
})

for (const theme of ['light', 'dark']) {
  test(`accessibilité (axe) : niveau, liste, question, ordre, texte et fin, en ${theme === 'dark' ? 'sombre' : 'clair'} à 360 px`, async ({ page }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width: 360, height: 740 })
    await preparer(page, etatEleve({ theme }))
    await installerLecture(page)
    const trouves = {}
    const mesure = async (nom) => { const d = await axe(page); if (d.length) trouves[nom] = d }
    await ouvrir(page)
    await mesure('niveau')
    await niveau(page, 'A2').click()
    await mesure('liste')
    await texte(page, 'en-a2-1').click()
    await mesure('question')
    await page.locator('[data-choix="bonne"]').click()
    await page.locator('[data-revoir-texte]').click()
    await mesure('texte surligné')
    await page.locator('[data-lec-vue="questions"]').click()
    await mesure('retour')
    await suite(page).click()
    await page.locator('[data-vf="faux"]').click()
    await mesure('phrases du vrai/faux')
    await page.locator('[data-phrase-choix="bonne"]').click()
    await suite(page).click()
    await page.locator('[data-choix="bonne"]').click(); await suite(page).click()
    await mesure('ordre')
    await ordonner(page)
    await page.locator('[data-verifier]').click()
    await mesure('ordre vérifié')
    expect(trouves).toEqual({})
  })
}

test('clavier : touches 1 à 4 et Entrée, vrai/faux V et F, flèches de l’ordre au clavier', async ({ page }) => {
  await preparer(page)
  await installerLecture(page)
  await ouvrir(page)
  await niveau(page, 'A2').click()
  await texte(page, 'en-a2-1').click()
  // Les touches numérotées suivent l'ordre affiché : on cherche la position de la bonne réponse.
  const pos = await page.locator('[data-choix]').evaluateAll((l) => l.findIndex((e) => e.dataset.choix === 'bonne'))
  await page.keyboard.press(String(pos + 1))
  await expect(page.locator('[data-explication]')).toContainText('Bien joué')
  await expect(suite(page)).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-lec-compteur]')).toContainText('Question 2 sur 7')
  await page.keyboard.press('f')
  const posPhrase = await page.locator('[data-phrase-choix]').evaluateAll((l) => l.findIndex((e) => e.dataset.phraseChoix === 'bonne'))
  await page.keyboard.press(String(posPhrase + 1))
  await expect(page.locator('[data-explication]')).toContainText('Bien joué')
  await page.keyboard.press('Enter')
  await page.keyboard.press(String(await page.locator('[data-choix]').evaluateAll((l) => l.findIndex((e) => e.dataset.choix === 'bonne')) + 1))
  await page.keyboard.press('Enter')
  // Ordre : le focus suit l'élément déplacé, tout se fait au clavier (Tab, Entrée)
  const premier = await page.locator('[data-ordre-element]').first().getAttribute('data-ordre-element')
  const bas = page.locator(`[data-descendre="${premier}"]`)
  await bas.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator(`[data-descendre="${premier}"]`)).toBeFocused()
  expect(await page.locator('[data-ordre-element]').nth(1).getAttribute('data-ordre-element')).toBe(premier)
  // Les onglets du Labo gardent leur navigation aux flèches
  await page.locator('#labo-onglet-lecture').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[role="tab"][aria-selected="true"]')).not.toHaveText(/Lecture/)
})

test('arabe : texte de droite à gauche (dir=rtl, lang=ar), sans défilement horizontal, axe, clair et sombre', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 360, height: 740 })
  const erreurs = await preparer(page)
  await installerLecture(page)
  await ouvrir(page, LECTURE_AR)
  await niveau(page, 'A2').click()
  await expect(texte(page, 'ar-a2-1')).toBeVisible()
  await texte(page, 'ar-a2-1').click()
  await page.locator('[data-lec-vue="texte"]').click()
  const corps = page.locator('[data-lec-corps]')
  await expect(corps).toHaveAttribute('dir', 'rtl')
  await expect(corps).toHaveAttribute('lang', 'ar')
  expect(await corps.evaluate((e) => getComputedStyle(e).direction)).toBe('rtl')
  expect(await corps.evaluate((e) => getComputedStyle(e).textAlign)).toMatch(/right|start/)
  await sansDefilement(page)
  await page.locator('[data-lec-vue="questions"]').click()
  await expect(page.locator('[data-lec-question] [lang="ar"][dir="rtl"]').first()).toBeVisible()
  await page.locator('[data-choix="bonne"]').click()
  await sansDefilement(page)
  expect(await axe(page)).toEqual([])
  expect(erreurs).toEqual([])
})

test('reprise : une partie en cours survit au rechargement (question, réponse, score)', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await installerLecture(page)
  await ouvrir(page)
  await niveau(page, 'A2').click()
  await texte(page, 'en-a2-1').click()
  await page.locator('[data-choix="bonne"]').click(); await suite(page).click()
  await page.locator('[data-vf="faux"]').click()
  await page.locator('[data-phrase-choix="bonne"]').click(); await suite(page).click()
  await expect(page.locator('[data-lec-compteur]')).toContainText('Question 3 sur 7')
  await page.locator('[data-vers-liste]').click()
  await expect(texte(page, 'en-a2-1')).toHaveAttribute('data-etat', 'en-cours')
  await expect(texte(page, 'en-a2-1')).toContainText('question 3/7')
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-reprendre]')).toContainText('question 3/7')
  await page.locator('[data-reprendre]').click()
  await expect(page.locator('[data-lec-compteur]')).toContainText('Question 3 sur 7')
  // On finit : les deux premières bonnes réponses sont conservées (il suffit de bien répondre ensuite pour 7 sur 7)
  await page.locator('[data-choix="bonne"]').click(); await suite(page).click()
  await ordonner(page); await page.locator('[data-verifier]').click(); await suite(page).click()
  await page.locator('[data-choix="bonne"]').click(); await suite(page).click()
  await page.locator('[data-vf="vrai"]').click(); await page.locator('[data-phrase-choix="bonne"]').click(); await suite(page).click()
  await page.locator('[data-choix="bonne"]').click(); await suite(page).click()
  await expect(page.locator('[data-lec-score-final]')).toHaveText('7 sur 7')
  await expect(page.locator('[data-vers-erreurs]')).toHaveCount(0)
  // Une fois fini, plus rien à reprendre
  await page.reload(); await attendreAccueil(page)
  await expect(page.locator('[data-reprendre]')).toHaveCount(0)
  expect(erreurs).toEqual([])
})

test('maîtrise : quatre textes réussis maîtrisent le niveau (jauge du parcours, carte de l’espace Labo)', async ({ page }) => {
  test.setTimeout(150000)
  const erreurs = await preparer(page)
  await installerLecture(page)
  await page.addInitScript(() => {
    if (sessionStorage.getItem('__lec_prog')) return
    sessionStorage.setItem('__lec_prog', '1')
    const t = (n) => [`en-a2-${n}`, { niveau: 'A2', meilleur: 90, parties: 1 }]
    localStorage.setItem('stmg_labo_prog_v1', JSON.stringify({ '00000000-0000-4000-8000-000000000001': { labos: { 'fixture-lecture': { modules: { lecture: { meilleur: 90, parties: 3 } }, derniere: null, lecture: { niveau: 'A2', textes: Object.fromEntries([2, 3, 4].map(t)) } } }, jours: [], dernier: null } }))
  })
  await ouvrir(page)
  await expect(page.locator('[data-lec-reussis]')).toHaveText('3/6')
  await texte(page, 'en-a2-1').click()
  for (const f of [
    async () => { await page.locator('[data-choix="bonne"]').click() },
    async () => { await page.locator('[data-vf="faux"]').click(); await page.locator('[data-phrase-choix="bonne"]').click() },
    async () => { await page.locator('[data-choix="bonne"]').click() },
    async () => { await ordonner(page); await page.locator('[data-verifier]').click() },
    async () => { await page.locator('[data-choix="bonne"]').click() },
    async () => { await page.locator('[data-vf="vrai"]').click(); await page.locator('[data-phrase-choix="bonne"]').click() },
    async () => { await page.locator('[data-choix="bonne"]').click() },
  ]) { await f(); await suite(page).click() }
  await expect(page.locator('.labo-toast-niveau', { hasText: 'Niveau A2 maîtrisé' })).toBeVisible()
  await page.getByRole('tab', { name: /Parcours/ }).click()
  await expect(page.locator('[data-parcours-pct]')).toHaveText('100 %')
  await expect(page.locator('[data-parcours-manque]')).toContainText('Chapitre maîtrisé')
  // Espace Labo : la carte Langues, puis la langue
  await page.goto('./#/labo'); await attendreAccueil(page)
  await expect(page.locator('[data-labo-matiere="langues"]')).toBeVisible()
  await expect(page.locator('[data-labo-matiere="langues"] [data-labo-compte]')).toContainText(/\d+ langues? · 1 maîtrisé/)
  await expect(page.locator('[data-labo-matiere="eps"]')).toHaveCount(0)
  await page.locator('[data-labo-matiere="langues"]').click()
  await expect(page).toHaveURL(/#\/labo\/m\/langues$/)
  await expect(page.locator('[data-labo-ligne="fixture-lecture"]')).toHaveAttribute('data-etat', 'maitrise')
  await expect(page.locator('[data-labo-ligne="fixture-lecture"]')).toContainText('Niveau A2')
  await expect(page.locator('[data-labo-ligne="fixture-lecture-ar"]')).toHaveAttribute('data-etat', 'pas-commence')
  await page.locator('[data-labo-ligne="fixture-lecture"]').click()
  await expect(page).toHaveURL(/#\/labo\/(fixture-lecture|lng-en-lecture)\/lecture$/)
  expect(erreurs).toEqual([])
})

test('accès depuis le hub des langues : lien « Labo : compréhension écrite » (Premium)', async ({ page }) => {
  const erreurs = await preparer(page)
  await installerLecture(page)
  await ouvrir(page, './#/subject/langues/theme/lng-en-comp')
  const lien = page.locator('[data-labo-lecture-lien]')
  await expect(lien).toHaveCount(1)
  await expect(lien).toContainText('Labo : compréhension écrite')
  await lien.click()
  await expect(page).toHaveURL(/#\/labo\/(fixture-lecture|lng-en-lecture)\/lecture$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('compréhension écrite')
  expect(erreurs).toEqual([])
})
