import { useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useStore, useThemeTimer } from '../store.jsx'
import { composerSeance } from '../data/seance.js'
import { todayKey } from '../data/srs.js'
import { readPosition } from '../data/readingPosition.js'
import GameHost from '../games/GameHost.jsx'
import { usePublicText } from '../i18n.js'

const ICONES = { erreurs: '📒', revision: '🧠', avancer: '▶' }

// « Ma séance du jour » : un toucher depuis l'accueil, et la première question
// est à l'écran. Les étapes s'enchaînent ; « Quitter » arrête la séance.
export default function Seance() {
  const { state } = useStore()
  if (!state.track) return <Navigate to="/" replace />
  return <SeancePage />
}

function SeancePage() {
  const { state } = useStore()
  const tr = usePublicText()
  const [etapes] = useState(() => composerSeance(state, state.track, todayKey(), readPosition(state.account?.id)?.themeId))
  const [k, setK] = useState(0)
  const [faites, setFaites] = useState([])
  const [resultats,setResultats]=useState({})
  const [fin, setFin] = useState(etapes.length === 0)

  const etape = etapes[k]
  useThemeTimer(!fin ? etape?.themeId : null)
  // Même objet d'un affichage à l'autre : sinon les questions seraient tirées à nouveau en plein exercice.
  const titre = etape && tr('Étape {k}/{n} · {titre}', { k: k + 1, n: etapes.length, titre: tr(etape.titre) })
  const jeu = useMemo(() => etape && { ...etape.game, title: titre }, [etape, titre])
  if (!fin && etape) {
    const derniere = k + 1 >= etapes.length
    const suivante = () => {
      setFaites((f) => [...f, etape.id])
      if (derniere) setFin(true)
      else setK(k + 1)
    }
    return (
      <>
      <h1 className="sr-only">Séance du jour</h1>
      <h2 className="sr-only">{tr(etape.titre)}</h2>
      <GameHost
        key={etape.id}
        game={jeu}
        chapterId={etape.themeId}
        color={etape.color || 'var(--c-accent-fort)'}
        modeInitial="train"
        onExit={() => setFin(true)}
        onResult={r=>setResultats(p=>({...p,[etape.id]:r}))}
        suite={{ label: tr(derniere ? 'Terminer la séance' : 'Étape suivante →'), onClick: suivante }}
      />
      </>
    )
  }

  return (
    <div className="animate-lux mx-auto max-w-md space-y-5 text-center">
      <header className="page-hero page-hero-compact">
        <p className="kicker">☀️ Ma séance du jour</p>
        <h1 className="mt-1 font-display text-[1.7rem] font-medium leading-tight">{faites.length === etapes.length && etapes.length ? 'Séance terminée' : 'Séance du jour'}</h1>
      </header>
      {faites.length > 0 && <p role="status">{tr('{c} réponses justes sur {n} · {xp} XP gagnés', {c:faites.reduce((n,id)=>n+(resultats[id]?.correct||0),0),n:faites.reduce((n,id)=>n+(resultats[id]?.total||0),0),xp:faites.reduce((n,id)=>n+(resultats[id]?.xp||0),0)})}</p>}
      {etapes.length === 0 ? (
        <p className="card p-5 text-sm text-slate-500 dark:text-slate-400">Rien à proposer pour l’instant : ouvre un cours pour commencer.</p>
      ) : (
        <ul className="card divide-y divide-slate-100 p-0 text-start dark:divide-slate-800">
          {etapes.map((e) => (
            <li key={e.id} className="flex items-center gap-3 px-4 py-3">
              <span className="text-xl" aria-hidden>{ICONES[e.id]}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">{tr(faites.includes(e.id) && !resultats[e.id]?.correct ? 'Entraînement effectué, à reprendre' : e.titre)}</span>
                {e.detail && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{e.detail}</span>}
              </span>
              <span className={faites.includes(e.id) ? 'text-emerald-600' : 'text-slate-300'} aria-label={faites.includes(e.id) ? (resultats[e.id]?.correct ? 'effectuée' : 'à retravailler') : 'à faire'}>{faites.includes(e.id) ? (resultats[e.id]?.correct ? '✓' : '↻') : '○'}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {faites.length < etapes.length && <button onClick={() => { setK(faites.length); setFin(false) }} className="btn-gold !py-2.5">Reprendre la séance</button>}
        <Link to="/accueil" className="btn-ghost">Retour à l’accueil</Link>
      </div>
    </div>
  )
}
