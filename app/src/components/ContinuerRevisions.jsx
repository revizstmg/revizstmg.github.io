import './Reviser.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore, useThemeTimer } from '../store.jsx'
import Contenu from '../content/Contenu.jsx'
import { ALL_CHAPTERS, chargerMatieres, matiereChargee } from '../data/index.js'
import { readPosition, savePosition } from '../data/readingPosition.js'
import { avancementMatiere, avancementTheme, chapitreSuivant, exerciceDuChapitre } from '../data/revisionPaths.js'
import { usePublicText } from '../i18n.js'
import { CourseText } from './Course.jsx'
import GameHost from '../games/GameHost.jsx'

// « Continuer mes révisions » : reprendre d'un toucher, ou trouver un chapitre par la recherche ou par matière.
// Toucher un chapitre lance aussitôt son prochain exercice.
const plat = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\*\*/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const titreChapitre = (themeId, idx) => ALL_CHAPTERS[themeId]?.cours?.[idx]?.h || ''
const adresseCours = (sid, themeId, idx) => `/subject/${sid}/theme/${themeId}/chapter/${idx}`

export default function ContinuerRevisions({ subjects, onBack }) {
  const { state } = useStore()
  const tr = usePublicText()
  const titre = useRef(null)
  const [params, setParams] = useSearchParams()
  const subject = subjects.find((s) => s.id === params.get('matiere')) || null
  const [choix, setChoix] = useState(null) // chapitre en cours d'exercice : { subject, themeId, idx }
  useEffect(() => { if (!choix) { titre.current?.focus({ preventScroll: true }); window.scrollTo?.(0, 0) } }, [choix, subject])

  if (choix) return <Contenu matieres={[choix.subject.id]}><Exercices key={`${choix.themeId}:${choix.idx}`} choix={choix} ouvrir={(themeId, idx) => setChoix({ subject: choix.subject, themeId, idx })} fermer={() => setChoix(null)} /></Contenu>

  return (
    <section className="reviser mx-auto min-w-0 max-w-3xl space-y-5">
      <button className="lien-retour" onClick={subject ? () => setParams({ methode: 'follow' }) : onBack}>← {tr(subject ? 'Toutes les matières' : 'Choisir une autre méthode')}</button>
      <h1 tabIndex={-1} ref={titre} className="font-display text-3xl outline-none">{subject ? <><span aria-hidden>{subject.icon || '📘'} </span>{tr(subject.name)}</> : tr('Continuer mes révisions')}</h1>
      {subject
        ? <Contenu matieres={[subject.id]}><Themes subject={subject} state={state} ouvrir={(themeId, idx) => setChoix({ subject, themeId, idx })} /></Contenu>
        : <Accueil subjects={subjects} state={state} choisir={(id) => setParams({ methode: 'follow', matiere: id })} ouvrir={setChoix} />}
    </section>
  )
}

