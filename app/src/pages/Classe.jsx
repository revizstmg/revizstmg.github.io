import { nombre } from '../format.js'
import './Classe.css'
import ClassNavigation from '../components/ClassNavigation.jsx'
import ClassOverview from '../components/ClassOverview.jsx'
import {classMessages} from '../i18n/classes.js'
import {cleanClassName} from '../data/classIdentity.js'
import { queueQuizResult, flushQuizResults, pendingQuizResults } from '../quizOutbox.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { usePublicText, useT } from '../i18n.js'
import { subjectsForProf } from '../data/tracks.js'
import { matieresClasse, moyenneEleve, moyenneMatiere, matieresTravaillees, nbCommences, moyenne, aRelancer } from '../data/suiviClasse.js'
import Qcm from '../games/Qcm.jsx'
import { dayKey } from '../data/srs.js'
import LiveSection from '../components/LiveMode.jsx'
import {
  CLASSROOM_READY, deviceId, normalizeCode, todayKey, daysBetween, fetchActiveLive,
  upsertMember, fetchMembers, fetchStudentClasses, leaveStudentClass,
  fetchGroups, createGroup, deleteGroup, setMemberGroup,
  fetchMeta, upsertMeta,
  fetchWall, fetchWallAvant, postWall, answerWall, resolveWall, deleteWall, reactWall,
  createQuiz, updateQuiz, fetchMyQuizResults, deleteTeacherClass, fetchQuizzes, approveQuiz, assignQuiz, deleteQuiz, submitQuizResult, fetchQuizResults, validQuestion,
  fetchDuels, createDuel, acceptDuel, deleteDuel, fetchLeague,
  createTeacherClass, fetchTeacherClasses, renameTeacherClass, fetchClassByCode, banStudent, isBanned, fetchBans, unbanStudent, lireCodeClasse,
} from '../classroom.js'
import { getSession, upsertProfile } from '../auth.js'
import ClassCodeForm from '../components/ClassCodeForm.jsx'
import { problemeMessage, noterMessage, oublierMessage } from '../formulaires.js'
import { uuid } from '../uuid.js'
import { rangs, medaille } from '../data/rangs.js'
import { readSessionDraft, writeSessionDraft } from '../data/sessionDraft.js'
import { cleanCopy } from '../presentation/style.js'
import TexteLie from '../components/TexteLie.jsx'
import { envoyerSignalement } from '../components/SignalerErreur.jsx'

