// Test du thème : évaluation globale de fin de thème, mélangeant
// - des QCM auto-corrigés (repris des mini-jeux du thème) ;
// - des questions à RÉDIGER (dérivées des flashcards) ;
// - des CAS PRATIQUES à analyser (dérivés des exemples travaillés du cours ;
//   en mathématiques, des calculs du thème avec de nouveaux nombres à chaque test).
// Les parties rédigées se corrigent en auto-évaluation (corrigé révélé).
import { useEffect, useMemo, useState } from 'react'
import { buildThemeTest, gensCalculDuTheme, ALL_CHAPTERS } from '../data/index.js'
import { makeCalcMix } from '../calc.js'
import { useStore, starsFromScore } from '../store.jsx'
import { Stars, Confetti, Rich } from '../components/ui.jsx'
import { useT } from '../i18n.js'
import { getSession } from '../auth.js'
import Qcm from './Qcm.jsx'
import { useRetourFerme } from '../retour.js'
import { T } from '../localisation/phrase.js'

// Un rechargement ne fait plus perdre le test en cours : même tirage, partie déjà faite conservée (cet onglet seulement).
const cleReprise = (id) => `stmg_test_theme_v1:${getSession()?.user?.id || 'essai'}:${id}`
const lireReprise = (id) => { try { const v = JSON.parse(sessionStorage.getItem(cleReprise(id))); return v?.test && v.step ? v : null } catch { return null } }
const ecrireReprise = (id, v) => { try { if (v) sessionStorage.setItem(cleReprise(id), JSON.stringify(v)); else sessionStorage.removeItem(cleReprise(id)) } catch { /* stockage indisponible */ } }

