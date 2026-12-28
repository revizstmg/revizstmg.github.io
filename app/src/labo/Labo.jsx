// Moteur du Labo : onglets, XP, titres, badges, toasts. Il ne connaît aucun chapitre en particulier :
// le contenu (JSON), le générateur d'entreprise et les liens de cours viennent du registre (index.js).
import { Txt } from './modules/bidi.jsx'
import './labo.css'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import Introuvable from '../pages/Introuvable.jsx'
import { useStore } from '../store.jsx'
import { epreuveDeVersion } from './epreuve/epreuve.js'
import { getLabo, aEpreuve, titreCourt, ongletValide, ongletsDeclares, ongletsDisponibles, ongletParDefaut, adresseLabo, ONGLETS, ONGLETS_MOTEUR, ONGLET_PARCOURS } from './index.js'
import { getGenerateur } from './generateurs/index.js'
import { normaliserCalcul } from './calcul.js'
import { creerRng } from './saisie.js'
import { LaboCtx } from './contexte.js'
import BarreHaut, { Etoiles } from './BarreHaut.jsx'
import { TYPES_EXO, avancement, cleExo, listeExos } from './exercices.js'
import { ecrireSons, jouerSon, lireSons } from './sons.js'
import { themeEffectif } from './themes.js'
import { useUnivers } from './univers.js'
import { choisirNiveauExos, choisirNiveauLecture, choisirTaille, enregistrerLecture, enregistrerResultat, etatLabo, etapesParcours, exosFaits, jauge, noterExo, noterTotalExos, lireProgression, ecrireProgression, noterJour, noterOuverture, niveauxMaitrises } from './progression.js'
import { toutesLesQuestions } from './lecture.js'
import { astuceVue, ecrireSuivi, erreursDuLabo, garderReprise, lireSuivi, noterReponse, repriseDe, reprisesDe, retirerReprise, voirAstuce } from './suivi.js'
import { getSubject } from '../data/index.js'
import { Confettis, Horizon, Paillasse } from './Ambiance.jsx'
import { T, usePhrases } from '../localisation/phrase.js'
import { TOUS_LES_BADGES, debloquerBadge, ecrireLabo, gagnerXp, lireLabo, noterMeilleur, titreDe, titresPour, xpAutorise } from './xp.js'

const Escalier = lazy(() => import('./modules/Escalier.jsx'))
const Flashcards = lazy(() => import('./modules/Flashcards.jsx'))
const PlusOuMoins = lazy(() => import('./modules/PlusOuMoins.jsx'))
const Qcm = lazy(() => import('./modules/Qcm.jsx'))
const VraiFaux = lazy(() => import('./modules/VraiFaux.jsx'))
const Classer = lazy(() => import('./modules/Classer.jsx'))
const Cas = lazy(() => import('./modules/Cas.jsx'))
const CalculGuide = lazy(() => import('./modules/CalculGuide.jsx'))
const Lecture = lazy(() => import('./modules/Lecture.jsx'))
const Epreuve = lazy(() => import('./modules/Epreuve.jsx'))
const Parcours = lazy(() => import('./modules/Parcours.jsx'))
const Seance = lazy(() => import('./modules/Seance.jsx'))
const Erreurs = lazy(() => import('./modules/Erreurs.jsx'))
const MODULES = { parcours: Parcours, seance: Seance, erreurs: Erreurs, escalier: Escalier, flashcards: Flashcards, 'plus-moins': PlusOuMoins, qcm: Qcm, 'vrai-faux': VraiFaux, classer: Classer, cas: Cas, calcul: CalculGuide, lecture: Lecture, epreuve: Epreuve }

const DUREE_TOAST_MS = 2600

