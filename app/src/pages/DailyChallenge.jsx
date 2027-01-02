import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useStore, useStudyTimer } from '../store.jsx'
import { buildDailyChallenge } from '../data/dailyChallenge.js'
import Qcm from '../games/Qcm.jsx'
import { Confetti, Stars } from '../components/ui.jsx'
import { useT } from '../i18n.js'
import { todayKey, daysBetween } from '../data/srs.js'

// Un rechargement en plein défi reprend là où l'élève s'était arrêté : mêmes questions (tirage stable du jour), réponses déjà données conservées.
const cleReprise = (id) => `stmg_defi_en_cours_v1:${id || 'essai'}`
function lireReprise(id, jour) {
  try { const v = JSON.parse(localStorage.getItem(cleReprise(id))); return v?.jour === jour && Array.isArray(v.faits) ? v.faits : null } catch { return null }
}
function ecrireReprise(id, jour, faits) {
  try { if (faits) localStorage.setItem(cleReprise(id), JSON.stringify({ jour, faits })); else localStorage.removeItem(cleReprise(id)) } catch { /* stockage indisponible */ }
}

export default function DailyChallenge() {
  const { state, completeDailyChallenge, noterReponses } = useStore()
  useStudyTimer() // le temps du défi du jour compte pour les récompenses
  const t = useT()
  const navigate = useNavigate()
  // Le jour est figé au début du défi : passé minuit, ni les questions ni la série ne changent en cours de route.
  const [debut, setDebut] = useState(todayKey)
  const [phase, setPhase] = useState(null) // null (selon la reprise) | intro | run | result
  const today = phase === 'run' || phase === 'result' ? debut : todayKey()
  const dc = state.dailyChallenge || {}
  const alreadyDone = dc.last === today
  // Un jour manqué : la série est rompue, le prochain défi repart à 1.
  const serie = dc.last && daysBetween(dc.last, today) <= 1 ? dc.streak || 0 : 0

  const questions = useMemo(() => (state.track ? buildDailyChallenge(state.track, today) : []), [state.track, today])
  const compteId = state.account?.id || null
  const reprise = useMemo(() => (alreadyDone ? null : lireReprise(compteId, today)), [alreadyDone, compteId, today])
  // Au premier affichage seulement : une partie commencée aujourd'hui reprend.
  if (phase === null) setPhase(reprise?.length && reprise.length < questions.length ? 'run' : 'intro')
  const [result, setResult] = useState(null)
  const accent = '#84671b' // or foncé : lisible sous du texte blanc

  // Le résultat s'ouvre en haut de page (la question précédente était plus bas).
  useEffect(() => { if (phase === 'result') window.scrollTo(0, 0) }, [phase])

  if (!state.track) return <Navigate to="/" replace />

  const onDone = ({ correct, total, ratees, reussies }) => {
    const pct = total ? Math.round((correct / total) * 100) : 0
    ecrireReprise(compteId, today, null)
    noterReponses({ themeId: null, type: 'qcm', ratees, reussies })
    completeDailyChallenge(pct, today, { correct, total })
    setResult({ correct, total, pct })
    setPhase('result')
  }

  // Déjà relevé aujourd'hui (et on n'est pas en train d'afficher le résultat).
  if (alreadyDone && phase !== 'result') {
    return (
      <div className="animate-lux mx-auto max-w-md space-y-5 text-center">
        <Header t={t} />
        <div className="card card-lux p-6">
          <div className="text-5xl">✅</div>
          <h2 className="mt-2 font-display text-xl font-semibold">{t('challengeDoneToday')}</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t('challengeComeBack')}</p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={{ background: 'color-mix(in srgb, var(--c-accent) 14%, transparent)', color: 'var(--c-accent-texte)' }}>
            🔥 {t('challengeStreak')} : {dc.streak || 0} · 🏆 {t('best')} : {dc.best || 0}
          </div>
        </div>
        <button onClick={() => navigate('/accueil')} className="lien-retour">← {t('backHome')}</button>
      </div>
    )
  }

  if (questions.length < 3) {
    return (
      <div className="animate-lux mx-auto max-w-md space-y-5 text-center">
        <Header t={t} />
        <div className="card p-6 text-sm text-slate-500 dark:text-slate-400">{t('challengeSoon')}</div>
        <button onClick={() => navigate('/accueil')} className="lien-retour">← {t('backHome')}</button>
      </div>
    )
  }

  if (phase === 'result' && result) {
    const great = result.pct >= 80
    const bonus = state.dailyChallenge?.lastBonus || 0
    return (
      <div className="animate-lux mx-auto max-w-md space-y-5 text-center">
        <Header t={t} />
        <div className="card card-lux p-6">
          <Confetti show={great} />
          <div className="animate-bounce-in text-5xl">{great ? '🎉' : result.pct >= 50 ? '👍' : '💪'}</div>
          <div className="score-pop my-3 text-4xl font-extrabold" style={{ color: 'var(--c-accent-texte)' }}>{result.pct}%</div>
          <Stars count={result.pct >= 80 ? 3 : result.pct >= 50 ? 2 : 1} size="text-2xl" />
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            {result.correct} / {result.total} · <span className="pop-badge font-semibold" style={{ color: 'var(--c-accent-texte)' }}>+{bonus} XP</span>
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={{ background: 'color-mix(in srgb, var(--c-accent) 14%, transparent)', color: 'var(--c-accent-texte)' }}>
            🔥 {t('challengeStreak')} : {state.dailyChallenge?.streak || 0}
          </div>
        </div>
        <button onClick={() => navigate('/cours')} className="btn-gold w-full !py-3 text-sm">{t('continueBtn')} · {t('coursTab')}</button>
        <button onClick={() => navigate('/accueil')} className="btn-ghost w-full">{t('done')}</button>
      </div>
    )
  }

  if (phase === 'run') {
    return (
      <div className="animate-lux mx-auto max-w-md space-y-4">
        <Header t={t} />
        <Qcm game={{ questions }} mode="daily" color={accent} onDone={onDone} reprise={reprise} onProgress={(faits) => ecrireReprise(compteId, today, faits)} />
      </div>
    )
  }

  // Intro
  return (
    <div className="animate-lux mx-auto max-w-md space-y-5 text-center">
      <Header t={t} />
      <div className="card card-lux p-6">
        <div className="text-5xl">⚡</div>
        <h2 className="mt-2 font-display text-xl font-semibold">{t('challengeIntroTitle')}</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t('challengeIntroSub').replace('{n}', questions.length)}</p>
        {serie > 0 && (
          <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--c-accent-texte)' }}>🔥 {t('challengeStreak')} : {serie}</p>
        )}
        <button onClick={() => { setDebut(todayKey()); setPhase('run') }} className="btn-gold mt-5 w-full !py-3 text-base">▶ {t('challengeStart')}</button>
      </div>
    </div>
  )
}

function Header({ t }) {
  return (
    <header className="page-hero text-center">
      <p className="kicker">⚡ {t('dailyChallenge')}</p>
      <h1 className="mt-1 font-display text-[1.8rem] font-medium leading-tight">{t('dailyChallenge')}</h1>
      <span className="mx-auto mt-3 block h-px w-24 rounded-full" style={{ background: 'linear-gradient(90deg,transparent,#c8a24e,transparent)' }} />
    </header>
  )
}
