import PastillePremium from '../components/PastillePremium.jsx'
import { Link, Navigate } from 'react-router-dom'
import PastilleAmis from '../components/PastilleAmis.jsx'
import { getChapter } from '../data/index.js'
import { subjectsForTrack, getLevel, getSpecialty } from '../data/tracks.js'
import { useStore, subjectScore } from '../store.jsx'
import { ProgressBar } from '../components/ui.jsx'
import { CourseText } from '../components/Course.jsx'
import AccueilProf from '../components/AccueilProf.jsx'
import { useT, usePublicText } from '../i18n.js'

import { readPosition } from '../data/readingPosition.js'
import { useRef } from 'react'
import livre from './accueil-livre.webp'
import './Home.css'

export default function Home() {
  const { state, derived } = useStore()
  const t = useT(), tr = usePublicText()
  const relief = useRef(null)
  // Le livre du bandeau suit à peine la souris. Une image, aucune 3D à charger ; rien ne bouge tout seul.
  const incliner = (e) => {
    if (e.pointerType !== 'mouse' || !relief.current) return
    const r = e.currentTarget.getBoundingClientRect()
    relief.current.style.setProperty('--x', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2))
    relief.current.style.setProperty('--y', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2))
  }

  // Pas encore de filière choisie → retour à l'écran d'entrée.
  if (!state.track) return <Navigate to="/" replace />
  // Le professeur a son propre accueil : ses classes, pas celui d'un élève.
  if (state.account?.role === 'prof') return <AccueilProf />

  const subjects = subjectsForTrack(state.track)
  const realSubjects = subjects.filter((s) => !s.comingSoon)
  const trackProgress =
    realSubjects.length > 0
      ? Math.round(realSubjects.reduce((a, s) => a + subjectScore(state, s.id), 0) / realSubjects.length)
      : 0

  // Le dernier thème ouvert, où que ce soit (cours, maths, missions, Scroll) ; la page précise vient du repère de lecture.
  const repere = readPosition(state.account?.id)
  const position = !state.lastChapter || repere?.themeId === state.lastChapter.chapterId ? repere : [readPosition(state.account?.id, state.lastChapter.subjectId)].find((p) => p?.themeId === state.lastChapter.chapterId) || null
  const recent = position && realSubjects.some((s) => s.id === position.subjectId) ? getChapter(position.themeId) : null
  const previous = state.lastChapter ? getChapter(state.lastChapter.chapterId) : null
  const last = recent || (previous && realSubjects.some((s) => s.id === previous.subjectId) ? previous : null)
  const resumeUrl = recent ? `/subject/${position.subjectId}/theme/${position.themeId}/chapter/${position.chapterIndex}` : last ? `/subject/${last.subjectId}/theme/${last.id}` : '/revision'
  const progress = trackProgress
  const mastered = realSubjects.flatMap((s) => s.chapters).filter((ch) => derived.byChapter[ch.id] >= 90).length

  // Salutation personnalisée selon l'heure et le prénom de l'élève.
  const firstName = state.profile?.firstName?.trim() || ''
  const lastName = state.profile?.lastName?.trim() || ''
  const initials = ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || (firstName[0] || '').toUpperCase()
  const mono = state.customTheme?.avatar || initials
  const photo = state.profile?.photo || ''
  const hour = new Date().getHours()
  const greeting = t(hour < 6 ? 'greetingNight' : hour < 12 ? 'greetingMorning' : hour < 18 ? 'greetingAfternoon' : 'greetingEvening')
  const locale = ({ fr: 'fr-FR', en: 'en-GB', es: 'es-ES', it: 'it-IT', ar: 'ar-SA', de: 'de-DE' })[state.lang] || 'fr-FR'
  let dateLabel = ''
  try { dateLabel = new Intl.DateTimeFormat(locale, { calendar: 'gregory', numberingSystem: 'latn', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()) } catch { /* ignore */ }

  // Couleur du bandeau d'accueil : personnalisable (customTheme.banner). On la
  // fond dans une base sombre pour garder le texte clair toujours lisible, quelle
  // que soit la teinte choisie. Sans choix, on garde l'écrin « sombre & or ».
  const banner = state.customTheme?.banner || null
  const bannerBg = banner
    ? `color-mix(in srgb, ${banner} 22%, #172d30)`
    : '#172d30'

  return (
    <div className="home-page home-simple space-y-6">
      <section className="home-hero" style={{ background: bannerBg }} onPointerMove={incliner}>
        <img ref={relief} className="home-relief" src={livre} alt="" width="720" height="440" />
        <div className="home-hello">
          {(photo || mono) && <span className="monogram home-avatar" aria-hidden>{photo ? <img src={photo} alt="" /> : mono}</span>}
          <div className="min-w-0 flex-1">
            <p className="home-track">{tr(getLevel(state.track.level)?.name || '')}{state.track.level === 'terminale-stmg' && <> · {tr(getSpecialty(state.track.level, state.track.specialty)?.name || '')}</>} · <Link to="/changer" className="inline-flex min-h-[44px] items-center rounded-full border border-current px-3 text-sm font-semibold no-underline">{tr('Changer de niveau')}</Link></p>
            <h1 className="font-display">{greeting}{firstName ? <>, <span>{firstName}</span></> : ''}</h1>
            {dateLabel && <p className="home-date">{dateLabel}</p>}
          </div>
        </div>
        <div className="home-start">
          <div>
            <h2 className="font-display">{last ? t('resumeTitle') : t('startTitle')}</h2>
            <p>{last ? <CourseText text={recent ? position.chapterTitle || last.short || last.name : last.short || last.name} /> : (state.xp > 0 || state.dailyChallenge?.last) ? <span>Bien joué, tes premiers XP sont là. Choisis une matière et ouvre ta première leçon.</span> : t('startSub')}</p>
          </div>
          <Link to={last ? resumeUrl : '/cours'} className="home-main-action">{last ? t('resume') : t('startCourseBtn')} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span></Link>
        </div>
      </section>

      <PastilleAmis carte />

      <section className="home-destinations" aria-label={t('planTitle')}>
        <Link to="/cours" className="home-destination">
          <span className="home-destination-icon" aria-hidden>📚</span>
          <div><h2>{t('coursTab')}</h2><p>Voir tous les cours</p></div>
          <span className="home-destination-arrow rtl:-scale-x-100" aria-hidden>→</span>
        </Link>
        <Link to="/defi" className="home-destination">
          <span className="home-destination-icon" aria-hidden>🔥</span>
          <div><h2>{t('dailyChallenge')}</h2><p>Quelques questions rapides, une série à garder.</p></div>
          <span className="home-destination-arrow rtl:-scale-x-100" aria-hidden>→</span>
        </Link>
        <Link to={state.track.level === 'premiere-stmg' ? '/subject/p1-langues' : '/subject/langues'} className="home-destination">
          <span className="home-destination-icon" aria-hidden>🗣️</span>
          <div><h2>Réviser une langue</h2><p>Dix modes ludiques, sans cours à lire.</p></div>
          <span className="home-destination-arrow rtl:-scale-x-100" aria-hidden>→</span>
        </Link>
        <Link to="/revision" className="home-destination">
          <span className="home-destination-icon" aria-hidden>🧠</span>
          <div><h2>{t('training')}<PastillePremium to="/revision" /></h2><p>{t('trainingDesc')}</p></div>
          <span className="home-destination-arrow rtl:-scale-x-100" aria-hidden>→</span>
        </Link>
        <Link to="/classe" className="home-destination">
          <span className="home-destination-icon" aria-hidden>🏫</span>
          <div><h2>{t('myClass')}</h2><p>Retrouve ta classe et ses activités.</p></div>
          <span className="home-destination-arrow rtl:-scale-x-100" aria-hidden>→</span>
        </Link>
      </section>

      {state.account?.role !== 'prof' && <Link to="/labo" className="home-labo-lien"><span aria-hidden>🧪</span><span><strong>{t('laboTab')}<PastillePremium to="/labo" /></strong> <small>{tr('Exercices à part, chapitre par chapitre.')}</small></span><span aria-hidden className="rtl:-scale-x-100">→</span></Link>}

      <section className="home-progress-card" aria-labelledby="home-progress-title">
        <div className="home-progress-heading"><div><p className="home-eyebrow">Tes efforts prennent forme</p><h2 id="home-progress-title">Chaque séance compte.</h2></div><Link to="/moi">Mes progrès <span aria-hidden>→</span></Link></div>
        <div className="home-stat-grid">
          <div><strong>{progress}<small>%</small></strong><span>Progression de ta filière</span></div>
          <div><strong>{mastered}</strong><span>Thèmes maîtrisés</span></div>
          <div><strong>{state.streak?.count || 0}</strong><span>{t('streakDays')}</span></div>
        </div>
        <ProgressBar value={progress} color="var(--c-accent-texte)" />
        <div className="home-progress-footer"><span>{t('level')} {derived.level} · {state.xp.toLocaleString(state.lang || 'fr')} XP</span><Link to="/badges">{t('badges')} →<PastillePremium to="/badges" /></Link></div>
        <details className="home-progress-explanation"><summary>Comprendre ma progression</summary><p>Chaque chapitre utilise jusqu’à trois de tes meilleurs exercices. La moyenne des chapitres donne la maîtrise du thème ; un meilleur résultat au test du thème peut la relever. Les XP et les séances de formules ne modifient pas cette maîtrise.</p></details>
      </section>
    </div>
  )
}
