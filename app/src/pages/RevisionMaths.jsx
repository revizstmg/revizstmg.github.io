import { useMemo, useState, useEffect } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { getChapter } from '../data/index.js'
import { JEUX, chargerJeu, sauverJeu, choisirModeMaths, evalExpr, reponseJuste } from '../data/jeuMaths.js'
import { EPISODES, episodesPour } from '../data/jeuHistoire.js'
import { CHAPITRES } from '../data/jeuChapitres.js'
import { instancier, OBJECTIF_NOTION, cleNotion } from '../data/jeuModeles.js'
import { subjectsForTrack } from '../data/tracks.js'
import Introuvable from './Introuvable.jsx'
import FicheExercices from './FicheExercices.jsx'
import '../components/JeuMaths.css'

// Mode « Réviser » : les formules du chapitre et des exercices purement mathématiques (sans le monde de l'entreprise),
// à chiffres tirés au hasard, avec un bouton pour changer les valeurs à l'infini. La progression est partagée avec le jeu (sans argent).
const nb = (n, d = 4) => (Number.isFinite(n) ? n.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/-/g, '−') : '—')
const Gras = ({ texte }) => String(texte).split(/(\*\*[^*]+\*\*)/g).map((m, i) => (m.startsWith('**') ? <b key={i}>{m.slice(2, -2)}</b> : <span key={i}>{m}</span>))

// Choix du format, à l'ouverture des maths.
export function ChoixModeMaths() {
  const nav = useNavigate()
  const choisir = (m, vers) => { choisirModeMaths(m); nav(vers) }
  return (
    <div data-no-translate lang="fr" className="jm">
      <div className="jm-scene">
        <h1 className="jm-question">Comment veux-tu travailler les maths ?</h1>
        <p className="text-center text-sm font-semibold">Tu pourras changer de format à tout moment.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" className="jm-carte" data-mode="reviser" onClick={() => choisir('reviser', '/maths-reviser')}>
            <b className="block text-lg">📘 Réviser</b>
            <span className="block text-sm">Les formules du chapitre, puis des exercices de maths, avec de nouvelles valeurs à volonté.</span>
          </button>
          <button type="button" className="jm-carte" data-mode="entreprise" onClick={() => choisir('entreprise', '/jeu-maths')}>
            <b className="block text-lg">🏪 Format entreprise</b>
            <span className="block text-sm">Tu diriges ta boutique : chaque chapitre est un problème à résoudre, avec un métier et de l’argent à gagner.</span>
          </button>
        </div>
      </div>
    </div>
  )
}

// Une notion validée en révision compte aussi dans le jeu (sans prime). Si elle termine le chapitre déjà joué, le chapitre est validé.
function ajouterBonne(jeu, tid, partie, notionId) {
  const cle = cleNotion(tid, partie)
  const avant = jeu.notions?.[cle]?.[notionId] || 0
  if (avant >= OBJECTIF_NOTION) return jeu
  const notions = { ...jeu.notions, [cle]: { ...(jeu.notions?.[cle] || {}), [notionId]: avant + 1 } }
  let suite = { ...jeu, notions }
  const tranche = CHAPITRES[tid][partie]
  const toutes = tranche.notions.every((n) => (notions[cle]?.[n.id] || 0) >= OBJECTIF_NOTION)
  if (toutes && jeu.chapitres?.[cle]?.fini && !jeu.chapitres[cle].valide) {
    const chapitres = { ...jeu.chapitres, [cle]: { ...jeu.chapitres[cle], valide: true } }
    suite = { ...suite, chapitres }
    if (CHAPITRES[tid].every((c, k) => chapitres[`${tid}::${k}`]?.fini && (!c.notions?.length || chapitres[`${tid}::${k}`].valide))) {
      const moy = Math.max(1, Math.round(CHAPITRES[tid].reduce((a, _, k) => a + (chapitres[`${tid}::${k}`].etoiles || 1), 0) / CHAPITRES[tid].length))
      const badge = JEUX[tid]?.metier?.badge
      suite = { ...suite, missions: { ...jeu.missions, [tid]: { fini: true, etoiles: Math.max(moy, jeu.missions[tid]?.etoiles || 0) } }, ...(badge ? { badges: { ...jeu.badges, [tid]: badge } } : {}) }
    }
  }
  return suite
}