// Le site recrée la page à chaque changement d'adresse : l'entreprise du moment et la progression des
// calculs vivent donc ici, hors du composant, le temps de la visite (par compte et par Labo).
const SESSIONS = new Map()
const CLE_CALCUL = 'stmg_labo_calcul:'
const nouvelleGraine = () => Math.floor(Math.random() * 2 ** 31) + 1
function lireCalcul(cle) {
  try {
    const v = JSON.parse(sessionStorage.getItem(CLE_CALCUL + cle))
    const c = v?.calcul
    return Number.isInteger(v?.graine) && Number.isInteger(v?.seq) ? { ...v, calcul: c && c.seq === v.seq && c.saisies && c.etats && c.analyse ? c : null } : null
  } catch { return null }
}
function garderCalcul(s) {
  try { sessionStorage.setItem(CLE_CALCUL + s.cle, JSON.stringify({ seq: s.seq, graine: s.graine, calcul: s.memoire.current.calcul })) } catch { /* convenance */ }
}
function sessionDe(compte, labo, generateur) {
  const cle = `${compte}:${labo.id}`
  let s = SESSIONS.get(cle)
  if (!s) {
    // Les mêmes chiffres et les réponses déjà données reviennent après un rechargement (cet onglet seulement).
    const garde = generateur ? lireCalcul(cle) : null
    s = { cle, seq: garde?.seq || 1, graine: garde?.graine || nouvelleGraine(), memoire: { current: garde?.calcul ? { calcul: garde.calcul } : {} } }
    s.entreprise = generateur ? { ...normaliserCalcul(generateur.generer(creerRng(s.graine))), seq: s.seq } : null
    SESSIONS.set(cle, s)
  }
  return s
}

// Dernière page de Labo affichée (le site recrée la page à chaque adresse : ceci vit hors du composant).
let pageAvant = null

// Un Labo riche (/labo/:id/:onglet) ; le Labo léger d'un chapitre (/labo/auto/…) passe par LaboAuto.jsx, même moteur.
export default function Labo() {
  const { id, onglet, version } = useParams()
  const labo = getLabo(id)
  if (!labo) return <Introuvable />
  if (version && onglet !== 'epreuve') return <Introuvable />
  return <LaboMoteur key={id} labo={labo} onglet={onglet} version={version} />
}

export function LaboMoteur({ labo, onglet, version }) {
  usePhrases()
  // Onglet inconnu, ou que ce Labo ne déclare pas : on ouvre son premier onglet.
  const propre = ONGLETS_MOTEUR.includes(onglet)
  if (!ongletValide(onglet) || (!propre && !ongletsDeclares(labo).some((o) => o.id === onglet))) return <Navigate to={adresseLabo(labo, ongletParDefaut(labo))} replace />
  return <LaboOuvert labo={labo} onglet={onglet} version={version} />
}

