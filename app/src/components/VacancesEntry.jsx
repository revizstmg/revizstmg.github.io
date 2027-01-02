import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { vacancesText } from '../i18n/vacances.js'
import VacancesDecor from './VacancesDecor.jsx'
import '../pages/Vacances.css'
export default function VacancesEntry() {
 const {state}=useStore(),m=k=>vacancesText(state.lang,k)
 return <aside className="vacances-hero vacances-entree"><VacancesDecor/><p className="font-display text-2xl font-semibold">{m('title')}</p><p>{m('intro')}</p><Link className="vacances-cta" to="/vacances">{m('home')}</Link></aside>
}
