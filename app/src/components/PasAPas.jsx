import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Block, etapesDuCours } from './Course.jsx'
import { useNiveauAcces } from './Reserve.jsx'
import { reserverIA, messageAccesIA } from '../data/ia.js'
import { getSession, getValidToken } from '../auth.js'
import { SUPA_URL, SUPA_ANON } from '../supabase.js'
import { useStore } from '../store.jsx'
import { lireProgression, ecrireProgression } from '../data/pasapas.js'
import { checkTutorReply } from '../../../supabase/functions/examen-blanc/tutor.js'

const texteDe = (etape) => etape.map((b) => (Array.isArray(b.c) ? b.c.join(' ') : [b.h, b.c, b.q, b.a].filter(Boolean).join(' '))).join(' ').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()

// Mode « Pas à pas » : le chapitre en petites étapes. L'élève lit une étape et répond « J'ai compris » pour passer à la suivante.
// S'il n'a pas compris : explication par l'IA (Premium et Ultimate) ; sinon invitation à découvrir les offres.
export default function PasAPas({ chapter, course, color, onVoirDefinitions, onExercices }) {
  const { state, addXp } = useStore()
  const compte = state.account?.id || null
  const niveau = useNiveauAcces()
  const etapes = useRef(etapesDuCours(chapter.section)).current
  const [prog, setProg] = useState(() => lireProgression(compte, chapter.id))
  const [debut, setDebut] = useState(() => prog.i === 0 && !prog.fini)
  const [aideOuverte, setAideOuverte] = useState(false)
  const [messages, setMessages] = useState([])
  const [saisie, setSaisie] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [erreur, setErreur] = useState('')
  const verrou = useRef(false)
  const abandon = useRef(null)
  const titre = useRef(null)
  const n = etapes.length
  const i = Math.min(prog.i, n - 1)

  const maj = (p) => { setProg(p); ecrireProgression(compte, chapter.id, p) }
  useEffect(() => { titre.current?.focus() }, [i, debut, prog.fini])

  const poser = async (question) => {
    const q = question.trim()
    if (!q || verrou.current) return
    verrou.current = true; setOccupe(true); setErreur('')
    const ac = new AbortController(); abandon.current = ac; const delai = setTimeout(() => ac.abort(), 60000)
    try {
      const token = await getValidToken()
      if (!compte || !token || getSession()?.user?.id !== compte) throw new Error('login_required')
      const suivants = [...messages, { role: 'user', text: q }]
      const valider = reserverIA('tuteur', { suite: messages.length > 0 })
      const reponse = await fetch(`${SUPA_URL}/functions/v1/examen-blanc`, { method: 'POST', headers: { apikey: SUPA_ANON, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'tutor', course, messages: suivants.slice(-19) }), signal: ac.signal })
      const data = await reponse.json().catch(() => ({}))
      if (!reponse.ok) throw new Error(data.error || 'server_error')
      valider()
      const r = checkTutorReply(data.tutor)
      setMessages([...suivants, { role: 'assistant', text: r.reply }]); setSaisie('')
    } catch (e) {
      setErreur(messageAccesIA(e.message) || (e.message === 'login_required' ? 'Connecte-toi pour que le tuteur t’explique cette étape.' : e.message === 'rate_limit' ? 'Beaucoup de demandes récentes : fais une pause puis réessaie.' : ac.signal.aborted ? 'Le tuteur met trop de temps à répondre. Réessaie dans un instant, ou continue avec « J’ai compris maintenant ».' : 'Le tuteur n’est pas disponible pour le moment. Relis l’étape, ouvre l’onglet Définitions, puis réessaie plus tard.'))
    } finally { clearTimeout(delai); verrou.current = false; setOccupe(false) }
  }
  const demanderAide = () => {
    setAideOuverte(true); setMessages([]); setErreur('')
    if (!prog.aide.includes(i)) maj({ ...prog, aide: [...prog.aide, i] })
    if (niveau !== 'gratuit') poser(`Je n’ai pas compris cette étape du cours « ${chapter.title} » : « ${texteDe(etapes[i]).slice(0, 1500)} ». Explique-la-moi plus simplement, une idée à la fois, avec un exemple concret.`)
  }
  const avancer = () => {
    setAideOuverte(false); setMessages([]); setErreur(''); setSaisie('')
    if (i + 1 >= n) { maj({ ...prog, i: n - 1, fini: true }); addXp?.(10 + 2 * (n - prog.aide.length)) } else maj({ ...prog, i: i + 1 })
    window.scrollTo?.({ top: 0 })
  }
  const recommencer = () => { maj({ i: 0, aide: [], fini: false }); setDebut(true); setAideOuverte(false); setMessages([]) }

  const cadre = 'mx-auto max-w-2xl space-y-4'
  if (debut && !prog.fini) {
    return (
      <div data-no-translate lang="fr" className={`${cadre} card p-5`} data-pas-a-pas>
        <h2 ref={titre} tabIndex={-1} className="font-display text-xl font-semibold">🪜 Le chapitre pas à pas</h2>
        <p className="text-sm">Ce chapitre est découpé en <b>{n} petites étapes</b>. Tu lis une étape, puis tu me dis : <b>« J’ai compris »</b> pour passer à la suivante, ou <b>« Je n’ai pas compris »</b> pour qu’on la reprenne autrement.</p>
        {niveau === 'gratuit'
          ? <p className="text-sm">Avec <b>Premium</b> ou <b>Ultimate</b>, un tuteur IA t’explique l’étape autrement dès que tu bloques. <Link to="/offres" className="underline">Voir les offres</Link></p>
          : <p className="text-sm">Si tu bloques, un tuteur IA t’explique l’étape autrement, autant de fois que nécessaire.</p>}
        <button type="button" className="btn-primary" onClick={() => setDebut(false)} style={{ backgroundColor: color }}>C’est parti ▸</button>
      </div>
    )
  }
  if (prog.fini) {
    const aRevoir = prog.aide
    return (
      <div data-no-translate lang="fr" className={`${cadre} card p-5 text-center`} data-pas-fini>
        <p className="text-5xl" aria-hidden>🎉</p>
        <h2 ref={titre} tabIndex={-1} className="font-display text-xl font-semibold">Chapitre terminé, bravo !</h2>
        <p className="text-sm">{n - aRevoir.length} étape{n - aRevoir.length > 1 ? 's' : ''} sur {n} comprise{n - aRevoir.length > 1 ? 's' : ''} du premier coup{aRevoir.length ? ` · ${aRevoir.length} étape${aRevoir.length > 1 ? 's' : ''} reprise${aRevoir.length > 1 ? 's' : ''} avec de l’aide` : ''}.</p>
        {aRevoir.length > 0 && <p className="text-sm">À revoir avant le contrôle : étape{aRevoir.length > 1 ? 's' : ''} {aRevoir.map((x) => x + 1).join(', ')}.</p>}
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className="btn-primary" onClick={onExercices} style={{ backgroundColor: color }}>🎮 Passer aux exercices</button>
          <button type="button" className="rounded-xl border border-slate-400 px-4 py-2 text-sm font-semibold" onClick={recommencer}>↺ Refaire le pas à pas</button>
        </div>
      </div>
    )
  }
  const dernier = i + 1 >= n
  return (
    <div data-no-translate lang="fr" className={cadre} data-pas-a-pas>
      <div>
        <p className="text-sm font-semibold" aria-live="polite">Étape {i + 1} sur {n}</p>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" role="progressbar" aria-valuemin={0} aria-valuemax={n} aria-valuenow={i} aria-label="Progression du chapitre"><div className="h-full rounded-full transition-all" style={{ width: `${(100 * i) / n}%`, backgroundColor: color }} /></div>
      </div>
      <h2 ref={titre} tabIndex={-1} className="sr-only">Étape {i + 1}</h2>
      <div className="card space-y-3 p-4" data-etape={i}>{etapes[i].map((b, j) => <Block key={`${i}-${j}`} b={b} color={color} />)}</div>
      {!aideOuverte && (
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" className="btn-primary" data-compris onClick={avancer} style={{ backgroundColor: color }}>✅ J’ai compris{dernier ? ' : terminer' : ''}</button>
          <button type="button" className="rounded-xl border-2 border-slate-400 px-4 py-3 text-base font-semibold" data-pas-compris onClick={demanderAide}>🤔 Je n’ai pas compris</button>
        </div>
      )}
      {aideOuverte && (
        <section className="card space-y-3 p-4" aria-label="Aide pour cette étape" data-aide>
          {niveau === 'gratuit' ? (
            <>
              <p className="text-sm font-semibold">On reprend cette étape.</p>
              <p className="text-sm">Relis-la doucement, une phrase à la fois, puis regarde l’exemple ou l’onglet Définitions. L’explication personnalisée par l’IA est réservée aux abonnés <b>Premium</b> et <b>Ultimate</b>. <Link to="/offres" className="underline">Voir les offres</Link></p>
              <button type="button" className="rounded-xl border border-slate-400 px-3 py-2 text-sm font-semibold" onClick={onVoirDefinitions}>📚 Ouvrir les définitions</button>
            </>
          ) : (
            <>
              <div role="log" aria-live="polite" aria-label="Explication du tuteur" className="space-y-3">
                {messages.filter((m) => m.role === 'assistant' || messages.indexOf(m) > 0).map((m, k) => <div key={k} className={`rounded-xl border border-slate-300 p-3 dark:border-slate-600 ${m.role === 'user' ? 'ml-4' : 'mr-4'}`}><p className="mb-1 text-xs font-semibold">{m.role === 'user' ? 'Toi' : 'Tuteur'}</p><p className="whitespace-pre-wrap break-words text-sm">{m.text}</p></div>)}
                {occupe && <p role="status" className="text-sm">Le tuteur prépare une explication… <button type="button" className="underline" data-annuler onClick={() => abandon.current?.abort()}>Annuler</button></p>}
              </div>
              {!occupe && messages.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {['Plus simplement', 'Un autre exemple', 'Je ne comprends toujours pas'].map((l) => <button key={l} type="button" className="rounded-full border border-slate-400 px-3 py-2 text-xs font-medium" onClick={() => poser(l)}>{l}</button>)}
                </div>
              )}
              <label className="block text-sm font-medium">Une question précise ?
                <textarea rows={2} maxLength={2000} value={saisie} onChange={(e) => setSaisie(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-400 bg-transparent p-2 text-sm" />
              </label>
              <button type="button" className="rounded-xl border border-slate-400 px-3 py-2 text-sm font-semibold" disabled={occupe || !saisie.trim()} onClick={() => poser(saisie)}>Envoyer au tuteur</button>
            </>
          )}
          {erreur && <p role="alert" className="text-sm">{erreur}</p>}
          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
            <button type="button" className="btn-primary" data-compris-apres onClick={avancer} style={{ backgroundColor: color }}>✅ J’ai compris maintenant{dernier ? ' : terminer' : ''}</button>
            <button type="button" className="rounded-xl border border-slate-400 px-3 py-2 text-sm" onClick={() => setAideOuverte(false)}>◂ Revenir à l’étape</button>
          </div>
        </section>
      )}
      {i > 0 && !aideOuverte && <button type="button" className="text-sm underline" onClick={() => maj({ ...prog, i: i - 1 })}>◂ Étape précédente</button>}
    </div>
  )
}
