import './ModeScroll.css'
import { todayKey } from '../data/srs.js'
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { parseNombre, BoutonMoins } from '../games/common.jsx'
import { subjectsForTrack } from '../data/tracks.js'
import { getChapter, chargerMatieres, matiereChargee, SUBJECTS } from '../data/index.js'
import Contenu, { Chargement } from '../content/Contenu.jsx'
import { creerTirage, exercicesDuChapitre, traduisible, chapitresDuTheme, refDeCarte, titreDeCarte } from '../data/scroll.js'
import { CourseText } from '../components/Course.jsx'
import Introuvable from './Introuvable.jsx'
import { useNiveauAcces } from '../components/Reserve.jsx'
import { langueCourante, T, usePhrases } from '../localisation/phrase.js'
import ScrollDecor from '../components/ScrollDecor.jsx'
import { ActionsScroll, CartesAmis, CartesGardees, Croix, Loupe, NoteScroll, OngletsScroll, PartageScroll, PiedScroll, RechercheScroll, useReaction } from '../components/ScrollOutils.jsx'
import { useFenetreClavier } from '../components/clavier.js'
import { ouvrirReference, sujetLie } from '../data/encyclopedie.js'
import { cartesRecues, marquerLue, retirerRecue } from '../partages.js'
import { fetchFriends } from '../friends.js'
import { isSignedIn } from '../auth.js'
import { LIMITE_SCROLL_GRATUIT } from '../data/acces.js'

// Scroll : on appuie et ça défile. Une carte par écran, des points de cours et des exercices tirés au hasard.
// Ouvert à tous, sans compte ni abonnement.
const PUCES = {
  cours: '📖 Cours',  flash: '🃏 Flashcard', qcm: '⚡ Question éclair', calcul: '🧮 Calcul', trou: '✏️ À compléter', tri: '🗂️ A ou B ?', ordre: '🔢 Remets dans l’ordre', paires: '🔗 Associe', mot: '🔤 Mot mélangé',
}
const XP_BONNE_REPONSE = 3
const XP_PAR_TYPE = { qcm: 3, trou: 3, tri: 3, mot: 4, ordre: 5, paires: 5, calcul: 5 }
const melange = (a) => { const t = [...a]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]] } return t }
const vibrer = (ok) => { try { navigator.vibrate?.(ok ? 12 : [30, 40, 30]) } catch { /* pas de vibreur */ } }

// XP d'une carte : une fois par jour et par compte, même en recommençant le chapitre ou en rechargeant la page.
const CLE_XP = 'stmg_scroll_xp_v1'
function premiereFois(compte, carte) {
  try {
    const jour = todayKey()
    const v = JSON.parse(localStorage.getItem(CLE_XP) || 'null')
    const cartes = v?.jour === jour && v.compte === compte && Array.isArray(v.cartes) ? v.cartes : []
    if (cartes.includes(carte)) return false
    localStorage.setItem(CLE_XP, JSON.stringify({ jour, compte, cartes: [...cartes, carte] }))
  } catch { /* stockage indisponible : la carte compte pour cette visite */ }
  return true
}

// Ce qui s'ouvre au-dessus d'une carte : partage ou note.
function useFeuille(retour) {
  const [feuille, setFeuille] = useState(null)
  const Ecran = feuille?.type === 'note' ? NoteScroll : PartageScroll
  return {
    ouverte: !!feuille,
    fermer: () => setFeuille(null),
    actions: { onPartager: (carte) => setFeuille({ type: 'partage', carte }), onNote: (carte) => setFeuille({ type: 'note', carte }) },
    rendu: feuille && <Ecran carte={feuille.carte} retour={retour} onFermer={() => setFeuille(null)} />,
  }
}
// Toucher deux fois une carte l'aime, avec un cœur là où on a touché (jamais sur un bouton ou une réponse).
function useDoubleToucher(carte) {
  const { state } = useStore()
  const reaction = useReaction()
  const avant = useRef({ t: 0, x: 0, y: 0 })
  const [coeur, setCoeur] = useState(null)
  const onClick = (e) => {
    const { t, x, y } = avant.current
    avant.current = { t: e.timeStamp, x: e.clientX, y: e.clientY }
    if (!carte?.ref || e.target.closest('button, a, input, textarea, label') || e.timeStamp - t > 400 || Math.hypot(e.clientX - x, e.clientY - y) > 45) return
    avant.current.t = 0
    window.getSelection?.()?.removeAllRanges()
    vibrer(true)
    setCoeur({ x: e.clientX, y: e.clientY, n: e.timeStamp })
    if (!(state.likes || []).some((l) => l.ref === carte.ref)) reaction(carte, 'like')
  }
  return { onClick, coeur: coeur && <span key={coeur.n} className="scroll-coeur" style={{ left: coeur.x, top: coeur.y }} onAnimationEnd={() => setCoeur(null)} aria-hidden>❤️</span> }
}
// Un écran du fil : la carte, puis sa légende. Tout glisse ensemble, rien ne se superpose entre deux cartes.
// Les écrans éloignés sont hors du parcours au clavier ; le suivant et le précédent restent atteignables.
function Page({ i, index, c, matiere, texte, serie, onOuvrir, children }) {
  const pres = Math.abs(i - index) <= 2
  const lie = useMemo(() => (onOuvrir && pres && c?.ref ? sujetLie(c) : null), [onOuvrir, pres, c])
  return (
    <div className="scroll-page" data-ici={i === index ? '1' : undefined} inert={Math.abs(i - index) > 1 ? '' : undefined}>
      {children}
      <PiedScroll matiere={matiere} texte={texte} lie={lie} serie={i === index ? serie : 0} ici={i === index} onOuvrir={onOuvrir} />
    </div>
  )
}
// Un arrêt entre deux cartes (doigt posé puis relevé, cartes ajoutées pendant le geste : Safari ne recale pas toujours)
// est rattrapé dès que le fil ne bouge plus. Si l'écran change de taille, on reste sur la même carte.
function useCalage(liste, index, pret = true) {
  const ou = useRef(index)
  ou.current = index
  useEffect(() => {
    const l = liste.current
    if (!l || !pret) return undefined
    let minuteur = 0, doigt = false
    const caler = () => {
      const h = l.clientHeight
      if (doigt || !h) return
      const cible = Math.round(l.scrollTop / h) * h
      if (Math.abs(l.scrollTop - cible) > 1) l.scrollTo({ top: cible, behavior: 'smooth' })
    }
    const plusTard = () => { clearTimeout(minuteur); minuteur = setTimeout(caler, 130) }
    const poser = () => { doigt = true; clearTimeout(minuteur) }
    const lever = (e) => { doigt = e.touches.length > 0; plusTard() }
    let hauteur = l.clientHeight
    const o = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (l.clientHeight && l.clientHeight !== hauteur) { hauteur = l.clientHeight; l.scrollTop = ou.current * hauteur } })
    o?.observe(l)
    l.addEventListener('scroll', plusTard, { passive: true })
    l.addEventListener('touchstart', poser, { passive: true })
    l.addEventListener('touchend', lever, { passive: true })
    l.addEventListener('touchcancel', lever, { passive: true })
    return () => { clearTimeout(minuteur); o?.disconnect(); l.removeEventListener('scroll', plusTard); l.removeEventListener('touchstart', poser); l.removeEventListener('touchend', lever); l.removeEventListener('touchcancel', lever) }
  }, [liste, pret])
}
// Scroll couvre tout l'écran : la page cachée derrière sort du parcours au clavier.
function useSeul() {
  useEffect(() => { const racine = document.getElementById('root'); racine?.setAttribute('inert', ''); return () => racine?.removeAttribute('inert') }, [])
}
const legende = (c) => (c ? (c.type === 'cours' && (c.titre === c.chapitre || c.titre === 'Le cours') ? getChapter(c.tid)?.name : c.chapitre) : '')
const matiereDe = (track, sid) => (track ? subjectsForTrack(track) : []).find((s) => s.id === sid) || (sid ? SUBJECTS.find((s) => s.id === sid) : null)

