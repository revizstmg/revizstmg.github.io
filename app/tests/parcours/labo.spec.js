import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { preparer, etatEleve, attendreAccueil, etat } from './eleve.js'

// Labo de Gestion-Finance : accès réservé aux abonnés, six exercices, XP, clavier, stockage bloqué, 360 px.
const donnees = JSON.parse(readFileSync(new URL('../../src/labo/data/gf-sig-caf.json', import.meta.url), 'utf8'))
const THEME = './#/subject/gestion-finance/theme/gf-t2'
const LABO = './#/labo/gf-sig-caf'
const ONGLETS = ['escalier', 'flashcards', 'plus-moins', 'qcm', 'vrai-faux', 'classer', 'cas', 'calcul']
const nombre = (t) => Number(String(t).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'))
const badges = async (page) => { await page.locator('[data-onglet="parcours"]').click(); return page.locator('[data-labo-badges]') }
const xpAffiche = (page) => page.locator('[data-labo-niveau]').innerText().then((t) => Number(/(\d+) XP/.exec(t)[1]))

test('Premium : le Labo s’ouvre depuis l’onglet Outils du thème, et la fiche de cours mène à la section 8', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto(`${THEME}?tab=outils`); await attendreAccueil(page)
  const carte = page.locator('[data-labo-carte="gf-sig-caf"]')
  await expect(carte).toBeVisible()
  await expect(carte).toContainText('Labo : SIG, CAF et ratios')
  await carte.click()
  await expect(page).toHaveURL(/#\/labo\/gf-sig-caf\/parcours$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Labo : SIG, CAF et ratios')
  await expect(page.getByRole('tab', { name: /Parcours/ })).toHaveAttribute('aria-selected', 'true')
  await page.locator('[data-labo-cours="principal"]').click()
  await expect(page).toHaveURL(/#\/subject\/gestion-finance\/theme\/gf-t2\/chapter\/8$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('soldes intermédiaires de gestion')
  expect(erreurs).toEqual([])
})

test('Premium : la carte du Labo SIG/CAF est dans l’onglet Exercices des neuf chapitres de son chapitre du programme, pas ailleurs', async ({ page }) => {
  test.setTimeout(150000)
  const erreurs = await preparer(page)
  for (const idx of [8, 9, 10, 15, 17, 6, 11, 12, 18, 14]) {
    await page.goto(`${THEME}/chapter/${idx}`); await attendreAccueil(page)
    await page.getByRole('button', { name: /Exercices/ }).first().click()
    if (idx === 14) { await expect(page.locator('[data-labo-carte="gf-sig-caf"]')).toHaveCount(0); await expect(page.locator('[data-labo-carte="gf-financement-solvabilite"]')).toBeVisible(); continue }
    const carte = page.locator('[data-labo-carte="gf-sig-caf"]')
    await expect(carte, `chapitre ${idx}`).toBeVisible()
    if (idx === 10) { await carte.click(); await expect(page).toHaveURL(/#\/labo\/gf-sig-caf\/parcours$/); await expect(page.locator('[data-labo]')).toBeVisible() }
  }
  expect(erreurs).toEqual([])
})

test('compte gratuit : verrou Premium sur la page et sur la carte', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve(), { abonnement: null })
  await page.goto(LABO); await attendreAccueil(page)
  await expect(page.getByRole('heading', { name: 'Réservé aux abonnés' })).toBeVisible()
  await expect(page.locator('[data-labo]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Voir les offres' })).toBeVisible()
  await page.goto(`${THEME}?tab=outils`)
  await expect(page.locator('[data-labo-carte]')).toHaveCount(0)
  const ligne = page.getByRole('link', { name: /Labo : SIG, CAF et ratios/ })
  await expect(ligne).toBeVisible()
  await ligne.click()
  await expect(page).toHaveURL(/#\/offres$/)
  expect(erreurs).toEqual([])
})

test('adresses : onglet inconnu ou Labo inconnu', async ({ page }) => {
  await preparer(page)
  await page.goto(`${LABO}/n-importe-quoi`); await attendreAccueil(page)
  await expect(page).toHaveURL(/#\/labo\/gf-sig-caf\/parcours$/)
  await page.goto('./#/labo/inconnu')
  await expect(page.locator('[data-labo]')).toHaveCount(0)
  // /labo est l'accueil de l'espace Labo (plus une redirection vers le Labo de Gestion-Finance).
  await page.goto('./#/labo')
  await expect(page.locator('[data-labo-espace]')).toBeVisible()
  await expect(page.locator('[data-labo]')).toHaveCount(0)
})

for (const theme of ['light', 'dark']) {
  test(`360 px, sans erreur console, sans défilement horizontal, contraste AA (axe) : ${theme}`, async ({ page }) => {
    test.setTimeout(150000)
    const erreurs = await preparer(page, etatEleve({ theme }))
    await page.setViewportSize({ width: 360, height: 740 })
    for (const o of ONGLETS) {
      await page.goto(`${LABO}/${o}`); await attendreAccueil(page)
      await expect(page.locator('[data-labo]')).toBeVisible()
      await expect(page.locator('#labo-panneau h2, #labo-panneau [data-qcm-fin]').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${o} : défilement horizontal`).toBe(true)
      const resultat = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa']).analyze()
      expect(resultat.violations.map((v) => `${o} ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`), o).toEqual([])
      // cibles tactiles d'au moins 44 px
      const petits = await page.evaluate(() => [...document.querySelectorAll('.labo button, .labo a, .labo input:not([type=checkbox]), .labo summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 43.5 || r.width < 43.5) }).map((e) => e.textContent.trim().slice(0, 30)))
      expect(petits, `${o} : cibles trop petites`).toEqual([])
    }
    expect(erreurs).toEqual([])
  })
}

test('escalier : sept barres, formule et montant au toucher, nouvelle entreprise', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/escalier`); await attendreAccueil(page)
  await expect(page.locator('[data-barre]')).toHaveCount(8) // 7 SIG + la CAF, hors SIG
  await expect(page.getByText('La CAF n’est pas un solde intermédiaire de gestion')).toBeVisible()
  await page.locator('[data-barre="va"]').click()
  const detail = page.locator('[data-detail-barre]')
  await expect(detail).toContainText('Valeur ajoutée')
  await expect(detail).toContainText('Production de l’exercice − Consommations intermédiaires')
  await expect(page.locator('[data-barre="va"]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-barre="caf"]').click()
  await expect(detail).toContainText('Méthode soustractive')
  const avant = await page.locator('[data-entreprise]').innerText()
  const caAvant = await page.locator('[data-barre="ca"]').innerText()
  await page.locator('[data-nouvelle-entreprise]').click()
  await expect(detail).toContainText('Aucune barre choisie')
  await expect.poll(async () => (await page.locator('[data-entreprise]').innerText()) + (await page.locator('[data-barre="ca"]').innerText())).not.toBe(avant + caAvant)
  expect(erreurs).toEqual([])
})

test('flashcards : retourner (+2 XP une seule fois), cartes ratées en fin de paquet', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/flashcards`); await attendreAccueil(page)
  const n = donnees.flashcards.length
  await expect(page.locator('[data-flash-compteur]')).toContainText(`Carte 1 sur ${n}`)
  expect(await xpAffiche(page)).toBe(0)
  await page.locator('[data-flash-carte]').click()
  await expect(page.locator('[data-flash-carte]')).toContainText('Réponse')
  await expect(page.getByText('+2 XP')).toBeVisible()
  expect(await xpAffiche(page)).toBe(2)
  await page.locator('[data-flash-carte]').click() // retour au recto : pas de nouvel XP
  await page.locator('[data-flash-carte]').click()
  expect(await xpAffiche(page)).toBe(2)
  await page.locator('[data-flash-sais-pas]').click()
  await expect(page.locator('[data-flash-compteur]')).toContainText(`Carte 2 sur ${n + 1}`)
  for (let k = 2; k <= n + 1; k++) {
    await page.locator('[data-flash-carte]').click()
    await page.locator('[data-flash-sais]').click()
  }
  await expect(page.locator('[data-flash-fin]')).toBeVisible()
  expect(await xpAffiche(page)).toBe(2 * n)
  expect(erreurs).toEqual([])
})

test('+ ou − : piège, vérification, parfait = +15 XP', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/plus-moins`); await attendreAccueil(page)
  const f = donnees.plusMoins[0]
  const placer = async (el, signe) => {
    const touches = { '+': 1, '-': 2, x: 3 }[signe]
    for (let k = 0; k < touches; k++) await page.locator(`[data-element="${el.id}"]`).click()
  }
  // d'abord un essai raté : le premier élément laissé de côté
  for (const el of f.elements.slice(1)) await placer(el, el.signe)
  await page.locator('[data-verifier]').click()
  await expect(page.locator('[data-resultat-pm]')).toContainText(`${f.elements.length - 1}/${f.elements.length} bien placés`)
  await expect(page.locator('[data-formule-complete]')).toContainText(f.formule)
  expect(await xpAffiche(page)).toBe(0)
  await page.getByRole('button', { name: 'Recommencer' }).click()
  for (const el of f.elements) await placer(el, el.signe)
  await expect(page.locator(`[data-element="${f.elements[0].id}"]`)).toHaveAttribute('aria-label', /pas encore placé|plus|moins|ne fait pas partie/)
  await page.locator('[data-verifier]').click()
  await expect(page.locator('[data-resultat-pm]')).toContainText(`${f.elements.length}/${f.elements.length} bien placés`)
  expect(await xpAffiche(page)).toBe(15)
  await page.getByRole('button', { name: 'Formule suivante' }).click()
  await expect(page.locator('[data-formule]').nth(1)).toHaveAttribute('aria-pressed', 'true')
  expect(erreurs).toEqual([])
})

test('QCM : dix questions, indice, sans-faute et badge', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/qcm`); await attendreAccueil(page)
  await page.locator('[data-nb="10"]').click()
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 1 sur 10')
  // 1re question : indice, puis une mauvaise réponse pour voir la correction
  await page.locator('[data-indice]').click()
  await expect(page.locator('[data-indice-texte]')).toBeVisible()
  await page.locator('[data-choix="bonne"]').click()
  await expect(page.locator('[data-explication]')).toContainText('Bien joué')
  expect(await xpAffiche(page)).toBe(5) // 5 XP avec indice
  await page.locator('[data-suite]').click()
  for (let i = 2; i <= 10; i++) {
    await expect(page.locator('[data-qcm-compteur]')).toContainText(`Question ${i} sur 10`)
    await page.locator('[data-choix="bonne"]').click()
    await page.locator('[data-suite]').click()
  }
  await expect(page.locator('[data-qcm-fin]')).toContainText('10 sur 10')
  expect(await xpAffiche(page)).toBe(5 + 9 * 10)
  await page.locator('[data-rejouer]').click()
  await page.locator('[data-nb="10"]').click()
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 1 sur 10')
  // une erreur : « notions à revoir »
  await page.locator('[data-choix="mauvaise"]').first().click()
  await expect(page.locator('[data-explication]')).toContainText('Pas tout à fait')
  await page.locator('[data-suite]').click()
  for (let i = 2; i <= 10; i++) { await page.locator('[data-choix="bonne"]').click(); await page.locator('[data-suite]').click() }
  await expect(page.locator('[data-qcm-fin]')).toContainText('9 sur 10')
  await expect(page.locator('[data-qcm-fin]')).toContainText('Notions à revoir')
  await expect((await badges(page)).locator('summary')).toContainText('1 sur 5')
  expect(erreurs).toEqual([])
})

test('Vrai/Faux : 60 s, +3 XP par bonne réponse, −3 s par erreur, À retenir, record et badge', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  // Horloge simulée : la vérification « stable » de Playwright (images d'animation) peut rester bloquée, d'où click({ force: true }).
  await page.clock.install()
  await page.goto(`${LABO}/vrai-faux`); await attendreAccueil(page)
  await expect(page.locator('[data-vf-record]')).toContainText('Meilleur score : 0')
  await page.locator('[data-vf-start]').click()
  await expect(page.locator('[data-vf-temps]')).toContainText('Temps : 60 s')
  const verite = (texte) => donnees.vraiFaux.find((v) => v.texte === texte).vrai
  // une erreur volontaire : −3 s
  const premier = await page.locator('[data-vf-enonce]').innerText()
  await page.locator(`[data-vf-reponse="${verite(premier) ? 'faux' : 'vrai'}"]`).click({ force: true })
  await expect(page.locator('[data-vf-temps]')).toContainText(/Temps : 5[6-7] s/)
  // 15 bonnes réponses d'affilée
  for (let k = 0; k < 15; k++) {
    const t = await page.locator('[data-vf-enonce]').innerText()
    await page.locator(`[data-vf-reponse="${verite(t) ? 'vrai' : 'faux'}"]`).click({ force: true })
  }
  await expect(page.locator('[data-vf-score]')).toContainText('Score : 15')
  await page.clock.fastForward(61000)
  const fin = page.locator('[data-vf-fin]')
  await expect(fin).toBeVisible()
  await expect(fin).toContainText('15 bonnes réponses sur 16')
  await expect(fin).toContainText('À retenir')
  await expect(fin).toContainText('Badge « 15+ en Vrai/Faux » obtenu')
  await expect(page.locator('[data-vf-record]')).toContainText('Meilleur score : 15')
  expect(await xpAffiche(page)).toBe(45)
  await expect((await badges(page)).locator('summary')).toContainText('1 sur 5')
  expect(erreurs).toEqual([])
})

test('calcul guidé : saisie tolérante, indice, erreur ciblée, solution, entreprise bouclée, analyse', async ({ page }) => {
  test.setTimeout(180000)
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/calcul`); await attendreAccueil(page)
  await expect(page.locator('[data-compte] tbody tr').first()).toBeVisible() // contenu chargé avant de lire les chiffres
  // Le compte de résultat est lu à l'écran : les réponses attendues sont recalculées ici, indépendamment du moteur.
  const lire = async () => {
    const lignes = await page.locator('[data-compte] tbody tr').evaluateAll((trs) => trs.map((tr) => [tr.querySelector('th').textContent.trim(), tr.querySelector('td').textContent]))
    const v = (debut) => nombre(lignes.find(([l]) => l.startsWith(debut))?.[1] ?? '0')
    const n1 = nombre((await page.locator('[data-compte] p', { hasText: 'année précédente' }).innerText()).split(':').pop())
    return { ca: v('Production vendue'), ps: v('Production stockée'), pi: v('Production immobilisée'), subv: v('Subventions'), rep: v('Reprises'), pc: v('Produits de cession'), ap: v('Autres produits'),
      achats: v('Achats de matières'), vs: v('Variation de stocks'), aa: v('Autres achats'), imp: v('Impôts, taxes'), pers: v('Charges de personnel'), dot: v('Dotations'), vnc: v('Valeur nette'), ac: v('Autres charges'),
      pf: v('Produits financiers'), cf: v('Charges financières'), pex: v('Produits exceptionnels'), cex: v('Charges exceptionnelles'), part: v('Participation'), is: v('Impôts sur les bénéfices'), n1 }
  }
  const c = await lire()
  const production = c.ca + c.ps + c.pi
  const ci = c.achats + c.vs + c.aa
  const va = production - ci
  const ebe = va + c.subv - c.imp - c.pers
  const re = ebe + c.rep + c.pc + c.ap - c.dot - c.vnc - c.ac
  const rf = c.pf - c.cf
  const rcai = re + rf
  const rex = c.pex - c.cex
  const rn = rcai + rex - c.part - c.is
  const cafAdd = rn + c.dot - c.rep - c.pc + c.vnc
  const cafSous = ebe + c.ap + c.pf + c.pex - c.ac - c.cf - c.cex - c.part - c.is
  expect(cafAdd).toBe(cafSous)
  const pct = (x) => ((x / c.ca) * 100)
  const attendus = {
    production, ci, va, ebe, re, rf, rcai, rex, rn, cafAdd, cafSous,
    tVarCA: ((c.ca - c.n1) / c.n1) * 100, tVA: pct(va), tEBE: pct(ebe), tMarge: pct(rn),
  }
  const champ = (id) => page.locator(`#calc-${id}`)
  const ligne = (id) => page.locator(`[data-ligne="${id}"]`)
  const fmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

  // saisie illisible, puis erreur classique (production stockée négative : signe oublié) ou simple erreur
  await champ('production').fill('abc')
  await ligne('production').getByRole('button', { name: 'Vérifier' }).click()
  await expect(ligne('production').locator('[data-message]')).toContainText('Je ne comprends pas')
  await ligne('production').getByRole('button', { name: /Indice/ }).click()
  await expect(ligne('production').locator('[data-indice-texte]')).toContainText('Production vendue + Production stockée + Production immobilisée')
  await expect(ligne('production').locator('[data-solution]')).toHaveCount(0)
  await champ('production').fill(String(attendus.production + 5000))
  await champ('production').press('Enter')
  await expect(ligne('production').locator('[data-message]')).toContainText('✗')
  await champ('production').fill(String(attendus.production + 7000))
  await champ('production').press('Enter')
  await expect(ligne('production').locator('[data-solution]')).toBeVisible() // après 2 erreurs
  // CAF : chiffre d'affaires saisi à la place du résultat net
  await champ('cafAdd').fill(fmt(c.ca + c.dot - c.rep - c.pc + c.vnc))
  await champ('cafAdd').press('Enter')
  await expect(ligne('cafAdd').locator('[data-message]')).toContainText('Tu es parti du chiffre d’affaires')
  // solution de la 1re ligne
  await ligne('production').locator('[data-solution]').click()
  await expect(ligne('production').locator('[data-message]')).toContainText('Solution')
  await expect(champ('production')).toBeDisabled()

  // toutes les autres lignes, avec des écritures variées (espaces, €, virgule, signe moins typographique)
  let k = 0
  for (const [id, valeur] of Object.entries(attendus)) {
    if (id === 'production') continue
    const taux = id.startsWith('t')
    const formes = taux
      ? [() => valeur.toFixed(1).replace('.', ',') + ' %', () => valeur.toFixed(2).replace('-', '−')]
      : [() => fmt(valeur) + ' €', () => String(Math.round(valeur)).replace('-', '−'), () => String(Math.round(valeur) + 1)]
    await champ(id).fill(formes[k++ % formes.length]())
    await champ(id).press('Enter')
    await expect(ligne(id).locator('[data-message]'), id).toContainText('✓ Juste')
  }
  await expect(page.locator('[data-calcul-avancement]')).toContainText('15 calculs terminés sur 15')
  // 14 lignes justes à 5 XP (une avec indice ? non : l'indice a été ouvert sur la ligne 1, vue par la solution) + bonus d'entreprise
  expect(await xpAffiche(page)).toBe(14 * 5 + 25)

  // analyse : les trois phrases justes
  const analyse = page.locator('[data-analyse]')
  await expect(analyse).toBeVisible()
  await expect(page.locator('[data-valider-analyse]')).toBeDisabled()
  const phrases = [
    c.ca > c.n1 ? 'progresse' : 'recule',
    rn > 0 ? 'résultat net est positif' : 'résultat net est négatif',
    cafAdd > 0 ? 'La CAF est positive' : 'La CAF est négative',
  ]
  for (const p of phrases) await analyse.locator('label', { hasText: p }).locator('input').check()
  await page.locator('[data-valider-analyse]').click()
  await expect(analyse).toContainText('3 sur 3 phrases justes')
  await expect(analyse.locator('[data-analyse-modele]')).toContainText('Conclusion')
  expect(await xpAffiche(page)).toBe(14 * 5 + 25 + 10)
  await expect((await badges(page)).locator('summary')).toContainText('0 sur 5') // la solution a servi : pas de badge
  await page.getByRole('tab', { name: /Calcul guidé/ }).click()

  // le compte de résultat est repliable
  await page.locator('[data-compte] summary').click()
  await expect(page.locator('[data-compte] table').first()).toBeHidden()
  // changer d'onglet puis revenir : la progression est gardée ; une nouvelle entreprise repart de zéro
  await page.getByRole('tab', { name: /Escalier/ }).click()
  await page.getByRole('tab', { name: /Calcul guidé/ }).click()
  await expect(page.locator('[data-calcul-avancement]')).toContainText('15 calculs terminés sur 15')
  await page.locator('[data-nouvelle-entreprise]').click()
  await expect(page.locator('[data-calcul-avancement]')).toContainText('0 calcul terminé sur 15')
  expect(erreurs).toEqual([])
})

test('calcul guidé : entreprise bouclée sans indice = badge', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/calcul`); await attendreAccueil(page)
  // chaque ligne : une erreur, la solution lue sur la page… non : on lit les réponses sur l'indice impossible ; on passe par un oracle simple
  const lignes = await page.locator('[data-compte] tbody tr').evaluateAll((trs) => trs.map((tr) => [tr.querySelector('th').textContent.trim(), tr.querySelector('td').textContent]))
  const v = (d) => nombre(lignes.find(([l]) => l.startsWith(d))?.[1] ?? '0')
  const n1 = nombre((await page.locator('[data-compte] p', { hasText: 'année précédente' }).innerText()).split(':').pop())
  const ca = v('Production vendue'); const production = ca + v('Production stockée') + v('Production immobilisée')
  const ci = v('Achats de matières') + v('Variation de stocks') + v('Autres achats')
  const va = production - ci
  const ebe = va + v('Subventions') - v('Impôts, taxes') - v('Charges de personnel')
  const re = ebe + v('Reprises') + v('Produits de cession') + v('Autres produits') - v('Dotations') - v('Valeur nette') - v('Autres charges')
  const rf = v('Produits financiers') - v('Charges financières')
  const rex = v('Produits exceptionnels') - v('Charges exceptionnelles')
  const rn = re + rf + rex - v('Participation') - v('Impôts sur les bénéfices')
  const cafAdd = rn + v('Dotations') - v('Reprises') - v('Produits de cession') + v('Valeur nette')
  const reponses = { production, ci, va, ebe, re, rf, rcai: re + rf, rex, rn, cafAdd, cafSous: cafAdd, tVarCA: ((ca - n1) / n1) * 100, tVA: (va / ca) * 100, tEBE: (ebe / ca) * 100, tMarge: (rn / ca) * 100 }
  for (const [id, valeur] of Object.entries(reponses)) {
    await page.locator(`#calc-${id}`).fill(id.startsWith('t') ? valeur.toFixed(1) : String(Math.round(valeur)))
    await page.locator(`#calc-${id}`).press('Enter')
    await expect(page.locator(`[data-ligne="${id}"] [data-message]`), id).toContainText('✓ Juste')
  }
  await expect.poll(() => xpAffiche(page)).toBe(15 * 5 + 25)
  await expect((await badges(page)).locator('summary')).toContainText('1 sur 5')
  await page.locator('[data-labo-badges] summary').click()
  await expect(page.locator('[data-labo-badges]')).toContainText('Entreprise bouclée sans indice (obtenu)')
  expect(erreurs).toEqual([])
})

