import { test, expect } from '@playwright/test'
import { preparer, attendreAccueil, etatEleve } from './eleve.js'

const MOI = '00000000-0000-4000-8000-000000000001'
const SAM = '00000000-0000-4000-8000-000000000002'
const CODE = 'stmg-abc23'
const Q = (q) => ({ q, choices: ['Bonne', 'Mauvaise'], answer: 0, explain: '' })

// Petite base en mémoire : filtres « eq. », « in.() », insertion, modification, suppression.
async function base(page, { role = 'eleve', tables = {}, rpc = {} } = {}) {
  const erreurs = await preparer(page, etatEleve({ account: { id: MOI, role }, classCode: CODE, ...(role === 'prof' ? { teacherClasses: [{ code: CODE, label: 'Droit T1' }] } : {}) }))
  await page.addInitScript((id) => localStorage.setItem('stmg_session', JSON.stringify({ token: 't', refresh: 'r', expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id, email: 'test@test.fr' } })), MOI)
  const db = { profiles: [{ id: MOI, role, name: 'Léa Test', level: 'terminale-stmg', specialty: 'gestion-finance', class_code: CODE, progress: {} }], teacher_class: [{ id: 'c1', code: CODE, owner_id: role === 'prof' ? MOI : 'prof', label: 'Droit T1' }], ...tables }
  const srv = { db, appels: [], panne: null }
  await page.route('https://*.supabase.co/**', async (route) => {
    const req = route.request(), url = new URL(req.url()), nom = url.pathname.split('/').pop(), m = req.method()
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) })
    srv.appels.push(`${m} ${nom}`)
    if (srv.panne?.(m, nom)) return route.abort()
    if (url.pathname.includes('/rpc/')) {
      const p = req.postDataJSON() || {}
      if (rpc[nom]) return json(rpc[nom](p, db))
      if (nom === 'revizstmg_classe') return json(db.teacher_class.filter((c) => c.code === p.p_code))
      if (nom === 'revizstmg_mur') return json([...(db.class_wall || [])].reverse())
      return json({ message: 'absente' }, 404)
    }
    if (!url.pathname.includes('/rest/')) return json({})
    const t = (db[nom] ||= [])
    const garde = (l) => [...url.searchParams].every(([k, v]) => (v.startsWith('eq.') ? String(l[k]) === v.slice(3) : v.startsWith('neq.') ? String(l[k]) !== v.slice(4) : v.startsWith('in.(') ? v.slice(4, -1).split(',').includes(String(l[k])) : k === 'or' ? [l.from_device || l.a_device, l.to_device || l.b_device][v.includes('and(') ? 'every' : 'some']((x) => v.includes(x)) : true))
    if (m === 'GET') return json(t.filter(garde))
    if (m === 'POST') {
      const lignes = [].concat(req.postDataJSON())
      for (const l of lignes) {
        const cles = (url.searchParams.get('on_conflict') || 'id').split(',')
        const deja = t.find((x) => cles.every((k) => x[k] !== undefined && x[k] === l[k]))
        if (deja && !url.searchParams.get('on_conflict')) return json({ message: 'doublon' }, 409)
        if (deja) Object.assign(deja, l); else t.push({ created_at: new Date().toISOString(), ...l, id: l.id || `n${t.length}` })
      }
      return srv.perdre === nom ? (srv.perdre = null, route.abort()) : json(lignes)
    }
    const vises = t.filter(garde)
    if (m === 'PATCH') vises.forEach((l) => Object.assign(l, req.postDataJSON()))
    if (m === 'DELETE') db[nom] = t.filter((l) => !vises.includes(l))
    return json(vises)
  })
  return Object.assign(srv, { erreurs })
}
const rubrique = async (page, name) => {
  await page.locator('.class-navigation').getByRole('button', { name }).click()
}
const membre = (id, name, role = 'eleve') => ({ class_code: CODE, device_id: id, name, role, xp: 0, streak: 0, courses_week: 0, subjects: {}, active_day: '2026-01-01' })