// Un exercice : une question à chiffres au hasard, un bouton pour en changer les valeurs.
function Exercice({ modele, numero, total, onBonne }) {
  const [tirage, setTirage] = useState(0)
  const q = useMemo(() => instancier(modele, 'lea'), [modele, tirage]) // eslint-disable-line react-hooks/exhaustive-deps
  const [saisie, setSaisie] = useState('')
  const [essais, setEssais] = useState(0)
  const [etat, setEtat] = useState(null) // 'bon' | 'revele'
  const nouvelle = () => { setTirage((t) => t + 1); setSaisie(''); setEssais(0); setEtat(null) }
  if (!q) return null
  const valeur = evalExpr(saisie)
  const valider = (e) => {
    e.preventDefault()
    if (etat || valeur === null) return
    if (reponseJuste(q, saisie)) { setEtat('bon'); if (essais === 0) onBonne() } else setEssais((x) => x + 1)
  }
  return (
    <form data-no-translate lang="fr" className="jm-exo" onSubmit={valider} data-exercice>
      <p className="text-sm font-bold opacity-80">Exercice {numero}/{total}</p>
      <p className="jm-question" style={{ textAlign: 'left' }}>{q.question}</p>
      <div className="flex items-stretch gap-2">
        <input value={saisie} onChange={(e) => setSaisie(e.target.value)} disabled={!!etat} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
          aria-label={`Ta réponse à l’exercice ${numero} (tu peux écrire un calcul)`} placeholder="Ta réponse ou calcul" className="jm-saisie" data-etat={etat === 'bon' ? 'bon' : etat === 'revele' ? 'faux' : undefined} />
        {q.unite && <span className="jm-unite" aria-hidden>{q.unite}</span>}
      </div>
      <p className="jm-calcul" aria-live="polite">{valeur === null ? (saisie.trim() ? 'Calcul incomplet…' : 'Tu peux écrire un calcul, par ex. 92000/80000') : `= ${nb(valeur)}`}</p>
      <div className="flex flex-wrap gap-2">
        {!etat && <button type="submit" className="jm-bouton" disabled={valeur === null}>Vérifier</button>}
        <button type="button" className="jm-bouton-secondaire" onClick={nouvelle} data-nouvelles-valeurs>🔄 Nouvelles valeurs</button>
        {!etat && <button type="button" className="jm-bouton-secondaire" onClick={() => setEtat('revele')}>Voir la correction</button>}
      </div>
      {essais > 0 && !etat && <div role="status" className="jm-retour"><p><b>Pas tout à fait… essaie encore !</b></p><p className="mt-1">💡 {q.indice}</p></div>}
      {etat && (
        <div role="status" className="jm-retour">
          <p><b>{etat === 'bon' ? (essais === 0 ? 'Bravo, du premier coup !' : 'Juste !') : `La réponse est ${nb(q.reponse)}${q.unite ? ` ${q.unite}` : ''}.`}</b></p>
          <p className="mt-1"><Gras texte={q.explication} /></p>
          <button type="button" className="jm-bouton" onClick={nouvelle}>🔄 Même exercice, nouvelles valeurs</button>
        </div>
      )}
    </form>
  )
}

// Une notion : sa fiche, puis un exercice à la fois (précédent / suivant). Les exercices restent montés : ce qu'on a écrit est conservé quand on change d'exercice.
function Notion({ n, aide, c, onBonne }) {
  const [k, setK] = useState(0)
  const modeles = n.modeles || []
  return (
    <section data-no-translate lang="fr" className="jm-scene" data-notion={n.id}>
      <h2 className="font-display text-xl font-semibold">{n.titre} <span className={c >= OBJECTIF_NOTION ? 'jm-puce jm-puce-ok' : 'jm-puce'}>{c >= OBJECTIF_NOTION ? '✔ ' : ''}{c}/{OBJECTIF_NOTION}</span></h2>
      {aide && (
        <div className="rounded-2xl border-2 border-teal-600 bg-teal-50 p-3 dark:bg-teal-950/30">
          <p className="font-bold">📘 {aide.titre}</p>
          {aide.lignes.map((l, i) => <p key={i} className="mt-1 text-sm leading-relaxed"><Gras texte={l} /></p>)}
        </div>
      )}
      {modeles.map((m, i) => <div key={i} hidden={i !== k}><Exercice modele={m} numero={i + 1} total={modeles.length} onBonne={onBonne} /></div>)}
      {modeles.length > 1 && (
        <div className="jm-exo-nav" role="group" aria-label={`Exercices de la notion ${n.titre}`}>
          <button type="button" className="jm-bouton-secondaire" disabled={k === 0} onClick={() => setK(k - 1)} data-exo-precedent>◂ Exercice précédent</button>
          <span className="jm-exo-compteur" aria-live="polite" data-exo-compteur>{k + 1}/{modeles.length}</span>
          <button type="button" className="jm-bouton-secondaire" disabled={k === modeles.length - 1} onClick={() => setK(k + 1)} data-exo-suivant>Exercice suivant ▸</button>
        </div>
      )}
    </section>
  )
}