// Cartes envoyées par des amis, avec leur prénom. Sans compte ou sans réseau, il n'y en a simplement pas.
function useRecues(compte, bloques) {
  const [liste, setListe] = useState([])
  const [panne, setPanne] = useState(false)
  useEffect(() => {
    if (!compte || !isSignedIn()) return undefined
    let vivant = true
    ;(async () => {
      try {
        const cartes = await cartesRecues(true)
        if (!cartes.length) return
        const noms = new Map((await fetchFriends()).map((a) => [a.device_id, a.name]))
        if (vivant) setListe(cartes.map((c) => ({ ...c, nom: noms.get(c.de) || T('Un ami') })))
      } catch { if (vivant) setPanne(true) }
    })()
    return () => { vivant = false }
  }, [compte])
  const lue = (r) => { setListe((l) => l.map((x) => (x.id === r.id ? { ...x, lu: true } : x))); if (!r.lu) marquerLue(r.id).catch(() => {}) }
  const retirer = (r) => { setListe((l) => l.filter((x) => x.id !== r.id)); retirerRecue(r.id).catch(() => setListe((l) => [r, ...l])) }
  return { panne, recues: liste.filter((x) => !bloques.includes(x.de)), lue, retirer }
}

// Le fil : on ouvre, ça défile. Des points de cours et des exercices au hasard, toutes matières mélangées.
// Une matière suffit pour commencer ; les autres se chargent pendant la lecture des premières cartes.
// On lit un cours ou une offre, puis Retour : le fil reprend à la même carte. La croix, elle, termine la lecture.
let REPRISE = null
const AVANCE = 6 // cartes prêtes sous celle qu'on lit
export default function ModeScroll() {
  usePhrases()
  const { state } = useStore()
  const matieres = state.track ? subjectsForTrack(state.track).filter((s) => !s.comingSoon && !s.resourceOnly && (s.chapters || []).length && !['langues', 'p1-langues'].includes(s.id)) : []
  const [premiere] = useState(() => { const pretes = matieres.filter((s) => matiereChargee(s.id)); return melange(pretes.length ? pretes : matieres)[0]?.id })
  if (!premiere) return <Navigate to="/" replace />
  return <Contenu matieres={[premiere]}><FilAuHasard matieres={matieres} /></Contenu>
}

