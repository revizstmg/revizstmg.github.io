import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import Contenu from '../content/Contenu.jsx'
import { acquiredQuestions } from '../data/revisionPaths.js'
import { usePublicText } from '../i18n.js'
import GameHost from '../games/GameHost.jsx'
import { ALL_CHAPTERS } from '../data/index.js'

// « Ancrer mes connaissances » : un QCM fait des bonnes réponses de l'élève.
export default function RevisionPath({subjects,onBack,matiereParDefaut=''}) {
 const tr=usePublicText(), title=useRef(null)
 const [sid,setSid]=useState(subjects.some(s=>s.id===matiereParDefaut)?matiereParDefaut:''),[tid,setTid]=useState('')
 useEffect(()=>title.current?.focus(),[])
 const subject=sid==='all' ? {id:'all',name:'Toutes mes matières',color:'var(--c-accent-fort)',chapters:subjects.flatMap(s=>s.chapters)} : subjects.find(s=>s.id===sid)
 const matieres=sid==='all'?subjects.map(s=>s.id):sid?[sid]:[]
 return <section className="mx-auto min-w-0 max-w-3xl space-y-5">
  <button className="lien-retour" onClick={onBack}>← {tr('Choisir une autre méthode')}</button>
  <header className="page-hero"><p className="kicker">{tr('Ton parcours de révision')}</p><h1 tabIndex={-1} ref={title} className="font-display text-3xl">{tr('Ancrer mes connaissances')}</h1><p className="mt-3 text-sm">{tr('Un QCM mélange tes bonnes réponses de cette matière et des exercices réussis à 100 %, en répartissant les questions entre les chapitres.')}</p></header>
  <div className="card grid min-w-0 gap-4 p-5 sm:grid-cols-2">
   <label htmlFor="revision-subject" className="min-w-0 text-sm font-semibold">{tr('Matière')}<select id="revision-subject" aria-label={tr('Matière')} className="mt-2 min-h-11 w-full rounded-xl border border-slate-400 bg-transparent p-2" value={sid} onChange={e=>{setSid(e.target.value);setTid('')}}><option value="">{tr('Choisis une matière')}</option><option value="all">{tr('Toutes mes matières')}</option>{subjects.map(s=><option value={s.id} key={s.id}>{tr(s.name)}</option>)}</select></label>
   <Contenu matieres={matieres}><ChapterPicker subject={subject} tid={tid} setTid={setTid}/></Contenu>
  </div>
  {subject ? <Contenu matieres={matieres}><ReadyPath key={`${sid}:${tid}`} subject={subject} themeId={tid}/></Contenu> : <p className="text-sm text-slate-500 dark:text-slate-300">{tr('Choisis une matière pour commencer.')}</p>}
 </section>
}
function ReadyPath({subject,themeId}) {
 const {state}=useStore(),tr=usePublicText()
 const [active,setActive]=useState(null),[finished,setFinished]=useState(false)
 const acquired=acquiredQuestions(state,subject,themeId)
 const start=()=>{setActive({themeId:acquired[0].themeId,game:{id:'revision-acquis',type:'qcm',title:'Ancrer mes connaissances',questions:acquired}});setFinished(false)}
 if(active && !finished) return <div className="space-y-3"><p className="text-sm">{tr(subject.name)}</p><GameHost game={active.game} chapterId={active.themeId} color={subject.color} modeInitial="train" onExit={()=>setActive(null)} suite={{label:tr('Terminer cette révision'),onClick:()=>setFinished(true)}}/></div>
 return <section className="card space-y-4 p-5" aria-live="polite">
  {finished ? <><h2 className="font-display text-2xl">{tr('Révision terminée')}</h2><p>{tr('Tes réponses ont été enregistrées. Tu peux poursuivre dans cette matière ou changer de chapitre.')}</p></> : acquired.length ? <>
   <h2 className="font-display text-xl">{tr('Prêt à commencer')}</h2>
   <p className="text-sm">{tr('Questions issues de tes acquis : {count}',{count:acquired.length})}</p>
  </> : <><h2 className="font-display text-xl">{tr('Pas encore de bonnes réponses à réviser ici')}</h2><p className="text-sm">{tr('Réussis des exercices de cours : tes bonnes réponses alimenteront ce parcours.')}</p><Link to={subject.id==='all'?'/cours':`/subject/${subject.id}`} className="btn">{tr('Ouvrir les cours de cette matière')}</Link></>}
  {acquired.length>0 && <button className="btn-gold min-h-11 max-w-full whitespace-normal break-words" onClick={start}>{tr(finished?'Continuer dans cette matière':'Lancer mon QCM')}</button>}
 </section>
}

function ChapterPicker({subject,tid,setTid}) {
 const tr=usePublicText()
 return <label htmlFor="revision-chapter" className="min-w-0 text-sm font-semibold">{tr('Chapitre (facultatif)')}<select id="revision-chapter" aria-label={tr('Chapitre (facultatif)')} disabled={!subject} className="mt-2 min-h-11 w-full rounded-xl border border-slate-400 bg-transparent p-2 disabled:opacity-50" value={tid} onChange={e=>setTid(e.target.value)}><option value="">{tr('Tous les chapitres')}</option>{subject?.chapters.map(t=><optgroup key={t.id} label={tr(t.name)}><option value={t.id}>{tr(t.name)}</option>{(ALL_CHAPTERS[t.id]?.cours || []).map((section,idx)=><option key={idx} value={`${t.id}::${idx}`}>{tr(section.h || `Partie ${idx+1}`)}</option>)}</optgroup>)}</select></label>
}
