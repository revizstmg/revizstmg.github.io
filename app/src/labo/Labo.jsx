// Moteur du Labo : onglets, XP, titres, badges, toasts. Il ne connaît aucun chapitre en particulier :
// le contenu (JSON), le générateur d'entreprise et les liens de cours viennent du registre (index.js).
import './labo.css'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import Introuvable from '../pages/Introuvable.jsx'
import { useStore } from '../store.jsx'
import { getLabo, ongletValide, ongletsDeclares, ongletsDisponibles, ongletParDefaut, adresseCours, adresseLabo } from './index.js'
import { getGenerateur } from './generateurs/index.js'
import { normaliserCalcul } from './calcul.js'
import { LaboCtx } from './contexte.js'
import { enregistrerResultat, etatLabo, lireProgression, ecrireProgression, noterJour, noterOuverture } from './progression.js'
import { getSubject } from '../data/index.js'
import { badgesDuLabo, TOUS_LES_BADGES, debloquerBadge, ecrireLabo, gagnerXp, lireLabo, noterMeilleur, titreDe, titresPour } from './xp.js'

const Escalier = lazy(() => import('./modules/Escalier.jsx'))
const Flashcards = lazy(() => import('./modules/Flashcards.jsx'))
const PlusOuMoins = lazy(() => import('./modules/PlusOuMoins.jsx'))
const Qcm = lazy(() => import('./modules/Qcm.jsx'))
const VraiFaux = lazy(() => import('./modules/VraiFaux.jsx'))
const Classer = lazy(() => import('./modules/Classer.jsx'))
const Cas = lazy(() => import('./modules/Cas.jsx'))
const CalculGuide = lazy(() => import('./modules/CalculGuide.jsx'))
const MODULES = { escalier: Escalier, flashcards: Flashcards, 'plus-moins': PlusOuMoins, qcm: Qcm, 'vrai-faux': VraiFaux, classer: Classer, cas: Cas, calcul: CalculGuide }

const DUREE_TOAST_MS = 2600

// Le site recrée la page à chaque changement d'adresse : l'entreprise du moment et la progression des
// calculs vivent donc ici, hors du composant, le temps de la visite (par compte et par Labo).
const SESSIONS = new Map()
function sessionDe(compte, labo, generateur) {
  const cle = `${compte}:${labo.id}`
  let s = SESSIONS.get(cle)
  if (!s) {
    s = { seq: 1, memoire: { current: {} } }
    s.entreprise = generateur ? { ...normaliserCalcul(generateur.generer(Math.random)), seq: 1 } : null
    SESSIONS.set(cle, s)
  }
  return s
}
// Vrai quand on vient de changer d'onglet : la nouvelle page rend le focus à l'onglet et remonte à la barre d'onglets.
let venantDOnglet = false

// Un Labo riche (/labo/:id/:onglet) ; le Labo léger d'un chapitre (/labo/auto/…) passe par LaboAuto.jsx, même moteur.
export default function Labo() {
  const { id, onglet } = useParams()
  const labo = getLabo(id)
  if (!labo) return <Introuvable />
  return <LaboMoteur key={id} labo={labo} onglet={onglet} />
}

export function LaboMoteur({ labo, onglet }) {
  // Onglet inconnu, ou que ce Labo ne déclare pas : on ouvre son premier onglet.
  if (!ongletValide(onglet) || !ongletsDeclares(labo).some((o) => o.id === onglet)) return <Navigate to={adresseLabo(labo, ongletParDefaut(labo))} replace />
  return <LaboOuvert labo={labo} onglet={onglet} />
}