// Mini-cours d'un sujet cherché, carte aimée ou carte reçue : quelques cartes à faire défiler, puis on revient au fil.
function MiniCours({ reference, de, onFermer, onChercher, onOuvrir }) {
  usePhrases()
  const { state, addXp } = useStore()
  const fenetre = useRef(null), liste = useRef(null), faits = useRef(new Set())
  const [cours, setCours] = useState(undefined)
  const [index, setIndex] = useState(0)
  const feuille = useFeuille(false)
  useFenetreClavier(fenetre, () => (feuille.ouverte ? feuille.fermer() : onFermer()), true, { retour: true, focusSurRacine: true })
  useEffect(() => {
    let vivant = true
    setCours(undefined); setIndex(0); faits.current = new Set()
    ouvrirReference(reference).then((c) => { if (vivant) { setCours(c?.cartes.length ? c : null); liste.current?.scrollTo({ top: 0 }) } }, () => vivant && setCours(null))
    return () => { vivant = false }
  }, [reference])
  const cartes = cours?.cartes || []
  const lue = cartes[Math.min(index, cartes.length - 1)]
  const carte = cours && lue && index < cartes.length ? aGarder(lue, cours) : null
  const double = useDoubleToucher(carte)
  useCalage(liste, index)
  const matiere = matiereDe(state.track, cours?.sid)
  const verdict = (i, c) => (ok) => {
    if (faits.current.has(c.cle)) return
    faits.current.add(c.cle)
    vibrer(ok)
    if (ok && premiereFois(state.account?.id || 'essai', c.id)) addXp(XP_PAR_TYPE[c.type] || XP_BONNE_REPONSE)
    if (ok) setTimeout(() => passerApres(liste.current, i), pause(c))
  }
  return (
    <div ref={fenetre} className="scroll-flux scroll-dessus" role="dialog" aria-modal="true" aria-label={T('Mini-cours')} data-mini-cours={reference}>
      <ScrollDecor sid={cours?.sid || reference.match(/^mot:([^:]+)/)?.[1]} />
      <div className="scroll-haut">
        <button type="button" onClick={onFermer} aria-label={T('Retour au fil')} className="scroll-rond rtl:-scale-x-100">‹</button>
        <button type="button" className="scroll-champ" aria-label={T('Chercher un sujet')} onClick={onChercher}><Loupe /><span className="truncate">{cours?.titre || '…'}</span></button>
      </div>
      {de && <p className="scroll-ligne-haut pb-1 text-sm font-semibold">📬 {T('{v0} t’a envoyé cette carte', de)}</p>}
      {cours?.change && <p className="scroll-ligne-haut pb-1 text-sm font-semibold">{T('Cette carte a changé : voici son chapitre.')}</p>}
      {cartes.length > 1 && <div className="scroll-points" aria-hidden>{cartes.map((c, i) => <span key={c.cle} data-ici={i === index ? '1' : undefined} />)}</div>}
      <div className="scroll-liste" ref={liste} tabIndex={0} onClick={double.onClick} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollTop / (e.currentTarget.clientHeight || 1)))}>
        {cours === undefined && <Chargement />}
        {cours === null && <section className="scroll-carte items-center text-center"><p className="text-5xl" aria-hidden>🧭</p><h2 className="font-display text-2xl font-semibold">Cette carte n’est pas disponible</h2><p className="text-sm">Le cours a changé, ou tu es hors ligne.</p><button type="button" className="btn-primary" onClick={onChercher}>Chercher un sujet</button></section>}
        {cartes.map((c, i) => <Page key={c.cle} i={i} index={index} c={c} matiere={matiere} texte={c.tid ? getChapter(c.tid)?.name : cours.titre}><Carte c={c} fini={verdict(i, c)} /></Page>)}
        {cours && (
          <section className="scroll-carte" aria-label={T('Fin')}>
            <p className="text-5xl" aria-hidden>🎉</p>
            <h2 className="font-display text-2xl font-semibold">L’essentiel est vu</h2>
            {cours.voisins.length > 0 && <><p>Dans le même thème :</p><div className="scroll-mots">{cours.voisins.map((v) => <button key={v.ref} type="button" onClick={() => onOuvrir(v.ref)}>{v.titre}</button>)}</div></>}
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn-primary" onClick={onFermer}>Retour au fil</button>
              {cours.tid && <Link to={`/subject/${cours.sid}/theme/${cours.tid}/chapter/${cours.idx}`} className="btn-ghost">Voir le cours</Link>}
            </div>
          </section>
        )}
      </div>
      <ActionsScroll carte={carte} matiere={matiere} {...feuille.actions} />
      {double.coeur}
      {feuille.rendu}
    </div>
  )
}
// Ce qu'on aime ou partage : le sujet entier pour un mini-cours, la carte elle-même sinon.
const aGarder = (c, cours) => (c.ref.startsWith('mot:') ? { ref: c.ref, sid: c.sid, titre: cours.titre } : { ref: c.ref, sid: c.sid, titre: titreDeCarte(c) })

