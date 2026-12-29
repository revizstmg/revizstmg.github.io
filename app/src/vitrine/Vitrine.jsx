// Page d'arrivée d'un visiteur : un récit en quatre temps devant la scène 3D, puis la connexion.
// Le texte s'affiche tout de suite ; la 3D arrive ensuite, et seulement si l'appareil suit.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePublicText } from '../i18n.js'
import { garderPause, lireAppareil, pauseDemandee, sceneAdaptee, sceneForcee, webglRapide } from './capacites.js'
import { doux, etapeLue } from './partition.js'
import { QUIZ } from './quiz.js'
import imageLarge from './scene-large.webp'
import imageMoyenne from './scene-moyenne.webp'
import imageEtroite from './scene-etroite.webp'
import './vitrine.css'

// Position de lecture dans le récit, d'après la hauteur réelle des sections.
const etapeDe = (racine) => etapeLue(racine.scrollTop, [...racine.querySelectorAll('.vitrine-etape')].map((e) => ({ haut: e.offsetTop, hauteur: e.offsetHeight })), racine.querySelector('.vitrine-scene').clientHeight || 1)

function useScene(toile, racine) {
  // attente : décor seul ; anime : scène en marche ; fixe : image, sans 3D.
  const [etat, setEtat] = useState(() => (sceneForcee() || sceneAdaptee(lireAppareil()) ? 'attente' : 'fixe'))
  const [pause, setPause] = useState(pauseDemandee)
  const scene = useRef(null), pauseRef = useRef(pause), quiz = useRef({ question: 0, repondues: [] })
  pauseRef.current = pause

  useEffect(() => {
    if (etat === 'fixe') return
    let quitte = false, tard = false
    const defileur = racine()
    const lire = () => {
      const x = etapeDe(defileur)
      scene.current?.montrer(x < 3.98)
      scene.current?.defiler(x)
    }
    const bouger = (e) => { if (e.pointerType === 'mouse') scene.current?.souris((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1) }
    const demarrer = async () => {
      if (quitte) return
      const forcee = sceneForcee()
      if (!forcee && !webglRapide()) { setEtat('fixe'); return }
      try {
        const { lancerScene } = await import('./scene3d.js')
        if (quitte) return
        const leger = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches
        const s = await lancerScene(toile.current, {
          leger, forcee, sansEntree: tard,
          surPret: () => { if (!quitte) setEtat('anime') },
          surArret: (perdue) => { if (perdue && !quitte) setEtat('fixe') },
        })
        if (quitte) { s.detruire(); return }
        scene.current = s
        if (forcee) window.__SCENE__ = s
        lire(); s.quiz({ ...quiz.current, fete: false })
        if (pauseRef.current) s.pause(true)
      } catch { if (!quitte) setEtat('fixe') }
    }
    // Toucher un objet le fait bondir (les boutons et les liens gardent leur rôle).
    const appuyer = (e) => { if (!e.target.closest('button,a,input,.vitrine-feuille')) scene.current?.toucher((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1) }
    // Après le premier affichage, quand le navigateur est libre.
    const libre = window.requestIdleCallback ? window.requestIdleCallback(demarrer, { timeout: 1500 }) : setTimeout(demarrer, 400)
    // Réseau lent : l'image fixe prend la place, la scène la remplacera sans rejouer son entrée.
    const secours = setTimeout(() => { if (!scene.current && !quitte) { tard = true; setEtat((e) => (e === 'attente' ? 'retard' : e)) } }, 5000)
    defileur.addEventListener('scroll', lire, { passive: true })
    window.addEventListener('pointermove', bouger, { passive: true })
    defileur.addEventListener('click', appuyer)
    return () => {
      quitte = true; clearTimeout(secours)
      if (window.cancelIdleCallback) window.cancelIdleCallback(libre); else clearTimeout(libre)
      defileur.removeEventListener('scroll', lire); window.removeEventListener('pointermove', bouger); defileur.removeEventListener('click', appuyer)
      scene.current?.detruire(); scene.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etat === 'fixe'])

  const basculer = () => { const p = !pause; setPause(p); garderPause(p); scene.current?.pause(p) }
  const suivreQuiz = (q) => { quiz.current = q; scene.current?.quiz(q) }
  return { etat, pause, basculer, suivreQuiz }
}

// Trois questions, sans compte et sans rien enregistrer. La scène suit : carte au centre, retournée, confettis.
function MiniQuiz({ onChange, onCommencer }) {
  const tr = usePublicText()
  const [n, setN] = useState(0), [choix, setChoix] = useState(null), [justes, setJustes] = useState(0)
  const suite = useRef(null), titre = useRef(null)
  const q = QUIZ[n], juste = choix === q?.bon
  const repondre = (i) => {
    if (choix !== null) return
    setChoix(i); if (i === q.bon) setJustes(justes + 1)
    onChange({ question: n, repondues: QUIZ.map((_, k) => k).filter((k) => k <= n), fete: i === q.bon })
  }
  const suivante = () => {
    setN(n + 1); setChoix(null)
    onChange({ question: n + 1, repondues: QUIZ.map((_, k) => k).filter((k) => k <= n), fete: n + 1 === QUIZ.length })
    requestAnimationFrame(() => {
      // Sur un petit écran l'élève a descendu jusqu'au bouton : la question suivante revient en haut.
      const section = titre.current?.closest('.vitrine-etape')
      if (section?.getBoundingClientRect().top < -8) section.scrollIntoView({ block: 'start' })
      titre.current?.focus({ preventScroll: true })
    })
  }
  useEffect(() => { if (choix !== null) suite.current?.focus({ preventScroll: true }) }, [choix])
  if (!q) return <div className="vitrine-quiz">
    <p ref={titre} tabIndex={-1} className="vitrine-question">{tr(justes === 3 ? 'Trois sur trois. Tu es déjà dedans !' : justes ? 'Bien joué, tu as déjà des bases.' : 'Tu viens d’apprendre trois notions.')}</p>
    <p className="vitrine-texte">Il te reste tout un programme à conquérir.</p>
    <button type="button" className="vitrine-action" onClick={onCommencer}>Continuer sur un vrai chapitre</button>
  </div>
  return <div key={n} className="vitrine-quiz">
    <p className="vitrine-rang"><span style={{ background: q.couleur }}>{tr(q.matiere)}</span> {n + 1} / {QUIZ.length}</p>
    <p ref={titre} tabIndex={-1} className="vitrine-question">{tr(q.question)}</p>
    <div className="vitrine-choix">
      {q.choix.map((c, i) => <button key={c} type="button" onClick={() => repondre(i)} aria-disabled={choix !== null} className={choix === null ? '' : i === q.bon ? 'est-bon' : i === choix ? 'est-faux' : 'est-passe'}>
        <span>{tr(c)}</span>{choix !== null && i === q.bon && <span aria-hidden="true">✓</span>}{choix === i && i !== q.bon && <span aria-hidden="true">✕</span>}
      </button>)}
    </div>
    <div aria-live="polite">{choix !== null && <p className="vitrine-retour"><strong>{tr(juste ? 'Exact !' : 'Presque.')}</strong> {tr(q.retour)}</p>}</div>
    {choix !== null && <button ref={suite} type="button" className="vitrine-action" onClick={suivante}>{tr(n + 1 < QUIZ.length ? 'Question suivante' : 'Voir mon résultat')}</button>}
  </div>
}

export default function Vitrine({ onCommencer, onConnexion, children }) {
  const tr = usePublicText()
  const base = useRef(null), toile = useRef(null)
  const { etat, pause, basculer, suivreQuiz } = useScene(toile, () => base.current.closest('.welcome-root'))

  // Chaque texte arrive, reste, puis s'efface avant de croiser les objets : --v va de 0 à 1 selon le défilement.
  const anime = etat !== 'fixe'
  useEffect(() => {
    if (!anime) return
    const el = base.current, defileur = el.closest('.welcome-root'), etapes = [...el.querySelectorAll('.vitrine-etape')]
    const lire = () => {
      const x = etapeDe(defileur)
      etapes.forEach((e, i) => { const d = x - i; e.style.setProperty('--v', (d > 0 ? 1 - doux((d - 0.06) / 0.3) : 1 - doux((-d - 0.12) / 0.45)).toFixed(3)) })
    }
    lire(); defileur.addEventListener('scroll', lire, { passive: true })
    return () => { defileur.removeEventListener('scroll', lire); etapes.forEach((e) => e.style.removeProperty('--v')) }
  }, [anime])

  return (
    <div ref={base} className={`vitrine est-${etat}`}>
      <div className="vitrine-scene" aria-hidden="true">
        {(etat === 'fixe' || etat === 'retard') && <picture><source media="(max-aspect-ratio: 3/5)" srcSet={imageEtroite} /><source media="(max-aspect-ratio: 19/20)" srcSet={imageMoyenne} /><img src={imageLarge} alt="" /></picture>}
        {etat !== 'fixe' && <canvas ref={toile} />}
      </div>
      <div className="vitrine-contenu">
        <div className="vitrine-barre">
          <p className="vitrine-marque" data-no-translate>Réviz<span>STMG</span></p>
          <button type="button" onClick={onConnexion}>J’ai déjà un compte</button>
        </div>
        <section className="vitrine-etape vitrine-ouverture">
          <div>
            <p className="vitrine-rubrique">Première et Terminale STMG</p>
            <h2>Va chercher ton bac STMG.</h2>
            <p className="vitrine-texte">Comprends tes erreurs. Prépare ton prochain contrôle.</p>
            <button type="button" className="vitrine-action" onClick={onCommencer}>Commencer à réviser</button>
            <p className="vitrine-liens"><a href="/cours/">Lire les cours sans inscription</a><Link to="/exemple-bilan">Voir un exemple de bilan</Link><Link to="/offres">Comparer les offres</Link></p>
          </div>
        </section>
        <section className="vitrine-etape a-droite">
          <div>
            <p className="vitrine-rubrique">Le cours</p>
            <h2>Comprends enfin tes cours.</h2>
            <p className="vitrine-texte">Chaque chapitre va à l’essentiel, avec sa fiche et ses définitions. Tu lis, tu retiens, tu passes à la suite.</p>
          </div>
        </section>
        <section className="vitrine-etape vitrine-jeu">
          <div>
            <p className="vitrine-rubrique">Trois questions, tout de suite</p>
            <h2>À toi de jouer.</h2>
            <MiniQuiz onChange={suivreQuiz} onCommencer={onCommencer} />
          </div>
        </section>
        <section className="vitrine-etape a-droite">
          <div>
            <p className="vitrine-rubrique">Les progrès</p>
            <h2>Regarde-toi progresser.</h2>
            <p className="vitrine-texte">Gagne des XP, garde ta série, monte de niveau et débloque des badges.</p>
            <button type="button" className="vitrine-action" onClick={onCommencer}>Je me lance</button>
          </div>
        </section>
        <div className="vitrine-feuille" id="connexion">{children}</div>
      </div>
      {etat === 'anime' && <button type="button" className="vitrine-pause" onClick={basculer} aria-pressed={pause} aria-label={pause ? tr('Relancer l’animation') : tr('Mettre l’animation en pause')}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">{pause ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z" />}</svg>
      </button>}
    </div>
  )
}
