// Barre d'instruments du Labo : remplace la barre d'onglets du site dans l'espace Labo (carte, reprise, erreurs, badges, sortie).
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { useNiveauAcces } from '../components/Reserve.jsx'
import { lireProgression } from './progression.js'
import { labosAvecErreurs, lireSuivi } from './suivi.js'
import { useUnivers } from './univers.js'

// Icônes de la barre selon l'univers : carte, reprise, erreurs, badges, sortie.
const ICONES = {
  carte: ['🧭', '⛵', '🔁', '🏅', '🚪'],
  chimie: ['🧪', '⚗️', '🔁', '🏅', '🚪'],
  examen: ['📂', '✏️', '🔁', '🏅', '🚪'],
  observatoire: ['🔭', '🚀', '🔁', '🏅', '🚪'],
  quete: ['🗺️', '▶️', '🔁', '🏅', '🚪'],
  sobre: ['', '', '', '', ''],
}

export default function BarreLabo({ repli }) {
  const { state } = useStore()
  const { pathname } = useLocation()
  const gratuit = useNiveauAcces() === 'gratuit'
  const compte = state.account?.id || 'invite'
  const { univers } = useUnivers(compte)
  if (gratuit) return repli
  const ic = ICONES[univers] || ICONES.carte
  let dernier = null
  let erreurs = 0
  try {
    dernier = lireProgression(compte).dernier
    erreurs = labosAvecErreurs(lireSuivi(compte)).reduce((n, x) => n + x.n, 0)
  } catch { /* données locales indisponibles : la barre reste utilisable */ }
  const surCarte = pathname === '/labo'
  const items = [
    { id: 'carte', icone: ic[0], nom: 'Carte', label: 'Carte du Labo', to: '/labo', actif: surCarte },
    dernier
      ? { id: 'route', icone: ic[1], nom: 'Reprendre', label: 'Reprendre la route : dernier chapitre', to: dernier.adresse }
      : { id: 'route', icone: ic[1], nom: 'Reprendre', label: 'Reprendre : aucun chapitre commencé', inactif: true },
    !erreurs ? { id: 'erreurs', icone: ic[2], nom: 'Erreurs', label: 'Aucune erreur à revoir', inactif: true } : { id: 'erreurs', icone: ic[2], nom: 'Erreurs', label: erreurs ? `Mes erreurs à revoir (${erreurs})` : 'Mes erreurs à revoir', to: '/labo', ancre: 'labo-erreurs', pastille: erreurs },
    { id: 'badges', icone: ic[3], nom: 'Badges', label: 'Mes badges', to: '/labo', ancre: 'labo-badges' },
    { id: 'quitter', icone: ic[4], nom: 'Quitter', label: 'Quitter le Labo', to: '/accueil' },
  ]
  return (
    <nav className="mobile-bottom-nav labo-instruments no-print fixed inset-x-0 bottom-0 z-40" aria-label="Instruments du Labo" data-labo-instruments data-univers={univers} data-no-translate lang="fr" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-1">
        {items.map((it) => (
          <li key={it.id} className="min-w-0 flex-1">
            {it.inactif ? (
              <span className="labo-instrument" aria-disabled="true" aria-label={it.label} data-instrument={it.id}>
                <span className="labo-cadran" aria-hidden>{it.icone}</span><span className="labo-instrument-nom">{it.nom}</span>
              </span>
            ) : (
              <Link to={it.to} state={it.ancre ? { ancre: it.ancre } : undefined} aria-label={it.label} aria-current={it.actif ? 'page' : undefined} className="labo-instrument" data-instrument={it.id}>
                <span className="labo-cadran" aria-hidden>{it.icone}{it.pastille > 0 && <b className="labo-pastille">{it.pastille > 9 ? '9+' : it.pastille}</b>}</span>
                <span className="labo-instrument-nom">{it.nom}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
