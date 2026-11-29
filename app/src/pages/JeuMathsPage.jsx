import { Link, Navigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { getChapter } from '../data/index.js'
import { JEUX, PERSOS, NIVEAUX, niveauDe, chargerJeu, CAISSE_DEPART } from '../data/jeuMaths.js'
import { EPISODES } from '../data/jeuHistoire.js'
import { AvatarSvg, BoutiqueSvg, CourbeCaisse } from '../components/JeuIllustrations.jsx'
import JeuMaths from '../components/JeuMaths.jsx'
import Introuvable from './Introuvable.jsx'
import '../components/JeuMaths.css'

const euros = (n) => `${Math.round(n).toLocaleString('fr-FR')} €`

// « Mon entreprise » : la carte des 14 épisodes, les badges de métier, la caisse et les records de défi.
function MonEntreprise() {
  const { state } = useStore()
  const jeu = chargerJeu(state.account?.id || null)
  const niveau = niveauDe(jeu.gagne)
  const faits = EPISODES.filter((e) => jeu.missions[e.tid]?.fini).length
  return (
    <div data-no-translate lang="fr" className="jm">
      <header className="jm-entete">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold leading-tight">🏪 {jeu.nom || 'Ta boutique'}</p>
          <p className="truncate text-xs font-semibold opacity-90">Niveau {niveau + 1} · {NIVEAUX[niveau]}</p>
        </div>
        <p className="jm-caisse" aria-label={`Caisse : ${euros(jeu.caisse)}`}>💰 {euros(jeu.caisse)}</p>
      </header>
      <div className="jm-scene">
        <h1 className="jm-question">Mon entreprise</h1>
        <BoutiqueSvg niveau={niveau} emoji="🍱" largeur={180} />
        <p className="text-center text-sm font-semibold">{faits} épisode{faits > 1 ? 's' : ''} sur {EPISODES.length} · {Object.keys(jeu.badges).length} badge{Object.keys(jeu.badges).length > 1 ? 's' : ''} de métier</p>
        <CourbeCaisse points={[CAISSE_DEPART, ...jeu.historique.map((h) => h.caisse)]} />
        <ol className="space-y-2">
          {EPISODES.map((e, i) => {
            const m = JEUX[e.tid]
            const r = jeu.missions[e.tid]
            const perso = PERSOS[m?.metier?.perso]
            const d = jeu.defis?.[e.tid]?.meilleur
            return (
              <li key={e.tid}>
                <Link to={`/jeu-maths/${e.tid}`} className="flex items-center gap-3 rounded-2xl border-2 border-slate-300 bg-white p-3 dark:border-slate-600 dark:bg-slate-800">
                  <span className="jm-avatar" style={{ background: `${perso?.couleur}22` }} aria-hidden><AvatarSvg id={m?.metier?.perso} taille={44} /></span>
                  <span className="min-w-0 flex-1 text-sm">
                    <b className="block">Épisode {i + 1} · {e.titre}</b>
                    <span className="block opacity-80">{m?.metier?.poste} · {perso?.nom}</span>
                    <span className="block font-semibold">{r?.fini ? `${'⭐'.repeat(r.etoiles || 1)} ${jeu.badges[e.tid]?.emoji || ''} ${jeu.badges[e.tid]?.nom || ''}` : 'À jouer'}{d !== undefined ? ` · défi ${d}/5` : ''}</span>
                  </span>
                  <span aria-hidden>▸</span>
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

// Mission de maths : le jeu d'entreprise d'un thème (voir data/jeuMaths.js).
export default function JeuMathsPage() {
  const { tid } = useParams()
  const { state } = useStore()
  if (!state.track) return <Navigate to="/" replace />
  if (!tid) return <MonEntreprise />
  const theme = getChapter(tid)
  if (!theme || !JEUX[tid]) return <Introuvable />
  return <JeuMaths tid={tid} retour={`/subject/${theme.subjectId}/theme/${tid}`} />
}