function FilAuHasard({ matieres }) {
  usePhrases()
  const { state, addXp } = useStore()
  const navigate = useNavigate()
  const gratuit = useNiveauAcces() === 'gratuit'
  const [reprise] = useState(() => (REPRISE?.compte === state.account?.id && REPRISE.filiere === state.track && REPRISE.gratuit === gratuit ? REPRISE : null))
  const [tirer] = useState(() => reprise?.tirer || creerTirage())
  const [adresse, setAdresse] = useSearchParams()
  const voir = adresse.get('voir')
  // Une seule fenêtre à la fois : { type: 'recherche', q } | { type: 'mini', ref, de, q }
  const [vue, setVue] = useState(() => (voir ? { type: 'mini', ref: voir } : null))
  useEffect(() => { if (voir) { setVue({ type: 'mini', ref: voir }); setAdresse({}, { replace: true }) } }, [voir, setAdresse])
  const feuille = useFeuille(!vue)
  const [onglet, setOnglet] = useState('toi')
  const { recues, panne, lue, retirer } = useRecues(state.account?.id, (state.amisBloques || []).map((x) => x.id))
  const nouvelles = recues.filter((r) => !r.lu)
  const [pretes, setPretes] = useState(() => matieres.filter((s) => matiereChargee(s.id)))
  const [complet, setComplet] = useState(false)
  const aimees = {}
  for (const x of state.likes || []) aimees[x.sid] = (aimees[x.sid] || 0) + 1
  const ouvrir = (r) => { if (r.id) lue(r); setVue({ type: 'mini', ref: r.carte, de: r.id ? r.nom : null }) }
  const exercices = useRef(reprise?.exercices || 0) // exercices déjà servis (offre gratuite : quelques-uns par visite, puis les cours seuls)
  const suite = (n) => {
    const chargees = matieres.filter((s) => matiereChargee(s.id))
    const ajout = []
    while (ajout.length < n) {
      const libre = !gratuit || exercices.current < LIMITE_SCROLL_GRATUIT
      const cartes = tirer(chargees, { exercices: libre, aimees, enFrancais: langueCourante() === 'fr' })
      if (!cartes.length) break
      ajout.push(...cartes)
      if (cartes.some((c) => c.type !== 'cours')) exercices.current += 1
      if (gratuit && libre && exercices.current === LIMITE_SCROLL_GRATUIT) ajout.push({ type: 'offre', cle: 'offre', id: 'offre' })
    }
    return ajout
  }
  const [cartes, setCartes] = useState(reprise?.cartes || [])
  const [index, setIndex] = useState(reprise?.index || 0)
  const [serie, setSerie] = useState(reprise?.serie || 0)
  const liste = useRef(null)
  const faits = useRef(reprise?.faits || new Set())
  useEffect(() => { if (cartes.length) REPRISE = { compte: state.account?.id, filiere: state.track, gratuit, tirer, cartes, index, serie, faits: faits.current, exercices: exercices.current } }, [cartes, index, serie, gratuit, tirer, state.account?.id, state.track])
  useLayoutEffect(() => { if (reprise) liste.current.scrollTop = reprise.index * liste.current.clientHeight }, [reprise])
  // La première paire s'affiche tout de suite, les suivantes se préparent pendant la lecture.
  const manque = cartes.length - index <= AVANCE
  useEffect(() => {
    if (!manque) return undefined
    const m = setTimeout(() => { const ajout = suite(2); if (ajout.length) setCartes((l) => [...l, ...ajout]) }, cartes.length ? 120 : 0)
    return () => clearTimeout(m)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manque, cartes.length])
  useEffect(() => {
    liste.current?.focus()
    const avant = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    // Une matière après l'autre ; hors ligne, celles qui manquent sont simplement absentes du fil.
    let actif = true
    ;(async () => { for (const s of melange(matieres)) { if (!actif) return; try { await chargerMatieres([s.id]); if (actif) setPretes(matieres.filter((m) => matiereChargee(m.id))) } catch { /* pas de réseau */ } } if (actif) setComplet(true) })()
    return () => { actif = false; document.body.style.overflow = avant }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const verdict = (i, c) => (ok) => {
    if (faits.current.has(c.cle)) return
    faits.current.add(c.cle)
    vibrer(ok)
    if (ok && premiereFois(state.account?.id || 'essai', c.id)) addXp(XP_PAR_TYPE[c.type] || XP_BONNE_REPONSE)
    setSerie((s) => (ok ? s + 1 : 0))
    if (ok) setTimeout(() => passerApres(liste.current, i), pause(c))
  }
  const fermer = () => { REPRISE = null; return window.history.state?.idx > 0 ? navigate(-1) : navigate('/accueil') }
  const enLecture = cartes[index]
  const matiere = matieres.find((s) => s.id === enLecture?.sid)
  const carte = enLecture?.ref ? { ref: enLecture.ref, sid: enLecture.sid, titre: titreDeCarte(enLecture) } : null
  const double = useDoubleToucher(carte)
  useCalage(liste, index)
  useSeul()
  const ouvrirSujet = useCallback((ref) => setVue({ type: 'mini', ref }), [])
  const recherche = () => setVue({ type: 'recherche', q: '' })
  // Glisser à gauche ou à droite change d'onglet, comme sur TikTok.
  const doigt = useRef(null)
  const auDoigt = {
    onTouchStart: (e) => { doigt.current = e.touches.length === 1 && !vue && !feuille.ouverte ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null },
    onTouchEnd: (e) => {
      const d = doigt.current, f = e.changedTouches[0]
      doigt.current = null
      if (!d || Math.abs(f.clientX - d.x) < 80 || Math.abs(f.clientY - d.y) > 50) return
      const ordre = ['amis', 'garde', 'toi'], pas = (f.clientX < d.x ? 1 : -1) * (document.documentElement.dir === 'rtl' ? -1 : 1)
      setOnglet((o) => ordre[Math.max(0, Math.min(2, ordre.indexOf(o) + pas))])
    },
  }
  return createPortal(
    <div className="scroll-flux" role="region" aria-label={T('Mode Scroll')} {...auDoigt}>
      <h1 className="sr-only">Mode Scroll</h1>
      <ScrollDecor sid={onglet === 'toi' ? enLecture?.sid : ''} />
      <OngletsScroll onglet={onglet} nouvelles={nouvelles.length} onOnglet={setOnglet} onFermer={fermer} onChercher={recherche} />
      {onglet === 'amis' && <CartesAmis recues={recues} panne={panne} onOuvrir={ouvrir} onRetirer={retirer} />}
      {onglet === 'garde' && <CartesGardees onOuvrir={ouvrir} />}
      {/* Le fil reste en place sous les autres onglets : on le retrouve à la même carte. */}
      <div className="scroll-fil" data-cache={onglet === 'toi' ? undefined : '1'}>
        <div className="scroll-liste" ref={liste} tabIndex={0} onClick={double.onClick} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollTop / (e.currentTarget.clientHeight || 1)))}>
          {!cartes.length && <Chargement />}
          {cartes.map((c, i) => (c.type === 'offre'
            ? (
              <section key={c.cle} className="scroll-carte items-center text-center" aria-label={T('Offre gratuite')}>
                <p className="text-5xl" aria-hidden>🔒</p>
                <h2 className="font-display text-2xl font-semibold">{`Tes ${LIMITE_SCROLL_GRATUIT} exercices gratuits sont faits`}</h2>
                <p className="text-sm">Continue à faire défiler : les cours restent gratuits. Avec Premium, les exercices sont illimités.</p>
                <Link to="/offres" data-scroll-limite className="btn-primary">Découvrir Premium</Link>
              </section>
            )
            : <Page key={c.cle} i={i} index={index} c={c} matiere={matieres.find((s) => s.id === c.sid)} texte={legende(c)} serie={serie} onOuvrir={ouvrirSujet}><Carte c={c} fini={verdict(i, c)} premiere={i === 0} /></Page>))}
        </div>
        <ActionsScroll carte={carte} matiere={matiere} proches={cartes.slice(Math.max(0, index - 2), index + 6).map((c) => c.ref).filter(Boolean)} {...feuille.actions} />
      </div>
      {double.coeur}
      {feuille.rendu}
      {vue?.type === 'recherche' && <RechercheScroll matieres={pretes} complet={complet} depart={vue.q} onFermer={() => setVue(null)} onOuvrir={(ref, q) => setVue({ type: 'mini', ref, q })} />}
      {vue?.type === 'mini' && <MiniCours reference={vue.ref} de={vue.de} onFermer={() => setVue(null)} onChercher={() => setVue({ type: 'recherche', q: vue.q || '' })} onOuvrir={(ref) => setVue({ type: 'mini', ref })} />}
    </div>,
    document.body,
  )
}

