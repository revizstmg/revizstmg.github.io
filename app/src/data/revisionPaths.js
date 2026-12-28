import { makeCalcSet, makeCalcMix } from '../calc.js'
// Les parcours de « Réviser » : acquis, suite des révisions, erreurs en flashcards.
import { ALL_CHAPTERS, themeChapters, jeuxDuChapitre, shuffle, choicesForGap, chapitreDuJeu, exercicesParChapitre } from './index.js'
const prompt = q => String(q?.q || q?.text || q?.statement || q?.prompt || '')
export const successKey = (type, q) => q?.sourceKey || `${type}|${prompt(q)}`
export function updateSuccesses(previous = [], {themeId, type, reussies = []}, now = Date.now()) {
  const entries = new Map(previous.map(e=>[e.id,e]))
  for(const q of reussies) {
    const tid=q.themeId || themeId
    if(!tid || !prompt(q) || !['qcm','vraifaux','trou','saisie','calcul'].includes(type)) continue
    const id=`${tid}|${successKey(type,q)}`
    entries.set(id,{id,themeId:tid,type,q,at:now})
  }
  return [...entries.values()].sort((a,b)=>b.at-a.at).slice(0,2000)
}
const scopeParts = scope => { const [themeId,raw] = scope.split('::'); return {themeId,index:raw===undefined?null:Number(raw)} }
export function scopedThemes(subject, scope='') {
  const {themeId}=scopeParts(scope)
  return (subject?.chapters || []).map(t=>ALL_CHAPTERS[t.id]).filter(t=>t?.cours && (!themeId || t.id===themeId))
}
function inSection(entry,scope) {
  const {index}=scopeParts(scope)
  if(index===null) return true
  if(Number.isInteger(entry.q?.chapterIndex)) return entry.q.chapterIndex===index
  const theme=ALL_CHAPTERS[entry.themeId]
  return themeChapters(theme).some(ch=>ch.idx===index && ch.games.some(g=>g.type===entry.type && (g.questions || []).some(q=>successKey(g.type,q)===successKey(entry.type,entry.q))))
}
function asQcm(entry, chapter) {
  const {type,q,themeId}=entry
  if(type==='qcm' && Array.isArray(q.choices) && Number.isInteger(q.answer)) return {...q,themeId,chapterIndex:q.chapterIndex ?? chapter?.idx,sourceKey:successKey(type,q)}
  if(type==='vraifaux') return {q:q.statement,choices:['Vrai','Faux'],answer:q.answer?0:1,explain:q.explain,themeId,chapterIndex:q.chapterIndex ?? chapter?.idx,sourceKey:successKey(type,q)}
  if(type==='calcul' && Number.isFinite(q.answer)) {
    const step=Math.max(1,Math.abs(q.answer)*0.1,(q.tolerance || 0.01)*4)
    const choices=[q.answer,q.answer+step,q.answer-step,q.answer+2*step].map(v=>`${Number(v.toFixed(6)).toLocaleString('fr-FR',{maximumFractionDigits:6})}${q.unit?' '+q.unit:''}`)
    return {q:q.prompt,choices,answer:0,explain:q.explain,fig:q.fig,themeId,chapterIndex:q.chapterIndex ?? chapter?.idx,sourceKey:successKey(type,q)}
  }
  if(!['trou','saisie'].includes(type) || typeof q.answer!=='string' || !chapter) return null
  // Aucun distracteur extérieur au chapitre : reprendre seulement les choix
  // déjà validés pour le même terme dans un QCM de cette section.
  const match=chapter.games.filter(g=>g.type==='qcm').flatMap(g=>g.questions || []).find(x=>String(x.choices?.[x.answer]).toLocaleLowerCase()===q.answer.toLocaleLowerCase())
  const choices=match?.choices || choicesForGap(chapter,q)
  if(!choices)return null
  return {q:type==='trou'?q.text:q.prompt,choices,answer:match?.answer ?? 0,explain:q.explain,themeId,chapterIndex:q.chapterIndex ?? chapter?.idx,sourceKey:successKey(type,q)}
}
export function acquiredQuestions(state,subject,themeId='',limit=12) {
  const themes=scopedThemes(subject,themeId), allowed=new Set(themes.map(t=>t.id))
  const failures=new Set((state.erreurs || []).map(e=>`${e.themeId}|${successKey(e.type,e.q)}`))
  const entries=[...(state.reussites || []).filter(e=>allowed.has(e.themeId) && inSection(e,themeId))]
  const sections=new Map()
  const relevant=themes.filter(t=>entries.some(e=>e.themeId===t.id) || Object.values(state.chapters?.[t.id]?.games || {}).includes(100))
  for(const theme of relevant) for(const chapter of themeChapters(theme)) {
    const games=jeuxDuChapitre(chapter,theme)
    for(const g of games) {
      for(const q of g.questions || []) sections.set(`${theme.id}|${successKey(g.type,q)}`,chapter)
      // Avant l’historique individuel, seul un score 100 % prouve que toutes
      // les questions de l’exercice ont été réussies. Un 80 % ne suffit pas.
      if(scopeParts(themeId).index!==null && chapter.idx!==scopeParts(themeId).index) continue
      if(state.chapters?.[theme.id]?.games?.[g.id]!==100 || g.questionCount) continue
      const known=g.type==='calcul' ? (g.gens ? makeCalcMix(g.gens,2) : g.gen ? makeCalcSet(g.gen,2) : g.questions || []) : g.questions || []
      for(const q of known) entries.push({themeId:theme.id,type:g.type,q:{...q,chapterIndex:chapter.idx}})
    }
  }
  const seen=new Set(), pools=new Map()
  for(const e of entries) {
    const key=`${e.themeId}|${successKey(e.type,e.q)}`
    if(failures.has(key) || seen.has(key)) continue
    const knownChapter=sections.get(key) || (Number.isInteger(e.q?.chapterIndex) ? themeChapters(ALL_CHAPTERS[e.themeId])[e.q.chapterIndex] : null)
    const q=asQcm(e,knownChapter); if(!q) continue
    seen.add(key)
    if(!pools.has(e.themeId)) pools.set(e.themeId,[])
    pools.get(e.themeId).push(q)
  }
  // Chaque chapitre admissible est représenté avant de reprendre un second tour.
  const queues=shuffle([...pools.values()]).map(shuffle), out=[]
  while(out.length<limit && queues.some(q=>q.length)) for(const queue of queues) {
    if(out.length>=limit) break
    if(queue.length) out.push(queue.shift())
  }
  return shuffle(out)
}

