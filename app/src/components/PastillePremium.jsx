import {Link} from 'react-router-dom'
import {usePublicText} from '../i18n.js'
import {estPagePayante,estPageUltimate} from '../data/acces.js'
import {useNiveauAcces} from './Reserve.jsx'

// Petit repère sur un lien vers une page réservée aux abonnés, pour un compte gratuit
// (`court` : le cadenas seul, pour les tuiles)
// (rien pendant la période de grâce ni pour un abonné). Le texte caché sert aux lecteurs d'écran.
export default function PastillePremium({to,court}){
  const tr=usePublicText()
  const niveau=useNiveauAcces()
  const ultimate=estPageUltimate(to)
  if(niveau==='ultimate'||(niveau==='premium'&&!ultimate)||(!estPagePayante(to)&&!ultimate))return null
  if(court)return <span className="shrink-0 text-xs"><span aria-hidden>🔒</span><span className="sr-only">{tr(ultimate?'Réservé à Ultimate':'Réservé aux abonnés')}</span></span>
  return <span className="ms-2 inline-flex shrink-0 items-center rounded-full border border-amber-700/40 px-1.5 text-[10px] font-semibold uppercase tracking-wide"><span aria-hidden>🔒 {ultimate?'Ultimate':'Premium'}</span><span className="sr-only">{tr(ultimate?'Réservé à Ultimate':'Réservé aux abonnés')}</span></span>
}

// Outil réservé aux abonnés, dans une page gratuite : pour un compte gratuit, une ligne qui mène aux offres
// à la place de l'outil ; pour un abonné (ou pendant la période de grâce), l'outil lui-même.
export function OutilReserve({icone,titre,children}){
  const niveau=useNiveauAcces()
  const tr=usePublicText()
  if(niveau!=='gratuit')return children
  return <Link to="/offres" className="card group flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"><span className="w-6 shrink-0 text-center text-lg" aria-hidden>{icone}</span><span className="min-w-0 flex-1 font-semibold leading-snug">{titre}<PastillePremium to="/revision"/><span className="block text-xs font-normal text-slate-600 dark:text-slate-300">{tr('Avec Premium. Touche pour voir ce que ça débloque.')}</span></span><span className="text-lg text-slate-300" aria-hidden>›</span></Link>
}
