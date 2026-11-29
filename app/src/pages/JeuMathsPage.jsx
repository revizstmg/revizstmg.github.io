import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { getChapter } from '../data/index.js'
import { JEUX, PERSOS, NIVEAUX, niveauDe, chargerJeu, CAISSE_DEPART } from '../data/jeuMaths.js'
import { EPISODES, episodesPour } from '../data/jeuHistoire.js'
import { subjectsForTrack } from '../data/tracks.js'
import { AvatarSvg, BoutiqueSvg, CourbeCaisse } from '../components/JeuIllustrations.jsx'
import JeuMaths from '../components/JeuMaths.jsx'
import Introuvable from './Introuvable.jsx'
import '../components/JeuMaths.css'

const euros = (n) => `${Math.round(n).toLocaleString('fr-FR')} €`

// Bilan en clair que l'élève peut copier et donner à son professeur (rien n'est envoyé nulle part).
function texteBilan(jeu) {
  const lignes = EPISODES.map((e, i) => {
    const r = jeu.missions[e.tid]
    const m = JEUX[e.tid]
    const d = jeu.defis?.[e.tid]?.meilleur
    return `Épisode ${i + 1} · ${e.titre} (${m?.metier?.poste || ''}) : ${r?.fini ? `${r.etoiles || 1}/3 étoiles` : 'pas encore joué'}${d !== undefined ? ` · défi ${d}/5` : ''}`
  })
  const faits = EPISODES.filter((e) => jeu.missions[e.tid]?.fini).length
  return `Bilan du jeu de maths — ${jeu.nom || 'ma boutique'}\nÉpisodes terminés : ${faits}/${EPISODES.length} · caisse : ${euros(jeu.caisse)} · badges : ${Object.keys(jeu.badges).length}\n${lignes.join('\n')}`
}

// « Mon entreprise » : la carte des 14 épisodes, les badges de métier, la caisse et les records de défi.
function MonEntreprise() {
  const { state } = useStore()
  const jeu = chargerJeu(state.account?.id || null)
  const niveau = niveauDe(jeu.gagne)
  const mesMatieres = subjectsForTrack(state.track).map((x) => x.id)
  const episodes = state.account?.role === 'prof' ? EPISODES : episodesPour(mesMatieres, getChapter)
  const liste = episodes.length ? episodes : EPISODES
  const faits = liste.filter((e) => jeu.missions[e.tid]?.fini).length
  const [copie, setCopie] = useState(false)
  const bilan = texteBilan(jeu)
  const copier = async () => {
    try { await navigator.clipboard.writeText(bilan); setCopie(true); setTimeout(() => setCopie(false), 2500) } catch { setCopie('manuel') }
  }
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
        <p className="text-center text-sm font-semibold">{faits} épisode{faits > 1 ? 's' : ''} sur {liste.length} · {Object.keys(jeu.badges).length} badge{Object.keys(jeu.badges).length > 1 ? 's' : ''} de métier</p>
        <CourbeCaisse points={[CAISSE_DEPART, ...jeu.historique.map((h) => h.caisse)]} />
        <ol className="space-y-2">
          {liste.map((e, i) => {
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
        <section className="rounded-2xl border-2 border-slate-300 p-3 dark:border-slate-600">
          <p className="font-bold">📋 Mon bilan pour mon prof</p>
          <p className="mt-1 text-sm">Un résumé en clair de ta progression. Rien n’est envoyé : tu le copies et tu le donnes à ton prof.</p>
          <button type="button" className="jm-bouton mt-2" onClick={copier} data-copier-bilan>{copie === true ? 'Copié ✔' : 'Copier mon bilan'}</button>
          {copie === 'manuel' && <textarea readOnly value={bilan} rows={8} aria-label="Bilan à copier" className="mt-2 w-full rounded-xl border-2 border-slate-300 p-2 text-sm dark:border-slate-600 dark:bg-slate-900" onFocus={(e) => e.target.select()} />}
        </section>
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
  return <JeuMaths tid={tid} retour="/jeu-maths" />
}