test('un élève sorti de la classe n’y est pas réinscrit en ouvrant la page', async ({ page }) => {
  const s = await base(page, { tables: { class_member: [membre(MOI, 'Léa Test')] } })
  await page.goto('./#/classe'); await attendreAccueil(page)
  await expect(page.locator('.class-title')).toContainText('Droit T1')
  await expect.poll(() => page.evaluate((id) => localStorage.getItem(`stmg_inscrit:${id}`), MOI)).toContain(CODE)
  s.db.class_member = []
  await page.reload()
  await expect(page.getByText('Tu ne fais plus partie de cette classe.', { exact: false })).toBeVisible()
  expect(s.db.class_member).toHaveLength(0)
  expect(s.db.profiles[0].class_code).toBeNull()
  // Le code collé avec du texte autour suffit pour revenir.
  await page.getByLabel(/Code de classe/i).fill('Code : STMG-abc23.')
  await page.getByRole('button', { name: 'Rejoindre' }).click()
  await expect(page.locator('.class-title')).toContainText('Droit T1')
  await expect.poll(() => s.db.class_member.length).toBe(1)
})

test('mur : date, liens, message non doublé après une réponse perdue', async ({ page }) => {
  const s = await base(page, { tables: { class_member: [membre(MOI, 'Léa Test')], class_wall: [{ id: 'm1', class_code: CODE, kind: 'announce', name: 'M. Prof', text: 'Contrôle\nvoir https://exemple.fr/cours.', created_at: '2026-10-05T08:00:00Z', reactions: {} }] } })
  await page.goto('./#/classe'); await attendreAccueil(page)
  await rubrique(page, /Mur/)
  await expect(page.getByText(/M\. Prof · 5 oct/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'https://exemple.fr/cours' })).toHaveAttribute('rel', /nofollow/)
  await expect(page.getByRole('button', { name: /Signaler/ }).last()).toBeVisible()
  s.perdre = 'class_wall'
  await page.locator('main textarea').fill('Une question sur le contrat ?')
  await page.getByRole('button', { name: 'Publier', exact: true }).click()
  await expect(page.locator('#mur-alerte')).toBeVisible()
  await page.getByRole('button', { name: 'Publier', exact: true }).click()
  await expect(page.locator('main textarea')).toHaveValue('')
  expect(s.db.class_wall.filter((m) => m.text.startsWith('Une question'))).toHaveLength(1)
})

test('professeur : rendus, retard, brouillon gardé et questions incomplètes refusées', async ({ page }) => {
  const s = await base(page, { role: 'prof', tables: {
    class_member: [membre(MOI, 'M. Prof', 'prof'), membre(SAM, 'Sam Petit'), membre('e3', 'Nina Roy')],
    class_quiz: [{ id: 'q1', class_code: CODE, title: 'Le contrat', status: 'approved', questions: [Q('Question 1 ?')], due_at: '2026-10-10T21:59:00Z', created_at: '2026-10-01T08:00:00Z' }],
    class_quiz_result: [{ quiz_id: 'q1', device_id: SAM, name: 'Sam Petit', score: 1, total: 1, updated_at: '2026-10-12T08:00:00Z' }, { quiz_id: 'q1', device_id: MOI, name: 'M. Prof', score: 1, total: 1, updated_at: '2026-10-02T08:00:00Z' }],
  } })
  await page.goto('./#/classe?vue=quiz'); await attendreAccueil(page)
  await page.getByRole('button', { name: 'Classement', exact: true }).last().click()
  await expect(page.getByText('Rendus : 1/2')).toBeVisible()
  await expect(page.getByText('Pas encore rendu :')).toBeVisible()
  await expect(page.locator('main')).toContainText('Nina Roy')
  await expect(page.getByText('en retard')).toBeVisible()
  await page.locator('.lien-retour').click()
  await page.getByRole('button', { name: /Créer un QCM/ }).click()
  await page.getByLabel('Titre du QCM').fill('Brouillon à garder')
  await page.getByLabel('Question 1', { exact: true }).fill('Énoncé seul ?')
  await page.getByRole('button', { name: /Ajouter une question/ }).click()
  await page.getByLabel('Question 2', { exact: true }).fill('Complète ?')
  await page.getByLabel('Réponse A · Question 2').fill('Oui'); await page.getByLabel('Réponse B · Question 2').fill('Non')
  await page.getByRole('button', { name: 'Publier le QCM' }).click()
  await expect(page.getByRole('alert')).toContainText('question 1')
  expect(s.db.class_quiz).toHaveLength(1)
  await page.reload(); await attendreAccueil(page)
  await page.getByRole('button', { name: /Créer un QCM/ }).click()
  await expect(page.getByLabel('Titre du QCM')).toHaveValue('Brouillon à garder')
})

