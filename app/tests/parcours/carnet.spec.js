import { addDays } from '../../src/data/srs.js'
import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil, etatEleve, etat } from './eleve.js'

// Revoir mes erreurs : une question ratée reste retravaillable par matière. Réussie le
// jour où elle est due, elle passe dans la boîte suivante (revue 3 jours plus
// tard) ; elle ne sort qu'après trois réussites espacées.
const QUESTION = {
  q: 'TVA à décaisser = TVA collectée − … ?',
  choices: ['TVA déductible', 'Chiffre d’affaires', 'Marge commerciale', 'Résultat'],
  answer: 0,
  explain: 'TVA à décaisser = TVA collectée − TVA déductible.',
}

test('une question ratée se refait par matière, puis s’espace', async ({ page }) => {
  const erreurs = await preparer(page, etatEleve({ erreurs: [{ id: `qcm|${QUESTION.q}`, themeId: 'gf-t1', type: 'qcm', q: QUESTION, le: '2026-10-01' }] }))
  await page.goto('./')
  await attendreAccueil(page)
  await page.goto('./#/revision')
  await expect(page.locator('#revision-carnet')).toHaveCount(0)
  await page.getByRole('button', { name:'Retravailler mes erreurs',exact:true }).click()
  await expect(page.locator('[data-paquet]')).toHaveCount(1)
  await page.locator('[data-paquet="gestion-finance"]').click()
  await expect(page.locator('[data-flashcard]')).toContainText('TVA à décaisser')
  await page.getByRole('button', { name: 'Retourner la carte' }).click()
  await expect(page.locator('.flash-back')).toContainText('TVA déductible')
  await expect(page.getByRole('link', { name: /Revoir ce cours/ })).toHaveAttribute('href', /#\/subject\/gestion-finance\/theme\/gf-t1/)
  await page.getByRole('button', { name: '✓ Je savais' }).click()
  await expect(page.getByRole('button', { name: 'Changer de matière' })).toBeVisible()
  const [entree] = (await etat(page)).erreurs
  expect(entree).toMatchObject({ boite: 1 })
  expect(entree.due).toBe(addDays(entree.le,3))
  expect(erreurs).toEqual([])
})