function LaboOuvert({ labo, onglet, version }) {
  const navigate = useNavigate()
  const { state, addXp } = useStore()
  const compte = state.account?.id || 'invite'
  const generateur = getGenerateur(labo.generateur)
  const titres = titresPour(labo.matiere)
  const matiere = getSubject(labo.matiere)

  const [etat, setEtat] = useState(() => lireLabo(compte))
  const { choix: choixTheme, univers, choisir: changerTheme } = useUnivers(compte)
  const [sons, setSons] = useState(() => lireSons(compte))
  const sonsRef = useRef(sons)
  sonsRef.current = sons && univers !== 'sobre' // mode Sobre : aucun son
  const changerSons = (actif) => { setSons(actif); ecrireSons(compte, actif); if (actif) jouerSon('juste', true) }
  const etatRef = useRef(etat)
  useEffect(() => { const e = lireLabo(compte); etatRef.current = e; setEtat(e) }, [compte])

  // Suivi du compte : reprises des parties, banque « À revoir », astuces vues (suivi.js).
  const [suivi, setSuivi] = useState(() => lireSuivi(compte))
  const suiviRef = useRef(suivi)
  useEffect(() => { const e = lireSuivi(compte); suiviRef.current = e; setSuivi(e) }, [compte])
  const majSuivi = useCallback((fonction, rendre = true) => {
    const suivant = fonction(suiviRef.current)
    if (suivant === suiviRef.current) return
    suiviRef.current = ecrireSuivi(compte, suivant)
    if (rendre) setSuivi(suiviRef.current)
  }, [compte])
  const [progression, setProgression] = useState(() => lireProgression(compte))
  useEffect(() => { setProgression(lireProgression(compte)) }, [compte])

  const [donnees, setDonnees] = useState(null)
  const [erreurChargement, setErreurChargement] = useState(false)
  useEffect(() => {
    let vivant = true
    labo.donnees().then((m) => { if (vivant) setDonnees(m.default || m) }).catch(() => { if (vivant) setErreurChargement(true) })
    return () => { vivant = false }
  }, [labo])

  // Exercices des séances mélangées ; leur nombre est noté pour les pages qui n'ouvrent pas le contenu (accueil, matière).
  const exos = useMemo(() => listeExos(donnees), [donnees])
  useEffect(() => { if (donnees) setProgression(ecrireProgression(compte, noterTotalExos(lireProgression(compte), labo.id, exos.map((e) => e.cle)))) }, [compte, donnees, exos, labo.id])
  const changerNiveau = useCallback((n) => setProgression(ecrireProgression(compte, choisirNiveauExos(lireProgression(compte), labo.id, n))), [compte, labo.id])
  const changerTaille = useCallback((n) => setProgression(ecrireProgression(compte, choisirTaille(lireProgression(compte), n))), [compte])

  // Épreuves du Labo (fichier à part, chargé seulement si le Labo en déclare).
  const [epreuves, setEpreuves] = useState(null)
  useEffect(() => {
    if (!aEpreuve(labo)) return undefined
    let vivant = true
    labo.epreuves().then((m) => { if (vivant) setEpreuves(m.default || m) }).catch(() => { if (vivant) setEpreuves({ id: labo.id, versions: [] }) })
    return () => { vivant = false }
  }, [labo])

  // L'entreprise du moment, partagée par l'escalier et le calcul guidé, et la mémoire de la visite
  // (elles survivent au changement d'onglet et au rechargement de la page).
  const session = sessionDe(compte, labo, generateur)
  const memoire = session.memoire
  const garderLeCalcul = useCallback(() => garderCalcul(session), [session])
  const [entreprise, setEntreprise] = useState(session.entreprise)
  const nouvelleEntreprise = useCallback(() => {
    session.seq += 1
    session.graine = nouvelleGraine()
    session.entreprise = { ...normaliserCalcul(generateur.generer(creerRng(session.graine))), seq: session.seq }
    setEntreprise(session.entreprise)
  }, [generateur, session])

  const [toasts, setToasts] = useState([])
  const compteurToast = useRef(0)
  const plafondAnnonce = useRef(false)
  const minuteurs = useRef([])
  useEffect(() => () => minuteurs.current.forEach(clearTimeout), [])
  const toast = useCallback((texte, genre = 'xp') => {
    const tid = ++compteurToast.current
    if (genre === 'niveau' && !texte.startsWith('Plafond')) jouerSon('fete', sonsRef.current)
    setToasts((t) => [...t.slice(-1), { id: tid, texte, genre }])
    minuteurs.current.push(setTimeout(() => setToasts((t) => t.filter((x) => x.id !== tid)), DUREE_TOAST_MS))
  }, [])

  const garder = useCallback((suivant) => { etatRef.current = ecrireLabo(compte, suivant); setEtat(etatRef.current) }, [compte])

  const gagner = useCallback((n, motif) => {
    const voulu = Math.round(n)
    if (!(voulu > 0)) return
    const gain = xpAutorise(compte, voulu)
    if (!(gain > 0)) {
      if (!plafondAnnonce.current) { plafondAnnonce.current = true; toast(T('Plafond d’XP du jour atteint : reviens demain pour en gagner encore.'), 'plafond') }
      return
    }
    const r = gagnerXp(etatRef.current, gain, titres)
    garder(r.etat)
    try { ecrireProgression(compte, noterJour(lireProgression(compte))) } catch { /* la série est secondaire */ }
    try { addXp(gain) } catch { /* l'XP du site est secondaire */ }
    toast(T('+{v0} XP{v1}', gain, motif ? ` · ${motif}` : ''))
    if (r.nouveauTitre) toast(T('Nouveau titre : {v0}', T(r.nouveauTitre)), 'niveau')
  }, [addXp, compte, garder, toast, titres])

  const badge = useCallback((badgeId) => {
    const r = debloquerBadge(etatRef.current, badgeId)
    if (!r.nouveau) return false
    garder(r.etat)
    toast(T('Badge obtenu : {v0}', T(TOUS_LES_BADGES.find((b) => b.id === badgeId)?.nom)), 'niveau')
    return true
  }, [garder, toast])

  const meilleur = useCallback((cle, valeur) => {
    const r = noterMeilleur(etatRef.current, cle, valeur)
    if (r.record) garder(r.etat)
    return r.record
  }, [garder])

  // Résultat d'un module (score en %) : progression propre au Labo (modules faits, meilleurs scores, chapitre maîtrisé, série).
  const resultat = useCallback((module, score) => {
    const avant = lireProgression(compte)
    const apres = ecrireProgression(compte, enregistrerResultat(avant, labo.id, module, score))
    setProgression(apres)
    if (etatLabo(avant, labo.id, labo.modules).etat !== 'maitrise' && etatLabo(apres, labo.id, labo.modules).etat === 'maitrise') toast(T('Chapitre maîtrisé !'), 'niveau')
  }, [compte, labo, toast])

  // Compréhension écrite : le niveau choisi (modifiable à tout moment) et le résultat d'un texte (progression par niveau).
  const choisirNiveau = useCallback((niveau) => {
    setProgression(ecrireProgression(compte, choisirNiveauLecture(lireProgression(compte), labo.id, niveau)))
  }, [compte, labo.id])
  const resultatTexte = useCallback((niveau, texteId, score) => {
    const avant = lireProgression(compte)
    const apres = ecrireProgression(compte, enregistrerLecture(avant, labo.id, niveau, texteId, score))
    setProgression(apres)
    if (!niveauxMaitrises(avant, labo.id).includes(niveau) && niveauxMaitrises(apres, labo.id).includes(niveau)) toast(T('Niveau {v0} maîtrisé !', niveau), 'niveau')
  }, [compte, labo.id, toast])

  // Et dernier thème travaillé (« Reprendre » de l'accueil du site), sauf en langues, sans page de thème propre.
  const { setLastChapter } = useStore()
  useEffect(() => { if (labo.theme && !/langues/.test(labo.matiere || '')) setLastChapter(labo.matiere, labo.theme) }, [labo, setLastChapter])

  // Dernier Labo ouvert (bouton « Reprendre » de l'espace Labo).
  useEffect(() => { try { ecrireProgression(compte, noterOuverture(lireProgression(compte), labo, adresseLabo(labo))) } catch { /* reprise secondaire */ } }, [compte, labo])

  const reprise = useMemo(() => ({
    lire: (module, id) => repriseDe(suiviRef.current, labo.id, module, id),
    toutes: (module) => reprisesDe(suiviRef.current, labo.id, module),
    ecrire: (module, valeur) => majSuivi((s) => garderReprise(s, labo.id, module, valeur), false),
    effacer: (module, id) => majSuivi((s) => retirerReprise(s, labo.id, module, id)),
  }), [labo.id, majSuivi])
  const astuces = useMemo(() => ({ vue: (cle) => astuceVue(suivi, cle), voir: (cle) => majSuivi((s) => voirAstuce(s, cle)) }), [suivi, majSuivi])
  const noter = useCallback((type, id, juste) => {
    jouerSon(juste ? 'juste' : 'faux', sonsRef.current)
    majSuivi((s) => noterReponse(s, labo.id, type, id, juste))
    if (!TYPES_EXO[type]) return
    const avant = lireProgression(compte)
    const apres = ecrireProgression(compte, noterExo(avant, labo.id, cleExo(type, id), juste))
    setProgression(apres)
    if (etatLabo(avant, labo.id, labo.modules).etat !== 'maitrise' && etatLabo(apres, labo.id, labo.modules).etat === 'maitrise') toast(T('Chapitre maîtrisé !'), 'niveau')
  }, [compte, labo, majSuivi, toast])
  // Items à revoir encore présents dans le contenu (un item retiré du Labo ne compte plus).
  const itemsErreurs = useMemo(() => {
    const brut = erreursDuLabo(suivi, labo.id)
    if (!donnees) return brut
    const epreuveOk = (e) => {
      const [vid, cle] = String(e.id).split('|')
      const ep = epreuves && epreuveDeVersion(epreuves, vid)
      return !!ep && ep.exercices.some((ex) => ex.questions.some((q) => `${ex.id}.${q.id}` === cle))
    }
    const liste = { qcm: donnees.qcm, vf: donnees.vraiFaux, flash: donnees.flashcards, classer: donnees.classer, saisie: donnees.saisie, cas: donnees.cas, pm: donnees.plusMoins, lecture: toutesLesQuestions(donnees) }
    return brut.filter((e) => (e.m === 'epreuve' ? epreuveOk(e) : Array.isArray(liste[e.m]) && liste[e.m].some((x) => x.id === e.id)))
  }, [suivi, labo.id, donnees, epreuves])
  const nbErreurs = itemsErreurs.length

  const onglets = useMemo(() => ongletsDisponibles(labo, donnees, entreprise), [labo, donnees, entreprise])
  const etapes = useMemo(() => etapesParcours(progression, labo.id, onglets.map((o) => o.module), (m) => !!repriseDe(suivi, labo.id, m)), [progression, labo.id, onglets, suivi])
  const aller = useCallback((cible) => {
    const o = ONGLETS.find((x) => x.module === cible || x.id === cible)
    navigate(adresseLabo(labo, o ? o.id : cible))
  }, [labo, navigate])

  const contexte = useMemo(() => ({
    labo, generateur, donnees, entreprise, nouvelleEntreprise, garderLeCalcul, memoire, etat, gagner, badge, meilleur, resultat, toast,
    compte, progression, etapes, aller, reprise, astuces, noter, erreurs: itemsErreurs, nbErreurs, choisirNiveau, resultatTexte, epreuves, version, exos, changerNiveau, changerTaille,
  }), [labo, generateur, donnees, entreprise, nouvelleEntreprise, etat, gagner, badge, meilleur, resultat, toast, compte, progression, etapes, aller, reprise, astuces, noter, itemsErreurs, nbErreurs, choisirNiveau, resultatTexte, epreuves, version, exos, changerNiveau, changerTaille])

  const titre = titreDe(etat.xp, titres)
  const Module = MODULES[onglet]
  const accueil = onglet === ONGLET_PARCOURS.id
  const av = avancement(exos, exosFaits(progression, labo.id))
  const nom = titreCourt(labo)
  // Nouvelle page du Labo (type d'exercice, séance…) : le lecteur d'écran repart du panneau.
  const panneau = useRef(null)
  useEffect(() => {
    const ici = `${labo.id}/${onglet}`
    if (pageAvant && pageAvant !== ici && pageAvant.startsWith(`${labo.id}/`)) panneau.current?.focus({ preventScroll: true })
    pageAvant = ici
  }, [labo.id, onglet])

  // Contenu chargé : si l'onglet demandé n'a rien à montrer (module déclaré mais vide), on ouvre le premier qui a du contenu.
  if (donnees && onglets.length && !ONGLETS_MOTEUR.includes(onglet) && !onglets.some((o) => o.id === onglet)) return <Navigate to={adresseLabo(labo, ONGLET_PARCOURS.id)} replace />

  return (
    <div className="labo space-y-3" data-labo data-page={onglet} data-univers={univers} data-labo-auto={labo.auto ? '' : undefined}>
      <BarreHaut univers={univers} choisir={changerTheme} sons={sons} onSons={changerSons}>
        {accueil ? (
          <nav aria-label={T('Fil d’ariane du Labo')} data-labo-fil>
            <ol className="labo-fil">
              <li><Link to="/labo">Labo</Link></li>
              {matiere && <li><Link to={`/labo/m/${labo.matiere}`}>{T(matiere.short || matiere.name)}</Link></li>}
              <li aria-current="page" className="sr-only">{nom}</li>
            </ol>
          </nav>
        ) : (
          <Link to={adresseLabo(labo, ONGLET_PARCOURS.id)} className="labo-retour" data-labo-retour><span aria-hidden>‹ </span><span className="sr-only">Retour au chapitre : </span><span className="truncate"><Txt>{nom}</Txt></span></Link>
        )}
      </BarreHaut>
      {accueil ? (
        <header className="card labo-hero labo-hero-chapitre p-4" style={matiere?.color ? { '--labo-matiere': matiere.color } : undefined}>
          <Paillasse couleur={matiere?.color} univers={univers} />
          <h1 className="font-display text-2xl font-medium leading-tight"><Txt>{nom}</Txt></h1>
          <p className="labo-bilan">
            <Etoiles pct={jauge(progression, labo.id, labo.modules).pct} />
            {av.total > 0 && <span data-labo-exos><strong>{av.reussis}</strong>{` / ${av.total} exercices`}</span>}
            <span className="sr-only" data-parcours-pct>{jauge(progression, labo.id, labo.modules).pct} %</span>
            <span className="labo-xp-texte" data-labo-niveau>{`${T(titre.nom)} · ${titre.xp} XP`}</span>
          </p>
        </header>
      ) : (
        <>
          <h1 className="sr-only"><Txt>{labo.titre}</Txt></h1>
          <p className="sr-only" data-labo-niveau>{`${T(titre.nom)} · ${titre.xp} XP`}</p>
        </>
      )}

      <div role="region" id="labo-panneau" ref={panneau} aria-label={accueil ? 'Chapitre' : 'Exercice'} tabIndex={-1} className="labo-panneau" data-labo-theme={themeEffectif(choixTheme, onglet)}>
        {erreurChargement ? (
          <p className="card p-4" role="alert">Le contenu du Labo n’a pas pu être chargé. Vérifie ta connexion puis recharge la page.</p>
        ) : !donnees || (aEpreuve(labo) && (onglet === 'epreuve' || onglet === 'erreurs') && !epreuves) ? (
          <p className="card p-4" aria-busy="true">Chargement du Labo…</p>
        ) : (
          <LaboCtx.Provider value={contexte}>
            <Suspense fallback={<p className="card p-4" aria-busy="true">Chargement…</p>}>
              {Module && <Module key={onglet} />}
            </Suspense>
          </LaboCtx.Provider>
        )}
      </div>

      {accueil &&       <Horizon univers={univers} />}

      {/* Rendu dans <body> : un ancêtre animé (transform) ferait « flotter » la pastille au milieu de la page, sur les réponses. */}
      {createPortal(
        <div className="labo-toasts" role="status" aria-live="polite" aria-atomic="false">
          {toasts.map((t) => <p key={t.id} className={`labo-toast ${t.genre !== undefined && t.genre !== 'xp' ? 'labo-toast-niveau' : ''}`}>{t.texte}{t.genre === 'niveau' && univers !== 'sobre' && <Confettis />}</p>)}
        </div>,
        document.body,
      )}
    </div>
  )
}