// Passage automatique à la carte suivante, sauf si l'élève a déjà fait défiler lui-même entre-temps.
// Plus l'explication est longue, plus on laisse le temps de la lire.
const pause = (c) => Math.min(9000, 1300 + String(c.explication || '').length * 45)
function passerApres(l, i) {
  if (l && Math.round(l.scrollTop / (l.clientHeight || 1)) === i) l.scrollBy({ top: l.clientHeight, behavior: 'smooth' })
}

// Les jeux rendent leur verdict par `fini(ok)` : une seule fois par carte.
function Feedback({ ok, children }) {
  const ici = useRef(null)
  // Sur un petit écran, la correction arrive sous le bord : on y descend.
  useEffect(() => {
    const carte = ici.current?.closest('.scroll-carte')
    const manque = carte ? ici.current.getBoundingClientRect().bottom + 16 - carte.getBoundingClientRect().bottom : 0
    if (manque > 0) carte.scrollBy({ top: manque, behavior: 'smooth' })
  }, [])
  return <p ref={ici} role="status" className="text-sm"><strong>{ok ? 'Bien joué ! ' : 'Pas tout à fait. '}</strong>{children}</p>
}

function Trou({ c, fini }) {
  const [choisi, setChoisi] = useState(null)
  // Le même mot peut manquer à deux endroits de la phrase : chaque trou se remplit à la fois.
  const morceaux = c.texte.split('____')
  const ok = choisi !== null && choisi === c.bonne
  return (
    <>
      <p className="scroll-texte">
        {morceaux.map((m, i) => (
          <Fragment key={i}>{m}{i < morceaux.length - 1 && <span className="scroll-trou" data-etat={choisi === null ? 'vide' : ok ? 'bon' : 'faux'}>{choisi === null ? '' : c.choix[choisi]}</span>}</Fragment>
        ))}
      </p>
      <div className="scroll-mots" role="group" aria-label={T('Mots proposés')}>
        {c.choix.map((m, i) => (
          <button key={i} type="button" disabled={choisi !== null} data-etat={choisi === null ? undefined : i === c.bonne ? 'bon' : i === choisi ? 'faux' : undefined} onClick={() => { setChoisi(i); fini(i === c.bonne) }}>{m}</button>
        ))}
      </div>
      {choisi !== null && <Feedback ok={ok}>{ok ? '' : <>Le mot manquant : <b>{c.choix[c.bonne]}</b>. </>}{c.explication && c.explication !== c.texte ? c.explication : ''}</Feedback>}
    </>
  )
}

function Calcul({ c, fini }) {
  const [val, setVal] = useState('')
  const [verifie, setVerifie] = useState(false)
  // On accepte une unité écrite à la suite du nombre (« 100,7 points », « 12 € », « 8 % »).
  const num = parseNombre(val.replace(/\s*(?:points?|pts?|€|euros?|%|jours?|ans?|unités?|km|kg|m)\s*\.?$/i, ''))
  const ok = verifie && num !== null && Math.abs(num - c.reponse) <= c.tolerance
  const valider = () => { if (verifie || !val.trim()) return; setVerifie(true); fini(num !== null && Math.abs(num - c.reponse) <= c.tolerance) }
  return (
    <>
      <p className="scroll-texte whitespace-pre-line"><CourseText text={c.prompt} /></p>
      <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); valider() }}>
        <BoutonMoins val={val} setVal={setVal} disabled={verifie} className="scroll-moins py-2" />
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          disabled={verifie}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={T('Ta réponse')}
          placeholder={T('Ta réponse')}
          className="scroll-saisie"
          data-etat={verifie ? (ok ? 'bon' : 'faux') : undefined}
        />
        {c.unite && <span className="shrink-0 whitespace-nowrap text-lg font-semibold" aria-hidden>{c.unite}</span>}
        <button type="submit" className="btn-primary w-full" disabled={verifie || !val.trim()}>Valider</button>
      </form>
      {verifie && <Feedback ok={ok}>{ok ? '' : <>Il fallait trouver <b>{String(c.reponse).replace('.', ',')}{c.unite ? ` ${c.unite}` : ''}</b>. </>}{c.explication && <CourseText text={c.explication} />}</Feedback>}
    </>
  )
}