// ---- « Continuer mes révisions » ----
const REUSSI = 80
// Avancement de chaque chapitre d'un thème : exercices réussis sur ceux qui comptent. Se lit sans charger la matière.
export function avancementTheme(state, themeId) {
  const total=exercicesParChapitre(themeId), reussis=total.map(()=>0), touche=total.map(()=>false)
  for(const [id,pct] of Object.entries(state.chapters?.[themeId]?.games || {})) {
    const i=chapitreDuJeu(themeId,id)
    if(i===null || i>=total.length) continue
    touche[i]=true
    if(Number(pct)>=REUSSI) reussis[i]++
  }
  return total.map((n,i)=>{const fait=Math.min(n,reussis[i]);return {total:n,fait,etat:n>0 && fait>=n?'maitrise':touche[i]?'encours':'neuf'}})
}
export function avancementMatiere(state, subject) {
  const chapitres=(subject?.chapters || []).flatMap(t=>avancementTheme(state,t.id)).filter(c=>c.total>0)
  return {faits:chapitres.filter(c=>c.etat==='maitrise').length,total:chapitres.length}
}
// Exercice à lancer dans un chapitre : le premier pas encore réussi (flashcards en dernier, QCM d'abord si le chapitre est neuf).
// `sauf` : exercices déjà joués dans cette séance, pour ne pas reproposer tout de suite celui qu'on vient de rater.
// Chapitre entièrement réussi : `refaire` redonne l'exercice le moins bien réussi.
export function exerciceDuChapitre(state, themeId, idx, {sauf=[],refaire=false}={}) {
  const theme=ALL_CHAPTERS[themeId], chapitre=theme && themeChapters(theme).find(c=>c.idx===idx)
  if(!chapitre) return null
  const scores=state.chapters?.[themeId]?.games || {}
  const jeux=jeuxDuChapitre(chapitre,theme).filter(g=>!sauf.includes(g.id))
  const neuf=!jeux.some(g=>scores[g.id]!=null)
  const restants=jeux.filter(g=>(scores[g.id] || 0)<REUSSI)
  const ordre=[...(restants.length || !refaire ? restants : jeux)].sort((a,b)=>(a.type==='flashcard')-(b.type==='flashcard') || (neuf ? (a.type!=='qcm')-(b.type!=='qcm') : 0) || (restants.length ? 0 : (scores[a.id] || 0)-(scores[b.id] || 0)))
  return ordre[0] ? {themeId,chapterIndex:idx,title:chapitre.title,game:ordre[0]} : null
}
// Chapitre qui suit dans la matière (le thème suivant prend le relais), ou null au bout.
export function chapitreSuivant(subject, themeId, idx) {
  const suite=(subject?.chapters || []).flatMap(t=>exercicesParChapitre(t.id).map((n,i)=>({themeId:t.id,idx:i,n})))
  const k=suite.findIndex(c=>c.themeId===themeId && c.idx===idx)
  return k<0 ? null : suite.slice(k+1).find(c=>c.n>0) || null
}

