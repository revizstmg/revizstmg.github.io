import {test,expect} from '@playwright/test'
import {preparer,etatEleve,attendreAccueil} from './eleve.js'

// Constats graves de l'audit d'utilisation (B-01 à B-07) : ce que l'utilisateur lit doit être juste et clair.

test('accueil : le bouton principal dit ce qu’il lance (B-03)',async({page})=>{
 const errors=await preparer(page,etatEleve())
 await page.goto('./#/accueil');await attendreAccueil(page)
 const action=page.getByRole('link',{name:/Commencer un cours/})
 await expect(action).toBeVisible()
 await expect(action).toHaveAttribute('href','#/cours')
 await action.click()
 await expect(page).toHaveURL(/#\/cours$/)
 expect(errors).toEqual([])
})

test('le minuteur est utilisable sans installation (B3-27)',async({page})=>{
 const errors=await preparer(page,etatEleve())
 await page.goto('./#/coach');await attendreAccueil(page)
 await expect(page.getByText('Un minuteur pour rythmer tes révisions, et des méthodes qui te correspondent.')).toBeVisible()
 await expect(page.getByText(/réservée à l’application installée/)).toHaveCount(0)
 await expect(page.getByRole('button',{name:/Démarrer|Commencer|Lancer/}).first()).toBeVisible()
 expect(errors).toEqual([])
})

test('un visiteur sans compte n’est pas déclaré « session expirée » (B-04)',async({page})=>{
 const errors=await preparer(page,etatEleve({account:null,profile:null}))
 // Un visiteur reste sur l'écran de connexion : on lit la page qui se trouve dessous, sans attendre la fin de l'accueil.
 await page.goto('./#/amis');await page.waitForTimeout(1500)
 await expect(page.getByText('Ta session a expiré')).toHaveCount(0)
 await expect(page.getByText(/Cet espace est réservé aux comptes/)).toBeVisible()
 await expect(page.getByRole('button',{name:'Créer mon compte'})).toBeVisible()
 expect(errors).toEqual([])
})

test('Première : le millésime des épreuves est expliqué (B-06)',async({page})=>{
 const errors=await preparer(page,etatEleve({track:{level:'premiere-stmg'}}))
 await page.goto('./#/programme');await attendreAccueil(page)
 await expect(page.getByRole('heading',{name:/Tes épreuves anticipées : juin 2027 \(bac session 2028\)/})).toBeVisible()
 expect(errors).toEqual([])
})

test('bilan : la page annonce qu’elle est réservée à Premium et Ultimate, sans promesse trompeuse (B-01)',async({page})=>{
 const errors=await preparer(page,etatEleve())
 await page.goto('./#/mes-notes');await attendreAccueil(page)
 await expect(page.getByText(/Cette page est réservée à Premium et Ultimate/).first()).toBeVisible()
 expect(await page.getByText(/Tu obtiens un bilan relié au cours/).count()).toBe(0)
 expect(errors).toEqual([])
})

test('parcours : valeurs courantes signalées, heures lisibles, manque expliqué (B-07)',async({page})=>{
 // Le plan dépend de la date du jour (les semaines avant les épreuves) : on fige l'horloge pour que le test ne vieillisse pas.
 await page.clock.setFixedTime(new Date('2026-11-25T10:00:00Z'))
 const errors=await preparer(page,etatEleve(),{abonnement:'ultimate'})
 await page.goto('./#/parcours');await attendreAccueil(page)
 await expect(page.getByText('Les choix déjà cochés sont des valeurs courantes : ajuste-les.')).toBeVisible()
 await page.getByRole('button',{name:'Voir mon parcours'}).click()
 await expect(page.getByRole('heading',{name:'Ton plan commence par l’essentiel'})).toBeVisible()
 // « 130 h 42 », pas « 130 h42 » ; jamais « trop chargé » quand c'est le temps qui manque.
 await expect(page.getByText(/Avec tes heures actuelles, ton plan couvre déjà environ \d+ % du programme/)).toBeVisible()
 await expect(page.getByText(/Si tu veux tout voir, passe à environ \d+(,5)? h par semaine/)).toBeVisible()
 expect(await page.getByText('Ton plan est trop chargé').count()).toBe(0)
 expect(errors).toEqual([])
})