export default function ThemeTest({ theme, color, onExit }) {
  const { recordResult, noterReponses } = useStore()
  const t = useT()
  const [tirage, setTirage] = useState(0) // « Refaire le test » : nouveau tirage
  const [reprise] = useState(() => lireReprise(theme.id))
  const test = useMemo(() => {
    if (reprise && tirage === 0) return reprise.test
    const base = buildThemeTest(theme.id)
    const gens = gensCalculDuTheme(ALL_CHAPTERS[theme.id] || theme)
    if (!gens.length) return base
    // Les exemples du cours restent dans le cours : le test les remplace par des
    // calculs tirés au hasard (sans graphique, qui ne se rédige pas ici).
    const cas = makeCalcMix(gens, 8)
      .filter((ex) => !ex.figure)
      .slice(0, 4)
      .map((ex) => ({
        prompt: ex.prompt,
        answer: `**Résultat : ${Number(ex.answer).toLocaleString('fr-FR')}${ex.unit ? `\u00a0${ex.unit}` : ''}**\n\n${ex.explain}`,
      }))
    return cas.length ? { ...base, cas } : base
  }, [theme.id, tirage]) // eslint-disable-line react-hooks/exhaustive-deps
  const written = useMemo(
    () => [
      ...test.redac.map((r) => ({ ...r, kind: 'redac' })),
      ...test.cas.map((c) => ({ ...c, kind: 'cas' })),
    ],
    [test],
  )

  const [step, setStep] = useState(reprise?.step || 'intro') // intro | qcm | written | result
  const [qcmScore, setQcmScore] = useState(reprise?.qcmScore || { correct: 0, total: 0 })
  const [redige, setRedige] = useState(reprise?.redige || null) // avancée de la partie rédigée : { i, ok, answer, revealed }
  const [result, setResult] = useState(null)

  const hasQcm = test.qcm.length > 0
  const hasWritten = written.length > 0

  const qcmGame = useMemo(() => ({ type: 'qcm', title: 'Test — QCM', questions: test.qcm }), [test])

  // Le QCM se mélange à chaque montage : il repart du début s'il est interrompu, la partie rédigée garde son avancée.
  useEffect(() => { ecrireReprise(theme.id, step === 'written' ? { test, step, qcmScore, redige } : null) }, [step, test, qcmScore, redige, theme.id])
  // Partie rédigée : l'avancée est gardée, on ferme sans question. QCM : il repartirait du début, on demande.
  const quitter = () => step !== 'qcm' || window.confirm(T('Quitter le test ? Tes réponses au QCM seront perdues.'))
  useRetourFerme(onExit, { confirmer: quitter, actif: step === 'qcm' || step === 'written' })

  const finish = (qc, wOk) => {
    const total = qc.total + written.length
    const correct = qc.correct + wOk
    const pct = total ? Math.round((correct / total) * 100) : 0
    const xp = correct * 12
    recordResult({ chapterId: theme.id, gameId: 'test-theme', quiz: true, pct, correct, total, xp })
    setResult({ pct, correct, total, xp })
    setStep('result')
  }

  // ---- Intro -------------------------------------------------------------
  if (step === 'intro') {
    return (
      <div className="card animate-pop-in p-6 text-center">
        <div className="text-4xl">🏁</div>
        <h2 className="mt-2 text-lg font-bold">{t('tabTest')}</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
          {t('fullEvalOn')} <strong>{theme.name.replace(/^Thème\s*\d+\s*[—–-]\s*/, '')}</strong> :
        </p>
        <ul className="mx-auto mt-4 max-w-xs space-y-2 text-left text-sm">
          <li className="flex items-center gap-2">❓ <span><strong>{test.qcm.length}</strong> {t('qcmQuestionsSuffix')}</span></li>
          <li className="flex items-center gap-2">✍️ <span><strong>{test.redac.length}</strong> {t('writtenQuestionsSuffix')}</span></li>
          <li className="flex items-center gap-2">⚖️ <span><strong>{test.cas.length}</strong> {t('caseStudiesSuffix')}</span></li>
        </ul>
        <p className="mx-auto mt-4 max-w-md text-xs text-slate-400">
          {t('selfEvalNote1')}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button onClick={() => setStep(hasQcm ? 'qcm' : 'written')} className="btn-primary" style={{ backgroundColor: color }}>{t('startTest')}</button>
          <button onClick={onExit} className="btn-ghost">{t('back')}</button>
        </div>
      </div>
    )
  }

  // ---- Partie QCM --------------------------------------------------------
  if (step === 'qcm') {
    return (
      <div className="animate-pop-in">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => { if (quitter()) onExit() }} className="lien-retour">← {t('quit')}</button>
          <span className="chip bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300">{t('part1Qcm')}</span>
        </div>
        <Qcm
          game={qcmGame}
          mode="train"
          color={color}
          onDone={({ correct, total, ratees, reussies }) => {
            noterReponses({ themeId: theme.id, type: 'qcm', ratees, reussies })
            setQcmScore({ correct, total })
            if (hasWritten) setStep('written')
            else finish({ correct, total }, 0)
          }}
        />
      </div>
    )
  }

  // ---- Partie rédigée (rédaction + cas pratiques) ------------------------
  if (step === 'written') {
    return (
      <WrittenPart
        items={written}
        color={color}
        depart={redige}
        onProgress={setRedige}
        onExit={onExit}
        onDone={(ok) => finish(qcmScore, ok)}
      />
    )
  }

  // ---- Résultat ----------------------------------------------------------
  const stars = starsFromScore(result.pct)
  const great = result.pct >= 80
  return (
    <div className="card animate-pop-in p-6 text-center">
      <Confetti show={great} />
      <div className="text-5xl">{great ? '🎉' : result.pct >= 50 ? '👍' : '💪'}</div>
      <h3 className="mt-2 text-xl font-bold">{t('themeTestDone')}</h3>
      <div className="my-3 text-4xl font-extrabold" style={{ color }}>{result.pct}%</div>
      <div className="mb-1"><Stars count={stars} size="text-2xl" /></div>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {result.correct} / {result.total} {t('succeeded')} · <span className="font-semibold text-violet-600 dark:text-violet-400">+{result.xp} XP</span>
      </p>
      <p className="mx-auto mt-2 max-w-md text-xs text-slate-400">{t('selfEvalNote2')}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button onClick={() => { setTirage((n) => n + 1); setStep('intro'); setResult(null); setQcmScore({ correct: 0, total: 0 }); setRedige(null) }} className="btn-primary" style={{ backgroundColor: color }}>{t('retakeTest')}</button>
        <button onClick={onExit} className="btn-ghost">{t('done')}</button>
      </div>
    </div>
  )
}