// ---- « Revoir mes erreurs » en flashcards ----
export const CARTES_PAR_SERIE = 20
const estDue = (e,jour) => !e.due || e.due<=jour
export function erreursDeMatiere(state, subject) {
  const themes=new Set((subject?.chapters || []).map(t=>t.id))
  return (state.erreurs || []).filter(e=>themes.has(e.themeId) && carteErreur(e))
}
export const nombreDues = (erreurs,jour) => erreurs.filter(e=>estDue(e,jour)).length
// Une série : les cartes à revoir aujourd'hui d'abord, puis les autres, 20 au plus.
export function serieErreurs(erreurs, jour) {
  return [...erreurs].sort((a,b)=>estDue(b,jour)-estDue(a,jour) || String(a.due || '').localeCompare(String(b.due || ''))).slice(0,CARTES_PAR_SERIE).map(e=>({...carteErreur(e),entree:e,due:estDue(e,jour)}))
}
const nombreFr = n => n.toLocaleString('fr-FR',{maximumFractionDigits:6})
// Recto et verso d'une question ratée, selon son type. null si la question enregistrée est incomplète.
export function carteErreur({type,q}) {
  if(!q) return null
  const explication=String(q.explain || '').trim()
  if(type==='qcm') return q.q && Array.isArray(q.choices) && q.choices[q.answer]!=null ? {question:q.q,choix:q.choices.map(String),fig:q.fig,reponse:String(q.choices[q.answer]),explication} : null
  if(type==='vraifaux') return q.statement ? {question:q.statement,consigne:'Vrai ou faux ?',reponse:q.answer?'Vrai':'Faux',explication} : null
  if(type==='trou') return q.text && q.answer ? {question:String(q.text).replace(/_{3,}/g,'…………'),consigne:'Quel mot manque ?',reponse:String(q.answer),explication:explication.replace(/\s*Le mot manquant\s*:\s*[«"][^»"]*[»"]\.?/i,'')} : null
  if(type==='saisie') return q.prompt && q.answer ? {question:q.prompt,reponse:String(q.answer),explication} : null
  if(type==='calcul') return q.prompt && Number.isFinite(q.answer) ? {question:String(q.prompt).replace(/(\d)\.(\d)/g,'$1,$2'),fig:q.figure || q.fig,reponse:`${nombreFr(q.answer)}${q.unit?' '+q.unit:''}`,explication} : null
  return null
}
