import './CourseStudio.css'
import { TextePublic } from '../localisation/PublicText.jsx'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Introuvable from './Introuvable.jsx'
import { getChapter, getSubject, themeChapters, casPratiquesDuTheme, deckForTheme, comptesDuChapitre } from '../data/index.js'
import { buildThemeExam, themeExamSize } from '../data/study.js'
import { avancementTheme } from '../data/revisionPaths.js'
import { PIEGES } from '../data/pieges.js'
import { useStore, useThemeTimer, chapterScore, scoresDesChapitres, starsFromScore } from '../store.jsx'
import { ProgressBar, Stars } from '../components/ui.jsx'
import { Rich } from '../components/ui.jsx'
import { Essentiel, Resources, CourseText } from '../components/Course.jsx'
import { DeckDownload } from '../components/DeckDownload.jsx'
import { OutilReserve } from '../components/PastillePremium.jsx'
import CarteLabo from '../labo/CarteLabo.jsx'
import { labosDuTheme } from '../labo/index.js'
import ThemeTest from '../games/ThemeTest.jsx'
import Exam from '../games/Exam.jsx'
import GameHost from '../games/GameHost.jsx'
import { useT, useGameLabel } from '../i18n.js'
import { JEUX, chargerJeu } from '../data/jeuMaths.js'
import { CHAPITRES_PROGRAMME } from '../data/chapitresProgramme/index.js'

// Catégorie d'affichage d'un chapitre : les chapitres « approfondis » sont
// des chapitres du cours comme les autres.
const categorie = (c) => (c.section?.group || 'cours')

// Dans la liste, le numéro suffit : on retire l'émoji placé en tête de certains titres.
const sansEmoji = (titre) => String(titre || '').replace(/^(?:(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})[\u200d\ufe0f\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*\s*)+/u, '')

const TABS = [
  { id: 'chapitres', key: 'tabChapters', icon: '📚' },
  { id: 'outils', key: 'tabTools', icon: '🧰' },
  { id: 'test', key: 'tabTest', icon: '🏁' },
  { id: 'progression', key: 'tabProgress', icon: '📊' },
]
const ongletDemande = (p) => (TABS.some((tb) => tb.id === p) ? p : 'chapitres')

const lireBac = (cle) => { try { const v = JSON.parse(sessionStorage.getItem(cle)); return v?.questions?.length && v.reprise ? v : null } catch { return null } }
const ecrireBac = (cle, v) => { try { if (v) sessionStorage.setItem(cle, JSON.stringify(v)); else sessionStorage.removeItem(cle) } catch { /* stockage indisponible */ } }

