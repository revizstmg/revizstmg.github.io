import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {deviceId,fetchMembers,fetchClassOverviewQuizzes,fetchDuels,fetchMyQuizResults,fetchWall,todayKey} from '../classroom.js'
import {apercuClasse} from '../data/apercuClasse.js'
import PastilleAmis from './PastilleAmis.jsx'

export default function ClassOverview({classCode,accountId,role,m,t,onSelect,lang,meta,live,onPastilles,refreshKey=0}){
 const [data,setData]=useState(null),[reload,setReload]=useState(0)
 const teacher=role==='prof'
 const calculer=d=>apercuClasse(d,{moi:deviceId(),prof:teacher,objectif:meta?.goal_target||0,jour:todayKey()})
 useEffect(()=>{
  let alive=true;setData(null)
  const quizzes=fetchClassOverviewQuizzes(classCode)
  const faits=teacher?Promise.resolve({}):quizzes.then(list=>fetchMyQuizResults(list.map(q=>q.id)))
  Promise.allSettled([fetchMembers(classCode,{photo:false}),quizzes,fetchWall(classCode),fetchDuels(classCode),faits]).then(results=>{
   if(!alive)return
   const lu=Object.fromEntries(['members','quizzes','wall','duels','faits'].map((key,i)=>[key,results[i].status==='fulfilled'?results[i].value:null]))
   const a=calculer(lu)
   setData(lu);onPastilles?.({quiz:teacher?a.aValider:a.aFaire?.length,duel:teacher?0:a.aRelever?.length,wall:a.sansReponse})
  })
  return()=>{alive=false}
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[classCode,accountId,role,reload,refreshKey])
 if(!data)return <p role="status" className="class-empty card">{t('pleaseWait')}</p>
 const a=calculer(data)
 const avec=(phrase,n)=>n===null||n===undefined?'—':phrase.replace('{n}',n)
 const date=value=>{const d=value&&new Date(value);return d&&Number.isFinite(+d)?d.toLocaleDateString(lang || 'fr'):''}
 const prochain=a.aFaire?.[0],duel=teacher?null:a.aRelever?.[0]
 const tuiles=[
  {id:'quiz',icon:'📝',nom:t('segQuizzes'),vif:teacher?a.aValider>0:a.aFaire?.length>0,info:teacher?(a.aValider>0?avec(m.toApprove,a.aValider):avec(m.published,a.publies)):a.aFaire?(a.aFaire.length?avec(m.toDo,a.aFaire.length):a.publies?m.upToDate:avec(m.published,0)):'—'},
  {id:'duel',icon:'⚔️',nom:t('segDuels'),vif:!teacher&&a.aRelever?.length>0,info:a.aRelever===null?'—':a.aRelever.length?avec(m.toAccept,a.aRelever.length):m.duelTry},
  {id:'direct',icon:'🔴',nom:t('segLive'),vif:live,info:live?m.liveOn:teacher?m.liveStart:m.liveOff},
  {id:'wall',icon:'💬',nom:t('tabWall'),vif:a.sansReponse>0,info:a.sansReponse===0?m.askShort:avec(m.noReply,data.wall?.length>=100&&a.sansReponse?a.sansReponse+'+':a.sansReponse)},
  {id:'rank',icon:'🏆',nom:t('tabRanking'),info:a.place?m.place.replace('{n}',a.place.n).replace('{total}',a.place.total):m.rankWeek},
  {id:'goal',icon:'🎯',nom:t('tabGoal'),info:a.objectif===null?m.goalNone:`${a.objectif} %`},
  {id:'members',icon:'👥',nom:t('tabMembers'),info:a.actifs>0?avec(m.activeN,a.actifs):avec(m.studentsN,a.eleves)},
 ]
 return <div className="class-overview">
  {Object.values(data).some(value=>value===null)&&<div className="class-alert" role="status"><p>{m.partial}</p><button className="btn-ghost" onClick={()=>setReload(n=>n+1)}>{t('retry')}</button></div>}
  {teacher&&<div className="class-actions"><button className="class-primary" onClick={()=>onSelect('quiz','create')}>{m.publishQuiz}</button><button className="btn-ghost" onClick={()=>onSelect('prof')}>{m.followStudents}</button></div>}
  {(prochain||duel)&&<section className="class-turn"><h3>{m.yourTurn}</h3><ul>
   {duel&&<li><span><strong dir="auto">⚔️ {m.duelFrom.replace('{name}',duel.challenger_name||t('roleStudent'))}</strong><small>{duel.quiz_title}</small></span><button type="button" onClick={()=>onSelect('duel')}>{t('play')}</button></li>}
   {prochain&&<li><span><strong dir="auto">📝 {prochain.title||t('quizUntitled')}</strong><small>{prochain.due_at?m.dueBy.replace('{date}',date(prochain.due_at)):m.noDeadline}</small></span><button type="button" onClick={()=>onSelect('quiz')}>{t('play')}</button></li>}
  </ul></section>}
  <div className="class-tiles">
   {tuiles.map(x=><button type="button" key={x.id} className="class-tile" data-vif={x.vif||undefined} onClick={()=>onSelect(x.id)}><span aria-hidden>{x.icon}</span><span><strong>{x.nom}</strong><small>{x.info}</small></span></button>)}
   <Link to="/amis" className="class-tile"><span aria-hidden>🤝</span><span><strong>{t('friends')}<PastilleAmis/></strong><small>{m.friendsTile}</small></span></Link>
  </div>
  <div className="class-overview-columns">
   <section className="class-work card"><header><h3 className="font-display">{m.nextQuiz}</h3></header>
    {a.tries===null?<p>{m.partial}</p>:a.tries.length?<ul>{a.tries.slice(0,4).map(quiz=><li key={quiz.id}><strong>{quiz.title || t('quizUntitled')}</strong><span>{date(quiz.due_at)||m.noDeadline}</span></li>)}</ul>:<p className="class-empty-text">{m.noQuiz}</p>}
    <button className="class-text-action" onClick={()=>onSelect('quiz')}>{m.openQuiz} →</button>
   </section>
   <section className="class-latest card"><header><h3 className="font-display">{m.latest}</h3></header>
    {data.wall===null?<p>{m.partial}</p>:data.wall.length?<ul>{data.wall.slice(0,3).map(post=><li key={post.id}><p>{post.text}</p></li>)}</ul>:<p className="class-empty-text">{m.noPosts}</p>}
    <button className="class-text-action" onClick={()=>onSelect('wall')}>{m.discussions} →</button>
   </section>
  </div>
 </div>
}
