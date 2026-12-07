import { useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useFenetreClavier } from './clavier.js'
import { useInstall } from '../pwa.js'
import { useStore } from '../store.jsx'
import { useT } from '../i18n.js'
import { useFenetreAutomatique } from '../fenetres.js'

// --- Petites illustrations (maquettes) minimalistes -------------------------
function AppMark({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden style={{ display: 'block' }}>
      <rect width="56" height="56" rx="14" fill="#203e36" />
      <text x="28" y="29" fill="#e7cc8c" fontFamily="Georgia,'Times New Roman',serif" fontWeight="700" fontSize="34" textAnchor="middle" dominantBaseline="central">R</text>
    </svg>
  )
}
const G = { size: 22, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' }
const ShareGlyph = () => <svg viewBox="0 0 24 24" {...G} width="22" height="22" aria-hidden><path d="M12 3v11M8.5 6.5 12 3l3.5 3.5" /><path d="M6 11v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-8" /></svg>
const PlusSquareGlyph = () => <svg viewBox="0 0 24 24" {...G} width="22" height="22" aria-hidden><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 9v6M9 12h6" /></svg>
const DotsGlyph = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden fill="currentColor"><circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" /></svg>
const SafariGlyph = () => <svg viewBox="0 0 24 24" {...G} width="22" height="22" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5 11 11l-2.5 4.5L13 13Z" /></svg>

function Step({ n, children, glyph }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: 'var(--c-accent-fort)' }}>{n}</span>
      <span className="flex-1 pt-0.5 text-sm leading-snug text-slate-700 dark:text-slate-200">{children}</span>
      {glyph && <span className="shrink-0 pt-0.5 text-slate-400 dark:text-slate-500" aria-hidden>{glyph}</span>}
    </li>
  )
}

// --- Guide d'installation illustré (maquettes), adapté à l'appareil ---------
export function InstallGuide({ onClose }) {
  const t = useT()
  const { canPrompt, promptInstall } = useInstall()
  const [device, setDevice] = useState(null) // null (choix) | 'ios' | 'android'
  const [copied, setCopied] = useState(false)
  const fenetre = useRef(null)
  useFenetreClavier(fenetre, onClose)

  const siteUrl = (typeof window !== 'undefined' ? window.location.origin : 'https://revizstmg.github.io') + '/'
  const openSafari = () => { try { window.location.href = 'x-safari-' + siteUrl } catch { /* ignore */ } }
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(siteUrl); setCopied(true); setTimeout(() => setCopied(false), 2600) }
    catch { try { window.prompt(siteUrl, siteUrl) } catch { /* ignore */ } }
  }

  const iosSteps = (
    <>
      {/* Aide pour passer sur Safari (seul navigateur qui installe sur iPhone). */}
      <div className="mb-4 space-y-2">
        <button onClick={openSafari} className="w-full rounded-2xl px-4 py-3 text-base font-semibold text-white shadow-md transition hover:opacity-90" style={{ backgroundColor: 'var(--c-accent-fort)' }}>
          {t('openInSafari')}
        </button>
        <button onClick={copyLink} className="w-full rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 dark:hover:bg-slate-800" style={{ borderColor: 'color-mix(in srgb, var(--c-accent) 45%, transparent)', color: 'var(--c-accent-texte)' }}>
          {copied ? t('linkCopied') : t('copyLink')}
        </button>
      </div>
      <ol className="space-y-3">
        <Step n={1} glyph={<SafariGlyph />}>{t('iosStep1')}</Step>
        <Step n={2} glyph={<ShareGlyph />}>{t('iosStep2')}</Step>
        <Step n={3} glyph={<PlusSquareGlyph />}>{t('iosStep3')}</Step>
      </ol>
      <p className="mt-3 rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">{t('iosTip')}</p>
    </>
  )

  const androidBody = (
    <>
      {canPrompt && (
        <button
          onClick={async () => { const r = await promptInstall(); if (r === 'accepted') onClose() }}
          className="mb-4 w-full rounded-2xl px-4 py-3 text-base font-semibold text-white shadow-md transition hover:opacity-90"
          style={{ backgroundColor: 'var(--c-accent-fort)' }}
        >
          {t('installNow')}
        </button>
      )}
      {canPrompt && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('installOrManual')}</p>}
      <ol className="space-y-3">
        <Step n={1} glyph={<DotsGlyph />}>{t('andStep1')}</Step>
        <Step n={2} glyph={<PlusSquareGlyph />}>{t('andStep2')}</Step>
      </ol>
    </>
  )

  return (
    <div className="no-print fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={t('installGuideTitle')}>
      <div
        ref={fenetre}
        className="w-full max-w-sm animate-pop-in rounded-t-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
        style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-start gap-3">
          <span className="shrink-0 overflow-hidden rounded-2xl shadow-sm"><AppMark /></span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-lg font-semibold leading-tight">{t('installGuideTitle')}</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t('installGuideSub')}</p>
          </div>
          <button onClick={onClose} className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800" aria-label={t('quit')}>✕</button>
        </div>

        {device === null ? (
          <>
            <p className="mt-5 text-center text-sm font-semibold text-slate-600 dark:text-slate-300">{t('chooseDevice')}</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[['ios', '🍎', t('deviceIphone')], ['android', '🤖', t('deviceAndroid')]].map(([d, emo, lbl]) => (
                <button
                  key={d}
                  onClick={() => setDevice(d)}
                  className="flex flex-col items-center gap-2 rounded-2xl border-2 border-transparent bg-slate-100 px-3 py-5 text-center transition hover:-translate-y-0.5 hover:border-[color:var(--c-accent)] dark:bg-slate-800"
                >
                  <span className="text-3xl" aria-hidden>{emo}</span>
                  <span className="text-sm font-semibold">{lbl}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <button onClick={() => setDevice(null)} className="mt-4 text-xs font-semibold text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200">{t('changeDevice')}</button>
            <div className="mt-3">{device === 'ios' ? iosSteps : androidBody}</div>
          </>
        )}
      </div>
    </div>
  )
}

// Petit badge « 🔒 Appli » à coller sur les entrées de fonctionnalités exclusives.
export function AppBadge() {
  const t = useT()
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide"
      style={{ backgroundColor: 'color-mix(in srgb, var(--c-accent) 18%, transparent)', color: 'var(--c-accent-texte)' }}>
      🔒 {t('appOnlyBadge')}
    </span>
  )
}

