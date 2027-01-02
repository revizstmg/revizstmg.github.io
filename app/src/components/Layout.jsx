import {cleanCopy} from '../presentation/style.js'
import { nombre } from '../format.js'
import {claimSessionMotion} from '../presentation/session.js'
import '../presentation/charte.css'
import MobileMenu from './SiteMobileMenu.jsx'
import QuizOutboxStatus from './QuizOutboxStatus.jsx'
import { TranslationStatus } from '../localisation/PublicText.jsx'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore, levelFromXp } from '../store.jsx'
import { getSubject, getChapter, search, chargerMatieres } from '../data/index.js'
import { subjectsForTrack, subjectsForProf } from '../data/tracks.js'
import { useAdmin } from '../admin.js'
import { ALL_TABS, resolveTabs } from '../navTabs.js'
import { badgeById } from '../badges.js'
import { Confetti, Icon } from './ui.jsx'
import Welcome from './Welcome.jsx'
import { updateMemberships } from '../classroom.js'
import { majFiche } from '../friends.js'
import Dictionary from './Dictionary.jsx'
// Le personnaliseur ne s'ouvre qu'à la demande : chargé à ce moment-là.
const Customizer = lazy(() => import('./Customizer.jsx'))
const Accessibility = lazy(() => import('./Accessibility.jsx'))
import ReminderScheduler from './ReminderScheduler.jsx'
import { useFenetreAutomatique } from '../fenetres.js'
import { useFenetreClavier } from './clavier.js'
import { InstallBanner } from './InstallApp.jsx'
import { BandeauCookies, useInfoCookiesLue } from './BandeauCookies.jsx'
import { BandeauEssai } from './CompteRequis.jsx'
import QuestionSource from './QuestionSource.jsx'
import EtatSauvegarde, { IndicateurSauvegarde } from './EtatSauvegarde.jsx'
import { usePublicText, useT, useLang } from '../i18n.js'
import { useNiveauAcces } from './Reserve.jsx'
import { estPagePayante } from '../data/acces.js'
import { useFocus } from '../focus.jsx'
import { useInstall } from '../pwa.js'
import { compterEcran } from '../mesure.js'
import BarreLabo from '../labo/Instruments.jsx'

const LANGS = [{ code: 'de', label: 'Deutsch' }, { code: 'fr', label: 'Français' }, { code: 'en', label: 'English' }, { code: 'es', label: 'Español' }, { code: 'it', label: 'Italiano' }, { code: 'ar', label: 'العربية' }]

// The virtual keyboard shrinks the visual viewport on iOS and sometimes the
// layout viewport on Android. Focus alone must not hide navigation (autofocus).
function useMobileKeyboard() {
  useEffect(() => {
    const viewport = window.visualViewport
    let width = window.innerWidth, baseline = window.innerHeight
    const update = () => {
      if (Math.abs(window.innerWidth - width) > 100) { width = window.innerWidth; baseline = window.innerHeight }
      const active = document.activeElement
      const editable = active?.matches('textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=color]):not([type=button]):not([type=submit])') || active?.isContentEditable
      if (!editable) baseline = Math.max(baseline, window.innerHeight)
      const reduced = Math.max(baseline - (viewport?.height || window.innerHeight), window.innerHeight - (viewport?.height || window.innerHeight)) > 150
      document.documentElement.classList.toggle('mobile-keyboard-open', !!editable && reduced && window.innerWidth < 1024)
    }
    for (const name of ['resize', 'orientationchange']) window.addEventListener(name, update)
    for (const name of ['focusin', 'focusout']) document.addEventListener(name, update)
    viewport?.addEventListener('resize', update)
    update()
    return () => {
      for (const name of ['resize', 'orientationchange']) window.removeEventListener(name, update)
      for (const name of ['focusin', 'focusout']) document.removeEventListener(name, update)
      viewport?.removeEventListener('resize', update)
      document.documentElement.classList.remove('mobile-keyboard-open')
    }
  }, [])
}

