import { test, expect } from '@playwright/test'
import { preparer, etatEleve } from './eleve.js'

const MOI = '00000000-0000-4000-8000-000000000001'

test('mur : un message envoyé sans réponse puis rendu anonyme ne reste pas en ligne avec le nom', async ({ page }) => {
  await preparer(page, etatEleve({ classCode: 'ABC234' }))
  const mur = new Map()
  let premier = true
  await page.route('https://*.supabase.co/**', async (route) => {
    const req = route.request(), url = req.url(), json = (x, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(x) })
    if (url.includes('/class_wall')) {
      if (req.method() === 'POST') {
        const l = JSON.parse(req.postData())[0]
        mur.set(l.id, l)
        if (premier) { premier = false; return route.abort() } // enregistré, mais la réponse se perd
        return json([l], 201)
      }
      if (req.method() === 'DELETE') { mur.delete(decodeURIComponent(url.match(/id=eq\.([^&]+)/)[1])); return json([]) }
      return json([])
    }
    if (url.includes('revizstmg_classe')) return json([{ code: 'ABC234', label: 'T1', owner_name: 'P' }])
    if (url.includes('/class_member')) return json([{ class_code: 'ABC234', device_id: MOI, name: 'Léa Test', role: 'eleve' }])
    return json([])
  })
  await page.goto('./#/classe?vue=wall')
  const zone = page.locator('textarea').first()
  await zone.fill('Je ne comprends pas le BFR')
  const publier = page.getByRole('button', { name: 'Publier', exact: true })
  await publier.click()
  await expect(page.locator('#mur-alerte')).toBeVisible()
  await expect(publier).toBeEnabled()
  await page.locator('input[type=checkbox]').first().check()
  await publier.click()
  await expect(zone).toHaveValue('')
  expect([...mur.values()].map((l) => l.is_anon)).toEqual([true])
})

test('professeur : une classe de Terminale est suivie en Terminale, même avec des scores de Première', async ({ page }) => {
  await preparer(page, etatEleve({ classCode: 'ABC234', account: { id: MOI, email: 'p@test.fr', role: 'prof' }, teacherClasses: [{ code: 'ABC234', label: 'T1' }] }))
  const jour = new Date().toISOString().slice(0, 10)
  await page.route('https://*.supabase.co/**', async (route) => {
    const url = route.request().url(), json = (x) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(x) })
    if (url.includes('/teacher_class')) return json([{ code: 'ABC234', label: 'T1', owner_id: MOI }])
    if (url.includes('revizstmg_classe')) return json([{ code: 'ABC234', label: 'T1', owner_name: 'P' }])
    if (url.includes('/profiles')) return json([{ id: MOI, role: 'prof', name: 'P', class_code: 'ABC234' }])
    if (url.includes('/class_member')) return json(['Ana', 'Zoé', 'Bob'].map((name, i) => ({ device_id: `e${i}`, name, role: 'eleve', xp: 10, streak: 1, courses_week: 1, active_day: jour, subjects: { 'p1-droit': 90, 'p1-management': 90, 'p1-economie': 90, ...(i ? { droit: 20 } : { droit: 20, economie: 30 }) } })))
    return json([])
  })
  await page.goto('./#/classe?vue=suivi')
  await expect(page.getByText('3/3').first()).toBeVisible()
  await expect(page.getByText('1/3').first()).toBeVisible()
  await expect(page.locator('.class-studio')).not.toContainText('90%')
  await page.getByRole('textbox', { name: /cherche/i }).fill('zoe')
  await expect(page.locator('.nom-eleve', { hasText: 'Zoé' })).toBeVisible()
  await page.getByRole('textbox', { name: /cherche/i }).fill('inconnu')
  await expect(page.getByText('Aucun élève ne porte ce nom.')).toBeVisible()
})

test('une remise à zéro faite ailleurs vide aussi la copie locale du Labo', async ({ page }) => {
  await preparer(page, { ...etatEleve({}), _sync: { v: 1, champs: { raz: 2000000000000 } } })
  await page.addInitScript((id) => {
    if (sessionStorage.getItem('fait')) return
    sessionStorage.setItem('fait', '1')
    localStorage.setItem(`stmg_raz:${id}`, '0')
    
  }, MOI)
  await page.goto('./#/accueil')
  await expect.poll(() => page.evaluate((id) => localStorage.getItem(`stmg_raz:${id}`), MOI)).toBe('2000000000000')
})

