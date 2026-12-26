import { useState, useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { getChapter } from '../data/index.js'
import { choisirModeMaths, JEUX, PERSOS, NIVEAUX, niveauDe, chargerJeu, sauverJeu, CAISSE_DEPART } from '../data/jeuMaths.js'
import { EPISODES, episodesPour } from '../data/jeuHistoire.js'
import { CHAPITRES } from '../data/jeuChapitres.js'
import { subjectsForTrack } from '../data/tracks.js'
import { AvatarSvg, BoutiqueSvg, CourbeCaisse } from '../components/JeuIllustrations.jsx'
import JeuMaths from '../components/JeuMaths.jsx'
import FicheExercices from './FicheExercices.jsx'
import Introuvable from './Introuvable.jsx'
import '../components/JeuMaths.css'

const euros = (n) => `${Math.round(n).toLocaleString('fr-FR')} €`

// Bilan en clair que l'élève peut copier et donner à son professeur (rien n'est envoyé nulle part).
function texteBilan(jeu, liste) {
  const lignes = liste.map((e, i) => {
    const r = jeu.missions[e.tid]
    const m = JEUX[e.tid]
    const d = jeu.defis?.[e.tid]?.meilleur
    const ch = CHAPITRES[e.tid] || []
    const faits = ch.filter((_, k) => jeu.chapitres?.[`${e.tid}::${k}`]?.fini).length
    return `Thème ${i + 1} · ${e.titre} (${m?.metier?.poste || ''}) : ${r?.fini ? `terminé, ${r.etoiles || 1}/3 étoiles` : `${faits}/${ch.length} chapitres joués`}${d !== undefined ? ` · défi ${d}/5` : ''}`
  })
  const faits = liste.filter((e) => jeu.missions[e.tid]?.fini).length
  return `Bilan du jeu de maths — ${jeu.nom || 'ma boutique'}\nThèmes terminés : ${faits}/${liste.length} · caisse : ${euros(jeu.caisse)} · badges : ${Object.keys(jeu.badges).length}\n${lignes.join('\n')}`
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
  const [nom, setNom] = useState('')
  const [, rafraichir] = useState(0)
  const bilan = texteBilan(jeu, liste)
  const copier = async () => {
    try { await navigator.clipboard.writeText(bilan); setCopie(true); setTimeout(() => setCopie(false), 2500) } catch { setCopie('manuel') }
  }
  if (!jeu.nom) {
    return (
      <div data-no-translate lang="fr" className="jm">
        <form className="jm-scene" onSubmit={(e) => { e.preventDefault(); sauverJeu(state.account?.id || null, { ...jeu, nom: nom.trim() || 'Ma Boutique' }); rafraichir((x) => x + 1) }}>
          <p className="text-5xl" aria-hidden>🏪</p>
          <h1 className="jm-question">Tu lances ton entreprise !</h1>
          <p className="text-sm">Ton entreprise a des problèmes à résoudre, et chaque problème est un chapitre de maths. Chaque réponse juste remplit ta caisse. Comment s’appelle ta boutique ?</p>
          <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={24} placeholder="Ex. : MiamBox" aria-label="Nom de ta boutique" className="jm-saisie" autoFocus />
          <button type="submit" className="jm-bouton">C’est parti ▸</button>
        </form>
      </div>
    )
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
        <p className="text-center text-sm font-semibold">Choisis le problème de l’entreprise que tu veux résoudre : chaque problème est un chapitre de maths.</p>
        <Link to="/maths-reviser" className="jm-bouton-secondaire self-center" data-vers-reviser onClick={() => choisirModeMaths('reviser')}>📘 Passer en mode Réviser (formules + exercices)</Link>
        <BoutiqueSvg niveau={niveau} emoji="🍱" largeur={180} />
        <p className="text-center text-sm font-semibold">{faits} problème{faits > 1 ? 's' : ''} résolu{faits > 1 ? 's' : ''} sur {liste.length} · {Object.keys(jeu.badges).length} badge{Object.keys(jeu.badges).length > 1 ? 's' : ''} de métier</p>
        <CourbeCaisse points={[CAISSE_DEPART, ...jeu.historique.map((h) => h.caisse)]} />
        <ol className="space-y-2">
          {liste.map((e, i) => {
            const m = JEUX[e.tid]
            const r = jeu.missions[e.tid]
            const perso = PERSOS[m?.metier?.perso]
            const d = jeu.defis?.[e.tid]?.meilleur
            const theme = getChapter(e.tid)
            return (
              <li key={e.tid} className="jm-probleme">
                <details className="jm-theme" open={liste.length <= 1 || undefined}>
                  <summary className="jm-theme-resume" data-theme-resume={e.tid}>
                    <span className="jm-probleme-chapitre">
                      <span className="block">{theme?.name || e.titre}</span>
                      <span className="jm-probleme-notions">{e.notions}</span>
                    </span>
                    <span className="jm-probleme-corps">
                      <span className="jm-avatar" style={{ background: `${perso?.couleur}22` }} aria-hidden><AvatarSvg id={m?.metier?.perso} taille={48} /></span>
                      <span className="min-w-0 flex-1 text-sm">
                        <b className="block text-base">Problème : {e.probleme}</b>
                        <span className="block opacity-80">{perso?.nom}, {m?.metier?.poste?.toLowerCase()}</span>
                        <span className="block font-semibold">{r?.fini ? `${'⭐'.repeat(r.etoiles || 1)} ${jeu.badges[e.tid]?.emoji || ''} ${jeu.badges[e.tid]?.nom || ''}` : `${(CHAPITRES[e.tid] || []).filter((_, k) => jeu.chapitres?.[`${e.tid}::${k}`]?.fini).length} / ${(CHAPITRES[e.tid] || []).length} chapitres jou\u00e9s`}{d !== undefined ? ` · défi ${d}/5` : ''}</span>
                      </span>
                      <span aria-hidden className="jm-theme-fleche">▾</span>
                    </span>
                  </summary>
                  <div className="jm-theme-contenu">
                    <p className="jm-theme-titre">Choisis ton chapitre</p>
                    <ul className="jm-chapitres">
                      {(CHAPITRES[e.tid] || []).map((c, k) => {
                        const rc = jeu.chapitres?.[`${e.tid}::${k}`]
                        return (
                          <li key={k}>
                            <Link to={`/jeu-maths/${e.tid}/${k}`} className="jm-chapitre" data-chapitre={`${e.tid}::${k}`}>
                              <span className="min-w-0 flex-1">
                                <b className="block text-sm">{c.titre}</b>
                                <span className="block text-sm opacity-90">Problème : {c.probleme}</span>
                              </span>
                              <span className="text-sm font-semibold">{rc?.valide ? '✔ validé' : rc?.fini ? `${'⭐'.repeat(rc.etoiles || 1)}${c.notions?.length ? ' à valider' : ''}` : '▸'}</span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                    <Link to={`/jeu-maths/${e.tid}`} className="jm-theme-jouer" data-probleme={e.tid}>▶ Jouer tout le thème d’un coup</Link>
                    <Link to={`/subject/${theme?.subjectId}/theme/${e.tid}?cours=1`} className="jm-probleme-cours" data-cours={e.tid}>📘 Cours et exercices du thème</Link>
                  </div>
                </details>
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
  const { tid, cidx, sous } = useParams()
  const { state, setLastChapter } = useStore()
  useEffect(() => { const th = tid && getChapter(tid); if (th) setLastChapter(th.subjectId, tid) }, [tid, setLastChapter])
  if (!state.track) return <Navigate to="/" replace />
  if (!tid) return <MonEntreprise />
  const theme = getChapter(tid)
  if (!theme || !JEUX[tid]) return <Introuvable />
  const partie = cidx === undefined ? undefined : Number(cidx)
  if (partie !== undefined && !CHAPITRES[tid]?.[partie]) return <Introuvable />
  if (sous === 'fiche' && partie !== undefined) return <FicheExercices tid={tid} partie={partie} />
  if (sous !== undefined) return <Introuvable />
  return <JeuMaths key={`${tid}/${cidx ?? ''}`} tid={tid} partie={partie} retour="/jeu-maths" />
}