export default function Layout({ children }) {
  useMobileKeyboard()
  const [sessionMotion]=useState(claimSessionMotion)
  const { state, derived, setTheme, setLang, logout } = useStore()
  const t = useT()
  const trSkip = usePublicText()
  const admin = useAdmin()
  const lang = useLang()
  const focus = useFocus()
  const { standalone } = useInstall() // masque le guide d'installation dans l'app installée
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // Mesure d'audience sans cookie (src/mesure.js) : un écran compte s'il reste
  // affiché 1,5 s (les redirections ne comptent pas).
  useEffect(() => {
    const id = setTimeout(() => compterEcran(pathname), 1500)
    return () => clearTimeout(id)
  }, [pathname])
  // Bouton « retour » (croix) universel : présent sur toute page où l'on a
  // cliqué pour entrer, jamais sur l'accueil / l'écran de choix de filière.
  // Parent sans profil d'élève sur cet appareil : son accueil est l'espace
  // parent, sans les outils d'un élève (série, XP, coach, « mon espace »…).
  const parentSeul = !state.track && !state.profile?.firstName && pathname.startsWith('/parent')
  const isHomeLike = pathname === '/' || pathname === '/accueil' || pathname === '/changer' || parentSeul
  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.state && window.history.state.idx > 0) navigate(-1)
    else navigate('/accueil')
  }
  const [searchOpen, setSearchOpen] = useState(false)
  const [dictOpen, setDictOpen] = useState(false)
  const [custOpen, setCustOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  // Ouverture de la personnalisation / accessibilité depuis n'importe quelle page.
  useEffect(() => {
    const openCust = () => setCustOpen(true)
    const openA11y = () => setA11yOpen(true)
    window.addEventListener('stmg-open-customizer', openCust)
    window.addEventListener('stmg-open-a11y', openA11y)
    return () => { window.removeEventListener('stmg-open-customizer', openCust); window.removeEventListener('stmg-open-a11y', openA11y) }
  }, [])
  // À chaque changement de page, on remonte en haut : l'élève découvre toujours
  // la nouvelle page depuis son début (navigation intuitive).
  useEffect(() => { try { window.scrollTo(0, 0) } catch { /* */ } }, [pathname])

  const isDark =
    state.theme === 'dark' ||
    (state.theme == null && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)

  const first = state.profile?.firstName?.trim() || ''
  const last = state.profile?.lastName?.trim() || ''
  const initials = ((first[0] || '') + (last[0] || '')).toUpperCase() || (first[0] || '').toUpperCase()
  const avatar = state.customTheme?.avatar || ''
  const photo = state.profile?.photo || ''
  const mono = avatar || initials

  return (
    <div className="site-shell min-h-screen overflow-x-clip">
      <button type="button" className="no-print sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg" onClick={() => document.getElementById('contenu-principal')?.focus()}>{trSkip('Aller au contenu')}</button>
      <header
        className="mobile-site-header no-print sticky top-0 z-40 border-b backdrop-blur"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--c-bg) 82%, transparent)',
          borderColor: 'color-mix(in srgb, var(--c-accent) 24%, transparent)',
          // Zones sûres iPhone (encoche / barre de statut en mode application) :
          // décale le contenu du header sous l'heure et les bords arrondis.
          paddingTop: 'env(safe-area-inset-top)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        <div className="mobile-header-row mx-auto flex max-w-4xl items-center gap-2 px-4 py-2.5">
          {!isHomeLike && (
            <button
              onClick={goBack}
              aria-label={t('back')}
              title={t('back')}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <span aria-hidden className="rtl:rotate-180">←</span>
            </button>
          )}
          <Link to={parentSeul ? '/parent' : '/accueil'} className={'mr-auto flex items-center gap-2 font-display text-2xl font-semibold tracking-tight'+(sessionMotion?' session-intro':'')}>
            <span aria-hidden className="max-[400px]:hidden" style={{ color: 'var(--c-accent)' }}><Icon.Diamond size={15} /></span>
            <span>
              Réviz<span style={{ color: 'var(--c-accent-texte)' }}>STMG</span>
            </span>
          </Link>

          {focus?.phase && focus.phase !== 'idle' && (
            <Link
              to="/coach"
              title={t('coach')}
              className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold tabular-nums"
              style={{
                color: focus.phase === 'break' ? '#2f8a5e' : 'var(--c-accent-texte)',
                backgroundColor: focus.phase === 'break' ? 'color-mix(in srgb, #3f9d6d 16%, transparent)' : 'color-mix(in srgb, var(--c-accent) 16%, transparent)',
              }}
            >
              <span aria-hidden>{focus.phase === 'break' ? '☕' : '🎯'}</span>
              {Math.floor(focus.remaining / 60)}:{String(focus.remaining % 60).padStart(2, '0')}
            </Link>
          )}

          {!parentSeul && <IndicateurSauvegarde />}

          {!parentSeul && (
          <Link to="/defi" className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-full px-2 text-sm text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" title={t('streakTitle')} aria-label={`${t('streakTitle')} : ${state.streak.count} ${t('streakDays')}`}>
            <Icon.Flame size={15} />
            <span>{state.streak.count}</span>
          </Link>
          )}

          {!parentSeul && (
          <div hidden={state.account?.role==='prof'} className="hidden items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-slate-500 ring-1 ring-slate-200 dark:text-slate-400 dark:ring-slate-800 sm:flex" title={t('xpTitle')}>
            {t('levelShort')}&nbsp;{derived.level} · {nombre(state.xp, state.lang || 'fr')}&nbsp;XP
          </div>
          )}

          {/* Contrôles complets : uniquement sur écran large. Sur mobile/app, tout
              est regroupé dans le menu burger (voir plus bas). */}
          <button type="button" className="grid h-12 w-12 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden" onClick={() => setSearchOpen(true)} aria-label={t('search')} title={t('search')}>
            <Icon.Search />
          </button>
          <div className="desktop-header-tools hidden items-center gap-1 lg:flex">
          {!parentSeul && (
          <Link to="/coach" className="grid h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800" aria-label={t('coach')} title={t('coach')}>
            <Icon.Timer />
          </Link>
          )}
          <button className="grid h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800" onClick={() => setDictOpen(true)} aria-label={t('dictionary')} title={t('dictionary')}>
            <Icon.Book />
          </button>
          <button className="grid h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800" onClick={() => setSearchOpen(true)} aria-label={t('search')} title={t('search')}>
            <Icon.Search />
          </button>
          <button
            className="grid h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? t('light') : t('dark')} title={isDark ? t('light') : t('dark')}
          >
            {isDark ? <Icon.Sun /> : <Icon.Moon />}
          </button>
          <button
            className="grid h-9 w-9 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
            onClick={() => setCustOpen(true)}
            aria-label={t('customize')}
            title={t('customize')}
          >
            <Icon.Palette />
          </button>
          <div className="relative">
            <button
              className="flex h-9 items-center gap-1 rounded-full px-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
              onClick={() => setLangOpen((v) => !v)}
              aria-label={t('language')} title={t('language')}
              aria-expanded={langOpen}
            >
              <Icon.Globe size={18} />
              <span className="text-xs font-semibold uppercase">{lang}</span>
            </button>
            {langOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
                <Deroulant onClose={() => setLangOpen(false)} role="group" aria-label={t('language')} className="absolute right-0 z-50 mt-1 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  {LANGS.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => { setLang(l.code); setLangOpen(false) }}
                      className={`flex w-full items-center justify-between px-3 py-2 text-start text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${lang === l.code ? 'font-semibold text-violet-600 dark:text-violet-400' : ''}`}
                    >
                      {l.label}
                      {lang === l.code && <span aria-hidden>✓</span>}
                    </button>
                  ))}
                </Deroulant>
              </>
            )}
          </div>

          {(photo || mono) && (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                title={`${first} ${last}`.trim() + ' — ' + t('mySpace')}
                aria-label={t('myMenu')}
                aria-expanded={profileOpen}
                className="monogram h-9 w-9 shrink-0 overflow-hidden text-sm transition hover:opacity-90"
              >
                {photo ? <img src={photo} alt="" className="h-full w-full rounded-full object-cover" /> : mono}
              </button>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                  <Deroulant onClose={() => setProfileOpen(false)} role="group" aria-label={t('myMenu')} className="absolute right-0 z-50 mt-1.5 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    {(first || last) && (
                      <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                        <p className="truncate text-sm font-semibold">{`${first} ${last}`.trim()}</p>
                        {state.account?.email && <p className="truncate text-xs text-slate-400">{state.account.email}</p>}
                        <p className="mt-0.5 text-xs" style={{ color: 'var(--c-accent-texte)' }}>
                          {state.account?.role === 'prof' ? `🧑‍🏫 ${t('roleTeacher')}` : `🎓 ${t('roleStudent')}`}
                        </p>
                      </div>
                    )}
                    <Link to="/parametres" onClick={() => setProfileOpen(false)} className="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                      <span aria-hidden>⚙️</span> {t('meTab')}
                    </Link>
                    {admin && (
                      <Link to="/admin" onClick={() => setProfileOpen(false)} className="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                        <span aria-hidden>🛠️</span> {trSkip('Administration')}
                      </Link>
                    )}
                    <button onClick={() => { setProfileOpen(false); setCustOpen(true) }} className="flex w-full items-center gap-2 px-3 py-2.5 text-start text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                      <span aria-hidden>🎨</span> {t('customizeProfile')}
                    </button>
                    <button onClick={() => { setProfileOpen(false); logout() }} className="flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2.5 text-start text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:border-slate-800 dark:hover:bg-rose-950/40">
                      <span aria-hidden>🚪</span> {t('signOut')}
                    </button>
                  </Deroulant>
                </>
              )}
            </div>
          )}
          </div>

          {/* Menu principal commun au téléphone et à l’ordinateur. */}
          <MobileMenu
            className="mobile-menu-trigger"
            parentSeul={parentSeul}
            state={state}
            isDark={isDark}
            standalone={standalone}
            lang={lang}
            first={first}
            last={last}
            mono={mono}
            photo={photo}
            onSearch={() => setSearchOpen(true)}
            onDict={() => setDictOpen(true)}
            onCustomize={() => setCustOpen(true)}
            onA11y={() => setA11yOpen(true)}
            onToggleTheme={() => setTheme(isDark ? 'light' : 'dark')}
            onLang={setLang}
            onSignOut={() => logout()}
          />
        </div>
        {!parentSeul && <Breadcrumb />}
      </header>

      <BandeauEssai />
      <SuiviClasses /><EtatSauvegarde /><QuizOutboxStatus />
      <TranslationStatus page={pathname} />
      <main id="contenu-principal" tabIndex={-1} className="site-main mx-auto max-w-4xl px-4 pb-16 pt-4 outline-none">
        <div key={pathname} className="page-enter">{children}</div>
      </main>

      <footer className="no-print border-t" style={{ borderColor: 'color-mix(in srgb, var(--c-accent) 20%, transparent)', backgroundColor: 'color-mix(in srgb, var(--c-bg) 88%, var(--c-accent) 5%)' }}>
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <Link to="/accueil" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
              <span aria-hidden style={{ color: 'var(--c-accent)' }}><Icon.Diamond size={13} /></span>
              <span>Réviz<span style={{ color: 'var(--c-accent-texte)' }}>STMG</span></span>
            </Link>
            <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
              <a href="/cours/" className="hover:underline">Cours sans inscription</a><a href="/a-propos/" className="hover:underline">À propos</a>
              {!standalone && <Link to="/guide" className="hover:text-[color:var(--c-accent)] hover:underline">{t('startGuide')}</Link>}
              <Link to="/confidentialite" className="hover:text-[color:var(--c-accent)] hover:underline">{t('privacyPolicy')}</Link>
              <Link to="/cgu" className="hover:text-[color:var(--c-accent)] hover:underline">{t('termsOfUse')}</Link>
              <Link to="/offres" className="hover:underline">Les offres</Link>
              <Link to="/exemple-bilan" className="hover:underline">Exemple de bilan</Link>
              <Link to="/faq" className="hover:text-[color:var(--c-accent)] hover:underline">{t('faq')}</Link>
              <button onClick={() => window.dispatchEvent(new CustomEvent('stmg-open-a11y'))} className="min-h-11 hover:text-[color:var(--c-accent)] hover:underline">♿ {t('accessibility')}</button>
              <a href="mailto:revizstmg@gmail.com" className="hover:text-[color:var(--c-accent)] hover:underline">{t('contactUs')} · revizstmg@gmail.com</a>
            </nav>
            <p className="text-xs text-slate-400">{t('createdBy')} <span className="font-semibold text-slate-500 dark:text-slate-300">Gabriel MERLIN</span></p>
            <p className="text-xs text-slate-400">© {new Date().getFullYear()} RévizSTMG</p>
          </div>
        </div>
      </footer>

      {/* Barre d'onglets en bas (application) : espace réservé + barre fixe. */}
      {state.track && <div aria-hidden className="no-print" style={{ height: 'calc(env(safe-area-inset-bottom) + 4.25rem)' }} />}
      {state.track && (/^\/labo(\/|$)/.test(pathname) && !pathname.startsWith('/labo/outils') ? <BarreLabo repli={<BottomNav />} /> : <BottomNav />)}

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
      {dictOpen && <Dictionary onClose={() => setDictOpen(false)} />}
      {custOpen && <Suspense fallback={null}><Customizer onClose={() => setCustOpen(false)} /></Suspense>}
      {a11yOpen && <Suspense fallback={null}><Accessibility onClose={() => setA11yOpen(false)} /></Suspense>}
      <BadgeToast />
      <DailyRewardModal />
      <QuestionSource />
      <BandeauCookies />
      <InstallBanner />
      <ReminderScheduler />
      <Welcome />
    </div>
  )
}