test('bouton Retour : un seul appui après un lien du menu, et la page demandée reste affichée', async ({ page }) => {
  await preparer(page, etatEleve({}))
  await page.route('https://*.supabase.co/**', (r) => r.fulfill({ contentType: 'application/json', body: '[]' }))
  await page.goto('./#/accueil')
  await expect(page.locator('h1').first()).toBeVisible()
  const menu = page.getByRole('button', { name: /menu/i }).first()
  await menu.click()
  await page.getByRole('dialog').getByRole('link', { name: /Amis/ }).first().click()
  await expect(page).toHaveURL(/#\/amis$/)
  await page.goBack()
  await expect(page).toHaveURL(/#\/accueil$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  // Menu fermé sans lien : l'historique est revenu à son état d'avant.
  await menu.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !window.history.state?.fenetre)
  // Fenêtre rouverte aussitôt après la fermeture : elle ne se referme pas seule.
  await menu.click()
  await page.keyboard.press('Escape')
  await menu.click()
  await page.waitForTimeout(400)
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page).toHaveURL(/#\/accueil$/)
})

test('amis : bloquer une personne masque ses demandes, puis débloquer', async ({ page }) => {
  await preparer(page, etatEleve({}))
  let demandes = [{ id: 'r', from_device: 'x2', to_device: MOI, from_name: 'Noé Test', from_code: 'NOE234', status: 'pending' }]
  await page.route('https://*.supabase.co/**', (route) => {
    const req = route.request(), url = req.url(), json = (x) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(x) })
    if (url.includes('/friend_user')) return json([{ device_id: MOI, code: 'LEA234', name: 'Léa' }])
    if (url.includes('/friend_request')) return json(url.includes('eq.pending') && url.includes('to_device=eq') ? demandes : [])
    return json([])
  })
  page.on('dialog', (d) => d.accept())
  await page.goto('./#/amis')
  await expect(page.getByText('Noé Test')).toBeVisible()
  await page.getByRole('button', { name: 'Bloquer', exact: true }).click()
  // La personne renvoie une demande : elle ne s'affiche plus.
  await expect(page.getByRole('button', { name: /Accepter/ })).toHaveCount(0)
  await page.getByText('Personnes bloquées (1)').click()
  await page.getByRole('button', { name: 'Débloquer' }).click()
  await expect(page.getByRole('button', { name: /Accepter/ })).toBeVisible()
})

test('mur : les messages au-delà des 100 derniers se chargent à la demande', async ({ page }) => {
  await preparer(page, etatEleve({ classCode: 'stmg-abc23' }))
  const msg = (i) => ({ id: `m${i}`, class_code: 'stmg-abc23', kind: 'question', text: `Message numéro ${i}.`, name: 'Léa T', reactions: {}, created_at: new Date(Date.now() - i * 60000).toISOString() })
  await page.route('https://*.supabase.co/**', (route) => {
    const url = route.request().url(), json = (x) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(x) })
    if (url.includes('revizstmg_mur')) return json([...Array(100)].map((_, i) => msg(i)))
    if (url.includes('/class_wall') && url.includes('created_at=lt.')) return json([msg(100), msg(101)].map(({ name, ...m }) => m))
    if (url.includes('revizstmg_classe')) return json([{ code: 'stmg-abc23', label: 'T1', owner_name: 'P' }])
    if (url.includes('/class_member')) return json([{ class_code: 'stmg-abc23', device_id: MOI, name: 'Léa', role: 'eleve' }])
    return json([])
  })
  await page.goto('./#/classe?vue=wall')
  await expect(page.getByText('Message numéro 99.')).toBeVisible()
  await page.getByRole('button', { name: 'Voir les messages plus anciens' }).click()
  await expect(page.getByText('Message numéro 101.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Voir les messages plus anciens' })).toHaveCount(0)
})

for (const largeur of [320, 360, 390]) {
  test(`« Grand texte » : le logo ne touche pas les icônes, ${largeur} px`, async ({ page }) => {
    await page.setViewportSize({ width: largeur, height: 740 })
    await preparer(page, etatEleve({ a11y: { big: true } }))
    await page.goto('./#/amis')
    await expect(page.locator('html')).toHaveClass(/a11y-big/)
    const [logo, serie, fin] = await page.evaluate(() => {
      const r = [...document.querySelectorAll('.mobile-header-row > a')], b = (e) => e.getBoundingClientRect()
      const texte = [...r[0].children].at(-1)
      const boutons = [...document.querySelectorAll('.mobile-header-row > *')].filter((e) => e.getClientRects().length)
      return [b(texte).right, b(r.find((e) => e.hash === '#/defi')).left, Math.max(...boutons.map((e) => b(e).right))]
    })
    expect(logo).toBeLessThanOrEqual(serie + 1)
    expect(fin).toBeLessThanOrEqual(largeur)
  })
}