function Chapitre({ tid, partie }) {
  const { state } = useStore()
  const compte = state.account?.id || null
  const mission = JEUX[tid]
  const chap = CHAPITRES[tid][partie]
  const [jeu, setJeu] = useState(() => chargerJeu(compte))
  const compter = (notionId) => setJeu((j) => { const s = ajouterBonne(j, tid, partie, notionId); sauverJeu(compte, s); return s })
  const comptes = jeu.notions?.[cleNotion(tid, partie)] || {}
  return (
    <div data-no-translate lang="fr" className="jm">
      <div className="jm-scene">
        <Link to={`/maths-reviser/${tid}`} className="jm-bouton-secondaire self-start">◂ Les chapitres</Link>
        <h1 className="jm-question">{chap.titre}</h1>
        <p className="text-center text-sm font-semibold">Retiens les formules, puis entraîne-toi : {OBJECTIF_NOTION} bonnes réponses du premier coup valident une notion.</p>
      </div>
      {(chap.notions || []).map((n) => (
        <Notion key={n.id} n={n} aide={mission.fiche.aide.find((a) => a.id === n.id)} c={Math.min(comptes[n.id] || 0, OBJECTIF_NOTION)} onBonne={() => compter(n.id)} />
      ))}
      <div className="jm-scene">
        <div className="flex flex-wrap gap-2">
          <Link to={`/maths-reviser/${tid}/${partie}/fiche`} className="jm-bouton-secondaire" data-fiche-reviser>📄 Fiche d’exercices (PDF)</Link>
          <Link to={`/jeu-maths/${tid}/${partie}`} className="jm-bouton-secondaire">🏪 Jouer ce chapitre en format entreprise</Link>
        </div>
      </div>
    </div>
  )
}

export default function RevisionMaths() {
  const { tid, cidx, sous } = useParams()
  const { state, setLastChapter } = useStore()
  useEffect(() => { const th = tid && getChapter(tid); if (th) setLastChapter(th.subjectId, tid) }, [tid, setLastChapter])
  // « Reprendre » ramène au dernier mode utilisé.
  useEffect(() => { if (tid) choisirModeMaths('reviser') }, [tid])
  const nav = useNavigate()
  if (!state.track) return <Navigate to="/" replace />
  if (tid && (!getChapter(tid) || !CHAPITRES[tid])) return <Introuvable />
  if (cidx !== undefined) {
    const k = Number(cidx)
    if (!CHAPITRES[tid]?.[k]?.notions?.length) return <Introuvable />
    if (sous === 'fiche') return <FicheExercices tid={tid} partie={k} reviser />
    if (sous !== undefined) return <Introuvable />
    return <Chapitre key={`${tid}/${k}`} tid={tid} partie={k} />
  }
  if (sous !== undefined) return <Introuvable />
  const jeu = chargerJeu(state.account?.id || null)
  const mes = subjectsForTrack(state.track).map((x) => x.id)
  const episodes = state.account?.role === 'prof' ? EPISODES : episodesPour(mes, getChapter)
  const liste = episodes.length ? episodes : EPISODES
  return (
    <div data-no-translate lang="fr" className="jm">
      <div className="jm-scene">
        <h1 className="jm-question">📘 Réviser les maths</h1>
        <p className="text-center text-sm font-semibold">Choisis un chapitre : formules et exercices, avec de nouvelles valeurs autant de fois que tu veux.</p>
        <button type="button" className="jm-bouton-secondaire self-center" data-vers-entreprise onClick={() => { choisirModeMaths('entreprise'); nav('/jeu-maths') }}>🏪 Passer au format entreprise</button>
        <ol className="space-y-2">
          {liste.map((e) => (
            <li key={e.tid} className="jm-probleme">
              <details className="jm-theme" open={tid === e.tid || liste.length <= 1 || undefined}>
                <summary className="jm-theme-resume" data-theme-resume={e.tid}>
                  <span className="jm-probleme-chapitre"><span className="block">{getChapter(e.tid)?.name || e.titre}</span><span className="jm-probleme-notions">{e.notions}</span></span>
                  <span className="jm-probleme-corps">
                    <span className="min-w-0 flex-1 text-sm font-semibold">{(CHAPITRES[e.tid] || []).filter((c) => c.notions?.length).length} chapitres de révision</span>
                    <span aria-hidden className="jm-theme-fleche">▾</span>
                  </span>
                </summary>
                <div className="jm-theme-contenu">
                  <ul className="jm-chapitres">
                    {(CHAPITRES[e.tid] || []).map((c, k) => {
                      if (!c.notions?.length) return null
                      const ok = c.notions.filter((n) => (jeu.notions?.[cleNotion(e.tid, k)]?.[n.id] || 0) >= OBJECTIF_NOTION).length
                      return (
                        <li key={k}>
                          <Link to={`/maths-reviser/${e.tid}/${k}`} className="jm-chapitre" data-revision={`${e.tid}::${k}`}>
                            <span className="min-w-0 flex-1"><b className="block text-sm">{c.titre}</b></span>
                            <span className="text-sm font-semibold">{ok}/{c.notions.length} notions</span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </details>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
