import {useEffect,useRef} from 'react'
import {Link} from 'react-router-dom'
import PastilleAmis from './PastilleAmis.jsx'

// Toutes les rubriques de la classe restent visibles : une seule ligne qui glisse
// du doigt sur téléphone, plusieurs lignes sur un grand écran.
export default function ClassNavigation({tab,profSection,role,pastilles={},live,m,t,onSelect}){
 const barre=useRef(null)
 const prof=role==='prof'
 const suivi=(id,action,icon,label)=>prof?[{id,action,icon,label}]:[]
 const items=[
  {id:'overview',icon:'🏠',label:t('home')},
  ...suivi('prof','board','🧑‍🏫',m.followShort),
  {id:'quiz',icon:'📝',label:t('segQuizzes')},
  ...(prof?[]:[{id:'duel',icon:'⚔️',label:t('segDuels')}]),
  {id:'direct',icon:'🔴',label:t('segLive')},
  {id:'wall',icon:'💬',label:t('tabWall')},
  ...suivi('prof','groups','🧩',t('profGroups')),
  {id:'rank',icon:'🏆',label:t('tabRanking')},
  {id:'goal',icon:'🎯',label:t('tabGoal')},
  {id:'members',icon:'👥',label:t('tabMembers')},
  ...(prof?[{id:'duel',icon:'⚔️',label:t('segDuels')}]:[]),
  ...suivi('prof','settings','⚙️',t('profSettings')),
 ]
 // La rubrique ouverte est ramenée au milieu de la barre, sans faire défiler la page.
 useEffect(()=>{
  const nav=barre.current,actif=nav?.querySelector('[aria-current=page]')
  if(!actif)return
  const a=actif.getBoundingClientRect(),n=nav.getBoundingClientRect()
  nav.scrollLeft+=a.left+a.width/2-(n.left+n.width/2)
 },[tab,profSection])
 return <nav ref={barre} className="class-navigation no-print" aria-label={m.menu}>
  {items.map(({id,action,icon,label})=>{
   const actif=tab===id&&(!action||profSection===action),n=pastilles[id]||0
   return <button type="button" key={id+':'+(action||'')} aria-current={actif?'page':undefined} onClick={()=>onSelect(id,action)}>
    <span className="class-nav-icon" aria-hidden>{icon}</span><span>{label}</span>
    {id==='direct'&&live?<span className="class-nav-badge class-nav-live"><span className="sr-only">{m.liveOn}</span></span>:n>0&&<span className="class-nav-badge">{n>99?'99+':n}</span>}
   </button>
  })}
  <Link to="/amis"><span className="class-nav-icon" aria-hidden>🤝</span><span>{t('friends')}</span><PastilleAmis/></Link>
 </nav>
}
