import { cleanVacancesSummary } from '../data/vacancesState.js'
import { nombre } from '../format.js'
import { vacancesText } from '../i18n/vacances.js'
import { useEffect, useState, useCallback, useRef } from 'react'
import { ProgressBar } from '../components/ui.jsx'
import { fmtDuration } from '../components/StatsCharts.jsx'
import { useT, useLang, usePublicText } from '../i18n.js'
import { daysUntil, dayKey, todayKey, daysBetween } from '../data/srs.js'
import { isSignedIn } from '../auth.js'
import { isoWeekKey } from '../leaderboard.js'
import { PARENT_READY, fetchChildByCode, getLinkedChild, setLinkedChild, getLinkedChildren, rememberChild, forgetChild, normParentCode } from '../parent.js'

// Temps relatif localisé (« il y a 5 min ») sans clé i18n dédiée.
function relativeTime(iso, lang) {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  if (isNaN(diff)) return ''
  const rtf = new Intl.RelativeTimeFormat(lang || 'fr', { numeric: 'auto' })
  const min = Math.round(diff / 60000)
  if (Math.abs(min) < 1) return ({ fr: 'à l’instant', en: 'just now', es: 'ahora mismo', it: 'adesso', de: 'gerade eben', ar: 'الآن' })[lang || 'fr'] || 'à l’instant'
  if (Math.abs(min) < 60) return rtf.format(-min, 'minute')
  const h = Math.round(min / 60)
  if (Math.abs(h) < 24) return rtf.format(-h, 'hour')
  return rtf.format(-Math.round(h / 24), 'day')
}