function Accueil({ subjects, state, choisir, ouvrir }) {
  const tr = usePublicText()
  const [q, setQ] = useState('')
  const position = readPosition(state.account?.id)
  const matiere = subjects.find((s) => s.id === position?.subjectId && s.chapters.some((t) => t.id === position.themeId))
  const theme = matiere?.chapters.find((t) => t.id === position.themeId)
  return (
    <>
      {theme && (
        <button type="button" data-reprendre className="reviser-reprendre" onClick={() => ouvrir({ subject: matiere, themeId: position.themeId, idx: position.chapterIndex })}>
          <span className="reviser-lecture" aria-hidden>▶</span>
          <span className="min-w-0 flex-1">
            <span className="reviser-etiquette">{tr('Reprendre')}</span>
            <span className="block font-display text-xl leading-tight"><CourseText text={position.chapterTitle || titreChapitre(theme.id, position.chapterIndex) || theme.short || theme.name} /></span>
            <span className="mt-1 block text-sm opacity-90">{tr(matiere.short || matiere.name)}</span>
          </span>
        </button>
      )}
      <Recherche subjects={subjects} q={q} setQ={setQ} ouvrir={ouvrir} />
      {!plat(q) && (
        <ul className="reviser-matieres">
          {subjects.map((s) => {
            const { faits, total } = avancementMatiere(state, s)
            return (
              <li key={s.id}>
                <button type="button" data-matiere={s.id} className="reviser-matiere card" style={{ '--mc': s.color }} onClick={() => choisir(s.id)}>
                  <span className="text-2xl" aria-hidden>{s.icon || '📘'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-tight">{tr(s.short || s.name)}</span>
                    {total > 0 && <><span className="reviser-doux">{tr('{fait} chapitres réussis sur {total}', { fait: faits, total })}</span><span className="reviser-barre" aria-hidden><span style={{ width: `${Math.round((faits / total) * 100)}%` }} /></span></>}
                  </span>
                  <span aria-hidden className="reviser-fleche">›</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

// Recherche d'un chapitre dans toutes les matières de l'élève : elles se chargent dès que le champ est touché.
function Recherche({ subjects, q, setQ, ouvrir }) {
  const tr = usePublicText()
  const { state } = useStore()
  const ids = subjects.map((s) => s.id)
  const [actif, setActif] = useState(false)
  const [pret, setPret] = useState(() => ids.every(matiereChargee))
  const [echec, setEchec] = useState(false)
  const cle = ids.join(',')
  useEffect(() => {
    if (!actif || pret) return
    let vivant = true
    setEchec(false)
    chargerMatieres(cle.split(',')).then(() => { if (vivant) setPret(true) }, () => { if (vivant) { setEchec(true); setActif(false) } })
    return () => { vivant = false }
  }, [actif, pret, cle])
  const mots = plat(q).split(' ').filter(Boolean)
  const requete = mots.join(' ')
  const resultats = useMemo(() => {
    if (!pret || !requete) return []
    const cherches = requete.split(' '), trouves = []
    for (const s of subjects) for (const t of s.chapters) (ALL_CHAPTERS[t.id]?.cours || []).forEach((sec, idx) => {
      if (!sec?.h) return
      const titre = plat(sec.h), tout = `${titre} ${plat(t.name)} ${plat(s.name)}`
      if (cherches.every((m) => tout.includes(m))) trouves.push({ subject: s, theme: t, idx, titre: sec.h, rang: cherches.every((m) => titre.includes(m)) ? 0 : 1 })
    })
    return trouves.sort((a, b) => a.rang - b.rang).slice(0, 15)
  }, [requete, pret, subjects])
  return (
    <div>
      <div className="reviser-recherche">
        <span aria-hidden>🔎</span>
        <input type="search" value={q} onFocus={() => setActif(true)} onChange={(e) => { setActif(true); setQ(e.target.value) }} placeholder={tr('Chercher un chapitre')} aria-label={tr('Chercher un chapitre')} />
      </div>
      <div role="status" aria-live="polite">
        {requete && !pret && <p className="reviser-doux px-1 pt-3">{tr(echec ? 'Recherche indisponible sans connexion. Choisis une matière.' : 'Chargement des chapitres…')}</p>}
        {requete && pret && !resultats.length && <p className="reviser-doux px-1 pt-3">{tr('Aucun chapitre trouvé. Essaie un mot plus court.')}</p>}
      </div>
      {resultats.length > 0 && (
        <ul className="card mt-3 divide-y divide-slate-200 dark:divide-slate-700" data-resultats>
          {resultats.map((r) => <LigneChapitre key={`${r.theme.id}:${r.idx}`} titre={r.titre} sous={tr(r.subject.short || r.subject.name)} avancement={avancementTheme(state, r.theme.id)[r.idx]} cours={adresseCours(r.subject.id, r.theme.id, r.idx)} ouvrir={() => ouvrir({ subject: r.subject, themeId: r.theme.id, idx: r.idx })} />)}
        </ul>
      )}
    </div>
  )
}

function Themes({ subject, state, ouvrir }) {
  const tr = usePublicText()
  const position = readPosition(state.account?.id, subject.id)
  const themes = subject.chapters.filter((t) => ALL_CHAPTERS[t.id]?.cours?.length)
  // Le thème en cours est déjà ouvert ; sinon le premier.
  const [ouvert, setOuvert] = useState(() => (themes.find((t) => t.id === position?.themeId) || themes[0])?.id)
  if (!themes.length) return <p className="card p-5 text-sm">{tr('Pas encore d’exercices ici.')} <Link className="font-semibold underline" to={`/subject/${subject.id}`}>{tr('Ouvrir les cours de cette matière')}</Link></p>
  return (
    <div className="space-y-3">
      {themes.map((t) => {
        const etats = avancementTheme(state, t.id)
        const avecExercices = etats.filter((e) => e.total > 0)
        const la = ouvert === t.id
        return (
          <section key={t.id} className="card overflow-hidden" data-theme={t.id}>
            <h2>
              <button type="button" className="reviser-theme" aria-expanded={la} onClick={() => setOuvert(la ? null : t.id)}>
                <span className="min-w-0 flex-1 font-display text-lg leading-tight"><CourseText text={t.short || t.name} /></span>
                <span className="reviser-doux tabular-nums">{avecExercices.filter((e) => e.etat === 'maitrise').length}/{avecExercices.length}</span>
                <span aria-hidden className="reviser-chevron" data-ouvert={la}>›</span>
              </button>
            </h2>
            {la && (
              <ul className="divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700 dark:border-slate-700">
                {ALL_CHAPTERS[t.id].cours.map((sec, idx) => etats[idx]?.total > 0 && (
                  <LigneChapitre key={idx} titre={sec.h || `Partie ${idx + 1}`} avancement={etats[idx]} ici={position?.themeId === t.id && position.chapterIndex === idx} cours={adresseCours(subject.id, t.id, idx)} ouvrir={() => ouvrir(t.id, idx)} />
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}

function LigneChapitre({ titre, sous, avancement, ici = false, cours, ouvrir }) {
  const tr = usePublicText()
  const { etat = 'neuf', fait = 0, total = 0 } = avancement || {}
  return (
    <li className="flex items-stretch">
      <button type="button" className="reviser-chapitre" data-chapitre data-etat={etat} onClick={ouvrir}>
        <span className="reviser-pastille" data-etat={etat} aria-hidden>{etat === 'maitrise' ? '✓' : ''}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug"><CourseText text={titre} /></span>
          {(sous || ici) && <span className="reviser-doux">{sous || tr('Tu en es là')}</span>}
        </span>
        <span className="reviser-doux shrink-0 tabular-nums">{etat === 'maitrise' ? tr('Réussi') : `${fait}/${total}`}</span>
      </button>
      <Link to={cours} className="reviser-cours" aria-label={`${tr('Voir le cours')} : ${titre.replace(/\*\*/g, '')}`} title={tr('Voir le cours')}><span aria-hidden>📖</span></Link>
    </li>
  )
}

// Les exercices du chapitre s'enchaînent ; au bout, on passe au chapitre suivant.
function Exercices({ choix, ouvrir, fermer }) {
  const { subject, themeId, idx } = choix
  const { state } = useStore()
  const tr = usePublicText()
  const [etape, setEtape] = useState(() => exerciceDuChapitre(state, themeId, idx, { refaire: true }))
  const [joues, setJoues] = useState([])
  useThemeTimer(etape ? themeId : null)
  const titre = etape?.title || titreChapitre(themeId, idx)
  const compte = state.account?.id
  useEffect(() => {
    const avant = readPosition(compte, subject.id)
    const meme = avant?.themeId === themeId && avant.chapterIndex === idx
    savePosition(compte, { subjectId: subject.id, themeId, chapterIndex: idx, page: meme ? avant.page : 0, chapterTitle: titre })
    window.scrollTo?.(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (etape) {
    const suivant = () => {
      const faits = [...joues, etape.game.id]
      setJoues(faits)
      setEtape(exerciceDuChapitre(state, themeId, idx, { sauf: faits }))
    }
    return <GameHost key={etape.game.id} game={etape.game} chapterId={themeId} chapterIndex={idx} color={subject.color} modeInitial="train" onExit={fermer} suite={{ label: tr('Continuer'), onClick: suivant }} />
  }
  const suite = chapitreSuivant(subject, themeId, idx)
  const reste = joues.length > 0 && exerciceDuChapitre(state, themeId, idx)
  return (
    <section className="reviser card mx-auto max-w-lg space-y-4 p-6 text-center" role="status">
      <p className="text-4xl" aria-hidden>{reste ? '💪' : joues.length ? '🎉' : '📖'}</p>
      <h1 className="font-display text-2xl">{tr(reste ? 'Chapitre bien avancé' : joues.length ? 'Chapitre terminé' : 'Pas d’exercice dans ce chapitre')}</h1>
      <p><CourseText text={titre} /></p>
      <div className="grid gap-2.5">
        {suite && <button type="button" className="btn-gold min-h-11" onClick={() => ouvrir(suite.themeId, suite.idx)}>{tr('Chapitre suivant')} →</button>}
        {reste && <button type="button" className="btn-ghost min-h-11" onClick={() => { setJoues([]); setEtape(reste) }}>{tr('Refaire les exercices ratés')}</button>}
        <Link to={adresseCours(subject.id, themeId, idx)} className="btn-ghost min-h-11">📖 {tr('Voir le cours')}</Link>
        <button type="button" className="btn-ghost min-h-11" onClick={fermer}>{tr('Choisir un autre chapitre')}</button>
      </div>
    </section>
  )
}
