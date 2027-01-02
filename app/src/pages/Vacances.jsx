import { uuid } from '../uuid.js'
import { useHautDePage } from '../retour.js'
import GardeAcces from '../components/Reserve.jsx'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, useThemeTimer } from '../store.jsx'
import { Rich } from '../components/ui.jsx'
import { Figure } from '../games/Calcul.jsx'
import Contenu from '../content/Contenu.jsx'
import { addDays, todayKey } from '../data/srs.js'
import { ALL_CHAPTERS } from '../data/index.js'
import { courseText } from '../data/examenPersonnalise.js'
import { vacancesSubjects, vacancesChapters, proposerVacances, createVacances, prepareVacancesSession, answerVacances, vacancesScore, vacancesSessionDone, vacancesTrackKey } from '../data/vacances.js'
import { vacancesText } from '../i18n/vacances.js'
import VacancesDecor from '../components/VacancesDecor.jsx'
import './Vacances.css'
const chapterUrl = (p,ch) => `/subject/${p.subjectId}/theme/${ch.themeId}/chapter/${ch.idx}`
export default function Vacances() {
 const {state} = useStore()
 if (!state.track) {
  const m=(key,values)=>vacancesText(state.lang,key,values)
  return <div className="vacances-page space-y-6"><Entete m={m}><p>{m('scope')}</p></Entete><ParentInfo m={m} sharing={false}/><Link className="btn-primary" to="/offres">{m('try')}</Link></div>
 }
 return <GardeAcces minimum="ultimate"><VacancesPage key={`${state.account?.id || 'trial'}:${vacancesTrackKey(state.track)}`} /></GardeAcces>
}
const EMOJI = { droit:'⚖️', 'p1-droit':'⚖️', economie:'📈', 'p1-economie':'📈', management:'🧭', 'p1-management':'🧭' }
function Entete({m,petit,children}) {
 return <header className="vacances-hero" data-petit={petit?'1':undefined}><VacancesDecor/><h1 className="font-display">{m('title')}</h1>{!petit&&<p>{m('intro')}</p>}{children}</header>
}
function Explications({m}) {
 return <details className="vacances-note"><summary>{m('how')}</summary><div className="mt-3 space-y-2 text-sm"><p>{m('scope')}</p><p>{m('selection')}</p><p>{m('initialHelp')}</p><p>{m('adapt')}</p><p>{m('estimate')}</p><p>{m('revisit')}</p></div></details>
}
function VacancesPage() {
 const {state,setParcours} = useStore(), m = (k,v) => vacancesText(state.lang,k,v)
 const subjects = vacancesSubjects(state.track)
 const program = state.parcours?.vacances?.trackKey === vacancesTrackKey(state.track) ? state.parcours.vacances : null
 const [editing,setEditing] = useState(false), [phase,setPhase] = useState(null)
 const [sid,setSid] = useState(''), [etape,setEtape] = useState(2)
 const preparation = !program || editing
 useHautDePage(preparation ? `reglages:${sid?etape:1}` : phase !== null ? `seance:${phase}` : 'plan')
 const update = fn => setParcours(previous => ({...previous,vacances:fn(previous.vacances)}))
 const replace = () => { if (window.confirm(m('replace'))) {setEditing(true);setPhase(null);setSid('');setEtape(2)} }
 return <div className="vacances-page space-y-6">
  {(preparation || phase===null) && <Entete m={m} petit={preparation&&!!sid}/>}
  {!state.account?.id && phase===null && <p className="vacances-note">{m('local')}</p>}
  {preparation ? <>
   {!sid ? <section className="vacances-etape"><Etapes n={1} m={m}/><h2 className="font-display">{m('q1')}</h2><p>{m('q1Help')}</p>
    <div className="vacances-matieres">{subjects.map(s=><button type="button" key={s.id} data-matiere={s.id.replace('p1-','')} onClick={()=>{setSid(s.id);setEtape(2)}}><span aria-hidden="true">{EMOJI[s.id]}</span>{s.name}</button>)}</div>
   </section> : <Contenu matieres={[sid]}><Setup key={sid} subject={subjects.find(s=>s.id===sid)} etape={etape} setEtape={n=>n===1?setSid(''):setEtape(n)} m={m} lang={state.lang} track={state.track} onCreate={p=>{if (!program && state.parcours?.vacances && !window.confirm(m('replace'))) return;update(()=>p);setEditing(false);setPhase('initial')}} /></Contenu>}
   {program && <button type="button" className="btn-ghost" onClick={()=>setEditing(false)}>{m('back')}</button>}
   <Explications m={m}/>
  </> : <Contenu matieres={[program.subjectId]}>
   {phase !== null ? <Activity key={phase} program={program} phase={phase} m={m} onAnswer={(id,picked)=>update(p=>p?.id===program.id?answerVacances(p,phase,id,picked):p)} onBack={()=>setPhase(null)}/> : <Overview program={program} m={m} lang={state.lang} onPhase={setPhase} onStart={index=>{update(p=>p?.id===program.id?prepareVacancesSession(p,index):p);setPhase(index)}} onReplace={replace}/>}
  </Contenu>}
  {phase===null && <ParentInfo m={m} sharing={state.parentShare} replie/>}
 </div>
}
function Etapes({n,m}) {
 return <p className="vacances-etapes"><span>{m('step',{n})}</span>{[1,2,3].map(i=><i key={i} data-fait={i<=n?'1':undefined} aria-hidden="true"/>)}</p>
}
// Un choix parmi quelques-uns, en grandes touches (plus de listes déroulantes).
function Choix({titre,options,valeur,onChoix}) {
 const id=useId()
 return <div className="vacances-question"><h3 id={id}>{titre}</h3><div className="vacances-options" role="group" aria-labelledby={id}>{options.map(o=><button type="button" key={o.v} aria-pressed={o.v===valeur} onClick={()=>onChoix(o.v)}>{o.emoji&&<span aria-hidden="true">{o.emoji}</span>}<span>{o.texte}{o.aide&&<small>{o.aide}</small>}</span></button>)}</div></div>
}
function Setup({subject,etape,setEtape,m,lang,track,onCreate}) {
 const chapters = useMemo(()=>vacancesChapters(subject),[subject])
 const [programId]=useState(()=>uuid())
 const [essai,setEssai]=useState(()=>Math.floor(Math.random()*1e6))
 const [selection,setSelection]=useState(()=>proposerVacances(subject,track,todayKey(),essai))
 const [goal,setGoal]=useState('bases'),[date,setDate]=useState(todayKey()),[autre,setAutre]=useState(false),[rhythm,setRhythm]=useState(4),[minutes,setMinutes]=useState(15),[error,setError]=useState('')
 const preview=useMemo(()=>{if(!subject||!selection.length)return null;try{return {program:createVacances({subject,selection,track,startDate:date,goal,minutes,rhythm,id:programId})}}catch(e){return {error:e.message}}},[subject,selection,track,date,goal,minutes,rhythm,programId])
 const sample = chapters.find(ch=>selection.includes(ch.id))?.questions[0]
 const basculer = id => setSelection(l=>l.includes(id)?l.filter(x=>x!==id):l.length<3?[...l,id]:l)
 function submit(e) {
  e.preventDefault()
  try {onCreate(createVacances({subject,selection,track,startDate:date,goal,minutes,rhythm,id:programId}))} catch (error) {setError(m(error.message==='insufficient_questions'?'capacity':'error'))}
 }
 const retour=<button type="button" className="lien-retour" onClick={()=>setEtape(etape-1)}>← {m('previous')}</button>
 if (!chapters.length) return <div className="vacances-etape">{retour}<p>{m('empty')}</p></div>
 if (etape===2) return <section className="vacances-etape"><Etapes n={2} m={m}/>{retour}<h2 className="font-display">{m('q2')}</h2><p>{m('q2Help')}</p>
  <ul className="vacances-choisis">{selection.map((id,i)=><li key={id} data-rang={i}><span lang="fr" translate="no">{chapters.find(ch=>ch.id===id)?.title}</span></li>)}</ul>
  <button type="button" className="btn-primary" disabled={!selection.length} onClick={()=>setEtape(3)}>{m('keep')}</button>
  <button type="button" className="btn-ghost" onClick={()=>{setSelection(proposerVacances(subject,track,date,essai+1));setEssai(essai+1)}}>🎲 {m('shuffle')}</button>
  <details className="vacances-note"><summary>{m('pick')}</summary><div className="vacances-chapter-list" role="group" aria-label={m('chapters')}>{chapters.map(ch=><label key={ch.id}><input type="checkbox" checked={selection.includes(ch.id)} disabled={selection.length>=3&&!selection.includes(ch.id)} onChange={()=>basculer(ch.id)}/><span lang="fr" translate="no">{ch.title}</span></label>)}</div></details>
 </section>
 const demain=addDays(todayKey(),1), seances=rhythm===4?8:6
 return <form className="vacances-etape" onSubmit={submit}><Etapes n={3} m={m}/>{retour}<h2 className="font-display">{m('q3')}</h2>
  <Choix titre={m('goal')} valeur={goal} onChoix={setGoal} options={[{v:'bases',emoji:'🌱',texte:m('bases')},{v:'controle',emoji:'🎯',texte:m('controle')}]}/>
  <Choix titre={m('rhythm')} valeur={rhythm} onChoix={setRhythm} options={[{v:3,emoji:'🛋️',texte:m('calm'),aide:m('perWeek',{n:3})},{v:4,emoji:'🏄',texte:m('steady'),aide:m('perWeek',{n:4})}]}/>
  <Choix titre={m('duration')} valeur={minutes} onChoix={setMinutes} options={[15,20,30].map(n=>({v:n,texte:m('minutes',{n})}))}/>
  <Choix titre={m('date')} valeur={autre?'autre':date} onChoix={v=>{setAutre(v==='autre');if(v!=='autre')setDate(v)}} options={[{v:todayKey(),texte:m('today')},{v:demain,texte:m('tomorrow')},{v:'autre',texte:m('otherDate')}]}/>
  {autre&&<input aria-label={m('date')} type="date" required value={date} onChange={e=>setDate(e.target.value)} />}
  {preview?.error ? <p className="text-sm" role="status">{m('capacity')}</p> : <p className="vacances-bilan">🎒 {m('sum',{n:seances,f:14-seances})}</p>}
  {error && <p role="alert">{error}</p>}
  <button className="btn-primary" disabled={!selection.length||!!preview?.error} type="submit">{m('begin')}</button>
  {sample && <details className="vacances-note"><summary>{m('preview')}</summary><p className="mt-3 text-sm">{m('previewHelp')}</p><div lang="fr" translate="no" className="mt-3 space-y-2"><p>{sample.q}</p><p><strong>{m('correction')}</strong> {sample.choices[sample.answer]}</p><Rich text={sample.explain}/></div></details>}
 </form>
}
const ecart=(a,b)=>Math.round((new Date(`${b}T12:00:00Z`)-new Date(`${a}T12:00:00Z`))/864e5)
function Overview({program:p,m,lang,onPhase,onStart,onReplace}) {
 const initial=vacancesScore(p.initialQuestions,p.initialAnswers), final=vacancesScore(p.finalQuestions,p.finalAnswers)
 const done=p.sessions.filter(vacancesSessionDone).length, index=p.sessions.findIndex(s=>!vacancesSessionDone(s))
 const date = value => new Date(`${value}T12:00:00Z`).toLocaleDateString(lang || 'fr',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})
 const ici = initial===null?'initial':index>=0?index:final===null?'final':null
 const Borne=({cle,emoji,fait,titre,aide,libre})=><li data-etat={fait?'fait':cle===ici?'ici':'suite'} aria-current={cle===ici?'step':undefined}><span className="vacances-rond" aria-hidden="true">{fait?'✓':emoji}</span><div><h3>{titre}</h3><p>{aide}</p></div>{libre>0&&<p className="vacances-libre">{m(libre===1?'freeOne':'freeMany',{n:libre})}</p>}</li>
 return <>
  <section className="vacances-suite" aria-labelledby="vacances-plan"><p className="kicker">{p.subjectName} · {m(p.goal)}</p><h2 id="vacances-plan" className="font-display">{m('plan')}</h2>
  <p>{m('progress',{done,total:p.sessions.length})}</p><progress className="vacances-progress" max={p.sessions.length} value={done} aria-label={m('plan')}/>
  {initial===null ? <><p>{m('initialHelp')}</p><button className="vacances-cta" onClick={()=>onPhase('initial')}>{m(Object.keys(p.initialAnswers).length?'resume':'begin')}</button></> : index>=0 ? <><p>{m('after',{n:p.minutes})}</p><button className="vacances-cta" onClick={()=>onStart(index)}>{m(p.sessions[index].questions.length?'resumeSession':'nextSession')}</button></> : final===null ? <><p>{m('finalHelp')}</p><button className="vacances-cta" onClick={()=>onPhase('final')}>{m(Object.keys(p.finalAnswers).length?'resume':'finalStart')}</button></> : <Link className="vacances-cta" to="/parcours">{m('follow')}</Link>}
  </section>
  <section aria-labelledby="vacances-sessions"><h2 id="vacances-sessions" className="font-display text-2xl mb-4">{m('sessions')}</h2><ol className="vacances-chemin">
   <Borne cle="initial" emoji="🎒" fait={initial!==null} titre={m('initial')} aide={initial===null?m('pending'):`${initial} %`}/>
   {p.sessions.map((s,i)=><Borne key={i} cle={i} emoji={i+1} fait={vacancesSessionDone(s)} titre={m('session',{n:i+1})} aide={vacancesSessionDone(s)?m('done'):`${date(s.date)} · ${m('minutes',{n:p.minutes})}`} libre={i+1<p.sessions.length?ecart(s.date,p.sessions[i+1].date)-1:0}/>)}
   <Borne cle="final" emoji="🏁" fait={final!==null} titre={m('final')} aide={final===null?m('pending'):`${final} %`}/>
  </ol></section>
  {initial!==null && <section className="card p-5 space-y-4" aria-labelledby="vacances-results"><h2 id="vacances-results" className="font-display text-2xl">{m('results')}</h2><div className="vacances-scores"><div><h3>{m('initial')}</h3><strong>{`${initial} %`}</strong></div><div><h3>{m('final')}</h3><strong>{final===null?m('pending'):`${final} %`}</strong></div></div><p className="text-sm">{m('resultHelp')}</p>
  <details><summary>{m('chapterResult')}</summary><ul className="mt-3 space-y-4">{p.chapters.map(ch=>{const qs=p.initialQuestions.filter(q=>q.chapterId===ch.id),fs=p.finalQuestions.filter(q=>q.chapterId===ch.id),a=vacancesScore(qs,p.initialAnswers),b=vacancesScore(fs,p.finalAnswers);return <li key={ch.id}><p lang="fr" translate="no">{ch.title}</p><p className="text-sm">{m('initial')} : {a===null?m('pending'):`${a} %`} · {m('final')} : {b===null?m('pending'):`${b} %`}</p><Link className="underline" to={chapterUrl(p,ch)}>{m('returnCourse')}</Link></li>})}</ul></details>
  </section>}
  <Explications m={m}/>
  <button className="btn-ghost" onClick={onReplace}>{m('restart')}</button>
 </>
}
function Fin({phase,questions,answers,m,onBack}) {
 const ok=questions.filter(q=>answers[q.id]?.correct).length, titre=useRef(null)
 // La dernière question est souvent lue en bas de page : l'écran de fin, plus court, commence en haut.
 useEffect(()=>{window.scrollTo(0,0);titre.current?.focus({preventScroll:true})},[])
 return <section className="vacances-hero vacances-fin" data-vacances-fin><VacancesDecor/><h2 ref={titre} tabIndex={-1} className="font-display">{m(phase==='initial'?'endAssessment':phase==='final'?'endFinal':'endSession')}</h2><p>{phase==='initial'?m('adapt'):m('score',{n:ok,total:questions.length})}</p>{typeof phase==='number'&&<p>{m('endSessionHelp')}</p>}<button type="button" className="vacances-cta" onClick={onBack}>{m('seePlan')}</button></section>
}
function Activity({program:p,phase,m,onAnswer,onBack}) {
 const initial=phase==='initial',final=phase==='final',session=typeof phase==='number'?p.sessions[phase]:null
 const questions=initial?p.initialQuestions:final?p.finalQuestions:session?.questions || []
 const answers=initial?p.initialAnswers:final?p.finalAnswers:session?.answers || {}
 const first=questions.findIndex(q=>!answers[q.id])
 const [index,setIndex]=useState(first<0?questions.length:first),[reading,setReading]=useState(!!session && !Object.keys(answers).length)
 const heading=useRef(null)
 const q=questions[index]
 const focus = session && p.chapters.find(ch=>ch.id===(q?.chapterId || session.focus))
 useThemeTimer(session ? focus?.themeId : null)
 useEffect(()=>{heading.current?.focus()},[index,reading])
 const title=initial?m('initial'):final?m('final'):m('session',{n:phase+1})
 if (!questions.length) return <button className="btn-ghost" onClick={onBack}>{m('back')}</button>
 if (!reading && !q) return <Fin phase={phase} questions={questions} answers={answers} m={m} onBack={onBack}/>
 return <section className="space-y-4"><button className="lien-retour" onClick={onBack}>← {m('back')}</button><h2 ref={heading} tabIndex={-1} className="font-display text-3xl">{title}</h2>
 {reading ? <div className="card p-5 space-y-4"><h3 className="font-display text-2xl">{m('read')}</h3><p>{m('readingHelp')}</p>{[...new Set(questions.map(q=>q.chapterId))].map(id=>{const ch=p.chapters.find(ch=>ch.id===id),current=ALL_CHAPTERS[ch.themeId]?.cours?.[ch.idx];return <details key={id} open={id===session.focus}><summary lang="fr" translate="no">{ch.title}</summary><div lang="fr" translate="no" tabIndex={0} className="vacances-reading"><Rich text={courseText(current || {})}/></div><Link className="underline" to={chapterUrl(p,ch)}>{m('returnCourse')}</Link></details>})}<button className="btn-primary" onClick={()=>setReading(false)}>{m('practice')}</button></div> : q ? <div className="card p-5 space-y-4" data-vacances-question={q.id}>
  <p>{m('question',{n:index+1,total:questions.length})}</p><p className="text-sm" lang="fr" translate="no">{p.chapters.find(ch=>ch.id===q.chapterId)?.title}</p><h3 className="text-lg font-semibold" lang="fr" translate="no">{q.q}</h3>{q.fig&&<Figure fig={q.fig}/>}
  <div className="vacances-choices">{q.choices.map((text,i)=><button type="button" disabled={!!answers[q.id]} className="vacances-choice" key={i} lang="fr" translate="no" onClick={()=>onAnswer(q.id,i)}>{String.fromCharCode(65+i)}. {text}</button>)}</div>
  {answers[q.id] && <><div className="vacances-note" role="status"><p className="font-semibold">{m(answers[q.id].correct?'correct':'incorrect')}</p><div lang="fr" translate="no" className="mt-2 space-y-2"><p>{m('correction')} {q.choices[q.answer]}</p><Rich text={q.explain}/></div></div><button className="btn-primary" onClick={()=>setIndex(i=>i+1)}>{m(index+1<questions.length?'next':'finish')}</button></>}
 </div> : null}
 {session&&focus&&<details className="card p-5" open={p.goal==='controle'}><summary>{m('written')}</summary><p className="mt-3 text-sm">{m('writtenHelp')}</p><Link className="btn-ghost mt-3" to={chapterUrl(p,focus)}>{m('returnCourse')}</Link></details>}
 </section>
}
function ParentInfo({m,sharing,replie}) {
 const texte=<><p>{m('parentHelp')}</p><p>{m('pricing')}</p><p>{m(sharing?'shared':'privacy')}</p></>
 const lien=<Link className="btn-ghost" to="/parametres?rubrique=donnees&reglage=parents">{m('share')}</Link>
 if (replie) return <details className="vacances-note"><summary>{m('parent')}</summary><div className="mt-3 space-y-3 text-sm">{texte}{lien}</div></details>
 return <section className="vacances-parent" aria-labelledby="vacances-parent-title"><h2 id="vacances-parent-title" className="font-display text-2xl">{m('parent')}</h2>{texte}{lien}</section>
}