test('professeur : supprimer une classe demande son nom, et la base vide son contenu', async ({ page }) => {
  const s = await base(page, { role: 'prof', tables: { class_member: [membre(MOI, 'M. Prof', 'prof'), membre(SAM, 'Sam Petit')], class_quiz: [{ id: 'q1', class_code: CODE, title: 'X', status: 'approved', questions: [Q('?')] }], class_meta: [{ class_code: CODE }] } })
  await page.goto('./#/classe?vue=suivi'); await attendreAccueil(page)
  await rubrique(page, /Réglages/)
  await page.getByText('Supprimer la classe', { exact: true }).first().click()
  const bouton = page.getByRole('button', { name: 'Supprimer la classe' })
  await expect(bouton).toBeDisabled()
  await page.getByLabel(/Écris « Droit T1 »/).fill('droit t1')
  await bouton.click()
  await expect(page.locator('#class-new-name')).toBeVisible()
  // Une seule suppression part : le contenu est effacé par la base (déclencheur vider_classe), d'un seul bloc.
  expect([s.db.teacher_class.length, s.db.class_quiz.length, s.db.class_member.length]).toEqual([0, 1, 2])
})

test('duel de classe joué sans réseau : retrouvé après un rechargement', async ({ page }) => {
  const s = await base(page, { tables: { class_member: [membre(MOI, 'Léa Test')], class_quiz: [{ id: 'q1', class_code: CODE, title: 'Le contrat', status: 'approved', questions: [Q('Question ?')] }] } })
  s.panne = (m, nom) => m === 'POST' && nom === 'class_duel'
  await page.goto('./#/classe'); await attendreAccueil(page)
  await rubrique(page, /Duels/)
  await page.getByRole('button', { name: /Lancer un duel/ }).click()
  await page.getByRole('button', { name: /Le contrat/ }).click()
  await page.getByRole('button', { name: /Bonne/ }).click()
  await page.getByRole('button', { name: 'Voir mon score' }).click()
  await expect(page.getByRole('alert')).toContainText('conservé')
  s.panne = null
  await page.reload(); await attendreAccueil(page)
  await rubrique(page, /Duels/)
  await page.getByRole('status').filter({ hasText: 'Le contrat' }).getByRole('button', { name: 'Réessayer l’envoi' }).click()
  await page.locator('main').getByRole('button', { name: 'Réessayer', exact: true }).click()
  await expect.poll(() => s.db.class_duel?.length).toBe(1)
})