function Tri({ c, fini }) {
  const [choisi, setChoisi] = useState(null)
  const ok = choisi === c.bonne
  return (
    <>
      <p className="text-sm opacity-80">{T(c.consigne)}</p>
      <p className="scroll-flash" style={{ minHeight: '28%' }}><span><CourseText text={c.texte} /></span></p>
      <div className="scroll-tri-grille grid grid-cols-2 gap-3" role="group" aria-label={T('Catégories')}>
        {c.categories.map((cat, i) => (
          <button key={cat.id} type="button" disabled={choisi !== null} className="scroll-tri" data-cote={i} data-etat={choisi === null ? undefined : cat.id === c.bonne ? 'bon' : cat.id === choisi ? 'faux' : undefined} onClick={() => { setChoisi(cat.id); fini(cat.id === c.bonne) }}><CourseText text={cat.label} /></button>
        ))}
      </div>
      {choisi !== null && <Feedback ok={ok}>{ok ? '' : <>C’était : <b><CourseText text={c.categories.find((x) => x.id === c.bonne)?.label || ''} /></b>.</>}</Feedback>}
    </>
  )
}

function Ordre({ c, fini }) {
  const [reste, setReste] = useState(() => { const m = melange(c.etapes.map((texte, rang) => ({ texte, rang }))); return m.every((x, i) => x.rang === i) ? m.reverse() : m })
  const [pose, setPose] = useState([])
  const [erreurs, setErreurs] = useState(0)
  const [secoue, setSecoue] = useState(null)
  const fin = pose.length === c.etapes.length
  const choisir = (x) => {
    if (x.rang === pose.length) {
      const p = [...pose, x]
      setPose(p); setReste((r) => r.filter((y) => y !== x))
      if (p.length === c.etapes.length) fini(erreurs === 0)
    } else { setErreurs((e) => e + 1); setSecoue(x.rang); vibrer(false); setTimeout(() => setSecoue(null), 400) }
  }
  return (
    <>
      <p className="text-sm opacity-80">{T(c.consigne)} <b>Touche dans l’ordre.</b></p>
      <ol className="scroll-ordre">{pose.map((x) => <li key={x.rang} data-etat="bon"><CourseText text={x.texte} /></li>)}</ol>
      <div className="scroll-mots" role="group" aria-label={T('Étapes à placer')}>
        {reste.map((x) => <button key={x.rang} type="button" data-secoue={secoue === x.rang ? '1' : undefined} onClick={() => choisir(x)}><CourseText text={x.texte} /></button>)}
      </div>
      {fin && <Feedback ok={erreurs === 0}>{erreurs ? `${erreurs} erreur${erreurs > 1 ? 's' : ''} en route. ` : ''}{c.explication && <CourseText text={c.explication} />}</Feedback>}
    </>
  )
}

function Paires({ c, fini }) {
  const [droite] = useState(() => melange(c.paires.map((p, i) => ({ texte: p.d, i }))))
  const [gauche, setGauche] = useState(null)
  const [trouvees, setTrouvees] = useState([])
  const [erreurs, setErreurs] = useState(0)
  const [rate, setRate] = useState(null)
  const fin = trouvees.length === c.paires.length
  const choisirDroite = (d) => {
    if (gauche === null) return
    if (d.i === gauche) {
      const t = [...trouvees, gauche]
      setTrouvees(t); setGauche(null)
      if (t.length === c.paires.length) fini(erreurs <= 1)
    } else { setErreurs((e) => e + 1); setRate(d.i); vibrer(false); setTimeout(() => setRate(null), 400) }
  }
  return (
    <>
      <p className="text-sm opacity-80">Touche un terme, puis sa définition.</p>
      <div className="scroll-paires">
        <div>{c.paires.map((p, i) => <button key={i} type="button" disabled={trouvees.includes(i)} data-etat={trouvees.includes(i) ? 'bon' : gauche === i ? 'choisi' : undefined} onClick={() => setGauche(i)}><CourseText text={p.g} /></button>)}</div>
        <div>{droite.map((d) => <button key={d.i} type="button" disabled={trouvees.includes(d.i)} data-etat={trouvees.includes(d.i) ? 'bon' : undefined} data-secoue={rate === d.i ? '1' : undefined} onClick={() => choisirDroite(d)}><CourseText text={d.texte} /></button>)}</div>
      </div>
      {fin && <Feedback ok={erreurs <= 1}>{erreurs ? `${erreurs} erreur${erreurs > 1 ? 's' : ''}.` : 'Sans faute !'}</Feedback>}
    </>
  )
}

// Une lettre et ses accents forment une seule pièce (« è » n'est pas « e » puis un accent à part).
const decouperMot = (mot) => String(mot).normalize('NFC').toLowerCase().match(/\P{M}\p{M}*/gu) || []

function Mot({ c, fini }) {
  const cible = useMemo(() => decouperMot(c.mot), [c.mot])
  const lettres = useMemo(() => {
    const base = cible.map((l, i) => ({ l, i }))
    let m = melange(base)
    if (m.every((x, k) => x.i === k)) m = m.reverse()
    return m
  }, [cible])
  const [pose, setPose] = useState([])
  const [rate, setRate] = useState(false)
  const [revele, setRevele] = useState(false)
  const [erreur, setErreur] = useState(false)
  const reponse = cible.join('')
  const gagne = pose.length === cible.length && pose.map((x) => x.l).join('') === reponse
  const poser = (x) => {
    if (gagne || revele) return
    const p = [...pose, x]
    setPose(p)
    if (p.length === cible.length) {
      if (p.map((y) => y.l).join('') === reponse) fini(!erreur)
      else { setErreur(true); setRate(true); vibrer(false); setTimeout(() => { setPose([]); setRate(false) }, 600) }
    }
  }
  return (
    <>
      <p className="scroll-texte">{c.indice}</p>
      <p className="scroll-indice">{`Le mot compte ${cible.length} lettres et commence par « ${cible[0]} ».`}</p>
      <div className="scroll-lettres" role="group" data-secoue={rate ? '1' : undefined} data-etat={gagne ? 'bon' : undefined} aria-label={T('Ta réponse')} aria-live="polite">
        {revele ? cible.map((l, k) => <span key={k}>{l}</span>) : cible.map((_, k) => <span key={k}>{pose[k]?.l || ''}</span>)}
      </div>
      <div className="scroll-mots" role="group" aria-label={T('Lettres')}>
        {lettres.map((x) => <button key={x.i} type="button" disabled={pose.includes(x) || gagne || revele} onClick={() => poser(x)}>{x.l}</button>)}
      </div>
      {!gagne && !revele && <div className="flex gap-3"><button type="button" className="btn-ghost" onClick={() => setPose((p) => p.slice(0, -1))}>Annuler</button><button type="button" className="btn-ghost" onClick={() => setPose([])}>Effacer</button><button type="button" className="btn-ghost" onClick={() => { setRevele(true); fini(false) }}>Je sèche</button></div>}
      {(gagne || revele) && <Feedback ok={gagne && !revele && !erreur}>{gagne ? (erreur ? 'Trouvé, mais après une erreur : la carte compte comme ratée. ' : '') : <>Le mot était <b>{c.mot}</b>.</>}</Feedback>}
    </>
  )
}