const initialsOf = (name) => {
  const p = String(name || '').trim().split(/\s+/)
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase() || '·'
}
const useM = () => { const { state: { lang } } = useStore(); return classMessages[lang] || classMessages.fr }
const tropDEnvois = (e) => e?.status === 400 && /patiente|trop d/i.test(e.message || '')
// Message de la base quand il est écrit pour l'élève (« Trop d'envois… patiente un peu »), sinon un texte clair selon le cas.
const messageErreur = (e, t) => (e?.status === 403 ? t('notInClassAnymore') : tropDEnvois(e) ? t('msgTooFast') : t('actionFailed'))
const quandLe = (v, lang) => { const d = v && new Date(v); return d && Number.isFinite(+d) ? d.toLocaleString(lang || 'fr', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '' }
const echeance = (d, lang) => `${d.toLocaleDateString(lang || 'fr')}, ${d.toLocaleTimeString(lang || 'fr', { hour: '2-digit', minute: '2-digit' })}`
const GROUP_COLORS = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#e67e22', '#16a085', '#d81b60', '#f1c40f']
const GROUP_EMOJIS = ['🦁', '🦅', '🐺', '🐉', '🦊', '🐢', '🦈', '⚡', '🔥', '⭐', '🚀', '🏆']

const Loading = () => <div className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">…</div>
function ErrorBox({ t, onRetry }) {
  return (
    <div className="card p-6 text-center">
      <p className="text-sm text-slate-500 dark:text-slate-400">{t('loadFailed')}</p>
      <button onClick={onRetry} className="btn-ghost mt-3 !min-h-0 !py-2 text-sm">{t('retry')}</button>
    </div>
  )
}
const Empty = ({ children }) => <div className="card p-6 text-center text-sm text-slate-500 dark:text-slate-400">{children}</div>

// ===========================================================================
const ONGLETS = ['overview', 'rank', 'goal', 'quiz', 'wall', 'members']

export default function Classe() {
  const { state, derived, setClassCode, setCustomTheme, setTeacherClasses, addTeacherClass } = useStore()
  const t = useT()
  const m = classMessages[state.lang] || classMessages.fr
  const classCode = state.classCode
  const role = state.account?.role || 'eleve'
  const accountId = state.account?.id
  const myName = `${state.profile?.firstName || ''} ${state.profile?.lastName || ''}`.trim() || t('roleStudent')
  const photo = state.profile?.photo || ''
  const teacherClasses = state.teacherClasses || []
  // ?vue=suivi ou ?vue=quiz (liens de l'accueil professeur) ouvrent directement la bonne section.
  const [tab, setTab] = useState(() => { try { const vue = new URLSearchParams(window.location.hash.split('?')[1] || '').get('vue'); return ['suivi', 'groupes', 'reglages'].includes(vue) ? 'prof' : ONGLETS.includes(vue) ? vue : 'overview' } catch { return 'overview' } })
  const [profSection,setProfSection]=useState(() => ({ groupes: 'groups', reglages: 'settings' })[new URLSearchParams(window.location.hash.split('?')[1] || '').get('vue')] || 'board')
  const [identity,setIdentity]=useState(null)
  const [quizCreate,setQuizCreate]=useState(false)
  const [overviewVersion,setOverviewVersion]=useState(0)
  const sectionHeading=useRef(null)
  const activeClass=useRef(classCode)
  activeClass.current=classCode
  const [meta, setMeta] = useState(null)
  const [metaError,setMetaError]=useState(false)
  const [live, setLive] = useState(null)
  const [jumpLive, setJumpLive] = useState(0)
  const [creating, setCreating] = useState(false)
  const [loadingClasses, setLoadingClasses] = useState(role === 'prof')
  const [studentClasses, setStudentClasses] = useState([])
  const [joining, setJoining] = useState(() => { try { const c = new URLSearchParams(window.location.hash.split('?')[1] || '').get('code'); return role !== 'prof' && !!classCode && !!c && lireCodeClasse(c) !== classCode } catch { return false } }) // lien d'invitation vers une autre classe
  const [classError, setClassError] = useState('')
  const [leaving, setLeaving] = useState(false)
  const [listeEnPanne, setListeEnPanne] = useState(false)
  const [essaiListe, setEssaiListe] = useState(0)
  const [exclu, setExclu] = useState('')
  const memberWrite = useRef(Promise.resolve())
  const activeAccount = useRef(accountId)
  activeAccount.current = accountId
  const premierRendu = useRef(true)
  useEffect(() => {
    // Au premier rendu, l'onglet vient de l'adresse (?vue=suivi|quiz) : on ne le remet pas sur « Vue d'ensemble ».
    const initial = premierRendu.current; premierRendu.current = false
    setStudentClasses([]);if (!initial) { setJoining(false); setTab('overview') };setCreating(false);setLeaving(false);setClassError('');setMetaError(false)
  }, [accountId])
  const sameAccount = () => activeAccount.current === accountId && getSession()?.user?.id === accountId
  const join = (code) => {
    setExclu('')
    setStudentClasses((list) => list.some((c) => c.code === code) ? list : [...list, { code, label: code }])
    setClassCode(code); setJoining(false); setTab('overview')
  }
  // Le code actif de l'élève suit son compte : sans cela, un rechargement ramenait l'ancienne classe.
  const switchClass = (code) => { setExclu(''); setClassCode(code); setTab('overview'); setJoining(false); if (role !== 'prof') upsertProfile({ class_code: code }).catch(() => {}) }
  const leave = async () => {
    if (leaving) return
    setLeaving(true); setClassError(''); setExclu('')
    try {
      // Attendre l'instantané en cours pour ne pas réinscrire l'élève après le DELETE.
      await memberWrite.current.catch(() => {})
      if (!sameAccount()) return
      await leaveStudentClass(classCode, accountId)
      if (!sameAccount()) return
      const list = studentClasses.filter((c) => c.code !== classCode)
      setStudentClasses(list)
      const next = list[0]?.code || ''
      setClassCode(next)
      await upsertProfile({ class_code: next || null })
    } catch { if (sameAccount()) setClassError(t('classActionFailed')) }
    finally { if (sameAccount()) setLeaving(false) }
  }

  // Le serveur conserve toutes les classes, le profil seulement le code actif.
  useEffect(() => {
    let alive = true
    setClassError('')
    if (role !== 'prof' || !accountId) return
    setLoadingClasses(true); setListeEnPanne(false)
    fetchTeacherClasses(accountId).then((rows) => {
      if (!alive) return
      const list = rows.map((c) => ({ code: c.code, label: c.label }))
      setTeacherClasses(list)
      if (!list.some((c) => c.code === classCode)) setClassCode(list[0]?.code || '')
    }).catch(() => { if (alive) { setClassError(t('classActionFailed')); setListeEnPanne(true) } })
      .finally(() => { if (alive) setLoadingClasses(false) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, accountId, essaiListe])

  // La restauration du profil peut arriver après la liste serveur et remettre
  // un ancien code actif (ou aucun). Elle ne doit pas masquer les autres classes.
  useEffect(() => {
    if (role === 'prof' && !loadingClasses && teacherClasses.length && !teacherClasses.some((c) => c.code === classCode)) {
      setClassCode(teacherClasses[0].code)
    }
  }, [role, loadingClasses, teacherClasses, classCode, setClassCode])

  // Nom affiché de la classe, tenu à jour pour les vérifications lancées plus tôt.
  const nomClasse = useRef('')
  nomClasse.current = identity?.label || studentClasses.find((c) => c.code === classCode)?.label || classCode
  const sortir = (raison) => {
    const nom = nomClasse.current
    setStudentClasses((list) => list.filter((c) => c.code !== classCode)); setClassCode('')
    setExclu({ raison, nom })
    upsertProfile({ class_code: null }).catch(() => {})
  }
  // Élève : si le prof l'a exclu, on le retire de la classe.
  useEffect(() => {
    if (role === 'prof' || !classCode) return
    let alive = true
    // Vérifié à l'ouverture, puis à chaque retour sur la page : l'élève exclu pendant sa visite est prévenu.
    const verifier = () => { if (document.visibilityState !== 'hidden') isBanned(classCode).then((banned) => { if (alive && banned) sortir('removedFromClass') }).catch(() => {}) }
    verifier()
    const id = setInterval(verifier, 60000)
    document.addEventListener('visibilitychange', verifier)
    return () => { alive = false; clearInterval(id); document.removeEventListener('visibilitychange', verifier) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, classCode])

  const createClass = async (chosenName = '') => {
    if (!accountId || creating || loadingClasses) return
    setCreating(true); setClassError('')
    try {
      const pris = new Set(teacherClasses.map((c) => c.label))
      let n = 1
      while (pris.has(`${t('classWord')} ${n}`)) n++
      const c = await createTeacherClass({ ownerId: accountId, ownerName: myName, label: chosenName.trim() ? cleanClassName(chosenName) : `${t('classWord')} ${n}`, subject: '' })
      if (!sameAccount()) return
      if (c?.code) { addTeacherClass({ code: c.code, label: c.label || `${t('classWord')} ${n}` }); setTab('overview') }
    } catch(error) { if (sameAccount()) setClassError(error.message==='CLASS_NAME_INVALID'?m.invalidName:tropDEnvois(error)?m.classLimit:t('classActionFailed')) } finally { if (sameAccount()) setCreating(false) }
  }

  const supprimerClasse = async () => {
    const code = classCode
    await deleteTeacherClass({ classCode: code, ownerId: accountId })
    if (!sameAccount()) return
    const reste = teacherClasses.filter((c) => c.code !== code)
    setTeacherClasses(reste); setClassCode(reste[0]?.code || ''); setTab('overview')
  }
  const renameClass=async label=>{
    const code=classCode
    const row=await renameTeacherClass({classCode:code,ownerId:accountId,label})
    if(!sameAccount() || activeClass.current!==code)return false
    setTeacherClasses(teacherClasses.map(c=>c.code===code?{...c,label:row.label}:c))
    setIdentity(current=>({...current,...row}))
    return true
  }
  useEffect(()=>{
    let alive=true;setIdentity(null)
    if(classCode)fetchClassByCode(classCode).then(row=>{if(alive)setIdentity(row)}).catch(()=>{})
    return()=>{alive=false}
  },[classCode,accountId])
  // L'onglet ouvert est gardé dans l'adresse : recharger la page ne ramène pas à la vue d'ensemble.
  useEffect(() => {
    const [chemin] = window.location.hash.split('?')
    if (chemin !== '#/classe') return
    window.history.replaceState(window.history.state, '', `${chemin}${tab === 'overview' ? '' : `?vue=${tab === 'prof' ? ({ groups: 'groupes', settings: 'reglages' })[profSection] || 'suivi' : tab}`}`)
  }, [tab, profSection])
  const selectTab=(id,action)=>{setJumpLive(0);if(id===tab&&!action)return;if(id==='prof')setProfSection(['groups','settings'].includes(action)?action:'board');setQuizCreate(action==='create'&&role==='prof');setTab(id);requestAnimationFrame(()=>sectionHeading.current?.focus())}

  // Instantané du membre (pour classements, podium, heatmap, groupes).
  const subjectsKey = JSON.stringify(derived.bySubject)
  const [essaiFiche, setEssaiFiche] = useState(0)
  useEffect(() => {
    const relancer = () => setEssaiFiche((n) => n + 1)
    window.addEventListener('online', relancer)
    return () => window.removeEventListener('online', relancer)
  }, [])
  useEffect(() => {
    if (!classCode || leaving) return
    let alive = true
    memberWrite.current = upsertMember({
      classCode, name: myName, photo, role,
      xp: state.xp, streak: state.streak.count, coursesWeek: derived.weeklyCourses,
      subjects: derived.bySubject,
    })
    memberWrite.current.then(async (inscrit) => {
      // Sorti de cette classe depuis un autre appareil : on ne le réinscrit pas.
      if (role !== 'prof' && inscrit === false) { const exclue = await isBanned(classCode).catch(() => false); if (alive) sortir(exclue ? 'removedFromClass' : 'notInClassAnymore'); return }
      if (role !== 'prof' && accountId) {
        const list = await fetchStudentClasses(accountId)
        if (alive && list.length) setStudentClasses(list)
      }
      if (alive && essaiFiche) setClassError('')
    }).catch(() => { if (alive) setClassError(t('classActionFailed')) })
    return () => { alive = false }
  }, [classCode, accountId, leaving, myName, photo, role, state.xp, state.streak.count, derived.weeklyCourses, subjectsKey, essaiFiche])

  useEffect(() => {
    if (role === 'prof' || !accountId || classCode || joining) return
    let alive = true
    fetchStudentClasses(accountId).then((list) => {
      if (!alive) return
      setStudentClasses(list)
      // Le profil garde aussi ce code : sinon un rechargement ramène l'élève sans classe.
      if (list.length) { setClassCode(list[0].code); upsertProfile({ class_code: list[0].code }).catch(() => {}) }
    }).catch(() => { if (alive) setClassError(t('classActionFailed')) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, accountId, classCode, joining, setClassCode])

  const loadMeta = useCallback(() => {
    if (!classCode) return
    return fetchMeta(classCode)
  }, [classCode])
  useEffect(() => {
    let alive = true
    setMeta(null); setLive(null);setMetaError(false)
    loadMeta()?.then((data) => { if (alive) setMeta(data || {}) }).catch(() => {if(alive)setMetaError(true)})
    return () => { alive = false }
  }, [loadMeta])
  const reloadMeta = () => {const code=classCode;setMetaError(false);return loadMeta()?.then(data=>{if(activeClass.current===code&&activeAccount.current===accountId)setMeta(data || {})}).catch(()=>{if(activeClass.current===code&&activeAccount.current===accountId)setMetaError(true)})}

  const refreshClass=()=>{
    const code=classCode;reloadMeta();setOverviewVersion(n=>n+1);setEssaiFiche(n=>n+1)
    fetchClassByCode(code).then(row=>{if(activeClass.current===code&&activeAccount.current===accountId){if(!row&&role!=='prof'){sortir('notInClassAnymore');return}setIdentity(row);if(row?.label){setStudentClasses(list=>list.map(c=>c.code===code?{...c,label:row.label}:c));if(role==='prof')setTeacherClasses(teacherClasses.map(c=>c.code===code?{...c,label:row.label}:c))}}}).catch(()=>{if(activeClass.current===code&&activeAccount.current===accountId)setClassError(m.partial)})
  }

  // Sonde d'une session « Direct » en cours pour afficher une bannière.
  useEffect(() => {
    if (!classCode) return
    let alive = true
    // Onglet masqué ou hors ligne : pas de requête (batterie, données, serveur).
    const poll = () => (document.hidden || navigator.onLine === false ? Promise.resolve() : fetchActiveLive(classCode)).then((s) => { if (alive) setLive(s && s.phase !== 'ended' ? s : null) }).catch(() => {})
    poll()
    const iv = setInterval(poll, 6000)
    return () => { alive = false; clearInterval(iv) }
  }, [classCode])

  // Affiché aussi quand l'élève est passé à une autre de ses classes, avec le nom de celle qu'il a perdue.
  const avisExclu = exclu && <p role="alert" className="class-alert mb-3"><strong dir="auto">{exclu.nom}</strong> : {t(exclu.raison)}</p>
  if (loadingClasses && role === 'prof') return <Loading />
  if (!classCode) {
    if (role === 'prof' && listeEnPanne) return <ErrorBox t={t} onRetry={() => setEssaiListe((n) => n + 1)} />
    return <>{avisExclu}{classError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">{classError}</p>}{role === 'prof'
      ? <TeacherStart key={accountId || 'trial'} creating={creating} onCreate={createClass} t={t} m={m} />
      : <JoinForm key={accountId || 'trial'} onJoin={join} t={t} />}</>
  }

  const blason = identity?.label || teacherClasses.find(c=>c.code===classCode)?.label || meta?.blason_name
  const intro=role==='prof'?m.teacherIntro:m.studentIntro
  const TABS = [
    {id:'overview',label:m.overview,icon:'◈'},
    { id: 'rank', label: t('tabRanking'), icon: '🏆' },
    { id: 'goal', label: t('tabGoal'), icon: '🎯' },
    { id: 'quiz', label: m.work, icon: '📝' },
    { id: 'wall', label: m.discussions, icon: '💬' },
    { id: 'members', label: t('tabMembers'), icon: '👥' },
    ...(role === 'prof' ? [{ id: 'prof', label: m.follow, icon: '🧑‍🏫' }] : []),
  ]

  return (
    <div className="class-studio animate-lux space-y-4">
      <header className="class-hero page-hero no-print flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="kicker">{t('classSpace')}</p>
          <h1 className="flex items-center gap-2 font-display text-3xl font-medium leading-tight">
            <span aria-hidden>{meta?.blason_emoji || '👥'}</span>
            <span className="class-title" translate="no">{blason || classCode}</span>
          </h1>
          <p className="class-hero-intro">{intro}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {blason ? `${classCode} · ` : ''}{role === 'prof' ? `🧑‍🏫 ${t('roleTeacher')} · ${t('shareCodeHint')}` : `🎓 ${t('roleStudent')}`}
          </p>
        </div>
        {role !== 'prof' && <button disabled={leaving} onClick={() => setJoining(true)} className="shrink-0 text-xs font-semibold text-[#84671b] hover:underline dark:text-[#d9bd77]">{t('leaveClass')}</button>}
      </header>

      {avisExclu}
      {classError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-400">{classError}</p>}
      {role !== 'prof' && <details className="class-membership card space-y-3 p-4" open={joining||undefined}><summary className="font-semibold">{m.classes}</summary>
        <div className="flex flex-wrap gap-2"><label className="class-select-label">{m.activeClass}<select aria-label={m.activeClass} value={classCode} disabled={leaving} onChange={e=>switchClass(e.target.value)}>{studentClasses.map(c=><option key={c.code} value={c.code}>{c.label}</option>)}</select></label></div>
        <button disabled={leaving} className="btn-ghost w-full text-sm" onClick={() => setJoining((v) => !v)}>{t(joining ? 'cancel' : 'joinAnotherClass')}</button>
        <button disabled={leaving} onClick={leave} className="btn-ghost w-full text-sm">{t('leaveCurrentClass')}</button>
        {joining && <ClassCodeForm id="classe-code-ajout" onJoin={join} t={t} />}
      </details>}
      {role === 'prof' && (
        <TeacherBar key={'teacher-bar:'+accountId+':'+classCode} m={m} onRename={renameClass} classes={teacherClasses} active={classCode} onSwitch={switchClass} onCreate={createClass} creating={creating} t={t} />
      )}

      {metaError&&<div className="class-alert" role="alert"><p>{m.partial}</p><button type="button" className="btn-ghost" onClick={reloadMeta}>{t('retry')}</button></div>}
      {meta?.announcement && (
        <div className="card border-l-4 p-3.5" style={{ borderColor: 'var(--c-accent)', background: 'color-mix(in srgb, var(--c-accent) 8%, transparent)' }}>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--c-accent-texte)' }}>📣 {t('announcement')}{meta.announcement_by ? ` · ${meta.announcement_by}` : ''}{meta.announcement_at ? ` · ${quandLe(meta.announcement_at, state.lang)}` : ''}</p>
          <TexteLie texte={meta.announcement} className="mt-0.5 text-sm" />
        </div>
      )}

      {live && (
        <button onClick={() => { setTab('quiz'); setJumpLive((n) => n + 1) }} className="flex w-full items-center gap-3 rounded-2xl p-3.5 text-left text-white shadow-md" style={{ backgroundColor: '#c8102e' }}>
          <span className="text-xl">🔴</span>
          <span className="min-w-0 flex-1"><span className="block font-display font-semibold">{t('liveNow')}</span><span className="block truncate text-xs opacity-90">{live.title || t('liveMode')} · {t('tapToJoin')}</span></span>
          <span aria-hidden>›</span>
        </button>
      )}

      <hr className="rule-gold" />

      <ClassNavigation key={'class-nav:'+accountId+':'+classCode} tabs={TABS} tab={tab} profSection={profSection} role={role} className={blason || classCode} m={m} t={t} onSelect={selectTab}/>
      <div className="class-section-heading no-print"><h2 ref={sectionHeading} tabIndex={-1} className="class-section-title font-display">{TABS.find(tb=>tb.id===tab)?.label}</h2>{tab==='overview'&&<button type="button" className="btn-ghost" onClick={refreshClass}>{m.refresh}</button>}</div>
      <div key={'class-content:'+accountId+':'+classCode}>
      {tab==='overview'&&<ClassOverview refreshKey={overviewVersion} lang={state.lang} classCode={classCode} accountId={accountId} role={role} m={m} t={t} onSelect={selectTab}/>}
      {tab === 'rank' && <RankTab classCode={classCode} track={state.track} t={t} />}
      {tab === 'goal' && <GoalTab classCode={classCode} meta={meta} state={state} derived={derived} setCustomTheme={setCustomTheme} t={t} />}
      {tab === 'quiz' && <QuizTab key={classCode+':'+quizCreate} createInitially={quizCreate} classCode={classCode} role={role} name={myName} photo={photo} accountId={state.account?.id} jumpLive={jumpLive} liveId={live?.id} t={t} />}
      {tab === 'wall' && <WallTab classCode={classCode} role={role} name={myName} track={state.track} t={t} />}
      {tab === 'members' && <MembersTab classCode={classCode} track={state.track} t={t} />}
      {tab === 'prof' && role === 'prof' && <ProfTab sub={profSection} setSub={setProfSection} classCode={classCode} name={myName} track={state.track} meta={meta} reloadMeta={reloadMeta} t={t} onDeleteClass={supprimerClasse} label={blason || classCode} />}
      </div>
    </div>
  )
}

// ----- Rejoindre une classe (onglet code) ----------------------------------
function JoinForm({ onJoin, t }) {
  return (
    <div className="class-studio animate-lux space-y-4">
      <header className="class-hero page-hero">
        <p className="kicker">{t('classSpace')}</p>
        <h1 className="font-display text-3xl font-medium leading-tight">👥 {t('joinClass')}</h1>
      </header>
      <hr className="rule-gold" />
      <div className="card card-lux p-5">
        <h2 className="font-display text-xl font-semibold">{t('enterClassCode')}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('classCodeHint')}</p>
        <ClassCodeForm id="classe-code" onJoin={onJoin} t={t} />
        <p className="mt-3 text-xs text-slate-400">{t('classJoinPrivacy')}</p>
        {!CLASSROOM_READY && <p className="mt-2 text-xs text-rose-700 dark:text-rose-400">{t('actionFailed')}</p>}
      </div>
    </div>
  )
}

// ----- Barre professeur : classes, code (visible, non modifiable), création -
function TeacherBar({classes,active,onSwitch,onCreate,onRename,creating,t,m}) {
 const [copied,setCopied]=useState(false),[copyError,setCopyError]=useState(false)
 const [showCreate,setShowCreate]=useState(false),[editing,setEditing]=useState(false)
 const [draft,setDraft]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('')
 const alive=useRef(true)
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 const cur=classes.find(c=>c.code===active)
 const copy=async(quoi='code')=>{
  const texte=quoi==='lien'?`${window.location.origin}${window.location.pathname}#/classe?code=${active}`:active
  try {if(!navigator.clipboard?.writeText)throw new Error('clipboard');await navigator.clipboard.writeText(texte);if(alive.current){setCopied(quoi);setCopyError(false)}}
  catch {if(alive.current){setCopied(false);setCopyError(true)}}
 }
 const rename=async e=>{
  e.preventDefault();if(busy)return
  setError('');setMessage('');setBusy(true)
  try {const label=cleanClassName(draft);const saved=await onRename(label);if(alive.current&&saved){setEditing(false);setMessage(m.nameSaved)}}
  catch(err){if(alive.current)setError(err.message==='CLASS_NAME_INVALID'?m.invalidName:m.saveFailed)}
  finally {if(alive.current)setBusy(false)}
 }
 return <section className="class-access-card card no-print">
  <div className="class-access-top">
   <label className="class-select-label">{m.activeClass}<select aria-label={m.activeClass} value={active} disabled={busy||creating} onChange={e=>onSwitch(e.target.value)}>{classes.map(c=><option key={c.code} value={c.code}>{c.label || c.code}</option>)}</select></label>
   <div className="class-access-actions"><button type="button" className="btn-ghost" disabled={busy||creating} onClick={()=>{setDraft(cur?.label || '');setEditing(v=>!v);setError('');setMessage('')}}>{m.rename}</button><button type="button" className="btn-ghost" disabled={busy||creating} onClick={()=>setShowCreate(v=>!v)}>{t('createNewClass')}</button></div>
  </div>
  {message&&<p role="status" className="class-notice">{message}</p>}
  {editing&&<form className="class-name-form" onSubmit={rename}><label htmlFor="class-rename">{m.name}</label><input id="class-rename" value={draft} maxLength={60} disabled={busy} onChange={e=>setDraft(e.target.value)} aria-describedby="class-name-hint"/><p id="class-name-hint">{m.nameHint}</p>{error&&<p className="class-alert" role="alert">{error}</p>}<div><button type="submit" className="class-primary" disabled={busy}>{busy?t('pleaseWait'):t('save')}</button><button type="button" className="btn-ghost" disabled={busy} onClick={()=>setEditing(false)}>{t('cancel')}</button></div></form>}
  {showCreate&&<ClassCreateForm creating={creating} onCreate={onCreate} t={t} m={m}/>}
  <div className="class-invite"><div><p className="class-kicker">{t('classCodeField')}</p><strong translate="no">{active}</strong><p>{m.shareHelp}</p></div><div className="flex flex-wrap gap-2"><button type="button" className="btn-ghost" onClick={()=>copy()}>{copied==='code'?'✓ '+t('copied'):t('copy')}</button><button type="button" className="btn-ghost" onClick={()=>copy('lien')}>{copied==='lien'?'✓ '+t('copied'):t('copyInviteLink')}</button></div></div>
  {copyError&&<p role="alert" className="class-alert">{m.copyFailed}</p>}
 </section>
}
function ClassCreateForm({creating,onCreate,t,m}) {
 const [name,setName]=useState(''),[error,setError]=useState('')
 const submit=e=>{e.preventDefault();if(creating)return;try{if(name.trim())cleanClassName(name);setError('');onCreate(name)}catch{setError(m.invalidName)}}
 return <form className="class-name-form" onSubmit={submit}><label htmlFor="class-new-name">{m.name}</label><input id="class-new-name" value={name} onChange={e=>setName(e.target.value)} maxLength={60} placeholder={m.example} disabled={creating} aria-describedby="class-new-help"/><p id="class-new-help">{m.nameHint}</p>{error&&<p className="class-alert" role="alert">{error}</p>}<button type="submit" className="class-primary" disabled={creating}>{creating?t('pleaseWait'):t('generateClassCode')}</button></form>
}
function TeacherStart({creating,onCreate,t,m}) {
 return <div className="class-studio animate-lux space-y-4"><header className="class-hero page-hero"><p className="kicker">{t('classSpace')}</p><h1 className="font-display">{m.createTitle}</h1><p>{m.teacherIntro}</p></header><section className="class-start card"><p className="class-kicker">01 · {t('createFirstClass')}</p><h2 className="font-display">{m.create}</h2><ClassCreateForm creating={creating} onCreate={onCreate} t={t} m={m}/></section></div>
}

// ----- Onglet Classement ----------------------------------------------------
function RankTab({ classCode, track, t }) {
  const myId = deviceId()
  const [seg, setSeg] = useState('week') // week | xp | subjects | groups | league
  const [members, setMembers] = useState(null)
  const [groups, setGroups] = useState([])
  const [league, setLeague] = useState(null)
  const [status, setStatus] = useState('loading')

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const [m, g] = await Promise.all([fetchMembers(classCode), fetchGroups(classCode)])
      setMembers(m); setGroups(g)
      if (seg === 'league') setLeague(await fetchLeague(classCode))
      setStatus('ok')
    } catch { setStatus('error') }
  }, [classCode, seg])
  useEffect(() => { load() }, [load])

  const SEGS = [
    { id: 'week', label: t('segWeek') }, { id: 'xp', label: t('segXp') },
    { id: 'subjects', label: t('segSubjects') }, { id: 'groups', label: t('segGroups') },
    { id: 'league', label: t('segLeague') },
  ]
  const students = (members || []).filter((m) => m.role !== 'prof')
  const trackSubjects = matieresClasse(students, track)

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto text-xs">
        {SEGS.map((s) => (
          <button key={s.id} onClick={() => setSeg(s.id)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 font-semibold transition ${seg === s.id ? 'text-white' : 'text-slate-500 ring-1 ring-slate-200 dark:text-slate-400 dark:ring-slate-700'}`}
            style={seg === s.id ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}>{s.label}</button>
        ))}
      </div>

      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={load} />}

      {status === 'ok' && seg === 'week' && (
        <RankList rows={[...students].sort((a, b) => b.courses_week - a.courses_week)} myId={myId} t={t}
          value={(r) => r.courses_week} unit={t('coursesThisWeek')} empty={t('noOneYet')} />
      )}
      {status === 'ok' && seg === 'xp' && (
        <RankList rows={[...students].sort((a, b) => b.xp - a.xp)} myId={myId} t={t}
          value={(r) => r.xp} unit="XP" empty={t('noOneYet')} />
      )}
      {status === 'ok' && seg === 'subjects' && (
        <div className="space-y-2">
          <p className="text-xs text-slate-400">{t('podiumHint')}</p>
          {trackSubjects.map((s) => {
            const best = students.map((m) => ({ m, v: Number(m.subjects?.[s.id] || 0) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)[0]
            return (
              <div key={s.id} className="card flex items-center gap-3 p-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg" style={{ backgroundColor: s.color + '18', boxShadow: `inset 0 0 0 1px ${s.color}44` }}>{s.icon}</span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold leading-tight">{s.name}</span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{best ? `🥇 ${best.m.name || t('roleStudent')}` : t('podiumNobody')}</span>
                </span>
                {best && <span className="shrink-0 font-display text-lg font-semibold texte-matiere" style={{ '--mc': s.color }}>{best.v}%</span>}
              </div>
            )
          })}
        </div>
      )}
      {status === 'ok' && seg === 'groups' && (
        <GroupStandings groups={groups} students={students} t={t} />
      )}
      {status === 'ok' && seg === 'league' && (
        league && league.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-slate-400">{t('leagueClassHint')}</p>
            {league.map((c, i) => {
              const me = c.class_code === normalizeCode(classCode)
              const rang = rangs(league.map((x) => x.total))[i]
              return (
                <div key={`${c.class_code}-${i}`} className="card flex items-center gap-3 p-3" style={me ? { boxShadow: 'inset 0 0 0 2px var(--c-accent)' } : undefined}>
                  <span className="w-7 shrink-0 text-center font-display text-lg font-semibold" style={{ color: rang <= 3 && c.total > 0 ? undefined : 'var(--c-accent-texte)' }}>{medaille(rang, c.total)}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{c.label || c.class_code}{me && <span className="ml-1 text-xs font-normal text-slate-400">· {t('yourClassLabel')}</span>}</span>
                  <span className="shrink-0 text-right"><span className="font-display text-xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{c.total}</span><span className="block text-[0.65rem] uppercase tracking-wide text-slate-400">{c.members} {t('membersCount')}</span></span>
                </div>
              )
            })}
          </div>
        ) : <Empty>{t('leagueEmpty')}</Empty>
      )}
    </div>
  )
}

function RankList({ rows, myId, value, unit, empty, t }) {
  const { state } = useStore()
  if (!rows.length) return <Empty>{empty}</Empty>
  const places = rangs(rows.map(value))
  return <>
    <p className="px-3 text-end text-xs font-semibold text-slate-500 dark:text-slate-400">{unit}</p>
    {rows.map((r, i) => {
    const me = r.device_id === myId
    const rang = places[i]
    return (
      <div key={r.device_id} className="card flex items-center gap-3 p-3" style={me ? { boxShadow: 'inset 0 0 0 2px var(--c-accent)' } : undefined}>
        <span className="w-7 shrink-0 text-center font-display text-lg font-semibold" style={{ color: rang <= 3 && value(r) > 0 ? undefined : 'var(--c-accent-texte)' }}>{medaille(rang, value(r))}</span>
        <span className="monogram grid h-10 w-10 shrink-0 place-items-center overflow-hidden text-sm">
          {r.photo ? <img src={r.photo} alt="" className="h-full w-full rounded-full object-cover" /> : initialsOf(r.name)}
        </span>
        <span className="nom-eleve min-w-0 flex-1 font-semibold" dir="auto">{r.name || t('roleStudent')}{me && <span className="ml-1 text-xs font-normal text-slate-400">· {t('youLabel')}</span>}</span>
        <span className="shrink-0 text-right"><span className="font-display text-xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{typeof value(r) === 'number' ? nombre(value(r), state.lang) : value(r)}</span><span className="sr-only"> {unit}</span></span>
      </div>
    )
    })}
  </>
}

function GroupStandings({ groups, students, t }) {
  if (!groups.length) return <Empty>{t('noGroupYet')}</Empty>
  const rows = groups.map((g) => {
    const mem = students.filter((m) => m.group_id === g.id)
    return { g, total: mem.reduce((a, m) => a + (m.courses_week || 0), 0), count: mem.length }
  }).sort((a, b) => b.total - a.total || b.count - a.count)
  const unassigned = students.filter((m) => !m.group_id).length
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-400">{t('groupsHint')}</p>
      {rows.map((r, i) => { const rang = rangs(rows.map((x) => x.total))[i]; return (
        <div key={r.g.id} className="card flex items-center gap-3 p-3.5" style={{ boxShadow: `inset 0 0 0 1px ${(r.g.color || '#999')}55` }}>
          <span className="w-7 shrink-0 text-center font-display text-lg font-semibold" style={{ color: rang <= 3 && r.total > 0 ? undefined : 'var(--c-accent-texte)' }}>{medaille(rang, r.total)}</span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-xl" style={{ backgroundColor: (r.g.color || '#999') + '22' }}>{r.g.emoji || '🏳️'}</span>
          <span className="min-w-0 flex-1"><span className="nom-eleve font-display font-semibold texte-groupe" style={{ '--mc': r.g.color || undefined }}>{r.g.name || t('groupUnnamed')}</span><span className="block text-xs text-slate-400">{r.count} {t('membersCount')}</span></span>
          <span className="shrink-0 text-right"><span className="font-display text-xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{r.total}</span><span className="block text-[0.65rem] uppercase tracking-wide text-slate-400">{t('coursesThisWeek')}</span></span>
        </div>
      ) })}
      {unassigned > 0 && <p className="pt-1 text-center text-xs text-slate-400">{unassigned} {t('withoutGroup')}</p>}
    </div>
  )
}

// ----- Onglet Objectif ------------------------------------------------------
function GoalTab({ classCode, meta, state, derived, setCustomTheme, t }) {
  const [members, setMembers] = useState(null)
  const [status, setStatus] = useState('loading')
  const load = useCallback(async () => {
    setStatus('loading')
    try { setMembers(await fetchMembers(classCode)); setStatus('ok') } catch { setStatus('error') }
  }, [classCode])
  useEffect(() => { load() }, [load])

  const students = (members || []).filter((m) => m.role !== 'prof')
  const target = meta?.goal_target || 0
  const total = students.reduce((a, m) => a + (m.courses_week || 0), 0)
  const pct = target > 0 ? Math.min(100, Math.round((total / target) * 100)) : 0
  const reached = target > 0 && total >= target
  const today = todayKey()
  const activeToday = students.filter((m) => m.active_day === today).length
  const streakPct = students.length ? Math.round((activeToday / students.length) * 100) : 0
  const streakOn = students.length >= 2 && streakPct >= 60

  // Bingo hebdomadaire (local) : petites missions cochées selon ta progression.
  const cells = [
    { k: 'course1', label: t('bingoCourse1'), done: derived.weeklyCourses >= 1 },
    { k: 'course3', label: t('bingoCourse3'), done: derived.weeklyCourses >= 3 },
    { k: 'course5', label: t('bingoCourse5'), done: derived.weeklyCourses >= 5 },
    { k: 'streak3', label: t('bingoStreak3'), done: state.streak.count >= 3 },
    { k: 'xp200', label: t('bingoXp200'), done: state.xp >= 200 },
    { k: 'badge', label: t('bingoBadge'), done: (state.badges?.length || 0) >= 1 },
    { k: 'fav', label: t('bingoFav'), done: (state.favorites?.length || 0) >= 1 },
    { k: 'three', label: t('bingoThreeSubjects'), done: Object.values(derived.bySubject || {}).filter((v) => v > 0).length >= 3 },
    { k: 'master', label: t('bingoMaster'), done: (derived.chaptersMastered || 0) >= 1 },
  ]
  const bingoDone = cells.filter((c) => c.done).length

  const challenge = meta?.challenge_label
  const [csid, ctid] = String(meta?.challenge_chapter || '').split('|')

  return (
    <div className="space-y-4">
      {status === 'error' && (
        <div className="card flex items-center justify-between gap-2 p-3 text-sm text-slate-500 dark:text-slate-400">
          <span>{t('loadFailed')}</span>
          <button onClick={load} className="btn-ghost !min-h-0 !py-1.5 text-xs">{t('retry')}</button>
        </div>
      )}
      {/* Objectif collectif */}
      <div className="card card-lux p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">🎯 {t('collectiveGoal')}</h2>
          {target > 0 && <span className="font-display text-lg font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{total}/{target}</span>}
        </div>
        {target > 0 ? (
          <>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: 'var(--c-accent)' }} />
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{reached ? t('goalReached') : `${t('goalRemaining')} ${Math.max(0, target - total)} ${t('coursesThisWeek')}`}</p>
            {reached && (
              <button onClick={() => setCustomTheme({ bg: '#17130d', ink: '#f4ecd8', accent: '#d9bd77', card: '#221d15' })} className="btn-primary mt-3 w-full !min-h-0 !py-2.5 text-sm">🏅 {t('unlockGoldTheme')}</button>
            )}
          </>
        ) : <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{t('noGoalYet')}</p>}
      </div>

      {/* Flamme collective */}
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">🔥 {t('collectiveStreak')}</h2>
          <span className={`font-display text-lg font-semibold ${streakOn ? '' : 'text-slate-400'}`} style={streakOn ? { color: 'var(--c-accent-texte)' } : undefined}>{streakPct}%</span>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{streakOn ? t('streakOn') : t('streakOff')}</p>
        <p className="mt-1 text-xs text-slate-400">{activeToday}/{students.length || 0} {t('activeToday')}</p>
      </div>

      {/* Défi de la semaine */}
      {challenge && (
        <div className="card p-5">
          <h2 className="font-display text-xl font-semibold">⚡ {t('weeklyChallenge')}</h2>
          <p className="mt-1 text-sm">{challenge}</p>
          {csid && ctid && <Link to={`/subject/${csid}/theme/${ctid}`} className="btn-primary mt-3 inline-flex !min-h-0 !py-2 text-sm">{t('goChallenge')} →</Link>}
        </div>
      )}

      {/* Bingo de révision */}
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold">🎟️ {t('reviewBingo')}</h2>
          <span className="font-display text-lg font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{bingoDone}/9</span>
        </div>
        <p className="mt-1 text-xs text-slate-400">{t('bingoHint')}</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {cells.map((c) => (
            <div key={c.k} className={`flex aspect-square flex-col items-center justify-center rounded-xl p-2 text-center text-[0.7rem] font-semibold leading-tight transition ${c.done ? 'text-white' : 'text-slate-500 ring-1 ring-slate-200 dark:text-slate-400 dark:ring-slate-700'}`} style={c.done ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}>
              <span className="mb-0.5 text-base">{c.done ? '✓' : '○'}</span>{c.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ----- Onglet QCM (+ devoirs, propositions, duels, direct) ------------------
function QuizTab({ classCode, role, name, photo, accountId, jumpLive, liveId, t, createInitially=false }) {
  const [seg, setSeg] = useState('quiz') // quiz | duel | direct
  useEffect(() => { if (jumpLive) setSeg('direct') }, [jumpLive])
  return (
    <div className="space-y-3">
      <div className="flex gap-1.5 overflow-x-auto text-xs">
        {[{ id: 'quiz', label: t('segQuizzes') }, { id: 'duel', label: t('segDuels') }, { id: 'direct', label: `🔴 ${t('segLive')}` }].map((s) => (
          <button key={s.id} onClick={() => setSeg(s.id)}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 font-semibold transition ${seg === s.id ? 'text-white' : 'text-slate-500 ring-1 ring-slate-200 dark:text-slate-400 dark:ring-slate-700'}`}
            style={seg === s.id ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}>{s.label}</button>
        ))}
      </div>
      {seg === 'quiz' && <QuizList createInitially={createInitially} classCode={classCode} role={role} name={name} accountId={accountId} t={t} />}
      {seg === 'duel' && <DuelList classCode={classCode} name={name} t={t} />}
      {seg === 'direct' && <LiveSection classCode={classCode} role={role} name={name} photo={photo} liveId={liveId} t={t} />}
    </div>
  )
}

function QuizList({ classCode, role, name, accountId, t, createInitially=false }) {
  const [view, setView] = useState(createInitially&&role==='prof'?'build':'list') // list | build | propose | take | results
  const [quizzes, setQuizzes] = useState(null)
  const [status, setStatus] = useState('loading')
  const [active, setActive] = useState(null)
  const [faits, setFaits] = useState({})
  const [propose, setPropose] = useState(false)
  const m = useM()

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const liste = await fetchQuizzes(classCode)
      setQuizzes(liste); setStatus('ok')
      if (role !== 'prof') fetchMyQuizResults(liste.map((q) => q.id)).then(setFaits).catch(() => {})
    } catch { setStatus('error') }
  }, [classCode, role])
  useEffect(() => { if (view === 'list') load() }, [load, view])
  // Après un envoi, rejouer depuis les résultats prévient aussi que le score sera remplacé.
  useEffect(() => { if (view === 'results' && active && role !== 'prof') fetchMyQuizResults([active.id]).then((r) => setFaits((f) => ({ ...f, ...r }))).catch(() => {}) }, [view, active, role])

  if (view === 'build' || view === 'propose' || view === 'edit') {
    return <QuizBuilder quiz={view === 'edit' ? active : null} classCode={classCode} authorName={name} accountId={accountId} propose={view === 'propose'} t={t}
      onCancel={() => setView('list')} onSaved={() => { setPropose(view === 'propose'); setView('list') }} />
  }
  if (view === 'take' && active) return <QuizTake quiz={active} prof={role === 'prof'} dejaFait={faits[active.id]} name={name} t={t} onDone={() => setView('results')} onBack={() => setView('list')} />
  if (view === 'results' && active) return <QuizResults quiz={active} classCode={classCode} role={role} accountId={accountId} t={t} onBack={() => { setActive(null); setView('list') }} onReplay={() => setView('take')} />

  const all = quizzes || []
  const visible = role === 'prof' ? all : all.filter((q) => q.status !== 'proposed')
  const proposals = all.filter((q) => q.status === 'proposed')

  return (
    <div className="space-y-3">
      {role === 'prof'
        ? <button onClick={() => setView('build')} className="btn-primary w-full gap-1.5"><span aria-hidden>＋</span> {t('createQuiz')}</button>
        : <button onClick={() => { setPropose(false); setView('propose') }} className="btn-ghost w-full gap-1.5"><span aria-hidden>＋</span> {t('proposeQuestion')}</button>}
      {propose && <p role="status" className="class-notice">{m.proposalSent}</p>}

      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={load} />}

      {role === 'prof' && proposals.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('studentProposals')}</p>
          {proposals.map((qz) => (
            <div key={qz.id} className="card p-4" style={{ boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--c-accent) 40%, transparent)' }}>
              <h3 className="font-display font-semibold">{qz.title || t('quizUntitled')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{qz.questions?.length || 0} {t('questionsWord')}{qz.proposed_by ? ` · ${qz.proposed_by}` : ''}</p>
              <ApercuQuiz quiz={qz} t={t} />
              <div className="mt-2 flex gap-2">
                <button onClick={async () => { try { await approveQuiz(qz.id) } catch { alert(t('actionFailed')); return } load() }} className="btn-primary !min-h-0 flex-1 !py-2 text-sm">✓ {t('approve')}</button>
                <button onClick={async () => { if (confirm(t('deleteQuizConfirm'))) { try { await deleteQuiz(qz.id) } catch { alert(t('actionFailed')); return } load() } }} className="!min-h-0 rounded-xl px-3 py-2 text-sm font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40">{t('delete')}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {role !== 'prof' && proposals.some((q) => q.author_id === accountId) && (
        <div className="card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{m.myProposals}</p>
          <ul className="mt-1 space-y-1 text-sm">{proposals.filter((q) => q.author_id === accountId).map((q) => <li key={q.id} dir="auto">⏳ {q.title || t('quizUntitled')}</li>)}</ul>
        </div>
      )}

      {status === 'ok' && visible.filter((q) => q.status !== 'proposed').length === 0 && (
        <Empty>{role === 'prof' ? t('noQuizProf') : t('noQuizStudent')}</Empty>
      )}

      {visible.filter((q) => q.status !== 'proposed').map((qz) => (
        <QuizCard key={qz.id} qz={qz} role={role} fait={faits[qz.id]} t={t} onEdit={() => { setActive(qz); setView('edit') }}
          onPlay={() => { setActive(qz); setView('take') }} onResults={() => { setActive(qz); setView('results') }} reload={load} />
      ))}
    </div>
  )
}

// Questions et bonnes réponses d'un QCM, pour relire avant d'approuver.
function ApercuQuiz({ quiz, t }) {
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer font-semibold text-[var(--c-accent-texte)]">{t('previewQuiz')}</summary>
      <ol className="mt-2 list-decimal space-y-2 ps-5">
        {(Array.isArray(quiz.questions) ? quiz.questions : []).filter(Boolean).map((q, i) => (
          <li key={i}><span dir="auto">{String(q.q || '')}</span>
            <ul className="mt-0.5 space-y-0.5 text-slate-600 dark:text-slate-300">{(Array.isArray(q.choices) ? q.choices.map(String) : []).map((c, k) => <li key={k} dir="auto" className={k === q.answer ? 'font-semibold text-emerald-700 dark:text-emerald-400' : ''}>{k === q.answer ? '✓ ' : '· '}{c}</li>)}</ul>
            {q.explain && <p className="text-xs text-slate-500 dark:text-slate-400" dir="auto">{q.explain}</p>}
          </li>
        ))}
      </ol>
    </details>
  )
}

function QuizCard({ qz, role, fait, t, onPlay, onResults, onEdit, reload }) {
  const { state: { lang } } = useStore()
  const [assigning, setAssigning] = useState(false)
  const [jour, setJour] = useState(qz.due_at ? dayKey(new Date(qz.due_at)) : '')
  const due = qz.due_at ? new Date(qz.due_at) : null
  const overdue = due && due < new Date()
  return (
    <div className="card p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--c-accent) 12%, transparent)', boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--c-accent) 30%, transparent)' }} aria-hidden>📝</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold leading-tight">{qz.title || t('quizUntitled')}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{qz.questions?.length || 0} {t('questionsWord')}{qz.author_name ? ` · ${qz.author_name}` : ''}</p>
          {due && <p className={`mt-0.5 text-xs font-semibold ${overdue ? 'text-rose-700 dark:text-rose-400' : 'text-amber-700 dark:text-amber-400'}`}>📌 {t('dueBy')} {echeance(due, lang)}{overdue && role !== 'prof' && !fait ? ` · ${t('lateNotice')}` : ''}</p>}
          {fait && <p className="mt-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">✓ {t('quizDone')} : {fait.score}/{fait.total}</p>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={onPlay} disabled={!qz.questions?.length} className="btn-primary !min-h-0 flex-1 !py-2 text-sm">{t('playQuiz')}</button>
        <button onClick={onResults} className="btn-ghost !min-h-0 !py-2 text-sm">{t('quizRanking')}</button>
        {role === 'prof' && <button onClick={() => setAssigning((v) => !v)} className="!min-h-0 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--c-accent-texte)] hover:bg-[color-mix(in_srgb,var(--c-accent)_12%,transparent)]">📌 {t('assign')}</button>}
        {role === 'prof' && <button onClick={onEdit} className="!min-h-0 rounded-xl px-3 py-2 text-sm font-semibold text-[var(--c-accent-texte)] hover:bg-[color-mix(in_srgb,var(--c-accent)_12%,transparent)]">✎ {t('editQuiz')}</button>}
        {role === 'prof' && <button onClick={async () => { if (confirm(t('deleteQuizConfirm'))) { try { await deleteQuiz(qz.id) } catch { alert(t('actionFailed')); return } reload() } }} className="!min-h-0 rounded-xl px-3 py-2 text-sm font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40">{t('delete')}</button>}
      </div>
      {assigning && role === 'prof' && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <input aria-label={t('dueBy')} type="date" min={todayKey()} value={jour} onChange={(e) => setJour(e.target.value)}
            className="rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 text-sm dark:border-slate-700" />
          <button disabled={!jour || jour < todayKey()} onClick={async () => { try { await assignQuiz(qz.id, new Date(jour + 'T23:59:00').toISOString()) } catch { alert(t('actionFailed')); return } reload() }} className="btn-primary !min-h-0 !py-2 text-xs">{t('save')}</button>
          <button onClick={async () => { try { await assignQuiz(qz.id, null) } catch { alert(t('actionFailed')); return } reload() }} className="text-xs font-semibold text-slate-400 hover:underline">{t('removeDeadline')}</button>
        </div>
      )}
    </div>
  )
}

function QuizTake({ quiz, prof = false, dejaFait, name, t, onDone, onBack }) {
  const tr = usePublicText()
  const {state}=useStore()
  const [transmission,setTransmission]=useState(null)
  // QCM interrompu (rechargement, retour) : repris à la question où l'élève en était. Le tirage est gardé avec les réponses.
  const cleBrouillon=`stmg_qcm_classe:${state.account?.id}:${quiz.id}`
  const [brouillon]=useState(()=>{const b=readSessionDraft(cleBrouillon);return b && b.source===JSON.stringify(quiz.questions) && Array.isArray(b.ordre)?b:null})
  useEffect(()=>{
    const update=()=>setTransmission(current=>current?.status==='pending' && !pendingQuizResults(state.account?.id).some(entry=>entry.quizId===quiz.id)?{...current,status:'sent'}:current)
    const refuse=e=>setTransmission(current=>current && e.detail?.quizId===quiz.id?{...current,status:'refused'}:current)
    window.addEventListener('stmg-quiz-outbox',update);window.addEventListener('stmg-quiz-refuse',refuse)
    return()=>{window.removeEventListener('stmg-quiz-outbox',update);window.removeEventListener('stmg-quiz-refuse',refuse)}
  },[state.account?.id,quiz.id])
  const [ordre]=useState(()=>brouillon?.ordre || melange((quiz.questions || []).map((_,i)=>i)))
  const game=useMemo(()=>({questions:ordre.map(i=>quiz.questions[i]).filter(Boolean)}),[quiz,ordre])
  const garder=faits=>writeSessionDraft(cleBrouillon,faits.length<ordre.length?{source:JSON.stringify(quiz.questions),ordre,faits}:null)
  const enRetard=!prof && quiz.due_at && new Date(quiz.due_at)<new Date()
  const handleDone = async ({ correct, total }) => {
    // Le professeur essaie son QCM : son résultat ne compte pas dans la classe.
    if (prof) { setTransmission({ result: { score: correct, total }, status: 'essai' }); return }
    const result={quizId:quiz.id,name,score:correct,total}
    try {queueQuizResult(state.account?.id,result)} catch {setTransmission({result,status:'storage-error'});return}
    setTransmission({result,status:'sending'})
    // Un autre résultat peut avoir échoué : seul compte le sort de celui-ci, resté ou non dans la file.
    await flushQuizResults(state.account?.id).catch(()=>{})
    const attend=pendingQuizResults(state.account?.id).some(entry=>entry.quizId===quiz.id)
    setTransmission(current=>current?.status==='refused'?current:{result,status:attend?'pending':'sent'})
  }
  return (
    <div className="space-y-3">
      <button onClick={onBack} className="lien-retour">← {t('backToQuizzes')}</button>
      <h2 className="font-display text-xl font-semibold">{quiz.title || t('quizUntitled')}</h2>
      {transmission ? <section className="card space-y-3 p-5" aria-live="polite"><h3 className="font-display text-xl">{tr('QCM terminé')}</h3><p>{transmission.result.score} / {transmission.result.total}</p><p>{transmission.status==='essai' ? t('quizTeacherTry') : transmission.status==='sent' ? tr('Ton résultat a été transmis au professeur.') : transmission.status==='sending' ? tr('Transmission en cours…') : transmission.status==='refused' ? tr('Ton résultat n’a pas été accepté : le QCM a été supprimé ou tu ne fais plus partie de cette classe.') : transmission.status==='pending' ? tr('Résultat conservé sur cet appareil. Il sera renvoyé au retour du réseau.') : tr('Le stockage est indisponible. Garde cette page ouverte et réessaie pour ne pas perdre ton résultat.')}</p><button className="btn-gold" disabled={transmission.status==='sending'} onClick={transmission.status==='refused' || transmission.status==='essai'?onBack:transmission.status==='sent'?onDone:()=>handleDone({correct:transmission.result.score,total:transmission.result.total})}>{transmission.status==='refused' || transmission.status==='essai'?t('backToQuizzes'):transmission.status==='sent'?tr('Voir les résultats'):tr('Réessayer l’envoi')}</button></section> : <>{enRetard && <p className="class-alert">{t('lateWarning')}</p>}{dejaFait && <p className="class-notice">{t('replayOverwrites').replace('{s}',`${dejaFait.score}/${dejaFait.total}`)}</p>}<Qcm game={game} mode="fixe" color="var(--c-accent)" onDone={handleDone} reprise={brouillon?.faits} onProgress={garder} /></>}
    </div>
  )
}

function QuizResults({ quiz, classCode, role, t, onBack, onReplay }) {
  const myId = deviceId()
  const { state: { lang } } = useStore()
  const [membres, setMembres] = useState(null)
  const [rows, setRows] = useState(null)
  const [status, setStatus] = useState('loading')
  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const [r, m] = await Promise.all([fetchQuizResults(quiz.id), fetchMembers(classCode, { photo: false }).catch(() => null)])
      // Un essai du professeur enregistré autrefois ne compte pas.
      const profs = new Set((m || []).filter((x) => x.role === 'prof').map((x) => x.device_id))
      // Le serveur trie sur le nombre de bonnes réponses : si le QCM a changé de longueur, c'est le pourcentage qui compte.
      const part = (x) => (x.total ? x.score / x.total : 0)
      setRows(r.filter((x) => !profs.has(x.device_id)).sort((a, b) => part(b) - part(a))); setMembres(m && m.filter((x) => x.role !== 'prof')); setStatus('ok')
    } catch { setStatus('error') }
  }, [quiz.id, classCode])
  useEffect(() => { load() }, [load])
  const places = rangs((rows || []).map((r) => (r.total ? r.score / r.total : 0)))
  const presents = membres && new Set(membres.map((m) => m.device_id))
  const absents = membres && rows ? membres.filter((m) => !rows.some((r) => r.device_id === m.device_id)) : []
  // La moyenne est celle des élèves encore dans la classe.
  const rendus = (rows || []).filter((r) => r.total && (!presents || presents.has(r.device_id)))
  const moyenneQuiz = rendus.length ? Math.round(rendus.reduce((n, r) => n + (r.score / r.total) * 100, 0) / rendus.length) : null
  const limite = quiz.due_at ? new Date(quiz.due_at) : null
  return (
    <div className="space-y-3">
      <button onClick={onBack} className="lien-retour">← {t('backToQuizzes')}</button>
      <div className="flex items-end justify-between gap-3">
        <h2 className="font-display text-xl font-semibold">{t('quizRanking')} · {quiz.title || t('quizUntitled')}</h2>
        <button onClick={onReplay} disabled={!quiz.questions?.length} className="btn-ghost shrink-0 !min-h-0 !py-2 text-sm">{t('playQuiz')}</button>
      </div>
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={load} />}
      {role === 'prof' && status === 'ok' && membres && (
        <div className="card space-y-2 p-4 text-sm">
          <p><strong>{t('quizSubmitted')} : {membres.length - absents.length}/{membres.length}</strong>{moyenneQuiz != null && <> · {t('avgCol')} {moyenneQuiz}%</>}</p>
          {absents.length > 0 && <p dir="auto"><span className="font-semibold">{t('quizMissing')} :</span> {absents.map((m) => m.name || t('roleStudent')).join(', ')}</p>}
        </div>
      )}
      {rows && rows.length === 0 && <Empty>{t('noResultYet')}</Empty>}
      {rows && rows.map((r, i) => {
        const me = r.device_id === myId
        const pct = r.total ? Math.round((r.score / r.total) * 100) : 0
        const rang = places[i]
        const retard = limite && new Date(r.updated_at) > limite
        return (
          <div key={r.device_id} className="card flex items-center gap-3 p-3" style={me ? { boxShadow: 'inset 0 0 0 2px var(--c-accent)' } : undefined}>
            <span className="w-7 shrink-0 text-center font-display text-lg font-semibold" style={{ color: rang <= 3 && pct > 0 ? undefined : 'var(--c-accent-texte)' }}>{medaille(rang, pct)}</span>
            <span className="monogram grid h-10 w-10 shrink-0 place-items-center overflow-hidden text-sm">{initialsOf(r.name)}</span>
            <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{r.name || t('roleStudent')}{me && <span className="ml-1 text-xs font-normal text-slate-400">· {t('youLabel')}</span>}</span>
              {role === 'prof' && <span className="block text-xs text-slate-500 dark:text-slate-400">{quandLe(r.updated_at, lang)}{retard && <span className="font-semibold text-rose-700 dark:text-rose-400"> · {t('lateLabel')}</span>}{presents && !presents.has(r.device_id) && ` · ${t('leftClass')}`}</span>}</span>
            <span className="shrink-0 text-right"><span className="font-display text-xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{r.score}/{r.total}</span><span className="block text-[0.65rem] uppercase tracking-wide text-slate-400">{pct}%</span></span>
          </div>
        )
      })}
    </div>
  )
}