const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`

// L'appareil de l'enfant envoie ses chiffres quand il travaille : une série rompue ou une semaine passée
// restaient donc affichées telles quelles au parent.
export function aJour(row) {
  if (!row?.last_active) return row
  const vu = new Date(row.last_active)
  if (isNaN(vu)) return row
  return {
    ...row,
    streak: daysBetween(dayKey(vu), todayKey()) <= 1 ? row.streak : 0,
    courses_week: isoWeekKey(vu) === isoWeekKey() ? row.courses_week : 0,
  }
}

// Synthèse automatique pour le parent : lecture de l'engagement + points forts
// et points à renforcer, dérivés des données de l'enfant.
function parentSynthesis(child, tr) {
  const subs = Array.isArray(child.subjects) ? child.subjects : []
  const strengths = subs.filter((s) => (s.score || 0) >= 75).sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 3)
  // Une matière jamais ouverte n'est pas un point faible.
  const toWork = subs.filter((s) => (s.score || 0) < 55 && ((s.score || 0) > 0 || (s.time || 0) > 0)).sort((a, b) => (a.score || 0) - (b.score || 0)).slice(0, 3)
  const name = child.name || tr('Votre enfant')
  const days = child.last_active ? Math.floor((Date.now() - new Date(child.last_active).getTime()) / 86400000) : null
  const streak = child.streak || 0
  const week = child.courses_week || 0
  let tone, message
  if (days != null && days >= 5) { tone = 'warn'; message = tr('{v0} ne s’est pas connecté·e depuis {v1} jours. Un petit encouragement peut aider 💛.').replace('{v0}', name).replace('{v1}', String(days)) }
  else if (streak >= 5 || week >= 5) { tone = 'good'; message = tr('{v0} révise avec régularité. Jours de suite : {v1}. Thèmes cette semaine : {v2}. Bravo 👏.').replace('{v0}', name).replace('{v1}', String(streak)).replace('{v2}', String(week)) }
  else if (week >= 2) { tone = 'ok'; message = tr('{v0} a travaillé plusieurs thèmes cette semaine. Encouragez une courte séance régulière.').replace('{v0}', name) }
  else { tone = 'warn'; message = tr('Peu d’activité cette semaine. Fixez ensemble un petit objectif quotidien pour garder le rythme.') }
  return { tone, message, strengths, toWork }
}

function StatTile({ icon, label, value, sub, color }) {
  return (
    <div className="card p-4 text-center">
      <div className="text-2xl" aria-hidden>{icon}</div>
      <div className="texte-matiere mt-1 font-display text-2xl font-extrabold tabular-nums" style={color ? { '--mc': color } : undefined}>{value}</div>
      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</div>
      {sub && <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>}
    </div>
  )
}

export default function Parent() {
  const t = useT(), tr = usePublicText()
  const lang = useLang()
  const accent = '#0e7490'
  const [linked, setLinked] = useState(() => getLinkedChild())
  const [enfants, setEnfants] = useState(getLinkedChildren)
  const [ajout, setAjout] = useState(false) // saisie du code d'un autre enfant
  const [code, setCode] = useState('')
  const [child, setChild] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generation = useRef(0)
  useEffect(() => () => { generation.current++ }, [])
  const load = useCallback(async (c) => {
    if (!c) return
    const id = ++generation.current
    setLoading(true); setError('')
    try {
      const row = await fetchChildByCode(c)
      if (id !== generation.current) return
      setChild(aJour(row) || null)
      if (row) setEnfants(rememberChild(c, row.name))
      if (!row) setError(t('parentNotFound'))
    } catch (e) { if (id === generation.current) setError(/patiente|trop d/i.test(e?.message || '') ? t('codeTooMany') : t('parentOffline')) }
    finally { if (id === generation.current) setLoading(false) }
  }, [t])
  useEffect(() => {
    if (linked) load(linked)
    return () => { generation.current++ }
  }, [linked, load])

  const doLink = async () => {
    if (loading) return
    const c = normParentCode(code)
    if (c.length < 4) { setError(t('parentNotFound')); return }
    const id = ++generation.current
    setLoading(true); setError('')
    try {
      const row = await fetchChildByCode(c)
      if (id !== generation.current) return
      if (row) { setLinkedChild(c); setLinked(c); setEnfants(rememberChild(c, row.name)); setChild(aJour(row)); setCode(''); setAjout(false) }
      else setError(t('parentNotFound'))
    } catch (e) { if (id === generation.current) setError(/patiente|trop d/i.test(e?.message || '') ? t('codeTooMany') : t('parentOffline')) }
    finally { if (id === generation.current) setLoading(false) }
  }
  const montrer = (c) => { generation.current++; setLinkedChild(c); setLinked(c); setChild(null); setLoading(false); setError(''); setAjout(false) }
  const unlink = () => {
    if (!window.confirm(tr('Retirer {v0} de cet appareil ? Il faudra ressaisir son code pour revoir son suivi.', { v0: child?.name || tr('Votre enfant') }))) return
    const reste = forgetChild(linked)
    setEnfants(reste)
    montrer(reste[0]?.code || '')
  }

  const bacDays = child?.bac_date ? daysUntil(child.bac_date) : null

  return (
    <div className="animate-lux mx-auto max-w-2xl space-y-6">
      <header className="page-hero text-center">
        <p className="kicker">👨‍👩‍👧 {t('parentSpace')}</p>
        <h1 className="mt-1 font-display text-[1.9rem] font-medium leading-tight">{t('parentSpace')}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{t('parentIntro')}</p>
        <span className="mx-auto mt-3 block h-px w-24 rounded-full" style={{ background: 'linear-gradient(90deg,transparent,#c8a24e,transparent)' }} />
      </header>

      {!PARENT_READY && (
        <div className="card p-5 text-center text-sm text-slate-500 dark:text-slate-400">{t('parentOffline')}</div>
      )}

      {/* Reliage : saisir le code de l'enfant */}
      {linked && (
        <nav aria-label={tr('Mes enfants')} className="flex flex-wrap items-center justify-center gap-2">
          {enfants.length > 1 && enfants.map((e, i) => <button key={e.code} type="button" aria-pressed={!ajout && e.code === linked} onClick={() => montrer(e.code)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${!ajout && e.code === linked ? 'border-cyan-700 bg-cyan-700 text-white' : 'border-slate-400'}`} dir="auto">{e.name || `${tr('Enfant')} ${i + 1}`}</button>)}
          <button type="button" aria-expanded={ajout} onClick={() => { setAjout((v) => !v); setError('') }} className="min-h-11 px-3 text-sm font-semibold underline">{ajout ? tr('Annuler') : tr('Ajouter un autre enfant')}</button>
        </nav>
      )}
      {(!linked || ajout) && (
        <section className="card card-lux p-6">
          <h2 className="font-display text-lg font-semibold">🔗 {t('parentLinkTitle')}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('parentLinkHelp')}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              value={code}
              onChange={(e) => setCode(normParentCode(e.target.value))}
              aria-label={t('parentCodePlaceholder')}
              onKeyDown={(e) => e.key === 'Enter' && doLink()}
              placeholder={t('parentCodePlaceholder')}
              maxLength={40}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-center font-mono text-lg font-bold uppercase tracking-widest shadow-inner focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <button onClick={doLink} disabled={loading} className="btn-primary text-white disabled:opacity-50" style={{ backgroundColor: accent }}>
              {loading ? '…' : t('parentLinkBtn')}
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-rose-700 dark:text-rose-400">{error}</p>}
          <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">{t('parentForStudents')}</p>
        </section>
      )}

      {/* Tableau de bord de l'enfant relié */}
      {linked && !ajout && (
        <>
          <section className="card card-lux flex items-center gap-4 p-5">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl text-white" style={{ backgroundColor: accent }}>🎓</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-lg font-semibold leading-tight">{child?.name || '—'}</p>
              {child?.track && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{child.track}</p>}
              {child?.last_active && <p className="mt-0.5 text-[11px] text-slate-400">{t('parentLastActive')}{lang === 'fr' ? ' :' : ':'} {relativeTime(child.last_active, lang)}</p>}
            </div>
            <button onClick={() => load(linked)} disabled={loading} aria-label={t('parentRefresh')} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800">↻</button>
          </section>

          {error && <p className="text-center text-sm text-rose-700 dark:text-rose-400">{error}</p>}

          {!child && !error && (
            <div className="card p-5 text-center text-sm text-slate-500 dark:text-slate-400">{loading ? '…' : t('parentNoData')}</div>
          )}

          {child && (
            <>
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <StatTile icon="🔥" label={t('parentStreak')} value={child.streak || 0} sub={child.streak === 1 ? tr('jour de suite') : t('parentDays')} color="#e8590c" />
                <StatTile icon="⭐" label={t('parentLevel')} value={child.level || 0} sub={`${nombre(child.xp || 0, lang)} XP`} color="#c8a24e" />
                <StatTile icon="⏱️" label={t('parentTotalTime')} value={fmtDuration(child.total_time || 0, t)} color="#0e7490" />
                <StatTile icon="🎯" label={t('parentWeeklyGoal')} value={`${child.courses_week || 0}/${child.weekly_goal || 5}`} sub={t('themesCount')} color="#2f9e44" />
                <StatTile icon="🏅" label={t('parentBadges')} value={child.badges || 0} color="#7c3aed" />
                {bacDays != null && bacDays >= 0 && <StatTile icon="📅" label={t('parentBacIn')} value={bacDays} sub={bacDays === 1 ? tr('jour') : t('parentDaysShort')} color="#e11d48" />}
              </section>

              {(() => {
                const syn = parentSynthesis(child, tr)
                const tc = syn.tone === 'good' ? '#059669' : syn.tone === 'warn' ? '#e11d48' : '#0891b2'
                return (
                  <section className="card p-5" style={{ boxShadow: 'inset 0 0 0 1px color-mix(in srgb, ' + tc + ' 35%, transparent)' }}>
                    <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-semibold">🧭 {tr('Synthèse de la semaine')}</h2>
                    <p className="text-sm text-slate-700 dark:text-slate-200">{syn.message}</p>
                    {(syn.strengths.length > 0 || syn.toWork.length > 0) && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {syn.strengths.length > 0 && (
                          <div>
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-400">💪 {tr('Points forts')}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {syn.strengths.map((s, i) => <span key={i} className="chip bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">{s.short} · {s.score || 0}%</span>)}
                            </div>
                          </div>
                        )}
                        {syn.toWork.length > 0 && (
                          <div>
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-400">🎯 {tr('À renforcer')}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {syn.toWork.map((s, i) => <span key={i} className="chip bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">{s.short} · {s.score || 0}%</span>)}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                )
              })()}

              {Array.isArray(child.subjects) && child.subjects.length > 0 && (
                <section className="card space-y-3 p-5">
                  <h2 className="px-1 font-display text-lg font-semibold">📚 {t('parentSubjects')}</h2>
                  {child.subjects.map((s, i) => (
                    <div key={i}>
                      <div className="mb-1 flex items-baseline justify-between gap-2">
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{s.short}</span>
                        <span className="shrink-0 text-xs text-slate-400">{fmtDuration(s.time || 0, t)}</span>
                        <span className="shrink-0 text-xs font-semibold tabular-nums texte-matiere" style={{ '--mc': s.color || accent }}>{s.score || 0}%</span>
                      </div>
                      <ProgressBar value={s.score || 0} color={s.color || accent} />
                      <HolidaySummary value={s.vacances} lang={lang} />
                    </div>
                  ))}
                </section>
              )}
            </>
          )}

          <div className="text-center">
            <button onClick={unlink} className="min-h-11 text-sm font-semibold text-slate-600 hover:text-rose-700 dark:text-slate-300">{t('parentUnlink')}</button>
          </div>
        </>
      )}
      {!isSignedIn() && <p className="text-center"><button type="button" onClick={() => window.dispatchEvent(new CustomEvent('stmg-creer-compte', { detail: { login: true } }))} className="min-h-11 text-sm font-semibold underline">{tr('Je suis élève : me connecter')}</button></p>}
    </div>
  )
}

function HolidaySummary({value,lang}) {
 const summary=cleanVacancesSummary(value),m=(key,values)=>vacancesText(lang,key,values)
 if(!summary)return null
 return <section className="mt-3 space-y-2 border border-slate-400 p-3"><h3 className="font-semibold">{m('title')}</h3><p className="text-sm">{m('progress',summary)}</p><p className="text-sm">{m('initial')} : {summary.initial===null?m('pending'):`${summary.initial} %`} · {m('final')} : {summary.final===null?m('pending'):`${summary.final} %`}</p><p className="text-xs">{m('resultHelp')}</p></section>
}
