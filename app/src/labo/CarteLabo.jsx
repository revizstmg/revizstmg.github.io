// Carte d'accès à un Labo, dans la page d'un thème (onglet Outils) et dans l'onglet Exercices d'un chapitre.
// Réservée aux abonnés : un compte gratuit voit la ligne qui mène aux offres (OutilReserve).
import { Link } from 'react-router-dom'
import { OutilReserve } from '../components/PastillePremium.jsx'
import { adresseLabo } from './index.js'

// Labo riche : titre et résumé du registre. Labo léger d'un chapitre (labo.auto) : « Labo du chapitre » et une demi-phrase.
export default function CarteLabo({ labo }) {
  const titre = labo.auto ? 'Labo du chapitre' : labo.titre
  return (
    <OutilReserve icone={labo.emoji} titre={`${labo.emoji} ${titre}`}>
      <Link to={adresseLabo(labo)} data-labo-carte={labo.id} data-labo-carte-type={labo.auto ? 'auto' : 'riche'} data-no-translate lang="fr" className="card group flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
        <span className="w-6 shrink-0 text-center text-lg" aria-hidden>{labo.emoji}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{labo.emoji} {titre}</span>
          <span className="block text-xs font-normal text-slate-600 dark:text-slate-300">{labo.resume}</span>
        </span>
        <span className="text-lg text-slate-300" aria-hidden>›</span>
      </Link>
    </OutilReserve>
  )
}

// Épreuve du chapitre (notée sur 20), proposée à côté du Labo léger quand une épreuve existe pour ce chapitre.
export function CarteEpreuve({ labo }) {
  return (
    <OutilReserve icone="📝" titre="📝 Épreuve du chapitre">
      <Link to={`/labo/${labo.id}/epreuve`} data-labo-carte-epreuve={labo.id} data-no-translate lang="fr" className="card group flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
        <span className="w-6 shrink-0 text-center text-lg" aria-hidden>📝</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">Épreuve du chapitre</span>
          <span className="block text-xs font-normal text-slate-600 dark:text-slate-300">Une vraie épreuve, notée sur 20.</span>
        </span>
        <span className="text-lg text-slate-300" aria-hidden>›</span>
      </Link>
    </OutilReserve>
  )
}
