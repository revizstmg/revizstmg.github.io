import {readFileSync} from 'node:fs'
import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {preparer,etatEleve,attendreAccueil,etat} from './eleve.js'
const catalogue=JSON.parse(readFileSync(new URL('../../resources/langues/catalogue.json',import.meta.url)))
for(const [sid,track] of [['langues',{level:'terminale-stmg',specialty:'gestion-finance'}],['p1-langues',{level:'premiere-stmg'}]]) {
 test(`${sid} : guides PDF, cinq langues, anciennes routes et mobile accessibles`,async({page},info)=>{
  const errors=await preparer(page,etatEleve({track,studyLanguages:['ar','it']}))
  await page.goto(`./#/subject/${sid}`);await attendreAccueil(page)
  await expect(page.getByRole('heading',{name:'Ose prendre la parole.'})).toBeVisible()
  await expect(page.getByRole('button',{name:/Arabe/})).toHaveAttribute('aria-pressed','true')
  // Les langues choisies d'abord ; les autres s'ouvrent d'un bouton.
  await expect(page.getByRole('button',{name:/Anglais/})).toHaveCount(0)
  await page.getByRole('button',{name:/Autres langues/i}).click()
  for(const [lang,name] of [['en','Anglais'],['es','Espagnol'],['it','Italien'],['de','Allemand'],['ar','Arabe']]) {
   await page.getByRole('button',{name:new RegExp(name)}).click()
   await page.locator('.language-guide-details').evaluate(e=>{e.open=true})
   const open=page.getByRole('link',{name:/Ouvrir le guide PDF/})
   await expect(open).toHaveAttribute('href',new RegExp(`guide-${lang}.*pdf`))
   const pdf=await page.request.get(await open.getAttribute('href'))
   expect(pdf.ok()).toBe(true)
   expect((await pdf.body()).subarray(0,5).toString()).toBe('%PDF-')
   await expect(page.getByRole('link',{name:/Télécharger le PDF/})).toHaveAttribute('download',`RevizSTMG-guide-${lang}.pdf`)
   expect(await page.locator('.language-resources a').count()).toBe(3)
  }
  for(const dark of [false,true]) {
   await page.evaluate(d=>document.documentElement.classList.toggle('dark',d),dark)
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true)
   await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().iterations === Infinity))
   expect((await new AxeBuilder({page}).include('main').withTags(['wcag2a','wcag2aa']).analyze()).violations).toEqual([])
   await page.screenshot({path:info.outputPath(`langues-${dark?'sombre':'clair'}.png`),fullPage:true,scale:'css'})
  }
  await page.setViewportSize({width:1280,height:900})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true)
  await page.screenshot({path:info.outputPath('langues-ordinateur.png'),fullPage:true,scale:'css'})
  const arabic=catalogue.find(g=>g.id==='ar')
  await page.locator('.language-video-library summary').click()
  await expect(page.locator('.language-video-list a')).toHaveCount(arabic.videos.length)
  const level=[...new Set(arabic.videos.map(v=>v.level))][1]
  await page.getByLabel('Niveau des vidéos',{exact:true}).selectOption(level)
  await expect(page.locator('.language-video-list a')).toHaveCount(arabic.videos.filter(v=>v.level===level).length)
  expect((await new AxeBuilder({page}).include('.language-video-library').withTags(['wcag2a','wcag2aa']).analyze()).violations).toEqual([])
  await page.getByRole('button',{name:/Anglais/}).click()
  await expect(page.getByLabel('Niveau des vidéos',{exact:true})).toHaveValue('all')
  await expect(page.locator('.language-video-list a')).toHaveCount(catalogue.find(g=>g.id==='en').videos.length)
  await page.goto(`./#/subject/${sid}/theme/lng-ar-gram/chapter/0`)
  await expect(page.getByRole('heading',{name:'Ose prendre la parole.'})).toBeVisible()
  // L'ancienne adresse d'un cours de langue ouvre le hub sur la langue annoncée (ici l'arabe).
  await expect(page.getByRole('button',{name:/Arabe/})).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.reader')).toHaveCount(0)
  await page.goto('./#/revision')
  await page.getByRole('button',{name:'Commencer la séance',exact:true}).click()
  await expect(page.getByLabel('Matière',{exact:true}).locator(`option[value="${sid}"]`)).toHaveCount(0)
  expect((await etat(page)).studyLanguages).toEqual(['ar','it'])
  expect(errors).toEqual([])
 })
}