test('clavier seul : flèches entre onglets, Entrée sur les cartes et le QCM', async ({ page }) => {
  test.setTimeout(120000)
  const erreurs = await preparer(page)
  await page.goto(LABO); await attendreAccueil(page)
  await page.locator('[data-onglet="parcours"]').focus()
  for (const [touche, attendu] of [['ArrowRight', 'escalier'], ['ArrowRight', 'flashcards'], ['ArrowRight', 'plus-moins'], ['ArrowRight', 'qcm'], ['ArrowRight', 'vrai-faux'], ['ArrowRight', 'classer'], ['ArrowRight', 'cas'], ['ArrowRight', 'calcul'], ['ArrowRight', 'parcours'], ['ArrowLeft', 'calcul'], ['Home', 'parcours'], ['End', 'calcul'], ['Home', 'parcours'], ['ArrowRight', 'escalier'], ['ArrowRight', 'flashcards']]) {
    await page.keyboard.press(touche)
    await expect(page).toHaveURL(new RegExp(`#/labo/gf-sig-caf${'/' + attendu}$`))
    await expect(page.locator(`[data-onglet="${attendu}"]`)).toBeFocused()
    await expect(page.locator(`[data-onglet="${attendu}"]`)).toHaveAttribute('aria-selected', 'true')
  }
  // Flashcards : Entrée retourne la carte, Tab atteint « Je savais », Entrée passe à la suivante
  await page.locator('[data-flash-carte]').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-flash-carte]')).toContainText('Réponse')
  await page.keyboard.press('Tab')
  await expect(page.locator('[data-flash-sais-pas]')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('[data-flash-sais]')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-flash-compteur]')).toContainText(`Carte 2 sur ${donnees.flashcards.length}`)
  // QCM : tout au clavier
  await page.locator('[data-onglet="qcm"]').focus()
  await page.keyboard.press('Enter')
  await page.locator('[data-nb="10"]').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-qcm-compteur]')).toContainText('Question 1 sur 10')
  for (let i = 1; i <= 10; i++) {
    await page.locator('[data-choix="bonne"]').focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-suite]')).toBeFocused() // le focus suit la correction
    await page.keyboard.press('Enter')
  }
  await expect(page.locator('[data-qcm-fin]')).toContainText('10 sur 10')
  // + ou − : Entrée sur un élément le fait tourner, Entrée sur « Vérifier » corrige
  await page.locator('[data-onglet="plus-moins"]').focus()
  await page.keyboard.press('Enter')
  const premier = page.locator('[data-element]').first()
  await premier.focus()
  await page.keyboard.press('Enter')
  await expect(premier).toHaveAttribute('aria-label', /: plus\./)
  await page.keyboard.press('Enter')
  await expect(premier).toHaveAttribute('aria-label', /: moins\./)
  await page.locator('[data-verifier]').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-resultat-pm]')).toBeVisible()
  // Vrai/Faux : « Commencer » puis « Vrai » au clavier
  await page.locator('[data-onglet="vrai-faux"]').focus()
  await page.keyboard.press('Enter')
  await page.locator('[data-vf-start]').focus()
  await page.keyboard.press('Enter')
  await page.locator('[data-vf-reponse="vrai"]').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-vf-reponse]')).toHaveCount(2)
  await expect(page.locator('[data-vf-temps]')).toContainText('Temps :')
  // Calcul guidé : saisie puis Entrée dans le champ
  await page.locator('[data-onglet="calcul"]').focus()
  await page.keyboard.press('Enter')
  await page.locator('#calc-production').focus()
  await page.keyboard.type('12')
  await page.keyboard.press('Enter')
  await expect(page.locator('[data-ligne="production"] [data-message]')).toContainText('✗')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Vérifier' }).first()).toBeFocused()
  expect(erreurs).toEqual([])
})

