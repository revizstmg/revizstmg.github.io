import {beforeAll, test,expect,vi,afterEach} from 'vitest'
import {ALL_CHAPTERS,SUBJECTS,chargerTout,themeChapters,jeuxDuChapitre} from '../src/data/index.js'
import {acquiredQuestions,avancementMatiere,avancementTheme,carteErreur,chapitreSuivant,erreursDeMatiere,exerciceDuChapitre,nombreDues,serieErreurs,updateSuccesses} from '../src/data/revisionPaths.js'
import {readPosition,savePosition} from '../src/data/readingPosition.js'
import {mergeProgress,chargeUtile} from '../src/progression.js'
beforeAll(()=>chargerTout())
afterEach(()=>vi.unstubAllGlobals())
const subject=()=>SUBJECTS.find(s=>s.id==='maths')
const q=(text,themeId)=>({q:text,choices:['Juste','Faux'],answer:0,explain:'Explication',themeId})
test('les acquis mélangent uniquement les bonnes réponses de la matière et du chapitre choisis',()=>{
 const good=[['A','math-c1'],['B','math-c2'],['Droit','droit-t5']].map(([text,tid])=>q(text,tid))
 const reussites=updateSuccesses([],{type:'qcm',reussies:good},10)
 const state={chapters:{},reussites,erreurs:[]}
 expect(new Set(acquiredQuestions(state,subject()).map(x=>x.themeId))).toEqual(new Set(['math-c1','math-c2']))
 expect(acquiredQuestions(state,subject(),'math-c2').map(x=>x.q)).toEqual(['B'])
 const blocked={...state,erreurs:[{themeId:'math-c1',type:'qcm',q:good[0]}]}
 expect(acquiredQuestions(blocked,subject()).map(x=>x.q)).toEqual(['B'])
 expect(acquiredQuestions(state,subject(),'droit-t5')).toEqual([])
})
test('aucune réussite inventée à partir d’un ancien score partiel',()=>{
 const theme=ALL_CHAPTERS['lng-it-gram'], game=themeChapters(theme).flatMap(ch=>ch.games).find(g=>g.type==='qcm' && !g.questionCount)
 const selected={id:'langues',chapters:[theme]}
 expect(game).toBeTruthy()
 expect(acquiredQuestions({chapters:{[theme.id]:{games:{[game.id]:80}}}},selected)).toEqual([])
 expect(acquiredQuestions({chapters:{[theme.id]:{games:{[game.id]:100}}}},selected).length).toBeGreaterThan(0)
})
test('les erreurs d’une matière deviennent des cartes, celles du jour d’abord, 20 au plus',()=>{
 const erreur=(n,themeId,due)=>({themeId,type:'qcm',q:q(`Q${n}`),due})
 const erreurs=[erreur(1,'math-c1','2099-01-01'),erreur(2,'math-c2','2026-01-01'),erreur(3,'droit-t5','2026-01-01'),{themeId:'math-c1',type:'qcm',q:{}}]
 const maths=erreursDeMatiere({erreurs},subject())
 expect(maths).toHaveLength(2) // ni l’autre matière, ni une question incomplète
 expect(nombreDues(maths,'2026-02-01')).toBe(1)
 expect(serieErreurs(maths,'2026-02-01').map(c=>[c.question,c.due])).toEqual([['Q2',true],['Q1',false]])
 expect(serieErreurs(Array.from({length:30},(_,i)=>erreur(i,'math-c1')),'2026-02-01')).toHaveLength(20)
 expect(erreursDeMatiere({},subject())).toEqual([])
})
test('chaque type de question a un recto sans la réponse et un verso avec elle',()=>{
 expect(carteErreur({type:'vraifaux',q:{statement:'S',answer:false,explain:'E'}})).toMatchObject({question:'S',reponse:'Faux',explication:'E'})
 expect(carteErreur({type:'trou',q:{text:'Un ____ ici',answer:'mot',explain:'Règle. Le mot manquant : « mot ».'}})).toMatchObject({question:'Un ………… ici',reponse:'mot',explication:'Règle.'})
 expect(carteErreur({type:'saisie',q:{prompt:'P',answer:'R'}})).toMatchObject({question:'P',reponse:'R'})
 expect(carteErreur({type:'calcul',q:{prompt:'2.5 × 2 ?',answer:5,unit:'€'}})).toMatchObject({question:'2,5 × 2 ?',reponse:'5 €'})
 expect(carteErreur({type:'calcul',q:{prompt:'P'}})).toBeNull()
 expect(carteErreur({type:'inconnu',q:q('A')})).toBeNull()
})
test('toucher un chapitre donne son prochain exercice, puis le suivant, puis le chapitre d’après',()=>{
 const premier=exerciceDuChapitre({chapters:{}},'math-c2',0)
 expect(premier).toMatchObject({themeId:'math-c2',chapterIndex:0})
 expect(premier.game.type).not.toBe('flashcard')
 const suite=exerciceDuChapitre({chapters:{'math-c2':{games:{[premier.game.id]:100}}}},'math-c2',0)
 expect(suite.game.id).not.toBe(premier.game.id)
 // Un exercice raté à l’instant n’est pas reproposé tout de suite.
 expect(exerciceDuChapitre({chapters:{'math-c2':{games:{[premier.game.id]:10}}}},'math-c2',0,{sauf:[premier.game.id]}).game.id).not.toBe(premier.game.id)
 const theme=ALL_CHAPTERS['math-c2'],jeux=jeuxDuChapitre(themeChapters(theme)[0],theme)
 const tout={chapters:{'math-c2':{games:Object.fromEntries(jeux.map((g,i)=>[g.id,i?100:85]))}}}
 expect(exerciceDuChapitre(tout,'math-c2',0)).toBeNull()
 expect(exerciceDuChapitre(tout,'math-c2',0,{refaire:true}).game.id).toBe(jeux[0].id)
 expect(avancementTheme(tout,'math-c2')[0].etat).toBe('maitrise')
 expect(avancementTheme({},'math-c2')[0]).toMatchObject({fait:0,etat:'neuf'})
 expect(avancementMatiere(tout,subject()).faits).toBe(1)
 expect(chapitreSuivant(subject(),'math-c2',0)).toMatchObject({themeId:'math-c2',idx:1})
 const themes=subject().chapters,fin=ALL_CHAPTERS[themes[0].id].cours.length-1
 expect(chapitreSuivant(subject(),themes[0].id,fin).themeId).toBe(themes[1].id)
 const dernier=themes.at(-1).id
 expect(chapitreSuivant(subject(),dernier,ALL_CHAPTERS[dernier].cours.length-1)).toBeNull()
})
test('chaque matière garde sa position, sans fuite entre comptes et sans casser l’ancien repère',()=>{
 const cache=new Map();vi.stubGlobal('localStorage',{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)})
 savePosition('a',{subjectId:'maths',themeId:'math-c2',chapterIndex:1,page:2})
 savePosition('a',{subjectId:'droit',themeId:'droit-t5',chapterIndex:2,page:3})
 expect(readPosition('a','maths')).toMatchObject({themeId:'math-c2',page:2})
 expect(readPosition('a')).toMatchObject({themeId:'droit-t5',page:3})
 expect(readPosition('b','maths')).toBeNull()
})
test('les bonnes réponses sont dédupliquées et font partie de la progression sauvegardée',()=>{
 const r={themeId:'math-c1',type:'qcm',reussies:[q('A')]}
 const first=updateSuccesses([],r,10), updated=updateSuccesses(first,r,20)
 expect(updated).toHaveLength(1);expect(updated[0].at).toBe(20)
 expect(chargeUtile({reussites:updated}).reussites).toEqual(updated)
 expect(mergeProgress({reussites:first},{reussites:updated}).reussites).toEqual(updated)
})
test('un chapitre précis filtre aussi la section du cours, pas seulement le thème',()=>{
 const qs=[{...q('Section un','math-c1'),chapterIndex:0},{...q('Section deux','math-c1'),chapterIndex:1}]
 const reussites=updateSuccesses([],{type:'qcm',reussies:qs})
 expect(acquiredQuestions({reussites},subject(),'math-c1::1').map(q=>q.q)).toEqual(['Section deux'])
})