export default function Theme() {
  const { sid, tid } = useParams()
  const subject = getSubject(sid)
  const theme = subject?.chapters?.some(chapter => chapter.id === tid) ? getChapter(tid) : null
  const { state, setLastChapter, toggleFavorite, setNote } = useStore()
  const t = useT()
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState(ongletDemande(searchParams.get('tab')))
  const cleBac = `stmg_bac_theme_v1:${state.account?.id || 'essai'}:${tid}`
  const [themeExam, setThemeExam] = useState(() => lireBac(cleBac)) // { questions, reprise } du bac blanc de thème ; survit au rechargement (cet onglet)
  const [etude, setEtude] = useState(null) // étude de documents du thème en cours
  const [openCats, setOpenCats] = useState({}) // catégories de chapitres dépliées
  useEffect(() => { setOpenCats({}) }, [tid]) // on repart d'un état neuf par thème
  useThemeTimer(theme ? tid : null) // mesure le temps de révision passé sur ce thème

  useEffect(() => {
    if (theme) setLastChapter(sid, tid)
  }, [sid, tid, theme, setLastChapter])

  useEffect(() => { setTab(ongletDemande(searchParams.get('tab'))) }, [tid, searchParams])

  if (!subject) return <Introuvable />
  if (!theme) return <Introuvable retour={{ to: `/subject/${sid}`, label: subject.short || subject.name }} />
  const color = subject.color
  const chapters = themeChapters(theme)
  const score = chapterScore(state, tid)
  const rec = state.chapters[tid]
  const fav = state.favorites.includes(tid)
  // Progression d'un chapitre : la même que pour la maîtrise du thème et « Continuer mes révisions ».
  const scoresChapitres = scoresDesChapitres(state, tid), avancement = avancementTheme(state, tid)
  const chapterProgress = (c) => (scoresChapitres[c.idx] == null ? null : Math.round(scoresChapitres[c.idx]))
  const chapitreFait = (c) => avancement[c.idx]?.etat === 'maitrise'

  // L'étude de documents porte sur plusieurs chapitres du thème : elle se fait
  // depuis « Pour réviser tout le thème », pas depuis un chapitre.
  const etudeDuTheme = (theme.games || []).find((g) => g.type === 'doc')
  if (etude) {
    return (
      <div className="space-y-4">
        <GameHost game={etude} chapterId={tid} color={color} onExit={() => setEtude(null)} />
      </div>
    )
  }

  if (themeExam) {
    return (
      <div className="space-y-4">
        <Exam questions={themeExam.questions} durationSec={Math.max(300, themeExam.questions.length * 60)} color={color} reprise={themeExam.reprise} onProgress={(p) => ecrireBac(cleBac, p && { questions: themeExam.questions, reprise: p })} onExit={() => { ecrireBac(cleBac, null); setThemeExam(null) }} />
      </div>
    )
  }

  return (
    <div className="study-library theme-library animate-lux space-y-4">
      <header className="page-hero page-hero-compact flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-medium leading-tight"><CourseText text={theme.name} /></h1>
          {score > 0 && (
            <div className="mt-2 flex max-w-[240px] items-center gap-2">
              <ProgressBar value={score} color={color} height={6} />
              <span className="text-xs font-semibold text-slate-400">{score}%</span>
            </div>
          )}
        </div>
        <button
          onClick={() => toggleFavorite(tid)}
          className={`no-print grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl ${fav ? 'text-amber-400' : 'text-slate-300 hover:text-amber-400 dark:text-slate-600'}`}
          aria-label={fav ? t('removeFav') : t('addFav')}
          aria-pressed={fav}
        >
          {fav ? '★' : '☆'}
        </button>
      </header>

      {JEUX[tid] && (() => {
        const m = chargerJeu(state.account?.id || null).missions[tid]
        return (
          <Link to={`/jeu-maths/${tid}`} data-no-translate lang="fr" data-jeu-maths-entree className="no-print flex items-center gap-4 rounded-3xl p-4 text-white shadow-lg" style={{ background: 'linear-gradient(135deg,#115e59,#0f766e 60%,#0d9488)' }}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 text-3xl" aria-hidden>🎮</span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-bold uppercase tracking-wide opacity-90">{JEUX[tid].metier ? `Métier : ${JEUX[tid].metier.poste} · fais grandir ta boutique` : 'Mission · fais grandir ta boutique'}</span>
              <span className="block font-display text-xl font-semibold leading-tight">{JEUX[tid].titre}</span>
              <span className="mt-1 block text-sm opacity-90">{m?.fini ? `${'⭐'.repeat(m.etoiles || 1)} Mission réussie · rejouer` : 'Apprends en jouant : 5 à 10 minutes, sans cours à lire.'}</span>
            </span>
            <span className="text-2xl" aria-hidden>▸</span>
          </Link>
        )
      })()}
      {JEUX[tid] && (
        <Link to="/jeu-maths" data-no-translate lang="fr" className="no-print -mt-2 inline-block text-sm font-semibold text-teal-800 underline dark:text-teal-300">🏪 Mon entreprise · carte des épisodes et badges</Link>
      )}

      <div className="study-tabs no-print sticky top-[52px] z-30 -mx-4 border-b border-slate-200 bg-slate-50/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="flex gap-1">
          {TABS.map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`flex min-w-0 flex-auto flex-col items-center gap-0.5 border-b-2 px-0.5 py-2 text-xs font-semibold transition ${
                tab === tb.id ? 'text-slate-900 dark:text-white' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
              style={tab === tb.id ? { borderColor: color } : undefined}
              aria-current={tab === tb.id}
            >
              <span className="text-base leading-none" aria-hidden>{tb.icon}</span>
              <span className="leading-tight">{t(tb.key)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Les chapitres, rangés par catégories repliables */}
      {tab === 'chapitres' && (
        <section className="space-y-3" data-total-chapitres={chapters.length}>
          {(() => {
            const CATS = [
              { id: 'cours', label: `📘 ${t('catCourse')}` },
              { id: 'approf', label: `📚 ${t('catDeep')}` },
              { id: 'methode', label: `🧮 ${t('catMethod')}` },
              { id: 'cas', label: `📝 ${t('catCases')}` },
            ]
            const groups = CATS
              .map((cat) => ({ ...cat, items: chapters.filter((c) => categorie(c) === cat.id) }))
              .filter((g) => g.items.length)
            const single = groups.length <= 1

            // « 9 exercices · 6 notions » sous le titre de chaque chapitre.
            const descriptionChapitre = (c) => {
              const { exercices, notions } = comptesDuChapitre(c, theme, sid)
              const unite = (n, cle) => `${n} ${t(n > 1 ? cle + 'P' : cle)}`
              return [unite(exercices, 'exoUnit'), notions ? unite(notions, 'notionUnit') : null].filter(Boolean).join(' · ')
            }

            const renderChapter = (c, n) => {
              const prog = chapterProgress(c)
              const done = chapitreFait(c)
              return (
                <li key={c.id}>
                  <Link
                    to={`/subject/${sid}/theme/${tid}/chapter/${c.idx}`}
                    className="card group flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-black text-white shadow-sm"
                      style={{ backgroundColor: done ? '#15803d' : color }}
                      aria-hidden
                    >
                      {done ? '✓' : n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug"><CourseText text={sansEmoji(c.title)} /></span>
                      <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{descriptionChapitre(c)}</span>
                      {prog != null && prog > 0 && (
                        <span className="mt-1.5 block max-w-[220px]"><ProgressBar value={prog} color={done ? '#15803d' : color} /></span>
                      )}
                    </span>
                    <span className="text-lg text-slate-300 transition group-hover:translate-x-0.5" aria-hidden>›</span>
                  </Link>
                </li>
              )
            }

            // Gestion-finance : les sections sont regroupées en chapitres du programme, tous visibles et dans l'ordre.
            const programme = CHAPITRES_PROGRAMME[tid]
            if (programme) {
              return programme.map((g, gi) => {
                const items = g.sections.map((i) => chapters[i]).filter(Boolean)
                const faits = items.filter(chapitreFait).length
                return (
                  <section key={g.titre} className="space-y-2.5" data-chapitre-programme={gi + 1}>
                    <h2 className="flex items-baseline gap-2 px-1 pt-2 font-display text-lg font-semibold" data-no-translate lang="fr">
                      <span className="min-w-0 flex-1">Chapitre {gi + 1} · {g.titre}</span>
                      <span className="shrink-0 text-xs font-semibold text-slate-400">{faits}/{items.length}</span>
                    </h2>
                    <ol className="space-y-2.5">{items.map((c, i) => renderChapter(c, i + 1))}</ol>
                  </section>
                )
              })
            }
            return groups.map((g, gi) => {
              const isOpen = single || (openCats[g.id] !== undefined ? openCats[g.id] : gi === 0)
              const doneCount = g.items.filter((c) => { const p = chapterProgress(c); return p != null && p >= 90 }).length
              return (
                <section key={g.id} className="space-y-2.5">
                  {!single && (
                    <button
                      type="button"
                      onClick={() => setOpenCats((o) => ({ ...o, [g.id]: !isOpen }))}
                      className="flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white/60 px-4 py-3 text-left transition hover:bg-white dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900"
                      aria-expanded={isOpen}
                    >
                      <span className="min-w-0 flex-1 font-display font-semibold"><TextePublic text={g.label} /></span>
                      <span className="shrink-0 text-xs font-semibold text-slate-400">{doneCount}/{g.items.length}</span>
                      <span className="shrink-0 text-slate-400 transition" aria-hidden>{isOpen ? '▾' : '▸'}</span>
                    </button>
                  )}
                  {isOpen && (
                    <ol className="space-y-2.5">
                      {g.items.map((c, i) => renderChapter(c, i + 1))}
                    </ol>
                  )}
                </section>
              )
            })
          })()}
        </section>
      )}

      {/* Pour réviser tout le thème : une ligne par outil, dépliée à la demande */}
      {tab === 'outils' && (
        <section key={tid} className="space-y-2.5">
          {labosDuTheme(tid).map((labo) => <CarteLabo key={labo.id} labo={labo} />)}
          {casPratiquesDuTheme(tid).length>0&&<button className="card w-full p-4 text-start" onClick={()=>setEtude({id:tid+'::cas-transversal',type:'caspratique',title:'Cas transversaux du thème',cases:casPratiquesDuTheme(tid)})}><strong>Cas pratiques du thème</strong><p className="mt-2 text-sm">Des situations qui mobilisent plusieurs chapitres de ce thème. Cet entraînement ne remplace pas les exercices propres à chaque chapitre.</p></button>}
          {etudeDuTheme && (
            <button onClick={() => setEtude(etudeDuTheme)} className="card group flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="w-6 shrink-0 text-center text-lg" aria-hidden>📄</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">Étude de documents du thème</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">Un dossier de documents et ses questions, sur plusieurs chapitres du thème</span>
              </span>
              {rec?.games?.[etudeDuTheme.id] != null && <span className="chip bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">★ {rec.games[etudeDuTheme.id]}%</span>}
              <span className="text-lg text-slate-300 transition group-hover:translate-x-0.5" aria-hidden>›</span>
            </button>
          )}
          {themeExamSize(tid) >= 4 && (
            <OutilReserve icone="📝" titre={t('themeExam')}><button onClick={() => setThemeExam({ questions: buildThemeExam(tid) })} className="card group flex w-full items-center gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="w-6 shrink-0 text-center text-lg" aria-hidden>📝</span>
              <span className="min-w-0 flex-1 font-semibold leading-snug">{t('themeExam')}</span>
              <span className="text-lg text-slate-300 transition group-hover:translate-x-0.5" aria-hidden>›</span>
            </button></OutilReserve>
          )}
          {theme.essentiel?.length > 0 && (
            <Repli icone="🧠" titre={t('memoSheet')}><Essentiel items={theme.essentiel} color={color} nu /></Repli>
          )}
          {PIEGES[tid]?.length > 0 && (
            <Repli icone="⚠️" titre={t('commonMistakes')}>
              <ul className="space-y-1.5">
                {PIEGES[tid].map((p, i) => (
                  <li key={i} className="flex gap-2 text-[14px] leading-relaxed text-slate-700 dark:text-slate-200">
                    <span className="mt-0.5 shrink-0" style={{ color: '#f59e0b' }}>•</span><span><Rich text={p} /></span>
                  </li>
                ))}
              </ul>
            </Repli>
          )}
          {theme.resources?.length > 0 && (
            <Repli icone="🎥" titre={t('goFurther')}><Resources items={theme.resources} nu /></Repli>
          )}
          <OutilReserve icone="🃏" titre={t('downloadThemeDeck')}><DeckDownload deck={deckForTheme(tid)} color={color} label={t('downloadThemeDeck')} /></OutilReserve>
          {/* Notes personnelles de l'élève sur ce thème (sauvegardées & synchronisées) */}
          <OutilReserve icone="✏️" titre={t('myNotes')}><Repli icone="✏️" titre={t('myNotes')} ouvert={!!state.notes?.[tid]}>
            <textarea
              value={state.notes?.[tid] || ''}
              onChange={(e) => setNote(tid, e.target.value)}
              rows={4}
              placeholder={t('myNotesPlaceholder')}
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--c-accent)] dark:border-slate-700 dark:bg-slate-800"
            />
            <p className="mt-1.5 text-xs text-slate-400">💾 {t('myNotesHint')}</p>
          </Repli></OutilReserve>
        </section>
      )}

      {tab === 'test' && <OutilReserve icone="🏁" titre="Test du thème"><ThemeTest theme={theme} color={color} onExit={() => setTab('chapitres')} /></OutilReserve>}

      {tab === 'progression' && <ProgressionTab theme={theme} rec={rec} color={color} score={score} />}
    </div>
  )
}

// Une ligne qui se déplie : titre court, contenu seulement à la demande.
function Repli({ icone, titre, ouvert = false, children }) {
  const [open, setOpen] = useState(ouvert)
  return (
    <section className="card">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        <span className="w-6 shrink-0 text-center text-lg" aria-hidden>{icone}</span>
        <span className="min-w-0 flex-1 font-semibold leading-snug">{titre}</span>
        <span className={`text-lg text-slate-300 transition ${open ? 'rotate-90' : ''}`} aria-hidden>›</span>
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </section>
  )
}

function ProgressionTab({ theme, rec, color, score }) {
  const t = useT()
  const gameLabel = useGameLabel()
  return (
    <div className="space-y-4">
      <div className="card p-5 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400">{t('themeMastery')}</p>
        <div className="my-1 text-4xl font-extrabold" style={{ color }}>{score}%</div>
        <Stars count={starsFromScore(score)} size="text-2xl" />
      </div>
      <div className="card p-5">
        <h3 className="mb-3 font-bold">{t('detailByGame')}</h3>
        <ul className="space-y-2.5">
          {(theme.games || []).map((g) => {
            const best = rec?.games?.[g.id]
            return (
              <li key={g.id} className="flex items-center gap-3">
                <span className="w-6 text-center">{g.icon || '🎲'}</span>
                <span className="flex-1 text-sm"><CourseText text={g.title} />{String(g.title || '').toLowerCase().startsWith(gameLabel(g.type).toLowerCase()) ? null : <span className="ml-1 text-xs text-slate-400"> · {gameLabel(g.type)}</span>}</span>
                <div className="w-24"><ProgressBar value={best || 0} color={color} /></div>
                <span className="w-10 text-right text-xs font-semibold">{best != null ? best + '%' : <><span aria-hidden>—</span><span className="sr-only">Pas encore fait</span></>}</span>
              </li>
            )
          })}
          <li className="flex items-center gap-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <span className="w-6 text-center">🏁</span>
            <span className="flex-1 text-sm font-semibold">{t('tabTest')}</span>
            <div className="w-24"><ProgressBar value={rec?.quiz || 0} color={color} /></div>
            <span className="w-10 text-right text-xs font-semibold">{rec?.quiz != null ? rec.quiz + '%' : '—'}</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