// Écran de verrouillage : fonctionnalité réservée à l'app installée.
export function InstallLock({ title, description }) {
  const t = useT()
  const [guide, setGuide] = useState(false)
  return (
    <>
      <div className="card card-lux mx-auto max-w-md p-6 text-center sm:p-8">
        <span className="relative mx-auto block w-fit">
          <span className="block overflow-hidden rounded-2xl shadow-sm"><AppMark size={64} /></span>
          <span className="absolute -bottom-2 -right-2 grid h-8 w-8 place-items-center rounded-full bg-white text-lg shadow dark:bg-slate-800" aria-hidden>🔒</span>
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold">{title || t('appOnlyTitle')}</h2>
        {description && <p className="mx-auto mt-2 max-w-sm text-sm font-medium">{description}</p>}
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">{t('appOnlyBody')}</p>
        <button onClick={() => setGuide(true)} className="mt-5 w-full max-w-xs rounded-2xl px-4 py-3 text-base font-semibold text-white shadow-md transition hover:opacity-90" style={{ backgroundColor: 'var(--c-accent-fort)' }}>
          {t('installBtn')}
        </button>
      </div>
      {guide && <InstallGuide onClose={() => setGuide(false)} />}
    </>
  )
}

// --- Carte « Installer l'application » — affichée dans « Mon espace » --------
export function InstallCard() {
  const t = useT()
  const { standalone } = useInstall()
  const [guide, setGuide] = useState(false)

  if (standalone) {
    return (
      <div className="card p-4" style={{ boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--c-accent) 35%, transparent)' }}>
        <h3 className="flex items-center gap-2 font-display font-semibold" style={{ color: 'var(--c-accent-texte)' }}>
          <span aria-hidden>✓</span> {t('installDone')}
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t('installDoneHint')}</p>
      </div>
    )
  }
  return (
    <>
      <div className="card card-lux flex flex-wrap items-center gap-3 p-4">
        <span className="shrink-0 overflow-hidden rounded-xl"><AppMark size={44} /></span>
        <div className="min-w-0 flex-1 basis-24 [overflow-wrap:anywhere]">
          <h3 className="font-display font-semibold">{t('installApp')}</h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t('installAppHint')}</p>
        </div>
        <button onClick={() => setGuide(true)} className="max-w-full shrink-0 rounded-xl px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: 'var(--c-accent-fort)' }}>
          {t('installBtn')}
        </button>
      </div>
      {guide && <InstallGuide onClose={() => setGuide(false)} />}
    </>
  )
}

// --- Invitation dès la connexion (mobile) : bandeau + guide illustré --------
const DISMISS_KEY = 'stmg_install_dismissed'
export function InstallBanner() {
  const t = useT()
  const { state } = useStore()
  const { standalone, mobile } = useInstall()
  const { pathname } = useLocation()
  const surAccueil = pathname === '/' || pathname === '/accueil' // ailleurs, la bannière masquerait les boutons de la page
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(DISMISS_KEY) === '1' } catch { return false }
  })
  const [guide, setGuide] = useState(false)

  const signedIn = !!state.profile?.firstName
  // Une fenêtre automatique par visite : l'information sur les cookies passe d'abord.
  const show = useFenetreAutomatique('installer', signedIn && mobile && !standalone && !dismissed && surAccueil)

  const close = () => {
    try { localStorage.setItem(DISMISS_KEY, '1') } catch { /* */ }
    setDismissed(true)
  }

  return (
    <>
      {show && (
        <div className="mobile-install-banner no-print fixed inset-x-0 bottom-0 z-[60] px-3 pt-3" role="dialog" aria-label={t('installApp')} style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}>
          <div className="mx-auto flex max-w-md items-center gap-3 rounded-2xl border p-3 shadow-xl"
            style={{ backgroundColor: 'color-mix(in srgb, var(--c-bg) 94%, var(--c-accent) 6%)', borderColor: 'color-mix(in srgb, var(--c-accent) 30%, transparent)' }}>
            <span className="shrink-0 overflow-hidden rounded-xl"><AppMark size={40} /></span>
            <p className="min-w-0 flex-1 text-sm font-semibold">{t('installBannerText')}</p>
            <button onClick={() => setGuide(true)} className="shrink-0 rounded-xl px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: 'var(--c-accent-fort)' }}>
              {t('installBtn')}
            </button>
            <button onClick={close} className="shrink-0 rounded-lg px-2 py-1 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100" aria-label={t('later')}>✕</button>
          </div>
        </div>
      )}
      {guide && <InstallGuide onClose={() => setGuide(false)} />}
    </>
  )
}
