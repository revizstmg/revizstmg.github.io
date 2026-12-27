// Épreuve du chapitre : une copie à remplir en conditions réelles (chrono, aucun indice, correction et note à la fin) ou en mode guidé
// (indices, « Vérifier » par question, pas de chrono). Route : /labo/<id>/epreuve (choix) et /labo/<id>/epreuve/<version> (la copie).
// La copie est sauvegardée à chaque réponse (reprise après rechargement) ; la copie rendue est conservée ; l'épreuve ≥ 14/20 compte
// pour la maîtrise du chapitre (progression.js) ; les questions ratées alimentent la banque « À revoir ».
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { adresseLabo } from '../index.js'
import CarteQuestion from '../epreuve/Question.jsx'
import { Donnees, Riche } from '../epreuve/Riche.jsx'
import { estRepondue, pointsDe } from '../epreuve/corriger.js'
import { MODES, NOTE_MAITRISE, NOTE_SUR, cleQuestion, duree as dureeDe, epreuveDeVersion, exercicesDuMode, formatDuree, formatNote, formatPoints, garderCopie, lireCopies, messageNote, noterCopie, pourcentage, reussie, versionSuivante, versionsDe, xpEpreuve } from '../epreuve/epreuve.js'

const adresseVersion = (labo, vid, mode) => `${adresseLabo(labo, 'epreuve')}/${vid}${mode === MODES.guide ? '?mode=guide' : ''}`
const dateCourte = (ts) => { try { return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) } catch { return '' } }

export default function Epreuve() {
  const { epreuves, version } = useLabo()
  const lieu = useLocation()
  if (!epreuves) return <p className="card p-4" aria-busy="true" data-no-translate lang="fr">Chargement de l’épreuve…</p>
  if (!version) return <Accueil />
  const ep = epreuveDeVersion(epreuves, version)
  if (!ep) return <Introuvable />
  return <Passage key={`${version}-${lieu.key}`} ep={ep} />
}

function Introuvable() {
  const { labo } = useLabo()
  return (
    <section className="card p-4 space-y-3" role="alert" data-no-translate lang="fr">
      <p className="font-semibold">Cette version n’existe pas.</p>
      <Link className="btn-primary labo-petit" to={adresseLabo(labo, 'epreuve')}>Choisir une épreuve</Link>
    </section>
  )
}

// ---------- Choix de la version et du mode ----------

