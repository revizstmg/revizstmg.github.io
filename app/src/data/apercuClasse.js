import {rangs} from './rangs.js'

// Ce qui attend la personne dans sa classe, calculé à partir des listes déjà
// lues. Une liste en panne (null) donne null : on n'affiche jamais un faux zéro.
export function apercuClasse({members,quizzes,wall,duels,faits},{moi,prof,objectif=0,jour,maintenant=Date.now()}){
 const eleves=members?.filter(x=>x.role!=='prof')??null
 const publies=quizzes?.filter(q=>q.status!=='proposed')??null
 const limite=q=>{const v=q.due_at?+new Date(q.due_at):NaN;return v>=maintenant?v:Infinity}
 const tries=publies&&[...publies].sort((a,b)=>(limite(a)-limite(b))||0)
 const aFaire=prof?null:tries&&faits?tries.filter(q=>!faits[q.id]):null
 const aRelever=duels?.filter(d=>d.status==='open'&&d.challenger_device!==moi)??null
 const classes=eleves&&[...eleves].sort((a,b)=>(b.courses_week||0)-(a.courses_week||0))
 const i=classes?classes.findIndex(x=>x.device_id===moi):-1
 const total=eleves?eleves.reduce((n,x)=>n+(x.courses_week||0),0):0
 return {
  tries,aFaire,aRelever,
  publies:publies?.length??null,
  aValider:prof&&quizzes?quizzes.length-publies.length:null,
  sansReponse:wall?.filter(p=>p.kind!=='announce'&&!p.resolved&&!p.answer).length??null,
  eleves:eleves?.length??null,
  actifs:eleves?.filter(x=>x.active_day===jour).length??null,
  place:i>=0&&classes[i].courses_week>0?{n:rangs(classes.map(x=>x.courses_week||0))[i],total:classes.length}:null,
  objectif:eleves&&objectif>0?Math.min(100,Math.round(100*total/objectif)):null,
 }
}
