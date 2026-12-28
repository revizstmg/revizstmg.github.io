import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preparer, etatEleve, attendreAccueil } from './eleve.js'

// Labo et Scroll dans une autre langue : l'interface est traduite, le contenu des exercices reste en français et le signale (lang="fr").
const ATTENDUS = {
  en: { labo: 'Lab', matiere: 'Law', niveaux: ['Easy', 'Medium', 'Hard', 'Bac'], commencer: 'Start', consigne: /true or false|correct answer|right category|Write your answer|Tap each item|Read the situation/, verifier: /Exercise 1 of 5/, scroll: 'Exercises as you scroll' },
  ar: { labo: 'المختبر', matiere: 'القانون', niveaux: ['سهل', 'متوسط', 'صعب', 'الباكالوريا'], commencer: 'ابدأ', consigne: /[\u0600-\u06FF]/, verifier: /التمرين 1 من 5/, scroll: 'تمارين مع التمرير' },
}
for (const [lang, a] of Object.entries(ATTENDUS)) {
  test(`Labo et Scroll traduits : ${lang}`, async ({ page }) => {
    const erreurs = await preparer(page, etatEleve({ lang }))
    await page.goto('./#/labo'); await attendreAccueil(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText(a.labo)
    await expect(page.locator('[data-labo-matiere="droit-economie"], [data-labo-matiere="droit"]').first()).toContainText(a.matiere)
    await page.goto('./#/labo/gf-sig-caf/parcours')
    for (const [i, nom] of a.niveaux.entries()) await expect(page.locator('.labo-segment[data-niveau]').nth(i)).toContainText(nom)
    await page.locator('[data-taille="5"]').click()
    const axe = await new AxeBuilder({ page }).include('[data-labo]').analyze()
    expect(axe.violations.map((v) => v.id)).toEqual([])
    await expect(page.locator('[data-commencer]')).toHaveText(a.commencer)
    await page.locator('[data-commencer]').click()
    await expect(page.locator('[data-seance-compteur]')).toContainText(a.verifier)
    await expect(page.locator('[data-consigne]')).toHaveText(a.consigne)
    // L'exercice est tiré au hasard ; un classement garde un titre masqué avant son contenu.
    const contenu = page.locator('#labo-panneau [lang="fr"]').filter({ visible: true }).first()
    await expect(contenu).toBeVisible()
    await expect(contenu).toHaveAttribute('dir', 'ltr')
    await page.goto('./#/scroll')
    await expect(page.getByRole('heading', { name: a.scroll })).toBeVisible()
    expect(erreurs).toEqual([])
  })
}