const melange = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const vide = (q) => !q.q.trim() && !q.explain.trim() && q.choices.every((c) => !c.trim())
const emptyQ = () => ({ q: '', choices: ['', ''], answer: 0, explain: '' })
function QuizBuilder({ quiz = null, classCode, authorName, accountId, propose, t, onCancel, onSaved }) {
  // Brouillon par compte, classe et type : changer d'onglet ou recharger ne perd plus le travail.
  const cleBrouillon = `stmg_qcm_brouillon:${accountId}:${classCode}:${quiz?.id || (propose ? 'proposition' : 'nouveau')}`
  const [brouillon] = useState(() => readSessionDraft(cleBrouillon))
  const [title, setTitle] = useState(brouillon?.title ?? quiz?.title ?? '')
  const [questions, setQuestions] = useState(() => (brouillon?.questions?.length ? brouillon.questions : quiz?.questions?.length ? quiz.questions.map((q) => ({ ...emptyQ(), ...q })) : [emptyQ()]))
  const modifie = title !== (quiz?.title || '') || (quiz ? JSON.stringify(questions) !== JSON.stringify(quiz.questions.map((q) => ({ ...emptyQ(), ...q }))) : questions.some((q) => !vide(q)))
  useEffect(() => { writeSessionDraft(cleBrouillon, modifie ? { title, questions } : null) }, [cleBrouillon, modifie, title, questions])
  const quitter = () => { if (modifie && !confirm(t('quizDiscard'))) return; writeSessionDraft(cleBrouillon, null); onCancel() }
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [showBulk, setShowBulk] = useState(false)
  const [bulk, setBulk] = useState('')
  const [bulkMsg, setBulkMsg] = useState('')
  const m = useM()
  // Import rapide : un bloc par question (ligne vide entre blocs). 1re ligne =
  // question ; lignes suivantes = choix (préfixe * = bonne réponse) ;
  // ligne « = … » = explication (optionnelle).
  const parseBulk = () => {
    const out = [], refuses = []
    for (const block of bulk.split(/\n\s*\n/)) {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean)
      if (!lines.length) continue
      const q = lines[0]; let explain = ''; let etoiles = 0; let answer = -1; const choices = []
      for (let i = 1; i < lines.length; i++) {
        let l = lines[i]
        if (l.startsWith('=')) { explain = l.slice(1).trim(); continue }
        if (l.startsWith('*')) { l = l.slice(1).trim(); answer = choices.length; etoiles++ }
        choices.push(l)
      }
      // Une seule bonne réponse marquée, 2 à 6 choix : sinon le bloc reste dans la zone, à corriger.
      if (etoiles === 1 && choices.length >= 2 && choices.length <= 6 && q.length <= 300 && explain.length <= 300 && choices.every((c) => c.length <= 160)) out.push({ q, choices, answer, explain })
      else refuses.push(block.trim())
    }
    if (!out.length) { setBulkMsg(refuses.length ? t('bulkRefused').replace('{n}', refuses.length) : t('bulkNone')); return }
    // Seules les questions encore vides laissent la place : une question en cours de saisie est gardée.
    const gardees = questions.filter((x) => x.q?.trim() || x.explain?.trim() || x.choices?.some((c) => String(c || '').trim()))
    const enTrop = gardees.length + out.length - 30
    setQuestions([...gardees, ...out].slice(0, 30))
    setBulk(refuses.join('\n\n')); setShowBulk(refuses.length > 0)
    setBulkMsg(refuses.length ? t('bulkRefused').replace('{n}', refuses.length) : enTrop > 0 ? t('bulkTooMany').replace('{n}', enTrop) : '')
  }
  const setQ = (i, patch) => setQuestions((qs) => qs.map((q, j) => (j === i ? { ...q, ...patch } : q)))
  const setChoice = (i, k, val) => setQuestions((qs) => qs.map((q, j) => (j === i ? { ...q, choices: q.choices.map((c, m) => (m === k ? val : c)) } : q)))
  const addChoice = (i) => setQuestions((qs) => qs.map((q, j) => (j === i && q.choices.length < 6 ? { ...q, choices: [...q.choices, ''] } : q)))
  const rmChoice = (i, k) => setQuestions((qs) => qs.map((q, j) => {
    if (j !== i || q.choices.length <= 2) return q
    const choices = q.choices.filter((_, m) => m !== k)
    // La bonne réponse supprimée doit être choisie à nouveau : aucune autre n'est désignée d'office.
    const answer = k === q.answer ? -1 : k < q.answer ? q.answer - 1 : q.answer
    return { ...q, choices, answer }
  }))
  const addQ = () => setQuestions((qs) => (qs.length < 30 ? [...qs, emptyQ()] : qs))
  const rmQ = (i) => setQuestions((qs) => (qs.length > 1 ? qs.filter((_, j) => j !== i) : qs))
  const valid = questions.filter(validQuestion)
  const canSave = title.trim().length > 0 && valid.length > 0
  const envoi = useRef('') // même identifiant au réessai : pas de QCM en double
  const save = async () => {
    setErr('')
    if (!canSave) { setErr(t('quizNeedsOne')); return }
    const incompletes = questions.map((q, i) => (!vide(q) && !validQuestion(q) ? i + 1 : 0)).filter(Boolean)
    if (incompletes.length) { setErr(t('quizIncomplete').replace('{n}', incompletes.join(', '))); return }
    setBusy(true)
    try {
      if (quiz) await updateQuiz({ id: quiz.id, title: title.trim(), questions: valid })
      else await createQuiz({ id: envoi.current ||= uuid(), classCode, authorId: accountId, authorName, title: title.trim(), questions: valid,
        status: propose ? 'proposed' : 'approved', proposedBy: propose ? authorName : '' })
      writeSessionDraft(cleBrouillon, null)
      onSaved()
    } catch (e) { setErr(tropDEnvois(e) ? m.tooMany : messageErreur(e, t)); setBusy(false) }
  }
  return (
    <div className="class-quiz-builder space-y-4">
      <button onClick={quitter} className="lien-retour">← {t('backToQuizzes')}</button>
      <h2 className="font-display text-2xl font-medium">{quiz ? t('editQuiz') : propose ? t('proposeQuestion') : t('createQuiz')}</h2>
      {quiz && <p className="-mt-2 text-sm text-slate-500 dark:text-slate-400">{t('editQuizHint')}</p>}
      {brouillon && <p role="status" className="class-notice">{t('quizDraftRestored')}</p>}
      {propose && <p className="-mt-2 text-sm text-slate-500 dark:text-slate-400">{t('proposeHint')}</p>}
      <div className="card p-4">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400">{t('quizTitle')}</label>
        <input aria-label={t('quizTitle')} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder={t('quizTitlePlaceholder')}
          className="mt-1 w-full rounded-xl border border-[color-mix(in_srgb,var(--c-accent)_30%,transparent)] bg-transparent px-3 py-2.5 text-base outline-none focus:border-[var(--c-accent)]" />
        {!propose && (
          <button type="button" onClick={() => setShowBulk((v) => !v)} aria-expanded={showBulk} className="mt-3 text-xs font-semibold text-[var(--c-accent-texte)] hover:underline">⚡ {t('bulkImport')}</button>
        )}
        {!showBulk && bulkMsg && <p role="alert" className="mt-1 text-xs font-semibold text-rose-700 dark:text-rose-400">{bulkMsg}</p>}
        {showBulk && !propose && (
          <div className="mt-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <p className="mb-1.5 whitespace-pre-line text-xs text-slate-500 dark:text-slate-400">{t('bulkHelp')}</p>
            <textarea aria-label={t('bulkImport')} value={bulk} onChange={(e) => setBulk(e.target.value)} rows={8} placeholder={t('bulkPlaceholder')} className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 font-mono text-xs outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
            {bulkMsg && <p className="mt-1 text-xs font-semibold text-rose-700 dark:text-rose-400">{bulkMsg}</p>}
            <button type="button" onClick={parseBulk} disabled={!bulk.trim()} className="btn-primary mt-2 w-full !py-2 text-sm disabled:opacity-50">＋ {t('bulkAdd')}</button>
          </div>
        )}
      </div>
      {questions.map((q, i) => (
        <div key={i} className="card p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('question')} {i + 1}</span>
            {questions.length > 1 && <button onClick={() => rmQ(i)} className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline">{t('remove')}</button>}
          </div>
          <input aria-label={t('question')+' '+(i+1)} value={q.q} onChange={(e) => setQ(i, { q: e.target.value })} maxLength={300} placeholder={t('questionPlaceholder')}
            className="w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2.5 text-base outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('choicesLabel')}</p>
          <div className="mt-1.5 space-y-2">
            {q.choices.map((c, k) => (
              <div key={k} className="flex items-center gap-2">
                <button type="button" onClick={() => setQ(i, { answer: k })} aria-label={t('markCorrect')+' '+String.fromCharCode(65+k)} aria-pressed={q.answer===k}
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold transition ${q.answer === k ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-slate-400 dark:border-slate-600'}`}>{q.answer === k ? '✓' : String.fromCharCode(65 + k)}</button>
                <input aria-label={t('choice')+' '+String.fromCharCode(65+k)+' · '+t('question')+' '+(i+1)} value={c} onChange={(e) => setChoice(i, k, e.target.value)} maxLength={160} placeholder={`${t('choice')} ${String.fromCharCode(65 + k)}`}
                  className="w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
                {q.choices.length > 2 && <button type="button" onClick={() => rmChoice(i, k)} className="shrink-0 text-slate-500 hover:text-rose-700 dark:text-slate-300 dark:hover:text-rose-400" aria-label={t('remove')}>✕</button>}
              </div>
            ))}
          </div>
          {q.choices.length < 6 && <button type="button" onClick={() => addChoice(i)} className="mt-2 text-xs font-semibold text-[var(--c-accent-texte)] hover:underline">＋ {t('addChoice')}</button>}
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('explainOptional')}</p>
          <input aria-label={t('explainOptional')+' · '+t('question')+' '+(i+1)} value={q.explain} onChange={(e) => setQ(i, { explain: e.target.value })} maxLength={300} placeholder={t('explainPlaceholder')}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
          <p className={`mt-2 text-xs ${q.answer < 0 ? 'font-semibold text-rose-700 dark:text-rose-400' : 'text-slate-400'}`}>✓ {t('correctChoiceHint')}</p>
        </div>
      ))}
      <button onClick={addQ} disabled={questions.length >= 30} className="btn-ghost w-full !py-2.5 text-sm">＋ {t('addQuestion')}</button>
      {err && <p role="alert" className="text-sm font-semibold text-rose-700 dark:text-rose-400">{err}</p>}
      <div className="flex gap-2">
        <button onClick={quitter} className="btn-ghost flex-1">{t('cancel')}</button>
        <button onClick={save} disabled={!canSave || busy} className="btn-primary flex-[2]">{busy ? t('pleaseWait') : quiz ? t('save') : propose ? t('sendProposal') : t('publishQuiz')}</button>
      </div>
    </div>
  )
}