// Une carte plus haute que l'écran le montre : le bas du texte s'efface, tant qu'on n'est pas à la fin.
function useSuite() {
  const ref = useRef(null)
  const [suite, setSuite] = useState(false)
  useEffect(() => {
    const e = ref.current
    if (!e) return undefined
    const mesurer = () => setSuite(e.scrollHeight - e.clientHeight - e.scrollTop > 24)
    mesurer()
    e.addEventListener('scroll', mesurer, { passive: true })
    const o = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(mesurer)
    o?.observe(e)
    for (const x of e.children) o?.observe(x)
    return () => { e.removeEventListener('scroll', mesurer); o?.disconnect() }
  }, [])
  return [ref, suite]
}

function Carte({ c, fini, premiere }) {
  const [boite, suite] = useSuite()
  const [retournee, setRetournee] = useState(false)
  const [choisi, setChoisi] = useState(null)
  return (
    <article ref={boite} data-suite={suite ? '1' : undefined} className="scroll-carte" data-genre={c.type} aria-label={T(c.puce || PUCES[c.type])}>
      <span className="scroll-puce">{T(c.puce || PUCES[c.type])}</span>
      {c.type === 'flash' && (
        <>
          <button type="button" className="scroll-flash" aria-pressed={retournee} onClick={() => setRetournee((v) => !v)}>
            <span><CourseText text={retournee ? c.verso : c.recto} /></span>
          </button>
          <p className="scroll-indice">{retournee ? 'Touche pour revoir le terme' : 'Touche la carte pour voir la réponse'}</p>
        </>
      )}
      {c.type === 'qcm' && (
        <>
          <p className="scroll-texte whitespace-pre-line"><CourseText text={c.q} /></p>
          <div className="scroll-choix" role="group" aria-label={T('Réponses')}>
            {c.choix.map((ch, i) => (
              <button
                key={i}
                type="button"
                disabled={choisi !== null}
                data-etat={choisi === null ? undefined : i === c.bonne ? 'bon' : i === choisi ? 'faux' : undefined}
                onClick={() => { setChoisi(i); fini(i === c.bonne) }}
              >
                <CourseText text={ch} />
              </button>
            ))}
          </div>
          {choisi !== null && <Feedback ok={choisi === c.bonne}>{c.explication && <CourseText text={c.explication} />}</Feedback>}
        </>
      )}
      {c.type === 'cours' && (
        <>
          <h2 className="font-display text-2xl font-semibold">{c.propre ? <CourseText text={c.titre} /> : c.titre === 'Le cours' ? <CourseText text={c.chapitre} /> : T(c.titre)}</h2>
          <p className="scroll-cours whitespace-pre-line"><CourseText text={c.texte} /></p>
          {c.tid && <Link to={`/subject/${c.sid}/theme/${c.tid}/chapter/${c.idx}`} className="lien-retour self-start">Voir le cours</Link>}
        </>
      )}
      {c.type === 'trou' && <Trou c={c} fini={fini} />}
      {c.type === 'calcul' && <Calcul c={c} fini={fini} />}
      {c.type === 'tri' && <Tri c={c} fini={fini} />}
      {c.type === 'ordre' && <Ordre c={c} fini={fini} />}
      {c.type === 'paires' && <Paires c={c} fini={fini} />}
      {c.type === 'mot' && <Mot c={c} fini={fini} />}
      {premiere && <p className="scroll-indice scroll-glisse" aria-hidden>↑ Fais glisser pour continuer</p>}
    </article>
  )
}

