import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { useT } from '../i18n.js'
import ClassCodeForm from '../components/ClassCodeForm.jsx'
import { Icon } from '../components/ui.jsx'
import { ensureMember } from '../classroom.js'
import { rangs, medaille, nomPublic } from '../data/rangs.js'
import { submitScore, fetchRanking, fetchLeague, deviceId, normalizeCode, LEADERBOARD_READY } from '../leaderboard.js'

const initialsOf = (name) => {
  const p = String(name || '').trim().split(/\s+/)
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase() || '·'
}

export default function Leaderboard() {
  const { state, derived, setClassCode } = useStore()
  const t = useT()
  const navigate = useNavigate()
  const [view, setView] = useState('class') // 'class' | 'league'
  const [rows, setRows] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | ok | error
  const [league, setLeague] = useState(null)
  const [lstatus, setLstatus] = useState('idle')
  const myId = deviceId()

  const name = `${state.profile?.firstName || ''} ${state.profile?.lastName || ''}`.trim() || 'Élève'
  const nomClassement = nomPublic(state.profile) || 'Élève'
  const photo = state.profile?.photo || ''
  const courses = derived.weeklyCourses
  const classCode = state.classCode
  const estProf = state.account?.role === 'prof'

  const load = useCallback(async () => {
    if (!classCode) return
    setStatus('loading')
    try {
      // Le professeur regarde le classement sans y figurer.
      if (!estProf) { await ensureMember({ classCode, name, photo }); await submitScore({ classCode, name: nomClassement, photo, courses }) }
      const data = await fetchRanking(classCode)
      setRows(data)
      setStatus('ok')
    } catch (e) {
      setStatus(e?.status === 403 ? 'sorti' : 'error')
    }
  }, [classCode, name, nomClassement, photo, courses, estProf])

  useEffect(() => { load() }, [load])

  const loadLeague = useCallback(async () => {
    setLstatus('loading')
    try {
      // On (re)pousse d'abord son score pour apparaître dans la ligue.
      if (classCode && !estProf) { try { await ensureMember({ classCode, name, photo }); await submitScore({ classCode, name: nomClassement, photo, courses }) } catch { /* ignore */ } }
      const data = await fetchLeague()
      setLeague(data)
      setLstatus('ok')
    } catch {
      setLstatus('error')
    }
  }, [classCode, name, nomClassement, photo, courses, estProf])

  useEffect(() => { if (view === 'league' && lstatus === 'idle') loadLeague() }, [view, lstatus, loadLeague])

  const Tabs = () => (
    <div className="flex gap-2">
      <button
        onClick={() => setView('class')}
        className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${view === 'class' ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'}`}
        style={view === 'class' ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}
      >
        🏆 {t('myClass')}
      </button>
      <button
        onClick={() => setView('league')}
        className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${view === 'league' ? 'text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'}`}
        style={view === 'league' ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}
      >
        🏟️ {t('league')}
      </button>
    </div>
  )

  // ===================================================================== LIGUE
  if (view === 'league') {
    const myCode = normalizeCode(classCode)
    return (
      <div className="animate-lux space-y-4">
        <header className="page-hero">
          <p className="kicker">{t('leaderboard')}</p>
          <h1 className="font-display text-3xl font-medium leading-tight">🏟️ {t('league')}</h1>
        </header>
        <Tabs />
        <hr className="rule-gold" />
        <p className="text-xs text-slate-400">{t('leagueHint')}</p>

        {lstatus === 'loading' && !league && (
          <div className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">…</div>
        )}
        {lstatus === 'error' && (
          <div className="card p-6 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">{t('rankOffline')}</p>
            <button onClick={loadLeague} className="btn-ghost mt-3 !min-h-0 !py-2 text-sm">{t('retry')}</button>
          </div>
        )}
        {league && league.length === 0 && (
          <div className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">{t('noClassesYet')}</div>
        )}

        {league && league.length > 0 && (
          <div className="space-y-2">
            {league.map((c, i) => {
              const rang = rangs(league.map((x) => x.total))[i]
              const mine = myCode && c.code === myCode
              return (
                <div
                  key={c.cle || c.code}
                  className={`card flex items-center gap-3 p-3 ${mine ? 'ring-2' : ''}`}
                  style={mine ? { boxShadow: 'inset 0 0 0 2px var(--c-accent)' } : undefined}
                >
                  <span className="w-7 shrink-0 text-center font-display text-lg font-semibold" style={{ color: rang <= 3 && c.total > 0 ? undefined : 'var(--c-accent-texte)' }}>{medaille(rang, c.total)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {c.code}{mine && <span className="ml-1 text-xs font-normal text-slate-400">· {t('myClass')}</span>}
                    </span>
                    <span className="block text-xs text-slate-400">{c.members} {c.members > 1 ? t('membersP') : t('membersS')} · {t('avgPerStudent')} {c.avg}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="font-display text-xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{c.total}</span>
                    <span className="block text-[0.65rem] uppercase tracking-wide text-slate-400">{t('totalCourses')}</span>
                  </span>
                </div>
              )
            })}
          </div>
        )}
        <p className="pt-1 text-center text-xs text-slate-400">{t('leagueNote')}</p>
      </div>
    )
  }

  // ============================================================ MA CLASSE (join)
  if (!classCode) {
    return (
      <div className="animate-lux space-y-4">
        <header className="page-hero">
          <p className="kicker">{t('leaderboard')}</p>
          <h1 className="font-display text-3xl font-medium leading-tight">🏆 {t('weeklyRanking')}</h1>
        </header>
        <Tabs />
        <hr className="rule-gold" />
        <div className="card card-lux p-5">
          <h2 className="font-display text-xl font-semibold">{t('joinClass')}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('classCodeHint')}</p>
          <ClassCodeForm id="lb-code" onJoin={setClassCode} t={t} />
          <p className="mt-3 text-xs text-slate-400">{t('rankPrivacy')}</p>
          {!LEADERBOARD_READY && <p className="mt-2 text-xs text-rose-500">{t('rankOffline')}</p>}
        </div>
      </div>
    )
  }

  // ===================================================== MA CLASSE (classement)
  return (
    <div className="animate-lux space-y-4">
      <header className="page-hero flex items-start justify-between gap-3">
        <div>
          <p className="kicker">{t('classLabel')} · {classCode}</p>
          <h1 className="font-display text-3xl font-medium leading-tight">🏆 {t('weeklyRanking')}</h1>
        </div>
        <button onClick={() => navigate('/classe')} className="shrink-0 text-xs font-semibold text-[#84671b] hover:underline dark:text-[#d9bd77]">{t('leaveClass')}</button>
      </header>
      <Tabs />
      <hr className="rule-gold" />
      <p className="text-xs text-slate-400">{t('weeklyRankHint')}</p>

      {status === 'loading' && !rows && (
        <div className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">…</div>
      )}
      {status === 'error' && (
        <div className="card p-6 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('rankOffline')}</p>
          <button onClick={load} className="btn-ghost mt-3 !min-h-0 !py-2 text-sm">{t('retry')}</button>
        </div>
      )}
      {status === 'sorti' && (
        <div className="card p-6 text-center" role="alert">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('notInClassAnymore')}</p>
          <button onClick={() => navigate('/classe')} className="btn-ghost mt-3 !min-h-0 !py-2 text-sm">{t('joinClass')}</button>
        </div>
      )}
      {rows && rows.length === 0 && (
        <div className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">{t('noOneYet')}</div>
      )}

      {rows && rows.length > 0 && (
        <div className="space-y-2">
          <p className="px-3 text-end text-xs font-semibold text-slate-500 dark:text-slate-400">{t('coursesThisWeek')}</p>
          {rows.map((r, i) => {
            const me = r.device_id === myId
            const rang = rangs(rows.map((x) => x.courses))[i]
            return (
              <div
                key={r.device_id + i}
                className={`card flex items-center gap-3 p-3 ${me ? 'ring-2' : ''}`}
                style={me ? { boxShadow: 'inset 0 0 0 2px var(--c-accent)' } : undefined}
              >
                <span className="w-7 shrink-0 text-center font-display text-lg font-semibold" style={{ color: rang <= 3 && r.courses > 0 ? undefined : 'var(--c-accent-texte)' }}>{medaille(rang, r.courses)}</span>
                <span className="monogram grid h-10 w-10 shrink-0 place-items-center overflow-hidden text-sm">
                  {r.photo ? <img src={r.photo} alt="" className="h-full w-full rounded-full object-cover" /> : initialsOf(r.name)}
                </span>
                <span className="nom-eleve min-w-0 flex-1 font-semibold" dir="auto">
                  {r.name || 'Élève'}{me && <span className="ml-1 text-xs font-normal text-slate-400">· {t('youLabel')}</span>}
                </span>
                <span className="shrink-0 text-right">
                  <span className="font-display text-xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{r.courses}</span>
                  <span className="sr-only"> {t('coursesThisWeek')}</span>
                </span>
              </div>
            )
          })}
          {!estProf && rows.length >= 100 && !rows.some((r) => r.device_id === myId) && (
            <div className="card flex items-center gap-3 p-3" style={{ boxShadow: 'inset 0 0 0 2px var(--c-accent)' }}>
              <span className="w-7 shrink-0 text-center" style={{ color: 'var(--c-accent-texte)' }}>…</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{nomClassement} <span className="text-xs font-normal text-slate-400">· {t('youLabel')}</span></span>
              <span className="shrink-0 font-display text-xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{courses}</span>
            </div>
          )}
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 pt-1 text-xs text-slate-400">
        <Icon.Flame size={13} /> {courses} {t('coursesThisWeek')}
      </p>
    </div>
  )
}