test('XP : gardé par compte après rechargement et ajouté à l’XP du site', async ({ page }) => {
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/flashcards`); await attendreAccueil(page)
  await page.locator('[data-flash-carte]').click()
  expect(await xpAffiche(page)).toBe(2)
  await expect.poll(async () => (await etat(page)).xp).toBeGreaterThanOrEqual(2)
  const cle = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('stmg_labo')))
  expect([...cle].sort()).toEqual(['stmg_labo_prog_v1', 'stmg_labo_suivi_v1', 'stmg_labo_v1', 'stmg_labo_xpjour_v1']) // XP du Labo, progression du Labo, suivi (reprise, erreurs) et plafond d'XP du jour, par compte
  await page.reload(); await attendreAccueil(page)
  expect(await xpAffiche(page)).toBe(2)
  expect(erreurs).toEqual([])
})

test('stockage bloqué : le Labo fonctionne sans erreur', async ({ page }) => {
  const erreurs = await preparer(page)
  // Le stockage du Labo (et lui seul) refuse de lire et d'écrire.
  await page.addInitScript(() => {
    const lire = Storage.prototype.getItem
    const ecrire = Storage.prototype.setItem
    Storage.prototype.getItem = function (k) { if (String(k).startsWith('stmg_labo')) throw new DOMException('bloqué', 'SecurityError'); return lire.call(this, k) }
    Storage.prototype.setItem = function (k, v) { if (String(k).startsWith('stmg_labo')) throw new DOMException('bloqué', 'SecurityError'); return ecrire.call(this, k, v) }
  })
  await page.goto(`${LABO}/flashcards`); await attendreAccueil(page)
  await expect(page.locator('[data-labo]')).toBeVisible()
  await page.locator('[data-flash-carte]').click()
  await expect(page.getByText('+2 XP')).toBeVisible()
  expect(await xpAffiche(page)).toBe(2)
  for (const o of ['escalier', 'plus-moins', 'qcm', 'vrai-faux', 'calcul']) {
    await page.getByRole('tab', { name: new RegExp(o === 'plus-moins' ? '\\+ ou' : o === 'calcul' ? 'Calcul' : o === 'vrai-faux' ? 'Vrai' : o, 'i') }).click()
    await expect(page.locator('#labo-panneau h2').first()).toBeVisible()
  }
  expect(erreurs).toEqual([])
})

test('mouvement réduit : pas d’animation de retournement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const erreurs = await preparer(page)
  await page.goto(`${LABO}/flashcards`); await attendreAccueil(page)
  await page.addInitScript(() => { window.__anim = 0 })
  const anims = await page.evaluate(() => { let n = 0; document.addEventListener('animationstart', () => n++); window.__n = () => n; return 0 })
  await page.locator('[data-flash-carte]').click()
  await page.waitForTimeout(500)
  expect(await page.evaluate(() => window.__n())).toBe(anims)
  expect(erreurs).toEqual([])
})

// La pastille « +2 XP » ne doit jamais flotter sur le contenu : elle reste en bas de l'écran, au-dessus de la barre d'onglets.
test('la pastille d’XP est en bas de l’écran et ne couvre pas la carte retournée', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 })
  await preparer(page)
  await page.goto(`${LABO}/flashcards`); await attendreAccueil(page)
  await page.locator('[data-flash-carte]').click()
  const toast = page.locator('.labo-toast').first()
  await expect(toast).toBeVisible()
  const t = await toast.boundingBox(), c = await page.locator('[data-flash-carte]').boundingBox()
  expect(t.y).toBeGreaterThan(780 * 0.6)
  expect(t.y).toBeGreaterThan(c.y + c.height - 1) // sous la carte, jamais dessus
})