// Les exercices d'un seul chapitre, par lien direct (/scroll/matière/thème/chapitre).
export function FluxScroll() {
  usePhrases()
  const { sid, tid, cidx } = useParams()
  const { state, addXp, setLastChapter } = useStore()
  const navigate = useNavigate()
  const theme = getChapter(tid)
  useEffect(() => { if (theme && theme.subjectId === sid) setLastChapter(sid, tid) }, [theme, sid, tid, setLastChapter])
  const chapitres = useMemo(() => (theme && theme.subjectId === sid ? chapitresDuTheme(tid) : []), [theme, sid, tid])
  const chapitre = chapitres.find((c) => String(c.idx) === String(cidx))
  const niveau = useNiveauAcces()
  const gratuit = niveau === 'gratuit'
  const lang = langueCourante()
  const cartesTout = useMemo(() => (chapitre ? exercicesDuChapitre(tid, chapitre.idx).filter((c) => lang === 'fr' || traduisible(c)) : []), [chapitre, tid, lang])
  // Offre gratuite : un mode Scroll très limité (quelques cartes par chapitre).
  const cartes = useMemo(() => (gratuit ? cartesTout.slice(0, LIMITE_SCROLL_GRATUIT) : cartesTout), [cartesTout, gratuit])
  const [index, setIndex] = useState(0)
  const [jeu, setJeu] = useState({ bonnes: 0, essais: 0, serie: 0, meilleure: 0 })
  const [tour, setTour] = useState(0)
  const feuille = useFeuille(true)
  const enLecture = chapitre && cartes[index]
  const carte = enLecture ? { ref: refDeCarte({ ...enLecture, tid, idx: chapitre.idx }), sid, titre: titreDeCarte(enLecture) } : null
  const double = useDoubleToucher(carte)
  const liste = useRef(null)
  const faits = useRef(new Set())
  useEffect(() => {
    liste.current?.focus()
    // Le fil occupe tout l'écran : la page derrière ne doit pas défiler.
    const avant = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = avant }
  }, [])
  const matiere = matiereDe(state.track, sid)
  useCalage(liste, index, !!chapitre)
  useSeul()
  if (!state.track) return <Navigate to="/" replace />
  if (!theme || theme.subjectId !== sid || !chapitre) return <Introuvable />
  const total = cartes.length + 1
  const jouables = cartes.filter((c) => ['qcm', 'trou', 'tri', 'ordre', 'paires', 'mot', 'calcul'].includes(c.type)).length
  const onScroll = (e) => {
    const h = e.currentTarget.clientHeight || 1
    setIndex(Math.min(total - 1, Math.round(e.currentTarget.scrollTop / h)))
  }
  // Verdict d'un jeu : XP et série une seule fois par carte ; une bonne réponse fait passer à la carte suivante.
  const verdict = (i, c) => (ok) => {
    if (faits.current.has(i)) return
    faits.current.add(i)
    vibrer(ok)
    if (ok && premiereFois(state.account?.id || 'essai', `${tid}/${cidx}/${i}`)) addXp(XP_PAR_TYPE[c.type] || XP_BONNE_REPONSE)
    setJeu((j) => { const serie = ok ? j.serie + 1 : 0; return { bonnes: j.bonnes + (ok ? 1 : 0), essais: j.essais + 1, serie, meilleure: Math.max(j.meilleure, serie) } })
    if (ok) setTimeout(() => passerApres(liste.current, i), pause(c))
  }
  const suivant = chapitres.find((c) => c.idx === chapitre.idx + 1)
  const fermer = () => navigate(`/subject/${sid}/theme/${tid}/chapter/${chapitre.idx}`)
  return createPortal(
    <div className="scroll-flux" role="region" aria-label={T('Mode Scroll')}>
      <h1 className="sr-only">Mode Scroll</h1>
      <ScrollDecor sid={sid} />
      <div className="scroll-haut">
        <button type="button" onClick={fermer} aria-label={T('Fermer le mode scroll')} className="scroll-rond"><Croix /></button>
        <div className="scroll-barre" role="progressbar" aria-valuemin={0} aria-valuemax={cartes.length} aria-valuenow={Math.min(index + 1, cartes.length)} aria-label={T('Avancement')}><span style={{ width: `${(Math.min(index + 1, cartes.length) / Math.max(1, cartes.length)) * 100}%` }} /></div>
        {jeu.serie >= 2 && <span className="scroll-serie" aria-label={T('Série de {v0} bonnes réponses', jeu.serie)}>🔥 ×{jeu.serie}</span>}
        <span className="text-xs tabular-nums">{Math.min(index + 1, cartes.length)} / {cartes.length}</span>
      </div>
      <div className="scroll-liste" ref={liste} onClick={double.onClick} onScroll={onScroll} tabIndex={0}>
        {cartes.map((c, i) => <Page key={`${tour}-${i}`} i={i} index={index} c={c} matiere={matiere} texte={chapitre.titre}><Carte c={c} premiere={i === 0} fini={verdict(i, c)} /></Page>)}
        <section className="scroll-carte items-center text-center" aria-label={T('Fin')}>
          <p className="text-5xl" aria-hidden>{jeu.essais >= jouables * 0.6 && jeu.bonnes / Math.max(1, jeu.essais) >= 0.7 ? '🏆' : '🎉'}</p>
          <h2 className="font-display text-2xl font-semibold">Chapitre terminé</h2>
          <p className="text-sm"><CourseText text={chapitre.titre} /></p>
          {jeu.essais > 0 && <p className="scroll-texte">{`${jeu.bonnes} bonne${jeu.bonnes > 1 ? 's' : ''} réponse${jeu.bonnes > 1 ? 's' : ''} sur ${jeu.essais} jouée${jeu.essais > 1 ? 's' : ''}`}{jouables > jeu.essais ? ` · ${jouables - jeu.essais} passée${jouables - jeu.essais > 1 ? 's' : ''}` : ''}{` · meilleure série 🔥 ×${jeu.meilleure}`}</p>}
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => { faits.current = new Set(); setJeu({ bonnes: 0, essais: 0, serie: 0, meilleure: 0 }); setTour((t) => t + 1); liste.current?.scrollTo({ top: 0 }) }}>Recommencer</button>
            {gratuit && cartesTout.length > cartes.length && <Link to="/offres" data-scroll-limite className="btn-primary">{`🔒 Débloquer les ${cartesTout.length - cartes.length} autres cartes`}</Link>}
            {suivant && <Link to={`/scroll/${sid}/${tid}/${suivant.idx}`} className="btn-primary">Chapitre suivant</Link>}
            <Link to={`/subject/${sid}/theme/${tid}/chapter/${chapitre.idx}`} className="btn-ghost">Voir le cours</Link>
            <Link to="/scroll" className="btn-ghost">Cours au hasard</Link>
          </div>
        </section>
      </div>
      <ActionsScroll carte={carte} matiere={matiere} {...feuille.actions} />
      {double.coeur}
      {feuille.rendu}
    </div>,
    document.body,
  )
}