function LaboOuvert({ labo, onglet }) {
  const navigate = useNavigate()
  const { state, addXp } = useStore()
  const compte = state.account?.id || 'invite'
  const generateur = getGenerateur(labo.generateur)
  const titres = titresPour(labo.matiere)
  const matiere = getSubject(labo.matiere)

  const [etat, setEtat] = useState(() => lireLabo(compte))
  const etatRef = useRef(etat)
  useEffect(() => { const e = lireLabo(compte); etatRef.current = e; setEtat(e) }, [compte])

  const [donnees, setDonnees] = useState(null)
  const [erreurChargement, setErreurChargement] = useState(false)
  useEffect(() => {
    let vivant = true
    labo.donnees().then((m) => { if (vivant) setDonnees(m.default || m) }).catch(() => { if (vivant) setErreurChargement(true) })
    return () => { vivant = false }
  }, [labo])

  // L'entreprise du moment, partagée par l'escalier et le calcul guidé, et la mémoire de la visite
  // (elles survivent au changement d'onglet, pas au rechargement de la page).
  const session = sessionDe(compte, labo, generateur)
  const memoire = session.memoire
  const [entreprise, setEntreprise] = useState(session.entreprise)
  const nouvelleEntreprise = useCallback(() => {
    session.seq += 1
    session.entreprise = { ...normaliserCalcul(generateur.generer(Math.random)), seq: session.seq }
    setEntreprise(session.entreprise)
  }, [generateur, session])

  const [toasts, setToasts] = useState([])
  const compteurToast = useRef(0)
  const minuteurs = useRef([])
  useEffect(() => () => minuteurs.current.forEach(clearTimeout), [])
  const toast = useCallback((texte, genre = 'xp') => {
    const tid = ++compteurToast.current
    setToasts((t) => [...t.slice(-3), { id: tid, texte, genre }])
    minuteurs.current.push(setTimeout(() => setToasts((t) => t.filter((x) => x.id !== tid)), DUREE_TOAST_MS))
  }, [])

  const garder = useCallback((suivant) => { etatRef.current = ecrireLabo(compte, suivant); setEtat(etatRef.current) }, [compte])

  const gagner = useCallback((n, motif) => {
    const gain = Math.round(n)
    if (!(gain > 0)) return
    const r = gagnerXp(etatRef.current, gain, titres)
    garder(r.etat)
    try { ecrireProgression(compte, noterJour(lireProgression(compte))) } catch { /* la série est secondaire */ }
    try { addXp(gain) } catch { /* l'XP du site est secondaire */ }
    toast(`+${gain} XP${motif ? ` · ${motif}` : ''}`)
    if (r.nouveauTitre) toast(`Nouveau titre : ${r.nouveauTitre}`, 'niveau')
  }, [addXp, compte, garder, toast, titres])

  const badge = useCallback((badgeId) => {
    const r = debloquerBadge(etatRef.current, badgeId)
    if (!r.nouveau) return false
    garder(r.etat)
    toast(`Badge obtenu : ${TOUS_LES_BADGES.find((b) => b.id === badgeId)?.nom}`, 'niveau')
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
    if (etatLabo(avant, labo.id, labo.modules).etat !== 'maitrise' && etatLabo(apres, labo.id, labo.modules).etat === 'maitrise') toast('Chapitre maîtrisé !', 'niveau')
  }, [compte, labo, toast])

  // Dernier Labo ouvert (bouton « Reprendre » de l'espace Labo).
  useEffect(() => { try { ecrireProgression(compte, noterOuverture(lireProgression(compte), labo, adresseLabo(labo))) } catch { /* reprise secondaire */ } }, [compte, labo])

  const contexte = useMemo(() => ({
    labo, generateur, donnees, entreprise, nouvelleEntreprise, memoire, etat, gagner, badge, meilleur, resultat, toast,
  }), [labo, generateur, donnees, entreprise, nouvelleEntreprise, etat, gagner, badge, meilleur, resultat, toast])

  const titre = titreDe(etat.xp, titres)
  const onglets = ongletsDisponibles(labo, donnees, entreprise)
  const badges = badgesDuLabo(onglets.map((o) => o.module))
  const nbBadges = badges.filter((b) => etat.badges[b.id]).length
  const Module = MODULES[onglet]

  // Onglets : flèches gauche/droite, Début, Fin (clavier seul).
  const surTouche = (e, i) => {
    const n = onglets.length
    const cible = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i + n - 1) % n, ArrowUp: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]
    if (cible === undefined) return
    e.preventDefault()
    changerOnglet(onglets[cible].id)
  }
  const changerOnglet = (idOnglet) => { venantDOnglet = true; navigate(adresseLabo(labo, idOnglet)) }
  useEffect(() => {
    if (!venantDOnglet) return
    venantDOnglet = false
    const actif = document.getElementById(`labo-onglet-${onglet}`)
    if (!actif) return
    actif.focus({ preventScroll: true })
    // Après le retour en haut de page fait par la mise en page du site.
    const t = setTimeout(() => actif.scrollIntoView({ block: 'start', behavior: 'auto' }), 60)
    return () => clearTimeout(t)
  }, [onglet])

  // Contenu chargé : si l'onglet demandé n'a rien à montrer (module déclaré mais vide), on ouvre le premier qui a du contenu.
  if (donnees && onglets.length && !onglets.some((o) => o.id === onglet)) return <Navigate to={adresseLabo(labo, onglets[0].id)} replace />

  return (
    <div className="labo space-y-4" data-labo data-labo-auto={labo.auto ? '' : undefined} data-no-translate lang="fr">
      <header className="card p-4">
        <nav aria-label="Fil d’ariane du Labo" data-labo-fil>
          <ol className="labo-fil">
            <li><Link to="/labo">🧪 Labo</Link></li>
            {matiere && <li><Link to={`/labo/m/${labo.matiere}`}>{matiere.short || matiere.name}</Link></li>}
            <li aria-current="page">{labo.chapitre}</li>
          </ol>
        </nav>
        <h1 className="font-display text-2xl font-medium leading-tight"><span aria-hidden>{labo.emoji} </span>{labo.titre}</h1>
        <div className="mt-3" data-labo-niveau>
          <p className="font-semibold">{titre.nom} <span className="font-normal">· {titre.xp} XP</span></p>
          <div className="labo-xp" role="progressbar" aria-label="Progression vers le prochain titre" aria-valuemin={0} aria-valuemax={100} aria-valuenow={titre.pct}><span style={{ width: `${titre.pct}%` }} /></div>
          <p className="mt-1 text-xs labo-doux">{titre.suivant ? `Encore ${titre.reste} XP pour devenir ${titre.suivant.nom}.` : 'Tu as atteint le plus haut titre du Labo.'}</p>
        </div>
        {badges.length > 0 && <details className="mt-3" data-labo-badges>
          <summary className="labo-resume">Mes badges ({nbBadges} sur {badges.length})</summary>
          <ul className="mt-2 space-y-1.5">
            {badges.map((b) => (
              <li key={b.id} className="text-sm">
                <strong>{b.nom}</strong> <span className={etat.badges[b.id] ? 'labo-ok' : 'labo-doux'}>{etat.badges[b.id] ? '(obtenu)' : '(à gagner)'}</span>
                <span className="block text-xs labo-doux">{b.quoi}</span>
              </li>
            ))}
          </ul>
        </details>}
        <nav className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Liens vers le cours">
          {labo.cours.map((c, i) => (
            <Link key={c.idx} to={adresseCours(labo, c.idx)} data-labo-cours={i === 0 ? 'principal' : undefined} className={i === 0 ? 'btn-ghost labo-lien-cours' : 'lien-retour'}>
              {i === 0 && <span aria-hidden>📖 </span>}{c.libelle}
            </Link>
          ))}
        </nav>
      </header>

      <div role="tablist" aria-label="Exercices du Labo" className="labo-onglets" style={{ '--labo-n': Math.min(Math.max(onglets.length, 1), 6) }}>
        {onglets.map((o, i) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            id={`labo-onglet-${o.id}`}
            aria-selected={o.id === onglet}
            aria-controls="labo-panneau"
            tabIndex={o.id === onglet ? 0 : -1}
            data-onglet={o.id}
            className="labo-onglet"
            onClick={() => changerOnglet(o.id)}
            onKeyDown={(e) => surTouche(e, i)}
          >
            <span aria-hidden>{o.icone}</span> {o.titre}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="labo-panneau" aria-labelledby={`labo-onglet-${onglet}`} tabIndex={0} className="labo-panneau">
        {erreurChargement ? (
          <p className="card p-4" role="alert">Le contenu du Labo n’a pas pu être chargé. Vérifie ta connexion puis recharge la page.</p>
        ) : !donnees ? (
          <p className="card p-4" aria-busy="true">Chargement du Labo…</p>
        ) : (
          <LaboCtx.Provider value={contexte}>
            <Suspense fallback={<p className="card p-4" aria-busy="true">Chargement…</p>}>
              {Module && <Module key={onglet} />}
            </Suspense>
          </LaboCtx.Provider>
        )}
      </div>

      {/* Rendu dans <body> : un ancêtre animé (transform) ferait « flotter » la pastille au milieu de la page, sur les réponses. */}
      {createPortal(
        <div data-no-translate lang="fr" className="labo-toasts" role="status" aria-live="polite" aria-atomic="false">
          {toasts.map((t) => <p key={t.id} className={`labo-toast ${t.genre === 'niveau' ? 'labo-toast-niveau' : ''}`}>{t.texte}</p>)}
        </div>,
        document.body,
      )}
    </div>
  )
}