// Pages sans sous-niveau : chemin → libellé (fil d'Ariane et titre de l'onglet).
const PAGES_SIMPLES = {
  confidentialite: 'privacyPolicy', cgu: 'termsOfUse', faq: 'faq', formules: 'formulasTitle',
  methodo: 'methodoTitle', express: 'expressMode', defi: 'dailyChallenge', boutique: 'shop',
  'fiches-photo': 'photoFiche', 'coach-ia': 'coachAI', 'atelier-formules': 'formulaWorkshop',
}

// « /scroll/droit/droit-t5/2 », « /maths-reviser/math-c1 », « /labo/m/droit » : la page, puis le thème ou la matière.
function titreDeThemeOuvert(pathname, titres) {
  const parts = pathname.split('/').filter(Boolean)
  const page = titres[`/${parts[0]}`]
  if (!page) return ''
  const sujet = parts.slice(1).map((p) => getChapter(p) || getSubject(p)).filter(Boolean).pop()
  return sujet ? `${sujet.short || sujet.name} · ${page}` : page
}

function Breadcrumb() {
  const publicText = usePublicText()
  const { pathname } = useLocation()
  const t = useT()
  const crumbs = useMemo(() => {
    const parts = pathname.split('/').filter(Boolean)
    const items = [{ label: t('home'), to: '/accueil' }]
    if (parts[0] === 'subject' && parts[1]) {
      const s = getSubject(parts[1])
      if (s) items.push({ label: s.short || s.name, to: `/subject/${s.id}` })
      if (parts[2] === 'theme' && parts[3]) {
        const c = getChapter(parts[3])
        if (c) items.push({ label: c.short || c.name, to: `/subject/${parts[1]}/theme/${c.id}` })
      }
    } else if (parts[0] === 'favoris') {
      items.push({ label: t('favorites'), to: '/favoris' })
    } else if (parts[0] === 'badges') {
      items.push({ label: t('badges'), to: '/badges' })
    } else if (parts[0] === 'classement') {
      items.push({ label: t('leaderboard'), to: '/classement' })
    } else if (parts[0] === 'classe') {
      items.push({ label: t('classSpace'), to: '/classe' })
    } else if (parts[0] === 'parametres') {
      items.push({ label: t('meTab'), to: '/parametres' })
    } else if (parts[0] === 'moi') {
      items.push({ label: t('mySpace'), to: '/moi' })
    } else if (parts[0] === 'coach') {
      items.push({ label: t('coach'), to: '/coach' })
    } else if (parts[0] === 'missions') {
      items.push({ label: t('reviseTab'), to: '/revision' })
      const c = getChapter(parts[2])
      if (c) items.push({ label: c.short || c.name, to: pathname })
    } else if (parts[0] === 'revision') {
      items.push({ label: t('reviseTab'), to: '/revision' })
    } else if (parts[0] === 'excellence-economique') {
      items.push({ label: t('mockExam'), to: '/bac-blanc' }, {label:'Prix de l’excellence économique',to:'/excellence-economique'})
    } else if (parts[0] === 'bac-blanc') {
      items.push({ label: t('mockExam'), to: '/bac-blanc' })
    } else if (parts[0] === 'programme') {
      items.push({ label: t('studyPlan'), to: '/programme' })
    } else if (parts[0] === 'grand-oral') {
      items.push({ label: t('grandOral'), to: '/grand-oral' })
    } else if (parts[0] === 'etude-de-gestion') {
      items.push({ label: t('egTitle'), to: '/etude-de-gestion' })
    } else if (parts[0] === 'guide') {
      items.push({ label: t('startGuide'), to: '/guide' })
    } else if (parts[0] === 'amis') {
      items.push({ label: t('friends'), to: '/amis' })
    } else if (parts[0] === 'parent') {
      items.push({ label: t('parentSpace'), to: '/parent' })
    } else if (['offres','exemple-bilan'].includes(parts[0])) {
      items.push({label:publicText(parts[0]==='offres'?'Les offres':'Exemple de bilan'),to:`/${parts[0]}`})
    } else if (PAGES_SIMPLES[parts[0]]) {
      items.push({ label: t(PAGES_SIMPLES[parts[0]]), to: `/${parts[0]}` })
    }
    return items
  }, [pathname, t, publicText])

  // Titre de l'onglet : la page en cours, puis le nom du site.
  // Les pages sans fil d'Ariane (cours, séance…) ont un titre propre plutôt que le titre générique.
  const TITRES_SANS_FIL = { '/parcours-avenir': 'Parcours Avenir', '/cours': 'Cours', '/seance': 'Séance du jour', '/mes-notes': 'Mes notes de classe', '/vacances': 'Vacances', '/parcours': 'Parcours personnalisé', '/changer': 'Changer de niveau', '/labo': 'Labo', '/scroll': 'Scroll', '/maths-mode': 'Maths', '/maths-reviser': 'Réviser les maths', '/jeu-maths': 'Le jeu de maths', '/sport-bac': 'Sport au bac', '/admin': 'Administration', '/labo/outils/couts': 'Outil : les coûts' }
  const dernier = crumbs.length > 1 ? crumbs[crumbs.length - 1].label : (TITRES_SANS_FIL[pathname.replace(/\/+$/, '')] || titreDeThemeOuvert(pathname, TITRES_SANS_FIL))
  useEffect(() => {
    document.title = cleanCopy(dernier ? `${publicText(dernier)} - RévizSTMG` : publicText('Révision bac STMG | RévizSTMG'))
  }, [dernier, publicText])
  // Lecteurs d'écran : le nom de la nouvelle page est annoncé (le changement se fait sans recharger le site).
  const [annonce, setAnnonce] = useState('')
  const premiere = useRef(true)
  useEffect(() => {
    if (premiere.current) { premiere.current = false; return undefined }
    const id = setTimeout(() => setAnnonce(document.title.replace(/ - RévizSTMG$/, '')), 400)
    return () => clearTimeout(id)
  }, [pathname])
  const direPage = <p className="sr-only" role="status" aria-live="polite">{annonce}</p>

  if (crumbs.length <= 1) return direPage
  return (
    <nav aria-label="Fil d'Ariane" className="mobile-breadcrumb no-print border-t border-slate-100 bg-slate-50/70 dark:border-slate-800/60 dark:bg-slate-900/40">
      <ol className="mx-auto flex max-w-4xl flex-wrap items-center gap-1 px-4 py-1.5 text-xs text-slate-500 dark:text-slate-400">
        {crumbs.map((c, i) => (
          <li key={c.to} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>›</span>}
            {i < crumbs.length - 1 ? (
              <Link to={c.to} className="hover:text-violet-600 hover:underline dark:hover:text-violet-400">
                {publicText(c.label)}
              </Link>
            ) : (
              <span className="font-semibold text-slate-700 dark:text-slate-200">{publicText(c.label)}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

// Panneau déroulant (langue, menu du profil, menu du téléphone) : Échap le
// ferme, Tab reste dedans, le focus revient sur le bouton qui l'a ouvert.
function Deroulant({ onClose, children, ...props }) {
  const panneau = useRef(null)
  useFenetreClavier(panneau, onClose, true, { retour: true })
  return <div ref={panneau} {...props}>{children}</div>
}

function SearchOverlay({ onClose }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const t = useT()
  const { state } = useStore()
  const ids = useMemo(() => (state?.account?.role === 'prof' ? subjectsForProf(state?.track) : subjectsForTrack(state?.track)).map((x) => x.id), [state?.track, state?.account?.role])
  // Les sections de cours ne sont cherchées que dans les matières chargées : on charge celles du niveau à l'ouverture.
  const [charge, setCharge] = useState(0)
  useEffect(() => { let vivant = true; chargerMatieres(ids).then(() => { if (vivant) setCharge((n) => n + 1) }).catch(() => {}); return () => { vivant = false } }, [ids])
  const results = useMemo(() => search(q, ids), [q, ids, charge]) // eslint-disable-line react-hooks/exhaustive-deps

  const fenetre = useRef(null)
  useFenetreClavier(fenetre, onClose, true, { retour: true })

  const go = (r) => {
    onClose()
    navigate(r.type === 'page' ? r.to : r.type === 'section' ? `/subject/${r.subjectId}/theme/${r.themeId}/chapter/${r.idx}` : r.type === 'subject' ? `/subject/${r.id}` : `/subject/${r.subjectId}/theme/${r.id}`)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 pt-20 backdrop-blur-sm" onClick={onClose}>
      <div ref={fenetre} role="dialog" aria-modal="true" aria-label={t('search')} title={t('search')} className="card w-full max-w-lg animate-pop-in p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 dark:bg-slate-800">
          <span aria-hidden>🔍</span>
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing && results[0]) { e.preventDefault(); go(results[0]) } }}
            enterKeyHint="search"
            placeholder={t('search') + '…'}
            className="w-full bg-transparent py-3 text-base outline-none placeholder:text-slate-400"
            aria-label={t('search')} title={t('search')}
          />
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600" aria-label={t('quit')}>✕</button>
        </div>
        <ul className="mt-2 max-h-72 overflow-y-auto">
          {q.trim() && results.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-slate-600 dark:text-slate-300"><p>Aucun résultat pour « {q.trim()} ».</p><p className="mt-2">{q.trim().length < 4 ? 'Essaie le nom complet de la matière ou du chapitre, ou parcours les matières.' : 'Essaie un mot plus court ou parcours les matières.'}</p><Link to="/cours" onClick={onClose} className="mt-3 inline-block font-semibold underline">Voir les cours</Link></li>
          )}
          {results.map((r) => (
            <li key={r.type + r.id}>
              <button
                onClick={() => go(r)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: r.color }} />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{r.label}</span>
                  <span className="block text-xs text-slate-400">{r.sub}</span>
                </span>
                <span className="text-slate-300" aria-hidden>›</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function BadgeToast() {
  const { state, newBadges, dismissBadge } = useStore()
  // Le badge attend que l'information sur les cookies soit lue : à la première visite, ils se superposaient.
  const cookiesLues = useInfoCookiesLue()
  const tr = usePublicText()
  const current = cookiesLues ? newBadges[0] : undefined
  useEffect(() => {
    if (!current) return
    const t = setTimeout(() => dismissBadge(current), 3000)
    return () => clearTimeout(t)
  }, [current, dismissBadge])
  if (!current || state.account?.role === 'prof') return null
  const b = badgeById[current]
  if (!b) return null
  return (
    <>
      <Confetti show={!!current} />
      <div className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4" role="status">
        <button
          onClick={() => dismissBadge(current)}
          className="pointer-events-auto flex animate-bounce-in items-center gap-3 rounded-2xl bg-slate-900 px-5 py-3 text-start text-white shadow-2xl ring-1 ring-white/10 dark:bg-white dark:text-slate-900"
        >
          <span className="text-3xl" aria-hidden>{b.icon}</span>
          <span>
            <span className="block text-xs uppercase tracking-wide text-amber-400 dark:text-amber-500">Badge débloqué !</span>
            <span className="block font-bold">{tr(b.name)}</span>
            <span className="block text-xs opacity-70">{tr(b.desc)}</span>
            <span className="mt-1 block text-xs underline">Fermer ✕</span>
          </span>
        </button>
      </div>
    </>
  )
}

// Barre d'onglets fixée en bas (style application) : accès direct aux sections
// principales. L'onglet actif est déduit de l'URL courante.
function BottomNav() {
  const t = useT()
  const publicText = usePublicText()
  const gratuit = useNiveauAcces() === 'gratuit'
  const { state } = useStore()
  const { pathname } = useLocation()
  // Onglets choisis par l'élève (personnalisables), nettoyés puis résolus vers
  // leur définition (icône, libellé, destination, préfixes d'URL actifs).
  const tabs = resolveTabs(state.tabs, state.account?.role).map((id) => ({ id, ...ALL_TABS[id] }))
  const active = (m) => m.some((x) => pathname === x || pathname.startsWith(x + '/'))
  return (
    <nav
      className="mobile-bottom-nav no-print fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--c-bg) 90%, transparent)',
        borderColor: 'color-mix(in srgb, var(--c-accent) 24%, transparent)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
      aria-label={t('home')}
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-1">
        {tabs.map((tab) => {
          const on = active(tab.match)
          return (
            <Link
              key={tab.id}
              to={tab.to}
              aria-current={on ? 'page' : undefined}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 py-1.5 text-[10px] font-semibold"
              style={{ color: on ? 'var(--nav-actif)' : undefined }}
            >
              <span
                className="tab-pill relative grid place-items-center rounded-full leading-none"
                style={{ padding: on ? '0.25rem 0.85rem' : '0.25rem 0.35rem', backgroundColor: on ? 'color-mix(in srgb, var(--c-accent) 16%, transparent)' : 'transparent' }}
              >
                <span className="tab-icon text-[1.3rem] leading-none" style={{ transform: on ? 'translateY(-1px) scale(1.08)' : 'none' }} aria-hidden>{tab.icon}</span>
                {gratuit && estPagePayante(tab.to) && <><span className="absolute -end-1 -top-1 text-[9px] leading-none" aria-hidden>🔒</span><span className="sr-only">{publicText('Réservé aux abonnés')}</span></>}
              </span>
              <span className={'max-w-full [overflow-wrap:normal] [hyphens:none] text-[length:clamp(8.5px,2.9vw,10px)] text-center leading-tight '+(on ? '' : 'text-slate-500 dark:text-slate-400')} lang={state.lang}>{state.lang === 'de' ? ({reviseTab:'Üben',settings:'Optionen',mockExam:'Prüfungen'}[tab.labelKey] || t(tab.labelKey)) : t(tab.labelKey)}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

// Le professeur voit l'activité de l'élève même s'il n'ouvre jamais la page « Classe » : l'instantané part
// quelques secondes après un changement, vers toutes ses classes.
function SuiviClasses() {
  const { state, derived } = useStore()
  const compte = state.account?.role !== 'prof' ? state.account?.id : null
  const enClasse = !!state.classCode
  const instantane = compte ? JSON.stringify([state.xp, state.streak?.count, derived.weeklyCourses, derived.bySubject]) : ''
  useEffect(() => {
    if (!compte) return undefined
    const envoi = setTimeout(() => {
      if (navigator.onLine === false) return
      const [xp, streak, coursesWeek, subjects] = JSON.parse(instantane)
      if (enClasse) updateMemberships({ accountId: compte, xp, streak, coursesWeek, subjects }).catch(() => { /* renvoyé au prochain changement */ })
      majFiche({ xp, streak, coursesWeek }).catch(() => { /* idem */ })
    }, 8000)
    return () => clearTimeout(envoi)
  }, [compte, enClasse, instantane])
  return null
}

// Récompense de connexion : au premier lancement de la journée, on valide le
// jour d'affilée et on offre l'XP (célébration + gros bonus aux paliers).
function DailyRewardModal() {
  const { state, compteLu, relireCompte, dailyReward, checkIn, clearDailyReward } = useStore()
  const t = useT()
  // Application laissée ouverte la nuit : le jour se valide au retour, avec les gels de série, sans attendre un rechargement.
  useEffect(() => {
    // La série du compte peut être plus à jour que celle de cet appareil : on la lit avant de compter le jour.
    if (!state.track || !compteLu) return undefined
    checkIn()
    const retour = () => { if (!document.hidden) relireCompte().finally(() => { if (!document.hidden) checkIn() }) }
    document.addEventListener('visibilitychange', retour)
    return () => document.removeEventListener('visibilitychange', retour)
  }, [state.track, compteLu, checkIn, relireCompte])
  // La récompense est créditée dans tous les cas ; sa fenêtre ne s'ouvre que si
  // aucune autre ne s'est ouverte pendant la visite.
  const montree = useFenetreAutomatique('recompense', !!dailyReward)
  const fenetre = useRef(null)
  useFenetreClavier(fenetre, clearDailyReward, !!dailyReward && montree)
  if (!dailyReward || !montree) return null
  const { count, xp, milestone } = dailyReward
  return createPortal(
    <>
      <Confetti show />
      <div className="no-print fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" onClick={clearDailyReward}>
        <div ref={fenetre} className="w-full max-w-xs animate-bounce-in rounded-3xl bg-white p-6 text-center shadow-2xl dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
          <div className="text-5xl">{milestone ? milestone.icon : '🔥'}</div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-amber-500">{t('dailyRewardTitle')}</p>
          <h2 className="mt-1 font-display text-2xl font-bold">{count} {t(count > 1 ? 'daysStreakP' : 'daysStreakS')}</h2>
          <div className="my-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-lg font-extrabold text-white" style={{ backgroundColor: 'var(--c-accent-fort)' }}>
            +{xp} XP
          </div>
          {milestone
            ? <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">🎉 {milestone.icon} {t('milestoneReached')} !</p>
            : <p className="text-sm text-slate-500 dark:text-slate-400">{t('comeBackTomorrow')}</p>}
          <button onClick={clearDailyReward} className="btn-primary mt-5 w-full" style={{ backgroundColor: 'var(--c-accent-fort)' }}>{t('awesome')}</button>
        </div>
      </div>
    </>,
    document.body,
  )
}

export { levelFromXp }