function WrittenPart({ items, color, depart, onProgress, onExit, onDone }) {
  const t = useT()
  const [i, setI] = useState(Math.min(depart?.i || 0, items.length - 1))
  const [revealed, setRevealed] = useState(!!depart?.revealed)
  const [ok, setOk] = useState(depart?.ok || 0)
  const [answer, setAnswer] = useState(depart?.answer || '')
  useEffect(() => { onProgress({ i, ok, answer, revealed }) }, [i, ok, answer, revealed]) // eslint-disable-line react-hooks/exhaustive-deps
  const it = items[i]
  const isCas = it.kind === 'cas'
  const style = it.style
  const prompt = isCas
    ? `${t('analyzeCase')} ${it.prompt}`
    : style === 'tri'
      ? `${t('sortJustify')} ${it.prompt}`
      : style === 'section'
        ? `${t('presentExplain')} ${it.prompt}`
        : `${t('defineExplain')} ${it.prompt}`
  const badge = isCas ? `⚖️ ${t('caseStudy')}` : style === 'tri' ? `🗂️ ${t('sortedClass')}` : style === 'section' ? `📝 ${t('development')}` : `✍️ ${t('writing')}`

  // Une réponse vide ou de quelques lettres ne peut pas être comptée comme
  // réussie : le test du thème pèse dans la maîtrise et les récompenses.
  const aEcrit = answer.replace(/\s+/g, ' ').trim().length >= 10
  const rate = (good) => {
    const nextOk = ok + (good && aEcrit ? 1 : 0)
    if (i + 1 >= items.length) {
      onDone(nextOk)
    } else {
      setOk(nextOk)
      setI((v) => v + 1)
      setRevealed(false)
      setAnswer('')
    }
  }

  return (
    <div className="animate-pop-in">
      <div className="mb-3 flex items-center justify-between">
        <button onClick={onExit} className="lien-retour">← {t('quit')}</button>
        <span className="chip bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">{t('part2Written')}</span>
      </div>
      <div className="card p-5">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-400">
          <span>{badge}</span>
          <span>{i + 1} / {items.length}</span>
        </div>
        <h3 className="mb-3 text-lg font-semibold leading-snug">{prompt}</h3>
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={isCas ? 5 : 3}
          placeholder={t('writeAnswerHere')}
          className="w-full resize-y rounded-xl border-2 border-slate-200 bg-white p-3 text-[15px] leading-relaxed outline-none focus:border-violet-400 dark:border-slate-700 dark:bg-slate-800"
        />

        {!revealed ? (
          <button onClick={() => setRevealed(true)} className="btn-primary mt-3 w-full" style={{ backgroundColor: color }}>{t('seeCorrection')}</button>
        ) : (
          <>
            <div className="mt-3 rounded-xl border-l-4 border-emerald-400 bg-emerald-50 p-4 dark:border-emerald-500 dark:bg-emerald-950/30">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">✅ {t('correction')}</p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200"><Rich text={style === 'tri' ? `${t('category')} : **${it.answer}**` : it.answer} /></p>
            </div>
            <p className="mt-3 text-center text-sm font-semibold">{t('wasYourAnswerCorrect')}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button onClick={() => rate(false)} className="rounded-xl border-2 border-rose-200 bg-rose-50 py-2.5 text-sm font-bold text-rose-700 hover:border-rose-400 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">❌ {t('toReview')}</button>
              <button onClick={() => rate(true)} disabled={!aEcrit} className="rounded-xl border-2 border-emerald-200 bg-emerald-50 py-2.5 text-sm font-bold text-emerald-700 hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">✅ {t('iMastered')}</button>
            </div>
            {!aEcrit && <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">Écris ta réponse avant de la corriger : une réponse vide compte « à revoir ».</p>}
          </>
        )}
      </div>
    </div>
  )
}