function Accueil() {
  const { labo, epreuves, compte, reprise } = useLabo()
  const navigate = useNavigate()
  const [mode, setMode] = useState(MODES.reel)
  const [copies, setCopies] = useState(() => lireCopies(compte, labo.id))
  const [voir, setVoir] = useState(null)
  const [enCours, setEnCours] = useState(() => reprise.toutes('epreuve'))
  const versions = versionsDe(epreuves)
  const meilleure = (id) => copies.filter((c) => c.vid.split('~')[0] === id && c.mode === MODES.reel).reduce((m, c) => Math.max(m, c.note), -1)

  if (voir) {
    const ep = epreuveDeVersion(epreuves, voir.vid)
    if (ep) return <Correction ep={ep} mode={voir.mode} reponses={voir.reponses} duree={voir.duree} vid={voir.vid} retour={() => setVoir(null)} />
  }
  const copiesEnCours = enCours.map((c) => ({ c, titre: epreuveDeVersion(epreuves, c.vid)?.titre })).filter((x) => x.titre)
  const lancer = (v) => navigate(adresseVersion(labo, v.genere ? `${v.id}~${Math.floor(Math.random() * 1e9) + 1}` : v.id, mode))
  return (
    <section className="space-y-3" aria-labelledby="ep-accueil-titre" data-no-translate lang="fr" data-epreuve-accueil>
      <div className="card p-4 space-y-3">
        <h2 id="ep-accueil-titre" className="font-display text-xl font-medium">Épreuve du chapitre</h2>
        <p className="text-sm">Une vraie épreuve, notée sur {NOTE_SUR}. À {NOTE_MAITRISE}/{NOTE_SUR}, le chapitre compte comme maîtrisé.</p>
        <fieldset className="ep-modes">
          <legend className="ep-etiquette">Mode</legend>
          <label className={`ep-mode ${mode === MODES.reel ? 'ep-mode-actif' : ''}`}>
            <input type="radio" name="ep-mode" checked={mode === MODES.reel} onChange={() => setMode(MODES.reel)} data-mode="reel" />
            <span><strong>Conditions réelles</strong><span className="block text-sm labo-doux">Chrono, aucun indice, note à la fin.</span></span>
          </label>
          <label className={`ep-mode ${mode === MODES.guide ? 'ep-mode-actif' : ''}`}>
            <input type="radio" name="ep-mode" checked={mode === MODES.guide} onChange={() => setMode(MODES.guide)} data-mode="guide" />
            <span><strong>Guidé</strong><span className="block text-sm labo-doux">Indices, correction question par question, sans chrono.</span></span>
          </label>
        </fieldset>
      </div>

      {copiesEnCours.map(({ c, titre }) => (
        <div key={c.vid} className="card p-4 space-y-2" data-ep-en-cours>
          <p className="font-semibold">Copie en cours : {titre}</p>
          <p className="text-sm labo-doux">{c.repondues ?? 0} sur {c.total ?? '?'} répondues{c.mode === MODES.reel ? ` · ${formatDuree(c.ecoule || 0)}` : ' · mode guidé'}</p>
          <div className="flex flex-wrap gap-2">
            <Link className="btn-primary labo-petit" to={adresseVersion(labo, c.vid, c.mode)} data-ep-reprendre>Reprendre ma copie</Link>
            <button type="button" className="btn-ghost labo-petit" onClick={() => { reprise.effacer('epreuve', c.vid); setEnCours(reprise.toutes('epreuve')) }}>Abandonner</button>
          </div>
        </div>
      ))}

      <ul className="ep-versions" aria-label="Versions de l’épreuve">
        {versions.map((v) => {
          const ep = epreuveDeVersion(epreuves, v.id)
          const m = meilleure(v.id)
          return (
            <li key={v.id}>
              <button type="button" className="labo-etape-ligne w-full text-left" onClick={() => lancer(v)} data-ep-version={v.id}>
                <span className="labo-etape-icone" aria-hidden>📝</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">{v.titre}</span>
                  <span className="block text-sm labo-doux">{v.genere ? 'Chiffres différents à chaque fois · ' : ''}{ep ? `${dureeDe(ep)} min conseillées · ${NOTE_SUR} points` : ''}</span>
                </span>
                <span className="labo-etape-etat">{m >= 0 ? <span className={reussie(m) ? 'labo-ok' : 'font-semibold'}>{formatNote(m)}/{NOTE_SUR}</span> : <span className="font-semibold">Commencer</span>}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {copies.length > 0 && (
        <div className="card p-4 space-y-2" data-ep-copies>
          <h3 className="font-semibold">Mes copies</h3>
          <ul className="space-y-1">
            {copies.map((c, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>{c.titre} · <strong>{formatNote(c.note)}/{NOTE_SUR}</strong> · {c.mode === MODES.guide ? 'guidé' : 'conditions réelles'} · {dateCourte(c.date)}</span>
                <button type="button" className="btn-ghost labo-petit" onClick={() => setVoir(c)} data-ep-voir-copie>Voir la correction</button>
              </li>
            ))}
          </ul>
          <button type="button" className="sr-only" onClick={() => setCopies(lireCopies(compte, labo.id))}>Actualiser</button>
        </div>
      )}
    </section>
  )
}

// ---------- Chrono ----------

function useChrono(depart, actif) {
  const ref = useRef({ base: depart, t0: Date.now(), actif })
  const [, rendre] = useState(0)
  const lire = useCallback(() => (ref.current.actif ? ref.current.base + (Date.now() - ref.current.t0) / 1000 : ref.current.base), [])
  useEffect(() => {
    const r = ref.current
    if (r.actif !== actif) { r.base = r.actif ? r.base + (Date.now() - r.t0) / 1000 : r.base; r.t0 = Date.now(); r.actif = actif }
    if (!actif) { rendre((n) => n + 1); return undefined }
    const id = setInterval(() => rendre((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [actif])
  return lire
}

// ---------- La copie ----------

function Passage({ ep }) {
  const { labo, compte, reprise, noter, gagner, badge, resultat } = useLabo()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const sauvee = useMemo(() => { const r = reprise.lire('epreuve', ep.vid); return r && r.vid === ep.vid && !r.rendu ? r : null }, [reprise, ep.vid])
  const mode = sauvee?.mode || (params.get('mode') === 'guide' ? MODES.guide : MODES.reel)
  const [reponses, setReponses] = useState(() => sauvee?.reponses || {})
  const [verifies, setVerifies] = useState(() => sauvee?.verifies || {})
  const [indices, setIndices] = useState(() => sauvee?.indices || {})
  const [pause, setPause] = useState(() => !!sauvee?.pause)
  const [confirmer, setConfirmer] = useState(false)
  const [bilan, setBilan] = useState(null)
  const [annonce, setAnnonce] = useState('')
  const lire = useChrono(sauvee?.ecoule || 0, mode === MODES.reel && !pause && !bilan)
  const exercices = useMemo(() => exercicesDuMode(ep, mode), [ep, mode])
  const questions = useMemo(() => exercices.flatMap((ex) => ex.questions.map((q) => ({ ex, q, cle: cleQuestion(ex, q) }))), [exercices])
  const repondues = questions.filter(({ q, cle }) => estRepondue(q, reponses[cle])).length
  const dejaRendu = useRef(false)
  const refEtat = useRef({})
  refEtat.current = { reponses, verifies, indices, pause, repondues }

  const sauver = useCallback(() => {
    if (dejaRendu.current) return
    const e = refEtat.current
    reprise.ecrire('epreuve', { vid: ep.vid, mode, reponses: e.reponses, verifies: e.verifies, indices: e.indices, pause: e.pause, ecoule: Math.round(lire()), repondues: e.repondues, total: questions.length })
  }, [reprise, ep.vid, mode, lire, questions.length])
  useEffect(() => { const t = setTimeout(sauver, 300); return () => clearTimeout(t) }, [reponses, verifies, indices, pause, sauver])
  useEffect(() => {
    if (bilan) return undefined
    const id = setInterval(sauver, 5000)
    const surSortie = () => sauver()
    window.addEventListener('pagehide', surSortie)
    document.addEventListener('visibilitychange', surSortie)
    return () => { clearInterval(id); window.removeEventListener('pagehide', surSortie); document.removeEventListener('visibilitychange', surSortie); sauver() }
  }, [bilan, sauver])

  const ecoule = Math.floor(lire())
  // Annonces espacées pour les lecteurs d'écran : toutes les 5 minutes, et une fois la durée conseillée dépassée.
  const conseillee = dureeDe(ep)
  const minutes = Math.floor(ecoule / 60)
  useEffect(() => {
    if (mode !== MODES.reel || pause || bilan) return
    if (minutes > 0 && minutes % 5 === 0) setAnnonce(`Durée écoulée : ${minutes} minutes sur ${conseillee} conseillées.`)
    if (minutes === conseillee) setAnnonce(`Durée conseillée atteinte : ${conseillee} minutes.`)
  }, [minutes, conseillee, mode, pause, bilan])

  const changer = (cle, v) => setReponses((r) => { const s = { ...r }; if (v === undefined) delete s[cle]; else s[cle] = v; return s })
  const verifier = (cle) => setVerifies((v) => ({ ...v, [cle]: true }))

  const rendre = () => {
    if (dejaRendu.current) return
    dejaRendu.current = true
    const secondes = Math.round(lire())
    const n = noterCopie(ep, mode, reponses)
    reprise.effacer('epreuve', ep.vid)
    garderCopie(compte, labo.id, { vid: ep.vid, titre: ep.titre, mode, note: n.note, max: NOTE_SUR, duree: secondes, date: Date.now(), reponses })
    for (const { ex, q, cle } of questions) noter('epreuve', `${ep.vid}|${cle}`, n.resultats[cle].statut === 'juste')
    if (mode === MODES.reel) resultat('epreuve', pourcentage(n.note))
    gagner(mode === MODES.reel ? xpEpreuve(n.note) : Math.round(xpEpreuve(n.note) / 2), 'Épreuve')
    if (mode === MODES.reel && reussie(n.note)) badge('epreuve-reussie')
    setConfirmer(false)
    setBilan({ ...n, duree: secondes })
    window.scrollTo?.(0, 0)
  }
  const demanderRendre = () => { if (repondues < questions.length) setConfirmer(true); else rendre() }

  if (bilan) {
    return <Correction ep={ep} mode={mode} reponses={reponses} duree={bilan.duree} vid={ep.vid} fraiche />
  }
  return (
    <div className="ep-copie" data-no-translate lang="fr" data-epreuve-copie data-mode={mode}>
      <div className="ep-entete" data-ep-entete>
        {mode === MODES.reel ? <p className="ep-chrono" role="timer" aria-live="off" aria-label={`Durée : ${formatDuree(ecoule)}`}>Durée : <span data-ep-chrono>{formatDuree(ecoule)}</span></p> : <p className="ep-chrono">Mode guidé</p>}
        <p className="ep-compteur" data-ep-compteur>{repondues}/{questions.length} répondues</p>
        <div className="ep-entete-actions">
          {mode === MODES.reel && <button type="button" className="btn-ghost labo-petit" onClick={() => setPause((p) => !p)} data-ep-pause>{pause ? 'Reprendre' : 'Pause'}</button>}
          <button type="button" className="btn-primary labo-petit" onClick={demanderRendre} data-ep-rendre>Rendre ma copie</button>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{annonce}</p>

      {confirmer && (
        <div className="card p-4 space-y-2 ep-confirmation" role="alertdialog" aria-labelledby="ep-conf-titre" data-ep-confirmation>
          <p id="ep-conf-titre" className="font-semibold">Il reste {questions.length - repondues} question{questions.length - repondues > 1 ? 's' : ''} sans réponse.</p>
          <p className="text-sm">Une question vide rapporte 0 point.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost labo-petit" onClick={() => setConfirmer(false)} autoFocus data-ep-continuer>Continuer l’épreuve</button>
            <button type="button" className="btn-primary labo-petit" onClick={rendre} data-ep-rendre-quand-meme>Rendre quand même</button>
          </div>
        </div>
      )}

      <p className="ep-intro" data-ep-intro>
        {mode === MODES.reel
          ? `Conditions réelles : aucun QCM, aucun indice. Tu écris toutes tes réponses. Puis « Rendre ma copie » : correction et note arrivent après. (${conseillee} min conseillées, sur ${NOTE_SUR} points.)`
          : 'Mode guidé : un indice, « Vérifier » et la correction tout de suite, question par question. Sans chrono.'}
      </p>

      {pause ? (
        <div className="card p-4 space-y-3" data-ep-pause-carte>
          <p className="font-semibold">Chrono en pause : la copie est cachée.</p>
          <button type="button" className="btn-primary labo-petit" onClick={() => setPause(false)}>Reprendre l’épreuve</button>
        </div>
      ) : (
        exercices.map((ex, i) => {
          const pts = ex.questions.reduce((s, q) => s + pointsDe(q), 0)
          return (
            <section key={ex.id} className="ep-exercice" aria-labelledby={`ex-${ex.id}`} data-exercice={ex.id}>
              <h2 id={`ex-${ex.id}`} className="ep-exercice-titre"><span>Exercice {i + 1} · {ex.titre}</span><span className="ep-points">{formatPoints(pts)}</span></h2>
              <div className="ep-enonce" data-ep-enonce><Riche texte={ex.enonce} /><Donnees donnees={ex.donnees} /></div>
              <div className="space-y-3">
                {ex.questions.map((q, k) => {
                  const cle = cleQuestion(ex, q)
                  const fige = !!verifies[cle]
                  const res = fige ? noterCopie({ exercices: [{ ...ex, questions: [q] }] }, mode, { [cle]: reponses[cle] }).resultats[cle] : null
                  return <CarteQuestion key={cle} idQ={`q-${ex.id}-${q.id}`} q={q} ex={ex} numero={k + 1} mode={mode} valeur={reponses[cle]} onChange={(v) => changer(cle, v)} labo={labo} graine={ep.vid} verifie={fige} res={res} onVerifier={() => verifier(cle)} indice={!!indices[cle]} onIndice={() => setIndices((x) => ({ ...x, [cle]: !x[cle] }))} />
                })}
              </div>
            </section>
          )
        })
      )}
      {!pause && (
        <div className="ep-pied">
          <button type="button" className="btn-primary labo-gros-lien w-full" onClick={demanderRendre}>Rendre ma copie</button>
          <button type="button" className="btn-ghost labo-petit" onClick={() => navigate(adresseLabo(labo, 'epreuve'))}>Quitter (la copie est gardée)</button>
        </div>
      )}
    </div>
  )
}

// ---------- Correction et note ----------

export function Correction({ ep, mode, reponses, duree, vid, retour, fraiche = false }) {
  const { labo, epreuves, nbErreurs, aller, compte } = useLabo()
  const navigate = useNavigate()
  const n = useMemo(() => noterCopie(ep, mode, reponses), [ep, mode, reponses])
  const [seulementErreurs, setSeulementErreurs] = useState(false)
  const refTitre = useRef(null)
  useEffect(() => { if (fraiche) refTitre.current?.focus() }, [fraiche])
  const exercices = exercicesDuMode(ep, mode)
  const refaire = () => {
    const deja = lireCopies(compte, labo.id).map((c) => c.vid.split('~')[0])
    const suivante = versionSuivante(epreuves, vid, deja)
    navigate(adresseVersion(labo, suivante, mode))
  }
  return (
    <div className="space-y-3" data-no-translate lang="fr" data-epreuve-correction>
      <section className="card p-4 space-y-3" aria-labelledby="ep-note-titre">
        <h2 id="ep-note-titre" ref={refTitre} tabIndex={-1} className="font-display text-xl font-medium">Correction · {ep.titre}</h2>
        <p className="ep-note" role="status" data-ep-note><span className="ep-note-valeur">{formatNote(n.note)}</span><span className="ep-note-sur">/{NOTE_SUR}</span></p>
        <p className="text-sm" data-ep-message>{messageNote(n.note)}</p>
        <p className="text-sm labo-doux">{mode === MODES.reel ? `Conditions réelles · durée ${formatDuree(duree || 0)}` : 'Mode guidé : cette note ne compte pas pour la maîtrise du chapitre.'}</p>
        <ul className="ep-recap" aria-label="Récapitulatif par exercice">
          {n.parExercice.map((x, i) => (
            <li key={x.id}><span>Exercice {i + 1} · {x.titre}</span><strong data-ep-recap={x.id}>{String(x.obtenus).replace('.', ',')} / {String(x.max).replace('.', ',')}</strong></li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary labo-petit" onClick={refaire} data-ep-refaire>Refaire une autre version</button>
          {nbErreurs > 0 && <button type="button" className="btn-ghost labo-petit" onClick={() => aller('erreurs')} data-ep-erreurs>Revoir mes erreurs ({nbErreurs})</button>}
          <button type="button" className="btn-ghost labo-petit" onClick={retour || (() => navigate(adresseLabo(labo, 'epreuve')))}>Mes épreuves</button>
          <button type="button" className="btn-ghost labo-petit" aria-pressed={seulementErreurs} onClick={() => setSeulementErreurs((s) => !s)} data-ep-seulement-erreurs>{seulementErreurs ? 'Tout afficher' : 'Seulement mes erreurs'}</button>
        </div>
      </section>
      {exercices.map((ex, i) => (
        <section key={ex.id} className="ep-exercice" aria-labelledby={`cx-${ex.id}`}>
          <h2 id={`cx-${ex.id}`} className="ep-exercice-titre"><span>Exercice {i + 1} · {ex.titre}</span><span className="ep-points">{String(n.parExercice[i].obtenus).replace('.', ',')} / {String(n.parExercice[i].max).replace('.', ',')}</span></h2>
          <div className="space-y-3">
            {ex.questions.map((q, k) => {
              const cle = cleQuestion(ex, q)
              const res = n.resultats[cle]
              if (seulementErreurs && res.statut === 'juste') return null
              return <CarteQuestion key={cle} idQ={`c-${ex.id}-${q.id}`} q={q} ex={ex} numero={k + 1} mode={mode} valeur={reponses[cle]} onChange={() => {}} labo={labo} graine={vid} correction res={res} />
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