test('amis : annuler une demande, demandes croisées, défi annulé et pastille', async ({ page }) => {
  const s = await base(page, {
    tables: {
      friend_request: [{ id: 'r1', from_device: MOI, to_device: 'x9', to_name: 'Paul B.', status: 'pending' }, { id: 'r2', from_device: SAM, from_name: 'Sam P.', from_code: 'SAMSAM', to_device: MOI, status: 'pending' }],
      friend_user: [{ device_id: SAM, code: 'SAMSAM', name: 'Sam P.', xp: 50, streak: 9, updated_at: '2026-01-01T00:00:00Z' }],
    },
    rpc: { revizstmg_trouver_ami: (p) => (p.p_code === 'SAMSAM' ? [{ device_id: SAM, name: 'Sam P.' }] : []) },
  })
  await page.goto('./#/accueil'); await attendreAccueil(page)
  await page.getByRole('link', { name: /Amis : 1/ }).click()
  await expect(page.getByText('Paul B.')).toBeVisible()
  expect(s.db.friend_user.find((f) => f.device_id === MOI).name).toBe('Léa T.')
  await page.getByRole('button', { name: 'Annuler', exact: true }).click()
  await expect(page.getByText('Paul B.')).not.toBeVisible()
  await page.getByRole('textbox', { name: 'Ajouter un ami' }).fill('SAMSAM')
  await page.getByRole('button', { name: 'Envoyer', exact: true }).click()
  await expect(page.getByText('Vous êtes maintenant amis', { exact: false })).toBeVisible()
  await expect(page.getByText('🔥 0 · 50 XP')).toBeVisible()
  // Un défi annulé pendant que la page est ouverte ne lance pas la partie.
  s.db.friend_duel = [{ id: 'd1', a_device: SAM, a_name: 'Sam P.', b_device: MOI, chapter_label: 'Contrat', questions: [Q('?')], status: 'pending' }]
  await page.reload(); await attendreAccueil(page)
  await page.getByRole('button', { name: /Duels \(1\)/ }).click()
  await expect(page.getByRole('button', { name: /Relever/ })).toBeVisible()
  s.db.friend_duel = []
  await page.getByRole('button', { name: /Relever/ }).click()
  await expect(page.getByRole('alert')).toContainText('Le défi a été annulé')
  expect(s.erreurs).toEqual([])
})

test('accueil de la classe : ce qui attend l’élève est visible et mène au bon endroit', async ({ page }) => {
  const quiz = (id, title, x = {}) => ({ id, class_code: CODE, title, status: 'approved', questions: [{ q: 'Un plus un ?', choices: ['Deux', 'Trois'], answer: 0 }], created_at: '2026-10-05T08:00:00Z', due_at: null, ...x })
  const s = await base(page, { tables: {
    class_member: [{ ...membre(MOI, 'Léa Test'), courses_week: 2 }, { ...membre('b', 'Tom'), courses_week: 5 }, membre('p', 'M. Prof', 'prof')],
    class_quiz: [quiz('q1', 'Déjà fait'), quiz('q2', 'Le contrat'), quiz('q3', 'Proposé', { status: 'proposed' })],
    class_quiz_result: [{ quiz_id: 'q1', device_id: MOI, score: 1, total: 1 }],
    class_duel: [{ id: 'd1', class_code: CODE, quiz_id: 'q1', quiz_title: 'Déjà fait', status: 'open', challenger_device: 'b', challenger_name: 'Tom', challenger_score: 1, challenger_total: 1, created_at: '2026-10-05T08:00:00Z' }],
  } })
  await page.goto('./#/classe'); await attendreAccueil(page)
  const tour = page.locator('.class-turn')
  await expect(tour).toContainText('Tom te défie')
  await expect(tour).toContainText('Le contrat')
  await expect(tour).not.toContainText('Proposé')
  const tuile = (nom) => page.locator('.class-tile', { hasText: nom })
  await expect(tuile('QCM')).toContainText('À faire : 1')
  await expect(tuile('Duels')).toContainText('À relever : 1')
  const barre = page.locator('.class-navigation')
  await expect(barre.getByRole('button', { name: 'Duels 1' })).toBeVisible()
  await tour.getByRole('button', { name: 'Jouer' }).first().click()
  await expect(page.getByRole('button', { name: 'Relever le défi' })).toBeVisible()
  await expect(page).toHaveURL(/vue=duel/)
  await page.reload(); await attendreAccueil(page)
  await expect(page.getByRole('button', { name: 'Relever le défi' })).toBeVisible()
  expect(s.erreurs).toEqual([])
})
