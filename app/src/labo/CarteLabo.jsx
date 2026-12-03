// Carte d'accès à un Labo, dans la page d'un thème (onglet Outils) et dans l'onglet Exercices d'un chapitre.
// Réservée aux abonnés : un compte gratuit voit la ligne qui mène aux offres (OutilReserve).
import { Link } from 'react-router-dom'
import { OutilReserve } from '../components/PastillePremium.jsx'

export default function CarteLabo({ labo }) {
  return (
    <OutilReserve icone={labo.emoji} titre={`${labo.emoji} ${labo.titre}`}>
      <Link to={`/labo/${labo.id}`} data-labo-carte={labo.id} data-no-translate lang="fr" className="card group flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
        <span className="w-6 shrink-0 text-center text-lg" aria-hidden>{labo.emoji}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{labo.emoji} {labo.titre}</span>
          <span className="block text-xs font-normal text-slate-600 dark:text-slate-300">{labo.resume}</span>
        </span>
        <span className="text-lg text-slate-300" aria-hidden>›</span>
      </Link>
    </OutilReserve>
  )
}