test('les calculs réussis deviennent des QCM avec des choix numériques distincts et leur figure',()=>{
 const q={prompt:'Calculer 25 % de 80',answer:20,unit:'€',fig:{type:'grid'}}
 const reussites=updateSuccesses([],{type:'calcul',themeId:'math-c1',reussies:[q]})
 const items=acquiredQuestions({reussites},subject(),'math-c1')
 expect(items).toHaveLength(1);expect(items[0].choices[items[0].answer]).toBe('20 €')
 expect(new Set(items[0].choices).size).toBe(4);expect(items[0].fig).toEqual(q.fig)
})

test('un score parfait sur un tirage ne transforme pas toute sa banque en acquis',()=>{
 const theme=ALL_CHAPTERS['math-c1'],game=themeChapters(theme).flatMap(ch=>ch.games).find(g=>g.type==='qcm' && g.questionCount)
 expect(game).toBeTruthy()
 expect(acquiredQuestions({chapters:{[theme.id]:{games:{[game.id]:100}}}},subject())).toEqual([])
 const played={...game.questions[0],themeId:theme.id}
 const successes=updateSuccesses([],{themeId:theme.id,type:'qcm',reussies:[played]},1)
 expect(acquiredQuestions({chapters:{[theme.id]:{games:{[game.id]:100}}},reussites:successes},subject())).toHaveLength(1)
})
test('les réussites à trous restent révisables après la répartition entre formats',()=>{
 const theme=ALL_CHAPTERS['p1-sgn-t1'],chapter=themeChapters(theme)[0]
 const game=chapter.games.find(g=>g.type==='trou')
 expect(game).toBeTruthy()
 const q={...game.questions[0],chapterIndex:0}
 const reussites=updateSuccesses([],{themeId:theme.id,type:'trou',reussies:[q]},1)
 const result=acquiredQuestions({chapters:{},reussites},{id:theme.subjectId,chapters:[theme]})
 expect(result).toHaveLength(1)
 expect(result[0].choices[result[0].answer]).toBe(q.answer)
 const terms=chapter.games.flatMap(g=>g.id.endsWith('::qtrou') ? g.questions.flatMap(q=>q.choices) : ['trou','saisie'].includes(g.type) ? (g.questions || []).map(q=>q.answer) : [])
 for(const choice of result[0].choices)expect(terms).toContain(choice)
})