// ----- Duels ----------------------------------------------------------------
function DuelList({ classCode, name, t }) {
  const myId = deviceId()
  const [view, setView] = useState('list') // list | pickQuiz | play
  const [duels, setDuels] = useState(null)
  const [quizzes, setQuizzes] = useState([])
  const [status, setStatus] = useState('loading')
  const [ctx, setCtx] = useState(null) // { quiz, duelId? } — play context
  const sending = useRef(false)
  const [transmission, setTransmission] = useState(null)
  // Duel joué sans réseau : gardé sur l'appareil jusqu'à la confirmation, même après un rechargement.
  const cleDuel = `stmg_duel_classe:${myId}:${classCode}`
  const lireDuel = () => { try { return JSON.parse(localStorage.getItem(cleDuel) || 'null') } catch { return null } }
  const garderDuel = (v) => { try { if (v) localStorage.setItem(cleDuel, JSON.stringify(v)); else localStorage.removeItem(cleDuel) } catch { /* stockage indisponible */ } }
  const [enAttente, setEnAttente] = useState(lireDuel)
  const m = useM()
  const abandonner = () => { garderDuel(null); setEnAttente(null); setTransmission(null); setCtx(null); setView('list') }

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const [d, q] = await Promise.all([fetchDuels(classCode), fetchQuizzes(classCode)])
      setDuels(d); setQuizzes(q.filter((x) => x.status !== 'proposed' && x.questions?.length))
      setStatus('ok')
    } catch { setStatus('error') }
  }, [classCode])
  useEffect(() => { if (view === 'list') load() }, [load, view])

  if (view === 'pickQuiz') {
    return (
      <div className="space-y-3">
        <button onClick={() => setView('list')} className="lien-retour">← {t('back')}</button>
        <h2 className="font-display text-xl font-semibold">{t('pickQuizForDuel')}</h2>
        {quizzes.length === 0 && <Empty>{t('noQuizForDuel')}</Empty>}
        {quizzes.map((qz) => (
          <button key={qz.id} onClick={() => { setTransmission(null); setCtx({ quiz: qz, requestId: uuid() }); setView('play') }} className="card flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
            <span aria-hidden className="text-lg">📝</span>
            <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{qz.title || t('quizUntitled')}</span><span className="block text-xs text-slate-400">{qz.questions.length} {t('questionsWord')}</span></span>
            <span className="text-slate-300" aria-hidden>›</span>
          </button>
        ))}
      </div>
    )
  }
  if (view === 'play' && ctx) {
    const game = { questions: ctx.quiz.questions || [] }
    const onDone = async ({ correct, total }) => {
      if (sending.current) return
      sending.current = true
      setTransmission({ correct, total, status: 'sending' })
      garderDuel({ ctx, correct, total })
      try {
        if (ctx.duelId) await acceptDuel({ id: ctx.duelId, name, score: correct, total })
        else await createDuel({ requestId: ctx.requestId, classCode, quizId: ctx.quiz.id, quizTitle: ctx.quiz.title, name, score: correct, total })
      } catch (e) {
        const perdu = ['duel_pris', 'duel_retire'].includes(e?.message) || [403, 404, 409].includes(e?.status)
        if (perdu) { garderDuel(null); setEnAttente(null) } else setEnAttente(lireDuel())
        setTransmission({ correct, total, status: e?.message === 'duel_pris' ? 'pris' : perdu ? 'refus' : tropDEnvois(e) ? 'limite' : 'error' }); return
      }
      finally { sending.current = false }
      garderDuel(null); setEnAttente(null); setTransmission(null); setCtx(null); setView('list')
    }
    return (
      <div className="space-y-3">
        <button disabled={transmission?.status === 'sending'} onClick={() => { setCtx(null); setView('list') }} className="lien-retour">← {t('back')}</button>
        <h2 className="font-display text-xl font-semibold">⚔️ {ctx.quiz.title || t('quizUntitled')}</h2>
        {transmission ? <section className="card space-y-3 p-5" aria-live="polite">
          <p>{transmission.correct} / {transmission.total}</p>
          {transmission.status === 'sending' ? <p>{t('duelSending')}</p> : transmission.status === 'pris' ? <p role="alert">{t('duelTaken')}</p> : transmission.status === 'refus' ? <p role="alert">{t('duelRefused')}</p> : <><p role="alert">{transmission.status === 'limite' ? m.tooMany : t('duelSendError')}</p><div className="flex flex-wrap gap-2"><button className="btn-primary" onClick={() => onDone(transmission)}>{t('retry')}</button><button className="btn-ghost" onClick={abandonner}>{m.duelDrop}</button></div></>}
        </section> : <Qcm game={game} mode="training" color="var(--c-accent)" onDone={onDone} />}
      </div>
    )
  }

  const open = (duels || []).filter((d) => d.status === 'open')
  const mine = open.filter((d) => d.challenger_device === myId)
  const toAccept = open.filter((d) => d.challenger_device !== myId)
  const done = (duels || []).filter((d) => d.status === 'done')

  return (
    <div className="space-y-3">
      {enAttente && (
        <div className="card flex flex-wrap items-center justify-between gap-2 p-3.5" role="status">
          <span className="min-w-0 text-sm"><strong>{enAttente.ctx.quiz.title}</strong> · {enAttente.correct}/{enAttente.total}<br />{t('duelPending')}</span>
          <button className="btn-primary !min-h-0 !py-2 text-sm" onClick={() => { setCtx(enAttente.ctx); setTransmission({ correct: enAttente.correct, total: enAttente.total, status: 'error' }); setView('play') }}>{t('duelSendRetry')}</button>
          <button className="btn-ghost !min-h-0 !py-2 text-sm" onClick={abandonner}>{m.duelDrop}</button>
        </div>
      )}
      <button disabled={!!enAttente} onClick={() => setView('pickQuiz')} className="btn-primary w-full gap-1.5">⚔️ {t('startDuel')}</button>
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={load} />}
      {status === 'ok' && open.length === 0 && done.length === 0 && <Empty>{t('noDuelYet')}</Empty>}

      {toAccept.length > 0 && <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{t('duelsToAccept')}</p>}
      {toAccept.map((d) => {
        const quiz = quizzes.find((q) => q.id === d.quiz_id)
        return (
          <div key={d.id} className="card p-4">
            <p className="font-semibold">⚔️ {d.challenger_name || t('roleStudent')} <span className="text-slate-400">· {d.quiz_title}</span></p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('theirScore')}: {d.challenger_score}/{d.challenger_total}</p>
            {quiz ? <button disabled={!!enAttente} onClick={() => { setTransmission(null); setCtx({ quiz, duelId: d.id }); setView('play') }} className="btn-primary mt-2 !min-h-0 w-full !py-2 text-sm">{t('acceptDuel')}</button>
              : <p className="mt-2 text-xs text-slate-400">{t('quizGone')}</p>}
          </div>
        )
      })}

      {mine.length > 0 && <p className="pt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('yourOpenDuels')}</p>}
      {mine.map((d) => (
        <div key={d.id} className="card flex items-center justify-between gap-2 p-3.5">
          <span className="min-w-0"><span className="block truncate font-semibold">⏳ {d.quiz_title}</span><span className="block text-xs text-slate-400">{t('waitingOpponent')} · {d.challenger_score}/{d.challenger_total}</span></span>
          <button onClick={async () => { try { await deleteDuel(d.id) } catch { alert(t('actionFailed')); return } load() }} className="shrink-0 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline">{t('cancel')}</button>
        </div>
      ))}

      {done.length > 0 && <p className="pt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('finishedDuels')}</p>}
      {done.map((d) => {
        const egalite = d.challenger_score === d.opponent_score
        const aWin = !egalite && d.challenger_score > (d.opponent_score ?? -1)
        const bWin = !egalite && !aWin
        return (
          <div key={d.id} className="card p-3.5">
            <p className="mb-1 text-xs text-slate-400">{d.quiz_title}</p>
            <div className="flex items-center gap-2 text-sm">
              <span className={`flex-1 font-semibold ${bWin ? 'opacity-60' : ''}`}>{aWin && '👑 '}{d.challenger_name} <span className="text-slate-400">{d.challenger_score}/{d.challenger_total}</span></span>
              <span className="text-slate-500 dark:text-slate-300">{egalite ? `🤝 ${t('duelTie')}` : 'vs'}</span>
              <span className={`flex-1 text-right font-semibold ${aWin ? 'opacity-60' : ''}`}>{bWin && '👑 '}{d.opponent_name} <span className="text-slate-400">{d.opponent_score}/{d.opponent_total}</span></span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ----- Onglet Mur -----------------------------------------------------------
const REACTIONS = ['👏', '🔥', '💡', '🙋']
function WallTab({ classCode, role, name, track, t }) {
  const m = useM()
  const myId = deviceId()
  const [items, setItems] = useState(null)
  const [status, setStatus] = useState('loading')
  const [kind, setKind] = useState(role === 'prof' ? 'announce' : 'question')
  const [text, setText] = useState('')
  const [chapter, setChapter] = useState('')
  const [anon, setAnon] = useState(false)
  const [busy, setBusy] = useState(false)
  const [alerte, setAlerte] = useState('')
  const { state: { lang } } = useStore()
  const [alerteMsg, setAlerteMsg] = useState(null)
  const envoi = useRef({ id: '', texte: '' })

  const load = useCallback(async (discret = false) => {
    if (!discret) setStatus('loading')
    try { setItems(await fetchWall(classCode)); setStatus('ok') } catch { if (!discret) setStatus('error') }
  }, [classCode])
  // Messages plus anciens que les 100 derniers, à la demande.
  const [anciens, setAnciens] = useState([])
  const [suite, setSuite] = useState('')
  useEffect(() => { setAnciens([]); setSuite('') }, [classCode])
  const dejaLus = new Set((items || []).map((i) => i.id))
  const tous = items && [...items, ...anciens.filter((i) => !dejaLus.has(i.id)).map((i) => ({ ...i, ancien: true }))]
  const voirAnciens = async () => {
    setSuite('charge')
    try {
      const lus = await fetchWallAvant(classCode, tous[tous.length - 1].created_at)
      setAnciens((l) => [...l, ...lus]); setSuite(lus.length < 100 ? 'fin' : '')
    } catch { setSuite('erreur') }
  }
  // Le mur se relit seul toutes les 45 s et au retour sur la page.
  useEffect(() => {
    load()
    const relire = () => { if (document.visibilityState !== 'hidden' && navigator.onLine !== false) load(true) }
    const id = setInterval(relire, 45000)
    document.addEventListener('visibilitychange', relire)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', relire) }
  }, [load])

  const submit = async () => {
    const espace = `mur:${classCode}`
    const probleme = problemeMessage(espace, text, { max: 1000 })
    if (probleme) { setAlerte(t(probleme)); return }
    setBusy(true); setAlerte('')
    try {
      const anonyme = kind !== 'announce' && anon
      // Un essai annoncé comme échoué est peut-être arrivé quand même. Même message : même identifiant, donc pas de doublon.
      // Message changé (rendu anonyme, corrigé) : on retire d'abord l'ancien, sinon il resterait en ligne avec le nom.
      const cle = JSON.stringify([kind, text.trim(), kind === 'sos' ? chapter : '', anonyme])
      if (envoi.current.texte !== cle) {
        if (envoi.current.id) await deleteWall(envoi.current.id)
        envoi.current = { id: uuid(), texte: cle }
      }
      await postWall({ id: envoi.current.id, classCode, name, kind, text: text.trim(), chapterLabel: kind === 'sos' ? chapter : '', isAnon: anonyme })
      noterMessage(espace, text)
      envoi.current = { id: '', texte: '' }
      setText(''); setChapter(''); await load(true)
    } catch (e) { setAlerte(messageErreur(e, t)) } finally { setBusy(false) }
  }
  const react = async (id, e) => { setAlerteMsg(null); try { const r = await reactWall(id, e); const maj = (its) => its.map((it) => it.id === id ? { ...it, reactions: r } : it); setItems(maj); setAnciens(maj) } catch (err) { setAlerteMsg({ id, texte: messageErreur(err, t) }); load(true) } }
  const signaler = async (it) => {
    if (!confirm(t('reportPostConfirm'))) return
    try { await envoyerSignalement({ page: `/classe?mur=${it.id}`, exercice: `Mur ${classCode}`, categorie: 'autre', message: `Message signalé : ${it.text}` }); alert(t('reportPostDone')) } catch (err) { setAlerteMsg({ id: it.id, texte: tropDEnvois(err) ? m.tooMany : messageErreur(err, t) }) }
  }

  const KINDS = role === 'prof'
    ? [{ id: 'announce', label: `📣 ${t('kindAnnounce')}` }, { id: 'question', label: `❓ ${t('kindQuestion')}` }, { id: 'sos', label: `🆘 ${t('kindSos')}` }]
    : [{ id: 'question', label: `❓ ${t('kindQuestion')}` }, { id: 'sos', label: `🆘 ${t('kindSos')}` }]

  return (
    <div className="space-y-3">
      <div className="card p-4">
        <div className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => (
            <button key={k.id} onClick={() => setKind(k.id)} className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${kind === k.id ? 'text-white' : 'text-slate-500 ring-1 ring-slate-200 dark:text-slate-400 dark:ring-slate-700'}`} style={kind === k.id ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}>{k.label}</button>
          ))}
        </div>
        {kind === 'sos' && (
          <input value={chapter} onChange={(e) => setChapter(e.target.value)} maxLength={120} placeholder={t('sosChapterPlaceholder')}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
        )}
        <textarea value={text} onChange={(e) => { setText(e.target.value); setAlerte('') }} maxLength={1000} rows={2}
          aria-label={t('questionWallPlaceholder')} aria-describedby={alerte ? 'mur-alerte' : undefined}
          placeholder={kind === 'announce' ? t('announcePlaceholder') : kind === 'sos' ? t('sosPlaceholder') : t('questionWallPlaceholder')}
          className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
        {alerte && <p id="mur-alerte" role="alert" className="mt-1 text-xs font-semibold text-rose-700 dark:text-rose-400">{alerte}</p>}
        <div className="mt-2 flex items-center justify-between gap-2">
          {kind !== 'announce'
            ? <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} /> {t(role === 'prof' ? 'postAnon' : 'postAnonStudents')}</label>
            : <span />}
          <button onClick={submit} disabled={!text.trim() || busy} className="btn-primary !min-h-0 !py-2 text-sm">{busy ? t('pleaseWait') : t('post')}</button>
        </div>
      </div>

      <div className="flex justify-end"><button type="button" onClick={() => load()} disabled={status === 'loading'} className="btn-ghost !min-h-0 !py-1.5 text-xs">↻ {t('refreshWall')}</button></div>
      {status === 'loading' && !items && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={() => load()} />}
      {status !== 'error' && items && items.length === 0 && <Empty>{t('wallEmpty')}</Empty>}
      {tous && tous.map((it) => {
        const canManage = role === 'prof' || it.device_id === myId
        const author = it.is_anon ? t('anonymous') : (it.name || t(it.ancien && it.kind === 'announce' ? 'roleTeacher' : 'roleStudent'))
        const badge = it.kind === 'announce' ? `📣 ${t('kindAnnounce')}` : it.kind === 'sos' ? `🆘 ${t('kindSos')}` : `❓ ${t('kindQuestion')}`
        return (
          <div key={it.id} className={`card p-4 ${it.kind === 'announce' ? 'border-l-4' : ''}`} style={it.kind === 'announce' ? { borderColor: 'var(--c-accent)' } : undefined}>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--c-accent-texte)' }}>{badge}</p>
              {canManage && <button aria-label={t('delete')} onClick={async () => { if (!confirm(t('deletePostConfirm'))) return; try { await deleteWall(it.id); setAnciens((l) => l.filter((x) => x.id !== it.id)) } catch { alert(t('actionFailed')); return } oublierMessage(`mur:${classCode}`); load() }} className="text-xs text-slate-500 hover:text-rose-700 dark:text-slate-300 dark:hover:text-rose-400">✕</button>}
            </div>
            {it.kind === 'sos' && it.chapter_label && <p className="mt-1 text-sm font-semibold">📚 {it.chapter_label}</p>}
            <TexteLie texte={it.text} className="mt-1 text-sm" />
            <p className="mt-1 text-xs text-slate-400">— {author}{it.created_at ? ` · ${quandLe(it.created_at, lang)}` : ''}{it.resolved ? ` · ✓ ${t('resolved')}` : ''}</p>
            {it.answer && (
              <div className="mt-2 rounded-xl bg-[color-mix(in_srgb,var(--c-accent)_8%,transparent)] p-2.5 text-sm">
                <span className="font-semibold" style={{ color: 'var(--c-accent-texte)' }}>↳ {it.answered_by || t('roleTeacher')}: </span><TexteLie texte={it.answer} />
              </div>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {REACTIONS.map((e) => (
                <button key={e} onClick={() => react(it.id, e)} className="rounded-full px-2 py-1 text-sm ring-1 ring-slate-200 transition hover:bg-slate-100 dark:ring-slate-700 dark:hover:bg-slate-800">
                  {e}{Number(it.reactions?.[e]) > 0 ? <span className="ml-0.5 text-xs font-semibold">{Math.round(Number(it.reactions[e]))}</span> : ''}
                </button>
              ))}
              {role === 'prof' && <AnswerButton it={it} name={name} t={t} onDone={(answer) => { setAnciens((l) => l.map((x) => (x.id === it.id ? { ...x, answer, answered_by: answer ? name : '' } : x))); load(true) }} />}
              {!canManage && <button onClick={() => signaler(it)} className="ml-auto text-xs font-semibold text-slate-500 hover:underline dark:text-slate-400">⚑ {t('reportPost')}</button>}
              {canManage && !it.resolved && it.kind !== 'announce' && <button onClick={async () => { try { await resolveWall(it.id, true); setAnciens((l) => l.map((x) => (x.id === it.id ? { ...x, resolved: true } : x))) } catch { alert(t('actionFailed')); return } load() }} className="ml-auto text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline">✓ {t('markResolved')}</button>}
            </div>
            {alerteMsg?.id === it.id && <p role="alert" className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-400">{alerteMsg.texte}</p>}
          </div>
        )
      })}
      {suite === 'erreur' && <p role="alert" className="text-center text-xs font-semibold text-rose-700 dark:text-rose-400">{t('actionFailed')}</p>}
      {items && items.length >= 100 && suite !== 'fin' && <button type="button" onClick={voirAnciens} disabled={suite === 'charge'} className="btn-ghost w-full">{suite === 'charge' ? t('pleaseWait') : t('wallOlder')}</button>}
    </div>
  )
}

function AnswerButton({ it, name, t, onDone }) {
  const [open, setOpen] = useState(false)
  const [val, setVal] = useState(it.answer || '')
  const [alerte, setAlerte] = useState('')
  const envoyer = async () => {
    const espace = `reponse:${it.id}`
    let probleme = problemeMessage(espace, val, { max: 1000 })
    // Corriger sa réponse ne demande pas d'attendre.
    if (probleme === 'msgTooFast' || probleme === 'msgDuplicate') probleme = null
    if (probleme) { setAlerte(t(probleme)); return }
    try { await answerWall(it.id, val, name); noterMessage(espace, val) } catch { setAlerte(t('postFailed')); return }
    setOpen(false); onDone(val)
  }
  if (!open) return <button onClick={() => setOpen(true)} className="text-xs font-semibold text-[var(--c-accent-texte)] hover:underline">💬 {t('reply')}</button>
  return (
    <div className="mt-1 w-full">
      <textarea value={val} onChange={(e) => { setVal(e.target.value); setAlerte('') }} rows={2} maxLength={1000} placeholder={t('replyPlaceholder')} aria-label={t('replyPlaceholder')}
        className="w-full resize-none rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
      {alerte && <p role="alert" className="mt-1 text-xs font-semibold text-rose-700 dark:text-rose-400">{alerte}</p>}
      <div className="mt-1 flex gap-2">
        <button onClick={() => setOpen(false)} className="text-xs font-semibold text-slate-400">{t('cancel')}</button>
        <button onClick={envoyer} className="btn-primary !min-h-0 !py-1.5 text-xs">{t('sendReply')}</button>
        {it.answer && <button onClick={async () => { try { await answerWall(it.id, '', '') } catch (e) { setAlerte(messageErreur(e, t)); return } setVal(''); setOpen(false); onDone('') }} className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline">{t('deleteAnswer')}</button>}
      </div>
    </div>
  )
}

// ----- Onglet Membres -------------------------------------------------------
function MembersTab({ classCode, track, t }) {
  const [members, setMembers] = useState(null)
  const [groups, setGroups] = useState([])
  const [status, setStatus] = useState('loading')
  const load = useCallback(async () => {
    setStatus('loading')
    try { const [m, g] = await Promise.all([fetchMembers(classCode), fetchGroups(classCode)]); setMembers(m); setGroups(g); setStatus('ok') } catch { setStatus('error') }
  }, [classCode])
  useEffect(() => { load() }, [load])
  const groupById = Object.fromEntries(groups.map((g) => [g.id, g]))
  const students = (members || []).filter((m) => m.role !== 'prof')
  const profs = (members || []).filter((m) => m.role === 'prof')
  return (
    <div className="space-y-3">
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={load} />}
      {members && members.length === 0 && <Empty>{t('noMemberYet')}</Empty>}
      {profs.length > 0 && (
        <>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">🧑‍🏫 {t('roleTeacher')}</p>
          {profs.map((m) => <MemberRow key={m.device_id} m={m} group={groupById[m.group_id]} t={t} />)}
        </>
      )}
      {students.length > 0 && <p className="pt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">🎓 {t('roleStudent')} · {students.length}</p>}
      {students.map((m) => <MemberRow key={m.device_id} m={m} group={groupById[m.group_id]} t={t} />)}
    </div>
  )
}
function MemberRow({ m, group, t }) {
  return (
    <div className="card flex items-center gap-3 p-3">
      <span className="monogram grid h-10 w-10 shrink-0 place-items-center overflow-hidden text-sm">{m.photo ? <img src={m.photo} alt="" className="h-full w-full rounded-full object-cover" /> : initialsOf(m.name)}</span>
      <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{m.name || t('roleStudent')}</span>
        {group && <span className="mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] font-semibold texte-groupe" style={{ backgroundColor: (group.color || '#999') + '22', '--mc': group.color || undefined }}>{group.emoji} {group.name}</span>}
      </span>
      <span className="shrink-0 text-right text-xs text-slate-400">
        <span className="block font-display text-base font-semibold text-[color:var(--c-accent-texte)]">{m.xp} XP</span>
        <span>🔥 {m.streak} · {m.courses_week} {t('thisWeekShort')}</span>
      </span>
    </div>
  )
}

// ----- Onglet Professeur ----------------------------------------------------
function ProfTab({ sub, setSub, classCode, name, track, meta, reloadMeta, t, onDeleteClass, label }) {
  const SUBS = [{ id: 'board', label: t('profBoard') }, { id: 'groups', label: t('profGroups') }, { id: 'settings', label: t('profSettings') }]
  return (
    <div className="space-y-3">
      <div className="class-prof-navigation no-print flex gap-1.5 text-xs">
        {SUBS.map((s) => (
          <button key={s.id} onClick={() => setSub(s.id)} className={`whitespace-nowrap rounded-full px-3 py-1.5 font-semibold transition ${sub === s.id ? 'text-white' : 'text-slate-500 ring-1 ring-slate-200 dark:text-slate-400 dark:ring-slate-700'}`} style={sub === s.id ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}>{s.label}</button>
        ))}
      </div>
      {sub === 'board' && <ProfDashboard classCode={classCode} track={track} t={t} />}
      {sub === 'groups' && <ProfGroups classCode={classCode} t={t} />}
      {sub === 'settings' && !meta && <Loading />}
      {sub === 'settings' && meta && <ProfSettings key={classCode} classCode={classCode} name={name} track={track} meta={meta} reloadMeta={reloadMeta} t={t} onDeleteClass={onDeleteClass} label={label} />}
    </div>
  )
}

const heatColor = (v) => v >= 70 ? '#197456' : v >= 45 ? '#86631a' : v >= 20 ? '#994b1d' : '#a02c2c'
function daysSinceDay(day) {
  if (!day) return 9999 // jamais actif : très ancien (évite Infinity − Infinity = NaN dans les tris)
  return Math.max(0, daysBetween(day, todayKey()))
}
function lastActiveLabel(day, t) {
  const d = daysSinceDay(day)
  if (d === 9999) return t('neverActive')
  if (d === 0) return t('todayWord')
  if (d === 1) return t('yesterdayWord')
  try { return new Intl.RelativeTimeFormat(document.documentElement.lang || 'fr', { numeric: 'always' }).format(-d, 'day') } catch { return `${t('agoWord')} ${d} j` }
}

function ProfDashboard({ classCode, track, t }) {
  const [members, setMembers] = useState(null)
  const [status, setStatus] = useState('loading')
  const [sort, setSort] = useState('activity') // activity | avg | xp | week
  const [riskOnly, setRiskOnly] = useState(false)
  const [open, setOpen] = useState(null) // device_id détaillé
  const [query, setQuery] = useState('')
  const suivi = useRef(null)
  const load = useCallback(async () => {
    setStatus('loading')
    try { setMembers(await fetchMembers(classCode)); setStatus('ok') } catch { setStatus('error') }
  }, [classCode])
  useEffect(() => { load() }, [load])

  const students = (members || []).filter((m) => m.role !== 'prof')
  const trackSubjects = matieresClasse(students, track)
  const travaillees = matieresTravaillees(students, trackSubjects)
  const subjAvg = (sid) => moyenneMatiere(students, sid)
  const memberAvg = (m) => moyenneEleve(m, trackSubjects, travaillees) ?? 0
  const isAtRisk = (m) => aRelancer(m)
  const statusTag = (m) => isAtRisk(m) ? { label: t('inactiveTag'), color: '#9f362e' }
    : moyenneEleve(m, trackSubjects) == null ? { label: t('notStartedTag'), color: '#56606e' }
      : memberAvg(m) < 25 ? { label: t('strugglingTag'), color: '#8f501b' } : { label: t('okTag'), color: '#217451' }

  // Les élèves qui n'ont encore rien commencé ne comptent pas dans les moyennes de la classe.
  const commences = students.filter((m) => moyenneEleve(m, trackSubjects) != null)
  const lacunes = commences.length ? trackSubjects.map((s) => ({ s, v: subjAvg(s.id), n: nbCommences(students, s.id) })).sort((a, b) => a.v - b.v) : []
  // Point faible : parmi les matières réellement travaillées, pas une matière que personne n'a commencée.
  const faible = lacunes.find((l) => l.n > 0 && travaillees.some((x) => x.id === l.s.id))
  const classAvg = moyenne(commences.map(memberAvg)) ?? 0
  const activeWk = students.filter((m) => !isAtRisk(m)).length
  const atRiskCount = students.filter(isAtRisk).length

  // Statistiques avancées : médiane (plus robuste que la moyenne), participation,
  // répartition des niveaux, meilleurs élèves, recommandations d'action.
  const sortedAvg = commences.map(memberAvg).sort((a, b) => a - b)
  const median = sortedAvg.length ? (sortedAvg.length % 2 ? sortedAvg[(sortedAvg.length - 1) / 2] : Math.round((sortedAvg[sortedAvg.length / 2 - 1] + sortedAvg[sortedAvg.length / 2]) / 2)) : 0
  const participation = students.length ? Math.round((activeWk / students.length) * 100) : 0
  const BANDS = [
    { label: '0–25', min: 0, max: 25, c: '#c0392b' },
    { label: '25–50', min: 25, max: 50, c: '#e67e22' },
    { label: '50–75', min: 50, max: 75, c: '#c8a24e' },
    { label: '75–100', min: 75, max: 101, c: '#16a085' },
  ]
  const dist = BANDS.map((b) => ({ ...b, n: commences.filter((m) => { const a = memberAvg(m); return a >= b.min && a < b.max }).length }))
  const distMax = Math.max(1, ...dist.map((d) => d.n))
  const top3 = [...commences].sort((a, b) => memberAvg(b) - memberAvg(a) || b.xp - a.xp).slice(0, 3)
  const insights = []
  if (atRiskCount > 0) insights.push({ icon: '⚠️', text: t('insightRelaunch').replace('{n}', atRiskCount) })
  if (faible && faible.v < 60) insights.push({ icon: '🎯', text: t('insightWeakSubject').replace('{subject}', faible.s.name).replace('{pct}', faible.v) })
  if (participation < 60 && students.length) insights.push({ icon: '🔥', text: t('insightLowPart').replace('{a}', activeWk).replace('{b}', students.length) })
  if (classAvg >= 70) insights.push({ icon: '🚀', text: t('insightGood').replace('{pct}', classAvg) })

  const sortFns = {
    activity: (a, b) => daysSinceDay(b.active_day) - daysSinceDay(a.active_day), // moins actifs d'abord
    avg: (a, b) => memberAvg(a) - memberAvg(b), // plus faibles d'abord
    xp: (a, b) => b.xp - a.xp,
    week: (a, b) => b.courses_week - a.courses_week,
  }
  let list = [...students].sort(sortFns[sort])
  if (riskOnly) list = list.filter(isAtRisk)
  const sansAccent = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const q = sansAccent(query.trim())
  if (q) list = list.filter((m) => sansAccent(m.name).includes(q))

  const exportCsv = () => {
    // Un nom commençant par = + - @ deviendrait une formule dans Excel : on le neutralise.
    const csv = (s) => `"${String(s ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""')}"`
    const header = [t('nameCol'), 'XP', t('streakCol'), t('weekCol'), t('lastActiveCol'), t('avgCol') + ' %', ...trackSubjects.map((s) => s.name)]
    const lines = [header.map(csv).join(';')]
    for (const m of [...students].sort(sortFns[sort])) {
      lines.push([csv(m.name), m.xp, m.streak, m.courses_week, csv(lastActiveLabel(m.active_day, t)), memberAvg(m), ...trackSubjects.map((s) => Number(m.subjects?.[s.id] || 0))].join(';'))
    }
    try {
      const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = `classe-${classCode}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
    } catch { /* ignore */ }
  }

  const SORTS = [{ id: 'activity', label: t('sortActivity') }, { id: 'avg', label: t('sortAverage') }, { id: 'xp', label: 'XP' }, { id: 'week', label: t('sortWeek') }]

  return (
    <div className="space-y-3">
      {/* Vue d'ensemble : masquée tant que les élèves ne sont pas lus, plutôt que des zéros. */}
      <div className="card card-lux p-4" hidden={!members}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="min-w-0 font-display text-lg font-semibold">📊 {t('classDashboard')}</h2>
          <div className="no-print flex flex-wrap gap-2">
            <button onClick={exportCsv} disabled={!students.length} className="btn-ghost !min-h-0 !py-1.5 text-xs">⬇︎ {t('exportCsv')}</button>
            <button onClick={() => window.print()} disabled={!students.length} className="btn-ghost !min-h-0 !py-1.5 text-xs">🖨 {t('printPdf')}</button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          <div><div className="font-display text-2xl font-semibold" style={{ color: 'var(--c-accent-texte)' }}>{students.length}</div><div className="text-[0.62rem] uppercase tracking-wide text-slate-400">{t('membersCount')}</div></div>
          <div><div className="texte-matiere font-display text-2xl font-semibold" style={{'--mc':heatColor(classAvg)}}>{classAvg}%</div><div className="text-[0.62rem] uppercase tracking-wide text-slate-400">{t('classAvg')}</div></div>
          <div><div className="texte-matiere font-display text-2xl font-semibold" style={{'--mc':heatColor(median)}}>{median}%</div><div className="text-[0.62rem] uppercase tracking-wide text-slate-400">{t('medianLabel')}</div></div>
          <div><div className="texte-matiere font-display text-2xl font-semibold" style={{'--mc':atRiskCount?'#a02c2c':'#197456'}}>{atRiskCount}</div><div className="text-[0.62rem] uppercase tracking-wide text-slate-400">{t('atRisk')}</div></div>
        </div>
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>🔥 {t('participation')}</span><span className="font-semibold">{activeWk}/{students.length} · {participation}%</span>
          </div>
          <span className="block h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><span className="block h-full rounded-full transition-all" style={{ width: `${Math.max(2, participation)}%`, backgroundColor: heatColor(participation) }} /></span>
        </div>
      </div>

      {/* Recommandations : que faire, tout de suite. */}
      {insights.length > 0 && (
        <div className="card p-4" style={{ background: 'linear-gradient(135deg, color-mix(in srgb, var(--c-accent) 8%, transparent), transparent)' }}>
          <h3 className="mb-2 flex items-center gap-2 font-display font-semibold">💡 {t('insightsTitle')}</h3>
          <div className="space-y-1.5">
            {insights.map((ins, k) => (
              <div key={k} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"><span className="shrink-0" aria-hidden>{ins.icon}</span><span>{ins.text}</span></div>
            ))}
          </div>
        </div>
      )}

      {/* Alerte décrochage : élèves à relancer, nommés, avec la raison. */}
      {atRiskCount > 0 && (
        <div className="card p-4" style={{ boxShadow: 'inset 0 0 0 1.5px color-mix(in srgb, #c0392b 45%, transparent)' }}>
          <h3 className="mb-1 flex items-center gap-2 font-display font-semibold text-rose-700 dark:text-rose-400">⚠️ {t('dropoutAlert')} ({atRiskCount})</h3>
          <p className="mb-2 text-xs text-slate-400">{t('dropoutHint')}</p>
          <div className="space-y-1.5">
            {students.filter(isAtRisk).slice(0, 8).map((m) => {
              return (
                <div key={m.device_id} className="flex items-center gap-2 text-sm">
                  <span className="monogram grid h-7 w-7 shrink-0 place-items-center overflow-hidden text-[0.7rem]">{m.photo ? <img src={m.photo} alt="" className="h-full w-full rounded-full object-cover" /> : initialsOf(m.name)}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{m.name || t('roleStudent')}</span>
                  <span className="shrink-0 text-right text-xs text-rose-700 dark:text-rose-400">{t('inactiveTag')}<br /><span className="text-slate-400">{lastActiveLabel(m.active_day, t)}</span></span>
                </div>
              )
            })}
            {atRiskCount > 8 && <button type="button" onClick={() => { setRiskOnly(true); suivi.current?.scrollIntoView({ block: 'start' }) }} className="text-xs font-semibold text-[var(--c-accent-texte)] hover:underline">{t('andOthers').replace('{n}', atRiskCount - 8)}</button>}
          </div>
        </div>
      )}

      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={load} />}
      {status === 'ok' && students.length === 0 && <Empty>{t('noMemberYet')}</Empty>}

      {/* Répartition des niveaux + meilleurs élèves */}
      {students.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="card min-w-0 p-4">
            <h3 className="mb-2 font-display font-semibold">📈 {t('distributionTitle')}</h3>
            <div className="flex items-end justify-between gap-2" style={{ height: 96 }}>
              {dist.map((d) => (
                <div key={d.label} className="flex flex-1 flex-col items-center justify-end gap-1">
                  <span className="texte-groupe text-xs font-bold" style={{ '--mc': d.c }}>{d.n}</span>
                  <span className="w-full rounded-t-md transition-all" style={{ height: `${Math.round((d.n / distMax) * 64) + 2}px`, backgroundColor: d.c, opacity: d.n ? 1 : 0.25 }} />
                  <span className="text-[0.6rem] text-slate-400">{d.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-1 text-center text-[0.65rem] text-slate-400">% {t('classAvg').toLowerCase()}</p>
          </div>
          <div className="card min-w-0 p-4">
            <h3 className="mb-2 font-display font-semibold">🏆 {t('topStudents')}</h3>
            <div className="space-y-1.5">
              {top3.map((m, k) => (
                <div key={m.device_id} className="flex items-center gap-2 text-sm">
                  <span className="w-5 shrink-0 text-center text-base">{['🥇', '🥈', '🥉'][k]}</span>
                  <span className="monogram grid h-7 w-7 shrink-0 place-items-center overflow-hidden text-[0.7rem]">{m.photo ? <img src={m.photo} alt="" className="h-full w-full rounded-full object-cover" /> : initialsOf(m.name)}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{m.name || t('roleStudent')}</span>
                  <span className="texte-matiere shrink-0 font-semibold" style={{'--mc':heatColor(memberAvg(m))}}>{memberAvg(m)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Carte des lacunes */}
      {lacunes.length > 0 && (
        <div className="card p-4">
          <h3 className="mb-2 font-display font-semibold">🗺️ {t('lacunaTitle')}</h3>
          <p className="mb-2 text-xs text-slate-400">{t('lacunaHint')}</p>
          {lacunes.map(({ s, v, n }) => (
            <div key={s.id} className="flex items-center gap-3 py-1.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm" style={{ backgroundColor: s.color + '18' }}>{s.icon}</span>
              <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2 text-xs"><span className="min-w-0 truncate font-semibold">{s.name}</span><span className="shrink-0 text-slate-500 dark:text-slate-400" title={t('subjectStartedBy').replace('{n}', n).replace('{total}', students.length)}>👥 <span dir="ltr" aria-hidden="true">{n}/{students.length}</span><span className="sr-only">{t('subjectStartedBy').replace('{n}', n).replace('{total}', students.length)}</span></span></span>
                <span className="mt-0.5 block h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><span className="block h-full rounded-full" style={{ width: `${Math.max(3, v)}%`, backgroundColor: heatColor(v) }} /></span>
              </span>
              <span className="texte-matiere shrink-0 text-sm font-semibold" style={{'--mc':heatColor(v)}}>{v}%</span>
            </div>
          ))}
          {faible && <p className="pt-1 text-xs text-slate-400">🔴 {t('weakest')} : {faible.s.name} ({faible.v}%)</p>}
        </div>
      )}

      {/* Suivi par élève */}
      {students.length > 0 && (
        <div ref={suivi} className="scroll-mt-20 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-semibold">👥 {t('perStudent')}</h3>
            <label className="no-print flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><input type="checkbox" checked={riskOnly} onChange={(e) => setRiskOnly(e.target.checked)} /> {t('atRiskOnly')}</label>
          </div>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`🔍 ${t('searchStudent')}`}
            className="no-print w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[color:var(--c-accent)] dark:border-slate-700 dark:bg-slate-800" aria-label={t('searchStudent')} />
          <div className="no-print flex gap-1.5 overflow-x-auto text-xs">
            <span className="shrink-0 self-center text-slate-400">{t('sortBy')} :</span>
            {SORTS.map((s) => (
              <button key={s.id} onClick={() => setSort(s.id)} className={`whitespace-nowrap rounded-full px-2.5 py-1 font-semibold transition ${sort === s.id ? 'text-white' : 'text-slate-500 ring-1 ring-slate-200 dark:text-slate-400 dark:ring-slate-700'}`} style={sort === s.id ? { backgroundColor: 'var(--c-accent-fort)' } : undefined}>{s.label}</button>
            ))}
          </div>
          {list.length === 0 && <Empty>{q ? t('studentNotFound') : riskOnly ? t('noAtRisk') : t('noMemberYet')}</Empty>}
          {list.map((m) => {
            const tag = statusTag(m); const av = memberAvg(m); const isOpen = open === m.device_id
            return (
              <div key={m.device_id} className="card p-3">
                <button onClick={() => setOpen(isOpen ? null : m.device_id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 text-left">
                  <span className="monogram grid h-9 w-9 shrink-0 place-items-center overflow-hidden text-xs">{m.photo ? <img src={m.photo} alt="" className="h-full w-full rounded-full object-cover" /> : initialsOf(m.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="nom-eleve text-sm font-semibold" dir="auto">{m.name || t('roleStudent')}</span>
                    <span className="block text-[0.7rem] text-slate-400">🔥 {m.streak} · {m.courses_week} {t('thisWeekShort')} · {t('lastActiveShort')} {lastActiveLabel(m.active_day, t)}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="texte-matiere font-display text-lg font-semibold" style={{'--mc':heatColor(av)}}>{av}%</span>
                    <span className="mt-0.5 block rounded-full px-1.5 py-0.5 text-[0.6rem] font-bold text-white" style={{ backgroundColor: tag.color }}>{tag.label}</span>
                  </span>
                  <span className="shrink-0 text-slate-300" aria-hidden>{isOpen ? '▾' : '›'}</span>
                </button>
                {isOpen && (
                  <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex justify-between text-xs text-slate-400"><span>{m.xp} XP</span><span>{t('avgCol')} {av}%</span></div>
                    {trackSubjects.map((s) => {
                      const v = Number(m.subjects?.[s.id] || 0)
                      return (
                        <div key={s.id} className="flex items-center gap-2">
                          <span className="w-24 shrink-0 truncate text-[0.7rem]">{s.icon} {s.short || s.name}</span>
                          <span className="block h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><span className="block h-full rounded-full" style={{ width: `${Math.max(2, v)}%`, backgroundColor: heatColor(v) }} /></span>
                          <span className="texte-matiere w-8 shrink-0 text-right text-[0.7rem] font-semibold" style={{'--mc':heatColor(v)}}>{v}%</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ProfGroups({ classCode, t }) {
  const [members, setMembers] = useState(null)
  const [groups, setGroups] = useState([])
  const [status, setStatus] = useState('loading')
  const [gname, setGname] = useState('')
  const [gemoji, setGemoji] = useState(GROUP_EMOJIS[0])
  const [gcolor, setGcolor] = useState(GROUP_COLORS[0])
  const [posting,setPosting]=useState(false),[actionError,setActionError]=useState('')
  const envoi=useRef({cle:'',id:''})
  const load = useCallback(async () => {
    setStatus('loading')
    try { const [m, g] = await Promise.all([fetchMembers(classCode), fetchGroups(classCode)]); setMembers(m); setGroups(g); setStatus('ok') } catch { setStatus('error') }
  }, [classCode])
  useEffect(() => { load() }, [load])
  const students = (members || []).filter((m) => m.role !== 'prof')
  const create = async () => {
    if (!gname.trim()||posting) return
    setPosting(true);setActionError('')
    // Même groupe réessayé : même identifiant, donc pas de doublon.
    const cle=JSON.stringify([classCode,gname.trim(),gcolor,gemoji])
    if(envoi.current.cle!==cle)envoi.current={cle,id:uuid()}
    try { await createGroup({ id: envoi.current.id, classCode, name: gname.trim(), color: gcolor, emoji: gemoji });envoi.current={cle:'',id:''};setGname('');load() } catch { setActionError(t('classActionFailed')) }finally{setPosting(false)}
  }
  return (
    <div className="space-y-3">
      <div className="card p-4">
        <h2 className="font-display text-lg font-semibold">🏳️ {t('createGroup')}</h2>
        <p className="mt-1 text-xs text-slate-400">{t('createGroupHint')}</p>
        <label htmlFor="class-group-name" className="mt-3 block text-sm font-semibold">{t('groupNamePlaceholder')}</label>
        <input id="class-group-name" value={gname} onChange={(e) => setGname(e.target.value)} maxLength={40} placeholder={t('groupNamePlaceholder')}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {GROUP_EMOJIS.map((e) => <button key={e} onClick={() => setGemoji(e)} aria-pressed={gemoji===e} className={`grid h-8 w-8 place-items-center rounded-lg text-base ${gemoji === e ? 'ring-2' : 'ring-1 ring-slate-200 dark:ring-slate-700'}`} style={gemoji === e ? { boxShadow: 'inset 0 0 0 2px var(--c-accent)' } : undefined}>{e}</button>)}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {GROUP_COLORS.map((c) => <button key={c} onClick={() => setGcolor(c)} aria-pressed={gcolor===c} aria-label={c} className={`h-8 w-8 rounded-lg ${gcolor === c ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : ''}`} style={{ backgroundColor: c }} />)}
        </div>
        <button onClick={create} disabled={posting||!gname.trim()} className="btn-primary mt-3 w-full !min-h-0 !py-2 text-sm">＋ {t('createGroup')}</button>
      </div>

      {actionError&&<p role="alert" className="class-alert">{actionError}</p>}
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorBox t={t} onRetry={load} />}
      {groups.map((g) => (
        <div key={g.id} className="card p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="class-group-title inline-flex items-center gap-2 font-display font-semibold texte-groupe" style={{ '--mc': g.color || undefined }}><span className="text-lg">{g.emoji}</span>{g.name}</span>
            <button onClick={async () => { if (confirm(t('deleteGroupConfirm'))) { try { await deleteGroup(g.id) } catch { alert(t('actionFailed')); return } load() } }} className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:underline">{t('delete')}</button>
          </div>
          <p className="mt-1 text-xs text-slate-400">{students.filter((m) => m.group_id === g.id).length} {t('membersCount')}</p>
        </div>
      ))}

      {students.length > 0 && (
        <div className="card p-4">
          <h3 className="font-display font-semibold">{t('manageStudents')}</h3>
          <p className="mt-1 text-xs text-slate-400">{t('manageStudentsHint')}</p>
          <div className="mt-2 space-y-2">
            {students.map((m) => (
              <div key={m.device_id} className="flex flex-wrap items-center gap-2">
                <span className="monogram grid h-8 w-8 shrink-0 place-items-center overflow-hidden text-xs">{m.photo ? <img src={m.photo} alt="" className="h-full w-full rounded-full object-cover" /> : initialsOf(m.name)}</span>
                <span className="min-w-0 flex-1 basis-[calc(100%-3rem)] break-words text-sm font-semibold sm:basis-0" dir="auto">{m.name || t('roleStudent')}</span>
                <select aria-label={t('profGroups')+' · '+(m.name || t('roleStudent'))} value={m.group_id || ''} onChange={async (e) => { try { await setMemberGroup({ classCode, deviceId: m.device_id, groupId: e.target.value || null }) } catch { alert(t('actionFailed')); return } load() }}
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-transparent px-2 py-1.5 text-sm sm:max-w-[14rem] sm:flex-none dark:border-slate-700">
                  <option value="">— {t('noGroup')} —</option>
                  {groups.map((g) => <option key={g.id} value={g.id}>{g.emoji} {g.name}</option>)}
                </select>
                <button onClick={async () => { if (confirm(`${t('excludeConfirm')} ${m.name || ''}`.trim() + ' ?')) { try { await banStudent({ classCode, deviceId: m.device_id }) } catch { alert(t('classActionFailed')); return } load() } }}
                  className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40" aria-label={t('exclude')+' '+(m.name || t('roleStudent'))} title={t('exclude')}>🚫</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Élèves exclus de la classe : le prof peut en réintégrer un exclu par erreur.
function ExclusList({ classCode, t }) {
  const [ids, setIds] = useState([])
  const [erreur, setErreur] = useState(false)
  const [retabli, setRetabli] = useState(false)
  useEffect(() => { let vivant = true; fetchBans(classCode).then((l) => { if (vivant) setIds(l) }).catch(() => { if (vivant) setErreur(true) }); return () => { vivant = false } }, [classCode])
  if (!ids.length && !erreur && !retabli) return null
  const reintegrer = async (id) => {
    try { await unbanStudent({ classCode, deviceId: id }); setIds((l) => l.filter((x) => x.id !== id)); setErreur(false); setRetabli(true) } catch { setErreur(true) }
  }
  return (
    <div className="card p-4">
      <h3 className="font-display font-semibold">🚫 {t('bannedTitle')}</h3>
      {erreur && <p role="alert" className="class-alert mt-2">{t(ids.length ? 'reinstateFailed' : 'loadFailed')}</p>}
      {retabli && <p role="status" className="class-notice mt-2">{t('reinstatedHint').replace('{code}', classCode)}</p>}
      <ul className="mt-2 space-y-1.5">
        {ids.map(({ id, nom }, i) => (
          <li key={id} className="flex items-center justify-between gap-2 text-sm">
            <span>{nom || `${t('bannedStudent')} ${i + 1}`}</span>
            <button type="button" onClick={() => reintegrer(id)} className="btn-ghost !min-h-0 !py-1 text-xs">{t('reinstate')}</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProfSettings({ classCode, name, track, meta, reloadMeta, t, onDeleteClass, label }) {
  const [bemoji, setBemoji] = useState(meta?.blason_emoji || '🏫')
  const [bcolor, setBcolor] = useState(meta?.blason_color || GROUP_COLORS[0])
  const [goal, setGoal] = useState(meta?.goal_target || 0)
  const [announce, setAnnounce] = useState(meta?.announcement || '')
  const [csid, setCsid] = useState((meta?.challenge_chapter || '').split('|')[0] || '')
  const [ctid, setCtid] = useState((meta?.challenge_chapter || '').split('|')[1] || '')
  const [saved, setSaved] = useState('')
  const [saveError,setSaveError]=useState(false)
  const [zone, setZone] = useState('')
  const minuterie = useRef(null)
  useEffect(() => () => clearTimeout(minuterie.current), [])
  // Toutes les spécialités : le professeur n'en a pas choisi une comme un élève.
  const trackSubjects = (track ? subjectsForProf(track) : []).filter((s) => s && !s.comingSoon && s.chapters?.length)
  const chosenSubj = trackSubjects.find((s) => s.id === csid)

  // Le message s'affiche sous le bouton utilisé ; une erreur reste visible.
  const flash = (ou, msg, error = false) => { clearTimeout(minuterie.current); setZone(ou); setSaveError(error); setSaved(msg); if (!error) minuterie.current = setTimeout(() => setSaved(''), 2500) }
  const Retour = ({ ou }) => (saved && zone === ou ? <p role={saveError ? 'alert' : 'status'} className={`mt-2 ${saveError ? 'class-alert' : 'class-notice'}`}>{saveError ? '' : '✓ '}{saved}</p> : null)
  const saveBlason = async () => { try { await upsertMeta(classCode, { blason_emoji: bemoji, blason_color: bcolor }) ; flash('blason', t('saved')); reloadMeta() } catch (e) { flash('blason', messageErreur(e, t), true) } }
  const saveGoal = async () => { try { await upsertMeta(classCode, { goal_target: Math.max(0, Math.min(100000, Math.round(Number(goal) || 0))) }); flash('objectif', t('saved')); reloadMeta() } catch (e) { flash('objectif', messageErreur(e, t), true) } }
  const saveAnnounce = async () => {
    const espace = `annonce:${classCode}`
    let probleme = announce.trim() ? problemeMessage(espace, announce, { max: 500 }) : null
    // Corriger l'annonce déjà en ligne ne demande pas d'attendre.
    if (meta?.announcement && (probleme === 'msgTooFast' || probleme === 'msgDuplicate')) probleme = null
    if (probleme) { flash('annonce', t(probleme), true); return }
    try {
      await upsertMeta(classCode, { announcement: announce.trim(), announcement_by: name, announcement_at: new Date().toISOString() })
      if (announce.trim()) noterMessage(espace, announce)
      flash('annonce', t('saved')); reloadMeta()
    } catch (e) { flash('annonce', messageErreur(e, t), true) }
  }
  const saveChallenge = async () => {
    const ch = trackSubjects.find((s) => s.id === csid)?.chapters?.find((c) => c.id === ctid)
    const label = ch ? `${chosenSubj?.name} — ${ch.short || ch.name}` : ''
    try { await upsertMeta(classCode, { challenge_chapter: csid && ctid ? `${csid}|${ctid}` : '', challenge_label: label }); flash('defi', t('saved')); reloadMeta() } catch (e) { flash('defi', messageErreur(e, t), true) }
  }

  return (
    <div className="space-y-3">
      {/* Blason */}
      <details className="card p-4">
        <summary className="font-display font-semibold">🛡️ {t('classCrest')}</summary>
        <div className="mt-2 flex flex-wrap gap-1.5">{GROUP_EMOJIS.concat(['🏫', '🎓', '📚']).map((e) => <button key={e} onClick={() => setBemoji(e)} aria-pressed={bemoji===e} className={`grid h-8 w-8 place-items-center rounded-lg text-base ${bemoji === e ? 'ring-2' : 'ring-1 ring-slate-200 dark:ring-slate-700'}`} style={bemoji === e ? { boxShadow: 'inset 0 0 0 2px var(--c-accent)' } : undefined}>{e}</button>)}</div>
        <div className="mt-2 flex flex-wrap gap-1.5">{GROUP_COLORS.map((c) => <button key={c} onClick={() => setBcolor(c)} aria-pressed={bcolor===c} aria-label={c} className={`h-8 w-8 rounded-lg ${bcolor === c ? 'ring-2 ring-offset-2 ring-slate-400 dark:ring-offset-slate-900' : ''}`} style={{ backgroundColor: c }} />)}</div>
        <button onClick={saveBlason} className="btn-primary mt-3 w-full !min-h-0 !py-2 text-sm">{t('save')}</button>
        {Retour({ ou: 'blason' })}
      </details>

      <ExclusList classCode={classCode} t={t} />

      {/* Objectif collectif */}
      <div className="card p-4">
        <h3 className="font-display font-semibold">🎯 {t('weeklyGoalTarget')}</h3>
        <p className="mt-1 text-xs text-slate-400">{t('goalTargetHint')}</p>
        <div className="mt-2 flex items-center gap-2">
          <input aria-label={t('weeklyGoalTarget')} type="number" min={0} max={100000} value={goal} onChange={(e) => setGoal(e.target.value)} className="w-28 rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" />
          <span className="text-sm text-slate-500 dark:text-slate-400">{t('coursesThisWeek')}</span>
          <button onClick={saveGoal} className="btn-primary ml-auto !min-h-0 !py-2 text-sm">{t('save')}</button>
        </div>
        {Retour({ ou: 'objectif' })}
      </div>

      {/* Annonce */}
      <div className="card p-4">
        <h3 className="font-display font-semibold">📣 {t('classAnnouncement')}</h3>
        <textarea aria-label={t('classAnnouncement')} value={announce} onChange={(e) => setAnnounce(e.target.value)} rows={2} maxLength={500} placeholder={t('announcePlaceholder')}
          className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--c-accent)] dark:border-slate-700" />
        <button onClick={saveAnnounce} className="btn-primary mt-2 w-full !min-h-0 !py-2 text-sm">{t('publishAnnouncement')}</button>
        {Retour({ ou: 'annonce' })}
      </div>

      {/* Défi de la semaine */}
      <div className="card p-4">
        <h3 className="font-display font-semibold">⚡ {t('setChallenge')}</h3>
        <select aria-label={t('chooseSubject')} value={csid} onChange={(e) => { setCsid(e.target.value); setCtid('') }} className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700">
          <option value="">— {t('chooseSubject')} —</option>
          {trackSubjects.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
        </select>
        {chosenSubj && (
          <select aria-label={t('chooseChapterShort')} value={ctid} onChange={(e) => setCtid(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700">
            <option value="">— {t('chooseChapterShort')} —</option>
            {chosenSubj.chapters.map((c) => <option key={c.id} value={c.id}>{c.short || c.name}</option>)}
          </select>
        )}
        <button onClick={saveChallenge} className="btn-primary mt-2 w-full !min-h-0 !py-2 text-sm">{t('save')}</button>
        {Retour({ ou: 'defi' })}
      </div>

      <SupprimerClasse label={label} onDelete={onDeleteClass} t={t} />
    </div>
  )
}

// Suppression définitive : le professeur recopie le nom de la classe.
function SupprimerClasse({ label, onDelete, t }) {
  const [saisie, setSaisie] = useState('')
  const [busy, setBusy] = useState(false)
  const [erreur, setErreur] = useState('')
  const vivant = useRef(true)
  useEffect(() => { vivant.current = true; return () => { vivant.current = false } }, [])
  // Comparé tel qu'il est affiché : le site remplace les tirets longs et « Gestion & Finance » à l'écran.
  const comparable = (v) => cleanCopy(String(v || '')).replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase()
  const pareil = comparable(saisie) === comparable(label)
  const supprimer = async (e) => {
    e.preventDefault()
    if (!pareil || busy) return
    setBusy(true); setErreur('')
    try { await onDelete() } catch (err) { if (vivant.current) setErreur(messageErreur(err, t)) }
    if (vivant.current) setBusy(false)
  }
  return (
    <details className="card p-4">
      <summary className="font-display font-semibold text-rose-700 dark:text-rose-400">{t('deleteClass')}</summary>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t('deleteClassHint')}</p>
      <form onSubmit={supprimer} className="mt-2 space-y-2">
        <label className="block text-sm font-semibold">{t('deleteClassType').replace('{n}', label)}
          <input value={saisie} onChange={(e) => setSaisie(e.target.value)} autoComplete="off" disabled={busy}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-transparent px-3 py-2 text-sm dark:border-slate-700" />
        </label>
        {erreur && <p role="alert" className="class-alert">{erreur}</p>}
        <button type="submit" disabled={!pareil || busy} className="w-full rounded-xl bg-rose-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">{busy ? t('pleaseWait') : t('deleteClass')}</button>
      </form>
    </details>
  )
}
