import './Reviser.css'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore, useThemeTimer } from '../store.jsx'
import { erreursDeMatiere, nombreDues, serieErreurs } from '../data/revisionPaths.js'
import { todayKey } from '../data/srs.js'
import { usePublicText, useT } from '../i18n.js'
import { useFenetreClavier } from './clavier.js'
import { PileCartes, useSerieCartes } from './PileCartes.jsx'
import { Confetti } from './ui.jsx'
import { CourseText } from './Course.jsx'
import { Figure } from '../games/Calcul.jsx'

// « Revoir mes erreurs » : un paquet de flashcards par matière, fait des questions ratées.
// « Je savais » le jour prévu fait avancer la carte ; elle sort du paquet après 3 réussites espacées (voir majCarnet).
export default function ErreursCartes({ subjects, onBack }) {
  const { state } = useStore()
  const tr = usePublicText()
  const titre = useRef(null)
  const [params, setParams] = useSearchParams()
  const jour = todayKey()
  const paquets = subjects.map((s) => ({ subject: s, erreurs: erreursDeMatiere(state, s) })).filter((p) => p.erreurs.length)
  const choisie = params.get('matiere')
  const toutes = { subject: { id: 'toutes', name: 'Toutes mes matières', color: '#1c3932' }, erreurs: paquets.flatMap((p) => p.erreurs) }
  const paquet = choisie === 'toutes' ? toutes : paquets.find((p) => p.subject.id === choisie)
  const [serie, setSerie] = useState(null) // cartes figées le temps d'une série : le paquet change à chaque réponse
  const fermer = () => { setSerie(null); setParams({ methode: 'errors' }) }
  const lancer = (p) => { setSerie({ id: p.subject.id, subject: p.subject, cartes: serieErreurs(p.erreurs, jour), n: Date.now() }); setParams({ methode: 'errors', matiere: p.subject.id }) }
  // Retour du téléphone : l'adresse perd la matière, la série se ferme. Adresse ouverte directement : la série se lance.
  useEffect(() => {
    if (!choisie && serie) setSerie(null)
    else if (choisie && !serie && paquet?.erreurs.length) setSerie({ id: choisie, subject: paquet.subject, cartes: serieErreurs(paquet.erreurs, jour), n: Date.now() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choisie])
  useEffect(() => { if (!serie) titre.current?.focus({ preventScroll: true }) }, [serie])

  if (serie && choisie) return <Serie key={serie.n} serie={serie} subjects={subjects} fermer={fermer} encore={paquet && nombreDues(paquet.erreurs, jour) ? () => lancer(paquet) : null} />
  const total = toutes.erreurs.length
  return (
    <section className="reviser mx-auto min-w-0 max-w-3xl space-y-5">
      <button className="lien-retour" onClick={onBack}>← {tr('Choisir une autre méthode')}</button>
      <header>
        <h1 tabIndex={-1} ref={titre} className="font-display text-3xl outline-none">{tr('Revoir mes erreurs')}</h1>
        <p className="mt-2 text-sm">{tr('Tes questions ratées, en flashcards. Une carte sort du paquet après 3 réussites, à quelques jours d’écart.')}</p>
      </header>
      {!total ? (
        <div className="card space-y-3 p-6 text-center"><p className="text-4xl" aria-hidden>🎉</p><p className="font-display text-xl">{tr('Aucune erreur à revoir')}</p><p className="text-sm">{tr('Fais des exercices : les questions ratées arriveront ici.')}</p><Link to="/cours" className="btn-gold min-h-11">{tr('Voir les cours')}</Link></div>
      ) : (
        <ul className="reviser-paquets">
          {[...(paquets.length > 1 ? [toutes] : []), ...paquets].map((p) => <Paquet key={p.subject.id} paquet={p} dues={nombreDues(p.erreurs, jour)} ouvrir={() => lancer(p)} />)}
        </ul>
      )}
    </section>
  )
}

function Paquet({ paquet: { subject, erreurs }, dues, ouvrir }) {
  const tr = usePublicText()
  const n = erreurs.length
  return (
    <li>
      <button type="button" className="reviser-paquet" data-paquet={subject.id} style={{ '--mc': subject.color }} onClick={ouvrir}>
        <span className="text-3xl" aria-hidden>{subject.icon || '🃏'}</span>
        <span className="font-semibold leading-tight">{tr(subject.short || subject.name)}</span>
        <span className="reviser-doux">{n === 1 ? tr('1 carte') : tr('{n} cartes', { n })}</span>
        {dues > 0 && <span className="reviser-dues">{tr('{n} à revoir aujourd’hui', { n: dues })}</span>}
      </button>
    </li>
  )
}

function Serie({ serie: { subject, cartes }, subjects, fermer, encore }) {
  const { noterReponses, addXp } = useStore()
  const tr = usePublicText()
  const t = useT()
  const [paquet] = useState(() => cartes.map((c) => ({ ...c, front: <Recto carte={c} />, back: <Verso carte={c} /> })))
  const brute = useSerieCartes(paquet)
  const notees = useRef(new Set())
  const { carte, phase, sues, aRevoir } = brute
  // Seule la première réponse compte pour la mémoire : refaire une carte ratée juste après n'efface pas l'erreur.
  const noter = (ok) => {
    const { entree, due, serieId } = carte
    if (!notees.current.has(serieId)) {
      notees.current.add(serieId)
      noterReponses({ themeId: entree.themeId, type: entree.type, [ok ? 'reussies' : 'ratees']: [entree.q] })
      if (ok && due) addXp(1)
    }
    brute.noter(ok)
  }
  const pile = { ...brute, noter }
  useThemeTimer(phase === 'etude' ? carte?.entree.themeId : null)
  const panneau = useRef(null)
  useFenetreClavier(panneau, fermer)
  const themeId = carte?.entree.themeId
  const matiere = subjects.find((s) => s.chapters.some((c) => c.id === themeId))
  const idx = carte?.entree.q?.chapterIndex
  const cours = matiere && `/subject/${matiere.id}/theme/${themeId}${Number.isInteger(idx) ? `/chapter/${idx}` : ''}`
  const fini = phase === 'fini'
  return createPortal(
    <div ref={panneau} role="dialog" aria-modal="true" aria-label={tr('Revoir mes erreurs')} data-serie-erreurs className="flashcard-studio reviser fixed inset-0 z-[70] flex flex-col overflow-hidden">
      <div className="flashcard-study-header flex items-center gap-3 px-4 pb-4" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 1rem)' }}>
        <button onClick={fermer} aria-label={t('quit')} className="grid h-11 w-11 shrink-0 place-items-center rounded-full">✕</button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{tr(subject.short || subject.name)}</p>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-[#e9d7aa] transition-all duration-300" style={{ width: `${phase === 'etude' ? Math.round((brute.i / Math.max(1, brute.longueur)) * 100) : 100}%` }} /></div>
        </div>
        {phase === 'etude' && <span className="shrink-0 text-sm font-semibold tabular-nums">{brute.i + 1}/{brute.longueur}</span>}
      </div>
      {phase === 'etude' ? (
        <div className="flashcard-study-body flex flex-1 flex-col px-5 pb-7 pt-5">
          <div className="mx-auto my-auto w-full max-w-xl">
            <PileCartes serie={pile} color={subject.color} hauteur="h-[52vh] max-h-[500px]" />
            {cours && <p className="mt-3 text-center"><Link to={cours} className="reviser-lien">📖 {tr('Revoir ce cours')}</Link></p>}
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 text-center">
          <Confetti show={fini} />
          <div className="text-5xl" aria-hidden>{fini ? '🎉' : '🔁'}</div>
          <p role="status" className="mt-3 font-display text-2xl font-semibold">{t('cardsKnownOf').replace('{c}', sues.size).replace('{n}', cartes.length)}</p>
          <p className="mt-2 max-w-sm text-sm">{tr('Les cartes sues reviennent dans quelques jours, les autres dès demain.')}</p>
          <div className="mt-7 grid w-full max-w-xs gap-3">
            {!fini && <button onClick={brute.revoirRatees} className="btn-gold min-h-11">🔁 {t('reviewMissed')} ({aRevoir.length})</button>}
            {fini && encore && <button onClick={encore} className="btn-gold min-h-11">{tr('Nouvelle série')}</button>}
            <button onClick={fermer} className="btn-ghost min-h-11">{tr('Changer de matière')}</button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}

function Recto({ carte }) {
  const tr = usePublicText()
  return (
    <span className="carte-erreur">
      {carte.consigne && <span className="carte-consigne">{tr(carte.consigne)}</span>}
      <span className={`font-display font-semibold leading-snug ${carte.question.length > 140 ? 'carte-longue' : ''}`}><CourseText text={carte.question} /></span>
      {carte.fig && <Figure fig={carte.fig} />}
      {carte.choix && <span className="carte-choix">{carte.choix.map((c, i) => <span key={i}><CourseText text={c} /></span>)}</span>}
    </span>
  )
}

function Verso({ carte }) {
  return (
    <span className="carte-erreur">
      <span className="carte-reponse"><CourseText text={carte.reponse} /></span>
      {carte.explication && <span className="carte-explication"><CourseText text={carte.explication} /></span>}
    </span>
  )
}
