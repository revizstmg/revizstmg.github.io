import {useFenetreClavier} from './clavier.js'
import StudyLanguages from './StudyLanguages.jsx'
import { normalizeStudyLanguages } from '../data/studyLanguages.js'
import { TextePublic } from '../localisation/PublicText.jsx'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { LEVELS, subjectsForTrack } from '../data/tracks.js'
import { useT } from '../i18n.js'
import { SOURCES } from '../sources.js'
import { destination } from '../destination.js'
import Vitrine from '../vitrine/Vitrine.jsx'
import { T } from '../localisation/phrase.js'
import { majMetadonnees, signUp, signIn, signOut, fetchProfile, upsertProfile, getSession, requestPasswordReset, verifyRecovery, updatePassword, signInWithOAuth, roleDemande, hasOAuthRedirect, consumeOAuthRedirect, fetchAuthProviders } from '../auth.js'
import { normalizeCode } from '../leaderboard.js'
import { createTeacherClass, fetchTeacherClasses, classCodeProblem, ensureMember, lireCodeClasse } from '../classroom.js'
import { emailValide, motDePasseValide, nomValide, inscriptionSuspecte, pauseConnexion } from '../formulaires.js'

// Ce qu'un professeur peut enseigner (matières communes + spécialités STMG).
const TAUGHT = [
  { id: 'management', label: 'Management (MSGN)', icon: '🏢' },
  { id: 'droit', label: 'Droit', icon: '⚖️' },
  { id: 'economie', label: 'Économie', icon: '📈' },
  { id: 'maths', label: 'Maths', icon: '➗' },
  { id: 'histoire', label: 'Histoire-Géo', icon: '🗺️' },
  { id: 'philosophie', label: 'Philosophie', icon: '💭' },
  { id: 'langues', label: 'Langues', icon: '🗣️' },
  { id: 'gestion-finance', label: 'Gestion et Finance', icon: '💰' },
  { id: 'mercatique', label: 'Mercatique', icon: '🛍️' },
  { id: 'rh-communication', label: 'RH et Communication', icon: '👥' },
  { id: 'sig', label: 'Systèmes d’information (SIG)', icon: '💻' },
]

// Accueil personnalisé : inscription (compte prof/élève avec e-mail + mot de
// passe, code de classe optionnel), puis choix des matières, puis apparition
// douce de « Bienvenue, Prénom ».
function shouldWelcome(state){
 try{const key='revizstmg-welcome:'+ (state.account?.id||'trial');return !sessionStorage.getItem(key)}catch{return true}
}
// Cadre de l'accueil : au clavier, on arrive directement dedans ; la page cachée derrière est inerte.
function FenetreAccueil({ children, className = '', ...props }) {
  const racine = useRef(null)
  useEffect(() => {
    const el = racine.current
    const voisins = [...(el?.parentElement?.children || [])].filter((v) => v !== el && !v.inert && !v.classList.contains('mobile-cookie-notice'))
    voisins.forEach((v) => { v.inert = true })
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true })
    return () => voisins.forEach((v) => { v.inert = false })
  }, [])
  return <div ref={racine} tabIndex={-1} className={`welcome-root no-print outline-none ${className}`} role="dialog" aria-modal="true" {...props}>{children}</div>
}

export default function Welcome() {
  const { state, applyOnboarding, setAccount, setClassCode, setPhoto, setTeacherClasses, restoreAccount, setStudyLanguages: garderLangues } = useStore()
  const t = useT()
  const navigate = useNavigate()
  const location = useLocation()

  // Mode parent : sur l'espace parent (ou parent déjà relié), on ne montre jamais
  // l'accueil d'inscription élève — le parent n'a pas de compte élève à créer.
  // « Je suis élève : me connecter » (espace parent) prime sur le mode parent, même si un enfant est relié ici.
  const [demande, setDemande] = useState(false)
  const codeVerifie = useRef(null) // code de récupération déjà consommé
  const parentMode = !demande && (['/exemple-bilan', '/offres', '/vacances', '/cgu', '/confidentialite', '/faq', '/guide'].includes(location.pathname) || location.pathname.startsWith('/parent') || (!state.track && !state.profile?.firstName && (() => { try { return !!localStorage.getItem('stmg_parent_link') } catch { return false } })()))

  const hasProfile = !!state.profile?.firstName
  // Écran d'accueil : « form » si aucun compte, « plan » si le compte existe
  // mais que l’onboarding n’est pas fini. Un compte configuré retrouve
  // l’animation Bienvenue une fois par ouverture de l’onglet.
  const initialPhase = !hasProfile ? 'form' : (!state.onboarded && state.track ? 'plan' : shouldWelcome(state) ? 'hello' : 'done')
  const [phase, setPhase] = useState(initialPhase) // 'form' | 'plan' | 'hello' | 'done'
  const [recoverStep, setRecoverStep] = useState(null) // null | 'request' | 'code' | 'lien' (lien de l'e-mail déjà ouvert)
  const [leaving, setLeaving] = useState(false)
  useEffect(()=>{if(phase==='hello'&&!parentMode)try{sessionStorage.setItem('revizstmg-welcome:'+(state.account?.id||'trial'),'1')}catch{}},[phase,parentMode,state.account?.id])
  // Une session restaurée peut remplacer le profil local d'un autre compte.
  useEffect(() => {
    if (hasProfile && state.account?.id === getSession()?.user?.id && getSession()?.token && state.onboarded && phase === 'form' && !recoverStep) setPhase('hello')
  }, [hasProfile, state.account?.id, state.onboarded, phase, recoverStep])


  // Identité + filière
  const [firstName, setFirstName] = useState(state.profile?.firstName || '')
  const [lastName, setLastName] = useState(state.profile?.lastName || '')
  const [level, setLevel] = useState(state.track?.level || null)
  const [specialty, setSpecialty] = useState(state.track?.specialty || null)
  const [studyLanguages, setStudyLanguages] = useState(() => normalizeStudyLanguages(state.studyLanguages))

  // Compte — on affiche « Se connecter » par défaut (comme Google) ; l'inscription
  // se fait via un bouton clair « Inscrivez-vous ».
  const [authMode, setAuthMode] = useState('login') // 'create' | 'login'
  const [role, setRole] = useState('eleve') // 'eleve' | 'prof' | 'parent'
  const [oauthNew, setOauthNew] = useState(false) // compte OAuth sans profil : à compléter
  const [providers, setProviders] = useState({}) // fournisseurs OAuth activés côté Supabase
  const [signupStep, setSignupStep] = useState(1) // inscription en étapes : 1 compte · 2 identité · 3 études
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [classCodeInput, setClassCodeInput] = useState(() => { try { const q = new URLSearchParams(window.location.hash.split('?')[1] || '').get('code'); return q ? lireCodeClasse(q) : '' } catch { return '' } })
  const [taught, setTaught] = useState([]) // matières/spécialités enseignées (prof)
  const [nClasses, setNClasses] = useState(1) // nombre de classes (prof)
  const [essai, setEssai] = useState(false) // écran « Essayer sans compte »
  const [code, setCode] = useState('')
  const [newPass, setNewPass] = useState('')
  const [source, setSource] = useState('') // « comment as-tu connu RévizSTMG ? » (facultatif)
  const [consent, setConsent] = useState(false) // acceptation politique de confidentialité
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  // La vitrine 3D n'accueille que les visiteurs inconnus. Dès qu'on ouvre un formulaire, ou qu'un compte existe ici, on reste sur la carte simple.
  const [vitrine, setVitrine] = useState(() => !state.account?.id && !hasProfile && !hasOAuthRedirect())
  const enVitrine = vitrine && !demande && authMode === 'login' && !essai && !recoverStep && !state.account?.id
  useEffect(() => { if (vitrine && (demande || authMode !== 'login' || essai || recoverStep || state.account?.id)) setVitrine(false) }, [vitrine, demande, authMode, essai, recoverStep, state.account?.id])
  const allerConnexion = () => {
    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('connexion')?.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' })
    document.getElementById('w-email')?.focus({ preventScroll: true })
  }
  const [info, setInfo] = useState('')
  // Champs déjà quittés une fois : leurs erreurs s'affichent (pas pendant la frappe).
  const [vu, setVu] = useState({})
  const quitte = (champ) => () => setVu((v) => ({ ...v, [champ]: true }))
  // Anti-robots : champ invisible et heure d'ouverture du formulaire d'inscription.
  const [piege, setPiege] = useState('')
  const debutInscription = useRef(Date.now())
  // Connexion : échecs successifs (pause après plusieurs échecs).
  const echecs = useRef({ n: 0, quand: 0 })

  // Étape « plan »
  const [chosen, setChosen] = useState({})
  const [lastPick, setLastPick] = useState(null)

  const helloName = state.profile?.firstName || firstName.trim()

  // Déconnexion : quand le profil disparaît, on rouvre l'écran de connexion
  // (le composant reste monté, il faut donc réagir au changement).
  const premier = useRef(true)
  useEffect(() => {
    // À l'ouverture, le formulaire est déjà neuf : le vider effacerait le code d'invitation lu dans l'adresse.
    if (premier.current) { premier.current = false; return }
    if (hasProfile) return
    setLeaving(false); setPhase('form')
    // Appareil partagé : rien de ce qu'a saisi la personne précédente (mot de passe, nom, code de classe) ne reste.
    // Une session ouverte veut dire qu'une inscription est en cours : on garde alors la saisie.
    if (getSession()?.token) return
    setEmail(''); setPassword(''); setNewPass(''); setCode(''); setClassCodeInput(''); setPiege('')
    setFirstName(''); setLastName(''); setLevel(null); setSpecialty(null); setStudyLanguages(normalizeStudyLanguages(null))
    setAuthMode('login'); setRole('eleve'); setOauthNew(false); setSignupStep(1); setRecoverStep(null); setEssai(false)
    setTaught([]); setNClasses(1); setSource(''); setConsent(false); setShowPrivacy(false); setVu({})
    setErr(''); setInfo(''); setChosen({}); setLastPick(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasProfile])

  useEffect(() => {
    if (phase === 'done' || parentMode) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [phase, parentMode])

  const finishRef = useRef(() => {}),helloPanel=useRef(null)
  useFenetreClavier(helloPanel,()=>finishRef.current(),phase==='hello'&&!parentMode)
  useEffect(() => {
    if (phase !== 'hello') return
    const id = setTimeout(() => finishRef.current(), 4600)
    return () => clearTimeout(id)
  }, [phase])

  // Essai sans compte → « Créer mon compte » (bandeau, espaces partagés) : on
  // rouvre l'inscription ; prénom, nom et filière sont déjà remplis, et la
  // progression de l'essai passe sur le compte dès sa création.
  useEffect(() => {
    const ouvrir = (event) => {
      setDemande(true)
      setEssai(false); setRecoverStep(null); setOauthNew(false); setRole('eleve')
      setStudyLanguages(normalizeStudyLanguages(state.studyLanguages))
      setFirstName(state.profile?.firstName || ''); setLastName(state.profile?.lastName || '')
      if (state.track?.level) { setLevel(state.track.level); setSpecialty(state.track.specialty || null) }
      setAuthMode(event?.detail?.login ? 'login' : 'create'); setSignupStep(1); setErr(''); setInfo(''); debutInscription.current = Date.now()
      setLeaving(false); setPhase('form')
      // Compte déjà créé, mais inscription coupée avant la fin : on la reprend au lieu de redemander un e-mail.
      if (getSession()?.token && !state.account?.id) fetchProfile().then((prof) => {
        if (prof?.level) return loginFromSessionRef.current()
        setEmail(getSession()?.user?.email || ''); setAuthMode('create'); setOauthNew(true); setSignupStep(2)
      }).catch(() => {})
    }
    window.addEventListener('stmg-creer-compte', ouvrir)
    return () => window.removeEventListener('stmg-creer-compte', ouvrir)
  }, [state.profile?.firstName, state.profile?.lastName, state.track?.level, state.track?.specialty, state.studyLanguages, state.account?.id])

  // Quels fournisseurs OAuth sont réellement activés : on n'affiche que
  // ces boutons-là (sinon un clic renverrait « provider is not enabled »).
  useEffect(() => { fetchAuthProviders().then(setProviders).catch(() => {}) }, [])

  // Retour d'un fournisseur (Google/Apple) : on établit la session puis on
  // termine la connexion (profil existant) ou on fait compléter le profil.
  const loginFromSessionRef = useRef(() => {}), completerFicheRef = useRef(() => {})
  const oauthDone = useRef(false)
  useEffect(() => {
    if (oauthDone.current || !hasOAuthRedirect()) return
    oauthDone.current = true
    ;(async () => {
      // Après un essai ou sur l'appareil d'un parent, l'accueil est fermé : on le rouvre pour finir l'inscription ou dire l'erreur.
      setDemande(true); setEssai(false); setLeaving(false); setPhase('form')
      setBusy(true); setErr(''); setInfo('')
      const res = await consumeOAuthRedirect((mail) => window.confirm(T('Ce lien ouvre le compte {v0}. C’est bien ton compte ?', mail)))
      // replaceState nettoie les jetons, mais ne met pas à jour HashRouter.
      // Remplacer aussi sa route évite la 404 après connexion/inscription.
      navigate('/accueil', { replace: true })
      if (!res || res.error) { setBusy(false); if (res?.error) setErr(res.error); return }
      // Lien « mot de passe oublié » de l'e-mail : la session est ouverte, il reste à choisir le nouveau mot de passe.
      if (res.recuperation) { setEmail(res.user?.email || ''); setRecoverStep('lien'); setBusy(false); return }
      let prof
      // Une panne ne doit pas faire passer un compte existant pour un nouveau compte.
      try { prof = await fetchProfile().catch(() => fetchProfile()) } catch { setBusy(false); setErr('Tu es bien connecté, mais ton compte n’a pas pu être lu. Recharge la page pour réessayer.'); return }
      const demande = roleDemande()
      if (prof && prof.level) { await loginFromSessionRef.current(); setBusy(false); return }
      completerFicheRef.current(demande); setBusy(false)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (parentMode) return null
  if (phase === 'done') return null

  const chosenLevel = LEVELS.find((l) => l.id === level) || null
  const needsSpecialty = !!chosenLevel?.specialties
  const specialtyOk = !needsSpecialty || !!specialty
  const emailOk = emailValide(email)
  // À la connexion, les anciens mots de passe de 6 caractères restent acceptés.
  const passOk = authMode === 'login' ? password.length >= 6 : motDePasseValide(password)
  const emailFaux = Boolean(vu.email && email.trim() && !emailOk)
  const prenomOk = nomValide(firstName)
  const nomOk = nomValide(lastName, { obligatoire: false })
  const isProf = role === 'prof'
  const isParent = role === 'parent'
  const idOk = isProf
    ? (prenomOk && nomOk && !!chosenLevel?.available && taught.length > 0 && nClasses >= 1)
    : (prenomOk && nomOk && !!chosenLevel?.available && specialtyOk)
  const canSubmit = authMode === 'login'
    ? (emailOk && passOk)
    : (oauthNew ? (idOk && consent) : (emailOk && passOk && idOk && consent))
  const toggleTaught = (id) => setTaught((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))

  const pickLevel = (l) => {
    if (!l.available) return
    setLevel(l.id)
    setChosen({}); setLastPick(null)
    if (!l.specialties) setSpecialty(null)
    else setSpecialty((s) => s || null)
  }

  const draftTrack = level ? { level, specialty: needsSpecialty ? specialty : null } : null
  const planSubjects = (draftTrack ? subjectsForTrack(draftTrack) : []).filter((s) => s && !s.comingSoon && s.chapters?.length)

  const pickChapter = (sid, cid) => {
    setChosen((c) => { if (c[sid] === cid) { const { [sid]: _, ...rest } = c; return rest } return { ...c, [sid]: cid } })
    setLastPick((lp) => (lp && lp.sid === sid && lp.cid === cid ? null : { sid, cid }))
  }

  const commit = (withPlan) => {
    const profile = { firstName: firstName.trim(), lastName: lastName.trim(), photo: state.profile?.photo }
    const track = { level, specialty: needsSpecialty ? specialty : null }
    const favorites = withPlan ? Object.values(chosen) : []
    const lastChapter = withPlan && lastPick ? { subjectId: lastPick.sid, chapterId: lastPick.cid } : null
    applyOnboarding({ profile, track, favorites, lastChapter, studyLanguages })
    setPhase('hello')
  }

  // Soumission du formulaire de compte (création / connexion). Un compte est
  // désormais obligatoire : plus d'accès « invité ».
  const submitForm = async () => {
    setErr(''); setInfo('')
    const track = { level, specialty: needsSpecialty ? specialty : null }
    const cc = lireCodeClasse(classCodeInput)
    if (authMode === 'login') {
      const attente = pauseConnexion(echecs.current.n, echecs.current.quand)
      if (attente > 0) { setErr(t('loginPaused').replace('{s}', Math.ceil(attente / 1000))); return }
    } else if (!oauthNew && inscriptionSuspecte({ piege, debut: debutInscription.current })) {
      setErr(t('signupBlocked')); return
    }

    setBusy(true)
    try {
      if (authMode === 'login') {
        try {
          await signIn({ email: email.trim(), password })
        } catch (e) {
          echecs.current = { n: echecs.current.n + 1, quand: Date.now() }
          throw e
        }
        echecs.current = { n: 0, quand: 0 }
        const prof = await fetchProfile()
        // Compte créé avec confirmation de l'e-mail : la fiche n'a jamais été
        // remplie (pas de session au moment de l'inscription). On termine
        // l'inscription comme pour un nouveau compte Google ou Apple.
        if (!prof) {
          setAuthMode('create'); setOauthNew(true); setSignupStep(2); setInfo(t('oauthFinish'))
          return
        }
        const session = getSession()
        const uid = session?.user?.id
        restoreAccount(prof, session)
        const rl = prof?.role || 'eleve'
        if (rl === 'prof') {
          // On recharge les classes générées du prof.
          // Hors ligne : on garde la liste déjà connue au lieu de l'écraser par une liste vide.
          let classes = null
          try { classes = (await fetchTeacherClasses(uid)).map((c) => ({ code: c.code, label: c.label })) } catch { /* hors ligne */ }
          if (getSession()?.user?.id !== uid) return
          if (classes) { setTeacherClasses(classes); setClassCode(classes[0]?.code || prof?.class_code || '') }
          else if (prof?.class_code) setClassCode(prof.class_code)
        } else {
          if (prof?.class_code) setClassCode(prof.class_code)
        }
        setPhase('hello') // connexion → on réaffiche « Bienvenue » à chaque entrée
      } else {
        // Compte OAuth déjà authentifié : on ne recrée pas de compte, on complète.
        if (!oauthNew) {
          const { needsConfirm } = await signUp({ email: email.trim(), password, data: source ? { source } : undefined })
          if (needsConfirm) { setInfo(t('confirmEmailMsg')); setAuthMode('login'); setBusy(false); return }
          // Le compte existe : une erreur de code doit permettre de corriger
          // le formulaire sans tenter de recréer ce compte.
          setOauthNew(true)
        }
        if (role !== 'prof' && cc) {
          const problem = await classCodeProblem(cc)
          if (problem) throw new Error(t(problem))
        }
        const fullName = `${firstName.trim()} ${lastName.trim()}`.trim().slice(0, 60).trim() // limite de la base
        const uid = getSession()?.user?.id
        if (oauthNew && source) { try { await majMetadonnees({ source }) } catch { /* facultatif : l'inscription continue */ } }
        // La photo d'un autre compte resté sur l'appareil ne suit pas la nouvelle inscription.
        const photo = state.account?.id && state.account.id !== uid ? null : state.profile?.photo || null
        // Le compte n'est relié à l'appareil qu'une fois sa fiche enregistrée : sinon une coupure laisserait un compte sans fiche.
        const relier = () => { setAccount({ id: uid, email: email.trim(), role }); garderLangues(studyLanguages) }
        if (role === 'prof') {
          const subjectLabels = TAUGHT.filter((s) => taught.includes(s.id)).map((s) => s.label).join(', ')
          await upsertProfile({ role: 'prof', name: fullName, class_code: null, level, specialty: needsSpecialty ? specialty : null, subjects: subjectLabels, n_classes: nClasses, photo })
          // Génère un code unique par classe déclarée.
          const list = []
          try {
            for (let i = 0; i < nClasses; i++) {
              const c = await createTeacherClass({ ownerId: uid, ownerName: fullName, label: `${t('classWord')} ${i + 1}`, subject: subjectLabels })
              if (c?.code) list.push({ code: c.code, label: c.label || `${t('classWord')} ${i + 1}` })
            }
          } catch { /* les classes manquantes se créent depuis l'espace classe */ }
          const manquees = nClasses - list.length
          if (manquees > 0) alert(t('classesPartial').replace('{a}', list.length).replace('{b}', nClasses))
          relier()
          setTeacherClasses(list)
          if (list[0]) setClassCode(list[0].code)
          applyOnboarding({ profile: { firstName: firstName.trim(), lastName: lastName.trim() }, track })
          setPhase('hello')
        } else {
          await upsertProfile({ role: 'eleve', name: fullName, class_code: cc || null, level, specialty: needsSpecialty ? specialty : null, photo })
          // Inscrit dans la classe tout de suite : le professeur le voit sans attendre qu'il ouvre la page Classe.
          if (cc) await ensureMember({ classCode: cc, name: fullName, photo }).catch(() => {})
          if (getSession()?.user?.id !== uid) throw new Error('La session a changé. Reconnecte-toi.')
          relier()
          if (cc) setClassCode(cc)
          setPhase('plan')
        }
      }
    } catch (e) {
      setErr(e?.message || 'Erreur')
    } finally {
      setBusy(false)
    }
  }

  // Essai sans compte : prénom et filière, puis l'application, avec une
  // progression gardée sur l'appareil (aucune donnée envoyée).
  const essaiOk = prenomOk && !!chosenLevel?.available && specialtyOk
  const commencerEssai = () => {
    if (!essaiOk) return
    const photo = state.account?.id ? undefined : state.profile?.photo
    if (getSession()?.token && !state.account?.id) signOut() // compte Google ouvert mais jamais terminé
    setAccount(null)
    applyOnboarding({ profile: { firstName: firstName.trim(), lastName: '', photo }, track: { level, specialty: needsSpecialty ? specialty : null }, studyLanguages })
    setEssai(false)
    setPhase('plan')
  }

  // Connexion à partir d'une session déjà ouverte (login ou récupération).
  // Compte ouvert mais sans fiche (retour Google, inscription jamais terminée) : on reprend à l'étape 2, e-mail déjà rempli.
  const completerFiche = (demande = 'eleve') => {
    setEmail(getSession()?.user?.email || ''); setRole(demande); setRecoverStep(null)
    setAuthMode('create'); setOauthNew(true); setSignupStep(2); setInfo(t('oauthFinish'))
  }
  completerFicheRef.current = completerFiche
  const loginFromSession = async () => {
    const prof = await fetchProfile()
    if (!prof) { completerFiche(); return }
    const session = getSession()
    const uid = session?.user?.id
    restoreAccount(prof, session)
    const rl = prof?.role || 'eleve'
    if (rl === 'prof') {
      let classes = null
      try { classes = (await fetchTeacherClasses(uid)).map((c) => ({ code: c.code, label: c.label })) } catch { /* hors ligne : on garde la liste connue */ }
      if (getSession()?.user?.id !== uid) return
      if (classes) { setTeacherClasses(classes); setClassCode(classes[0]?.code || prof?.class_code || '') }
      else if (prof?.class_code) setClassCode(prof.class_code)
    } else if (prof?.class_code) setClassCode(prof.class_code)
    setPhase('hello') // reconnexion (récupération / OAuth existant) → « Bienvenue »
  }
  loginFromSessionRef.current = loginFromSession

  // Mot de passe oublié : envoi du code puis réinitialisation.
  const sendReset = async () => {
    setErr(''); setInfo('')
    if (!emailOk) { setErr(t('enterValidEmail')); return }
    setBusy(true)
    try { await requestPasswordReset(email.trim()); setRecoverStep('code'); setInfo(t('resetSent')) }
    catch (e) { setErr(e?.message || 'Erreur') } finally { setBusy(false) }
  }
  const doReset = async () => {
    setErr(''); setInfo('')
    if (recoverStep !== 'lien' && code.trim().length < 4) { setErr(t('resetNeedCode')); return }
    if (!motDePasseValide(newPass)) { setErr(t('resetNeedPass')); return }
    setBusy(true)
    try {
      // Le code ne sert qu'une fois : après un mot de passe refusé, on ne le revérifie pas.
      const cle = `${email.trim()}|${code.trim()}`
      if (recoverStep !== 'lien' && (codeVerifie.current !== cle || !getSession()?.token)) { await verifyRecovery({ email: email.trim(), token: code }); codeVerifie.current = cle }
      await updatePassword(newPass)
      await loginFromSession()
    } catch (e) { setErr(e?.message || 'Erreur') } finally { setBusy(false) }
  }

  const finish = () => {
    if (leaving) return
    setLeaving(true)
    setTimeout(() => { setPhase('done'); setDemande(false); if (location.pathname === '/' || location.pathname === '/parent') navigate(location.pathname === '/' ? destination() : '/accueil') }, 750)
  }
  finishRef.current = finish

  // ----- Écran « Bienvenue » -----
  if (phase === 'hello') {
    return (
      <div ref={helloPanel} className={`welcome-root no-print ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label={t('welcome')}>
        <button type="button" className="welcome-hello max-w-full min-w-0 !px-3 min-[375px]:!px-6" onClick={finish} aria-label={t('enterHint')}>
          <p className="welcome-kicker max-w-full break-words max-[374px]:!tracking-[0.2em] max-[374px]:!indent-[0.2em]">RévizSTMG</p>
          <h1 className="welcome-title max-w-full whitespace-nowrap max-[374px]:!text-[1.9rem] max-[374px]:!tracking-[0.08em] max-[374px]:!indent-[0.08em]">{t('welcome')}</h1>
          {helloName && <p className="welcome-name">{helloName}</p>}
          <span className="welcome-rule" aria-hidden />
          <p className="welcome-hint">{t('enterHint')}</p>
        </button>
      </div>
    )
  }

  // ----- Étape « Que veux-tu travailler ? » -----
  if (phase === 'plan') {
    return (
      <FenetreAccueil aria-label={t('planTitle')}>
        <div className="welcome-card is-plan">
          <p className="welcome-brand">RévizSTMG</p>
          <h1 className="welcome-h">{t('planTitle')}</h1>
          <p className="welcome-sub">{firstName.trim() ? `${firstName.trim()} — ` : ''}{t('planSub')}</p>
          <div className="welcome-plan-scroll">
            {planSubjects.map((s) => (
              <div key={s.id} className="welcome-subject">
                <p className="welcome-subject-h">
                  <span aria-hidden>{s.icon}</span>
                  <span><TextePublic text={s.name} /></span>
                  <span className="ws-where">{chosen[s.id] ? t('chapterChosen') : t('whereAreYou')}</span>
                </p>
                {s.chapters.map((c) => {
                  const active = chosen[s.id] === c.id
                  return (
                    <button key={c.id} type="button" onClick={() => pickChapter(s.id, c.id)} className={`welcome-chap ${active ? 'is-active' : ''}`} aria-pressed={active}>
                      {active && <span className="wc-check" aria-hidden>✓</span>}
                      {c.short || c.name}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
          <button type="button" className="welcome-cta" onClick={() => commit(true)}>{t('enter')}</button>
          <button type="button" className="welcome-skip" onClick={() => commit(false)}>{t('skipStep')}</button>
        </div>
      </FenetreAccueil>
    )
  }

  // ----- Inscription / connexion -----
  const seg = (active) => `min-h-11 welcome-pill ${active ? 'is-active' : ''}`

  // Boutons « Continuer avec … » (uniquement les fournisseurs activés).
  const oauthButtons = (!isParent && (providers.google || providers.apple)) ? (
    <>
      <div className="mt-3 grid gap-2">
        {providers.google && (
          <button type="button" onClick={() => signInWithOAuth('google', role)}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700">
            <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
              <path fill="#EA4335" d="M24 9.5c3.9 0 6.6 1.7 8.1 3.1l5.9-5.9C34.6 3.1 29.8 1 24 1 14.6 1 6.5 6.4 2.6 14.3l6.9 5.4C11.3 13.7 17.1 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-2.8-.4-4H24v7.6h12.7c-.3 2.1-1.6 5.3-4.7 7.4l7.2 5.6c4.3-4 6.3-9.9 6.3-16.6z" />
              <path fill="#FBBC05" d="M9.5 28.3c-.5-1.4-.8-2.9-.8-4.3s.3-3 .8-4.3l-6.9-5.4C1.2 17.2.5 20.5.5 24s.7 6.8 2.1 9.7l6.9-5.4z" />
              <path fill="#34A853" d="M24 47c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.6 2.4-8.7 2.4-6.9 0-12.7-4.2-14.5-10.1l-6.9 5.4C6.5 41.6 14.6 47 24 47z" />
            </svg>
            {t('continueWithGoogle')}
          </button>
        )}
        {providers.apple && (
          <button type="button" onClick={() => signInWithOAuth('apple', role)}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-800 bg-black px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-900">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden fill="currentColor">
              <path d="M16.365 1.43c0 1.14-.42 2.2-1.12 3-.76.9-2 1.6-3.02 1.52-.14-1.1.44-2.26 1.12-3 .78-.86 2.12-1.5 3.02-1.52.02.16.02.34 0 .5zM20.5 17.2c-.55 1.27-.82 1.84-1.53 2.96-.99 1.57-2.39 3.52-4.12 3.53-1.54.02-1.94-1-4.03-.99-2.09.01-2.53 1.01-4.07.99-1.73-.02-3.06-1.78-4.05-3.35C-.03 16.9-.29 12.1 1.9 9.5c1.06-1.28 2.7-2.09 4.24-2.09 1.57 0 2.56 1.01 3.86 1.01 1.26 0 2.03-1.01 3.85-1.01 1.36 0 2.8.74 3.83 2.02-3.37 1.85-2.82 6.66.92 7.77z" />
            </svg>
            {t('continueWithApple')}
          </button>
        )}
      </div>
      <div className="my-3 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />{t('orSeparator')}<span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
      </div>
    </>
  ) : null

  // Validité par étape de l'inscription.
  const step1Ok = emailOk && passOk
  const step2Ok = prenomOk && nomOk
  const step3Ok = consent && (isProf ? (!!chosenLevel?.available && taught.length > 0 && nClasses >= 1) : (!!chosenLevel?.available && specialtyOk))
  // Dit ce qui bloque encore, dans l'ordre de l'écran.
  const manqueInscription = !chosenLevel?.available ? 'Choisis ton niveau pour créer ton compte.'
    : !isProf && !specialtyOk ? 'Choisis ta spécialité pour créer ton compte.'
      : isProf && !taught.length ? 'Choisissez au moins une matière enseignée.'
        : isProf && !(nClasses >= 1) ? 'Indiquez votre nombre de classes.'
          : 'Accepte les conditions pour créer ton compte.'
  const goLogin = () => { if (oauthNew && !state.account?.id) signOut(); setAuthMode('login'); setOauthNew(false); setSignupStep(1); setErr(''); setInfo(''); setRecoverStep(null) }
  const goCreate = () => { setAuthMode('create'); setSignupStep(1); setErr(''); setInfo(''); setRecoverStep(null); debutInscription.current = Date.now() }
  // Un enseignant arrive directement sur l'inscription « Professeur » (classes, suivi des élèves), sans chercher le choix à l'étape 1.
  const goCreateProf = () => { setEssai(false); setRole('prof'); goCreate() }
  const backBtn = 'rounded-2xl border border-slate-300 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800'
  const stepDots = (
    <div className="mb-1 mt-2 flex items-center justify-center gap-1.5" aria-hidden>
      {[1, 2, 3].map((n) => (
        <span key={n} className={`h-1.5 rounded-full transition-all ${n === signupStep ? 'w-6 bg-[#c8a24e]' : n < signupStep ? 'w-2.5 bg-[#c8a24e]/60' : 'w-2.5 bg-slate-300 dark:bg-slate-600'}`} />
      ))}
    </div>
  )

  const carte = (
      <div className="welcome-card">
        {!enVitrine && <><p className="welcome-brand">RévizSTMG</p>
        <p className="mb-4 text-center text-sm"><a href="/cours/" className="underline">Lire les cours sans inscription</a></p></>}
        {!enVitrine && authMode === 'login' && !essai && !recoverStep && <div className="mb-5 space-y-3 text-center"><h2 className="font-display text-2xl">Comprends tes erreurs.<br />Prépare ton prochain contrôle.</h2><p className="text-sm">Pars de ton dernier devoir pour savoir quoi revoir et comment t’entraîner.</p><button type="button" className="welcome-cta" onClick={()=>setEssai(true)}>Commencer à réviser</button><p className="text-sm"><Link to="/exemple-bilan" className="underline">Voir un exemple de bilan</Link> · <Link to="/offres" className="underline">Comparer les offres</Link></p></div>}

        {/* ---------- Essai sans compte ---------- */}
        {essai ? (
          <>
            <h1 className="welcome-h">Essayer sans compte</h1>
            <p className="welcome-sub">Ta progression restera sur cet appareil. Crée ton compte quand tu veux pour la retrouver partout, rejoindre ta classe et ajouter des amis : rien ne sera perdu.</p>
            <label className="welcome-label" htmlFor="w-essai-prenom">{t('firstName')}</label>
            <input id="w-essai-prenom" className="welcome-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} onBlur={quitte('prenom')} aria-invalid={Boolean(vu.prenom && firstName.trim() && !prenomOk)} placeholder={t('yourFirstName')} autoComplete="given-name" maxLength={40} />
            {vu.prenom && firstName.trim() && !prenomOk && <p className="welcome-aide erreur">{t('nameRule')}</p>}
            <span className="welcome-label">{t('yourClass')}</span>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <button key={l.id} type="button" disabled={!l.available} onClick={() => pickLevel(l)} className={seg(level === l.id)}>{l.icon} <TextePublic text={l.name} />{!l.available && ` · ${t('soon')}`}</button>
              ))}
            </div>
            {needsSpecialty && (
              <>
                <span className="welcome-label">{t('yourSpecialty')}</span>
                <div className="flex flex-wrap gap-2">
                  {chosenLevel.specialties.map((sp) => (
                    <button key={sp.id} type="button" disabled={!sp.available} onClick={() => sp.available && setSpecialty(sp.id)} className={seg(specialty === sp.id)}>{sp.icon} <TextePublic text={sp.name} />{!sp.available && ` · ${t('toCome')}`}</button>
                  ))}
                </div>
              </>
            )}
            <StudyLanguages value={studyLanguages} onChange={setStudyLanguages} />
            <button type="button" className="welcome-cta" disabled={!essaiOk} onClick={commencerEssai}>Commencer mes révisions sans compte</button>
            {!essaiOk && <p className="welcome-aide" role="status">Indique ton prénom et choisis ton niveau pour commencer.</p>}
            <button type="button" className="welcome-skip" onClick={goCreateProf}>🧑‍🏫 Tu es professeur ? Crée ton espace classe</button>
            <button type="button" className="welcome-skip" onClick={() => setEssai(false)}>{t('backToLogin')}</button>
          </>
        ) : recoverStep ? (
          <>
            <h1 className="welcome-h">{t('forgotPassword')}</h1>
            <p className="welcome-sub">{recoverStep === 'lien' ? t('resetNeedPass') : recoverStep === 'request' ? t('resetIntro') : t('resetCodeIntro')}</p>
            <label className="welcome-label" htmlFor="w-email">{t('emailField')}</label>
            <input id="w-email" className="welcome-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={quitte('email')} aria-invalid={emailFaux} aria-describedby={emailFaux ? 'w-email-aide' : undefined} placeholder="prenom.nom@exemple.fr" autoComplete="email" maxLength={80} disabled={recoverStep !== 'request'} />
            {emailFaux ? <p id="w-email-aide" className="welcome-aide erreur">{t('emailHint')}</p> : !emailOk && <p className="welcome-aide">{t('emailHint')}</p>}
            {recoverStep !== 'request' && (
              <>
                {recoverStep === 'code' && <><label className="welcome-label" htmlFor="w-code">{t('recoveryCode')}</label>
                <input id="w-code" className="welcome-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" inputMode="numeric" autoComplete="one-time-code" maxLength={12} /></>}
                <label className="welcome-label" htmlFor="w-newpass">{t('newPassword')}</label>
                <input id="w-newpass" className="welcome-input" aria-describedby="w-newpass-aide" type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !busy && doReset()} placeholder="••••••••" autoComplete="new-password" maxLength={72} />
                <p id="w-newpass-aide" className={`welcome-aide ${motDePasseValide(newPass) ? 'ok' : ''}`}>{motDePasseValide(newPass) ? '✓ ' : ''}{t('passwordRule')}</p>
              </>
            )}
            {err && <p role="alert" className="mt-3 text-sm font-semibold text-rose-600">{err}</p>}
            {info && <p className="mt-3 text-sm font-semibold text-emerald-700">{info}</p>}
            <button type="button" className="welcome-cta" disabled={busy || (recoverStep === 'request' ? !emailOk : ((recoverStep === 'code' && code.trim().length < 4) || !motDePasseValide(newPass)))} onClick={() => (recoverStep === 'request' ? sendReset() : doReset())}>
              {busy ? t('pleaseWait') : recoverStep === 'request' ? t('sendResetCode') : t('resetPassword')}
            </button>
            {recoverStep === 'code' && <button type="button" className="welcome-skip" disabled={busy} onClick={sendReset}>{t('resendCode')}</button>}
            <button type="button" className="welcome-skip" disabled={busy} onClick={() => { if (recoverStep === 'lien' && !state.account?.id) signOut(); setRecoverStep(null); setAuthMode('login'); setErr(''); setInfo('') }}>{t('backToLogin')}</button>
          </>
        ) : authMode === 'login' ? (
          /* ---------- Connexion ---------- */
          <>
            <h1 className="welcome-h">{t('loginTab')}</h1>
            <p className="welcome-sub">{t('loginSub')}</p>
            {oauthButtons}
            <label className="welcome-label" htmlFor="w-email">{t('emailField')}</label>
            <input id="w-email" className="welcome-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={quitte('email')} aria-invalid={emailFaux} aria-describedby={emailFaux ? 'w-email-aide' : undefined} placeholder="prenom.nom@exemple.fr" autoComplete="email" maxLength={80} />
            {emailFaux && <p id="w-email-aide" className="welcome-aide erreur">{t('emailHint')}</p>}
            <label className="welcome-label" htmlFor="w-pass">{t('passwordField')}</label>
            <input id="w-pass" className="welcome-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && step1Ok && !busy && submitForm()} placeholder="••••••••" autoComplete="current-password" maxLength={72} />
            <button type="button" className="mt-2 text-left text-sm font-semibold text-[#84671b] hover:underline" onClick={() => { setRecoverStep('request'); setErr(''); setInfo('') }}>{t('forgotPassword')}</button>
            {err && <p role="alert" className="mt-3 text-sm font-semibold text-rose-600">{err}</p>}
            {info && <p className="mt-3 text-sm font-semibold text-emerald-700">{info}</p>}
            <button type="button" className="welcome-cta" disabled={!step1Ok || busy} onClick={() => submitForm()}>{busy ? t('pleaseWait') : t('loginTab')}</button>
            {!step1Ok && <p className="welcome-aide">Renseigne une adresse e-mail valide et ton mot de passe pour continuer.</p>}
            <button type="button" className="welcome-skip" disabled={busy} onClick={goCreate}>{t('noAccountYet')}</button>
            {/* Session expirée : l'élève a déjà un compte ici, un essai mettrait sa progression de côté. */}
            {!state.account?.id && <button type="button" className="welcome-skip !mt-5 !rounded-xl !border !border-slate-400 !px-4 !py-3 !font-semibold" disabled={busy} onClick={() => { setEssai(true); setErr(''); setInfo('') }}>Essayer sans compte</button>}
            <button type="button" className="welcome-skip !mt-3 !rounded-xl !border !border-slate-400 !px-4 !py-3 !font-semibold" disabled={busy} onClick={goCreateProf}>🧑‍🏫 Je suis professeur : créer mon espace classe</button>
          </>
        ) : (
          /* ---------- Inscription en étapes ---------- */
          <>
            <h1 className="welcome-h">{t('letsMeet')}</h1>
            {!isParent && stepDots}

            {signupStep === 1 && (
              <>
                <span className="welcome-label">{t('account')}</span>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={seg(role === 'eleve')} onClick={() => setRole('eleve')}>🎓 {t('roleStudent')}</button>
                  <button type="button" className={seg(role === 'prof')} onClick={() => setRole('prof')}>🧑‍🏫 {t('roleTeacher')}</button>
                  <button type="button" className={seg(role === 'parent')} onClick={() => setRole('parent')}>👨‍👩‍👧 {t('roleParent')}</button>
                </div>

                {isParent ? (
                  <div className="mt-3 rounded-2xl bg-black/5 p-4 text-sm leading-relaxed text-slate-600 dark:bg-white/5 dark:text-slate-300">
                    <p>{t('parentSignupHint')}</p>
                    <button type="button" className="welcome-cta mt-3" onClick={() => { setDemande(false); navigate('/parent') }}>👨‍👩‍👧 {t('parentContinue')}</button>
                  </div>
                ) : (
                  <>
                    {oauthButtons}
                    <label className="welcome-label" htmlFor="w-email">{t('emailField')}</label>
                    <input id="w-email" className="welcome-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={quitte('email')} aria-invalid={emailFaux} aria-describedby={emailFaux ? 'w-email-aide' : undefined} placeholder="prenom.nom@exemple.fr" autoComplete="email" maxLength={80} />
                    {emailFaux && <p id="w-email-aide" className="welcome-aide erreur">{t('emailHint')}</p>}
                    <label className="welcome-label" htmlFor="w-pass">{t('passwordField')}</label>
                    <input id="w-pass" className="welcome-input" aria-describedby="w-pass-aide" type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && step1Ok && setSignupStep(2)} placeholder="••••••••" autoComplete="new-password" maxLength={72} />
                    <p id="w-pass-aide" className={`welcome-aide ${passOk ? 'ok' : ''}`}>{passOk ? '✓ ' : ''}{t('passwordRule')}</p>
                    {/* Piège à robots : invisible pour un humain, rempli par un robot. */}
                    <div className="welcome-piege" aria-hidden="true">
                      <label htmlFor="w-site">Laisser vide</label>
                      <input id="w-site" name="w-controle" type="text" tabIndex={-1} autoComplete="off" value={piege} onChange={(e) => setPiege(e.target.value)} />
                    </div>
                    {err && <p role="alert" className="mt-3 text-sm font-semibold text-rose-600">{err}</p>}
                    <button type="button" className="welcome-cta" disabled={!step1Ok} onClick={() => { setErr(''); setSignupStep(2) }}>{t('next')}</button>
                  </>
                )}
              </>
            )}

            {signupStep === 2 && (
              <>
                {oauthNew && <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">✓ {getSession()?.user?.email || ''}</p>}
                {oauthNew && (
                  <div role="group" aria-label={t('account')} className="mt-3 flex flex-wrap gap-2">
                    <button type="button" aria-pressed={role === 'eleve'} className={seg(role === 'eleve')} onClick={() => setRole('eleve')}>🎓 {t('roleStudent')}</button>
                    <button type="button" aria-pressed={role === 'prof'} className={seg(role === 'prof')} onClick={() => setRole('prof')}>🧑‍🏫 {t('roleTeacher')}</button>
                  </div>
                )}
                <label className="welcome-label" htmlFor="w-first">{t('firstName')}</label>
                <input id="w-first" className="welcome-input" value={firstName} onBlur={quitte('prenom')} aria-invalid={Boolean(vu.prenom && firstName.trim() && !prenomOk)} aria-describedby={vu.prenom && firstName.trim() && !prenomOk ? 'w-first-aide' : undefined} onChange={(e) => setFirstName(e.target.value)} placeholder={t('yourFirstName')} autoComplete="given-name" maxLength={40} />
                {vu.prenom && firstName.trim() && !prenomOk ? <p id="w-first-aide" className="welcome-aide erreur">{t('nameRule')}</p> : !prenomOk && <p className="welcome-aide">{t('nameRule')}</p>}
                <label className="welcome-label" htmlFor="w-last">{t('lastName')}</label>
                <input id="w-last" className="welcome-input" value={lastName} onBlur={quitte('nom')} aria-invalid={Boolean(vu.nom && lastName.trim() && !nomOk)} aria-describedby={vu.nom && lastName.trim() && !nomOk ? 'w-last-aide' : undefined} onChange={(e) => setLastName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && step2Ok && setSignupStep(3)} placeholder={t('yourLastName')} autoComplete="family-name" maxLength={Math.max(1, Math.min(40, 59 - firstName.trim().length))} />
                {vu.nom && lastName.trim() && !nomOk ? <p id="w-last-aide" className="welcome-aide erreur">{t('nameRule')}</p> : !nomOk && <p className="welcome-aide">{t('nameRule')}</p>}
                <div className="mt-3 flex gap-2">
                  {!oauthNew && <button type="button" className={backBtn} onClick={() => setSignupStep(1)}>{t('back')}</button>}
                  <button type="button" className="welcome-cta !mt-0 flex-1" disabled={!step2Ok} onClick={() => setSignupStep(3)}>{t('next')}</button>
                </div>
              </>
            )}

            {signupStep === 3 && (
              <>
                <span className="welcome-label">{isProf ? t('teacherLevel') : t('yourClass')}</span>
                <div className="flex flex-wrap gap-2">
                  {LEVELS.map((l) => (
                    <button key={l.id} type="button" disabled={!l.available} onClick={() => pickLevel(l)} className={seg(level === l.id)}>{l.icon} <TextePublic text={l.name} />{!l.available && ` · ${t('soon')}`}</button>
                  ))}
                </div>
                {!isProf && needsSpecialty && (
                  <>
                    <span className="welcome-label">{t('yourSpecialty')}</span>
                    <div className="flex flex-wrap gap-2">
                      {chosenLevel.specialties.map((sp) => (
                        <button key={sp.id} type="button" disabled={!sp.available} onClick={() => sp.available && setSpecialty(sp.id)} className={seg(specialty === sp.id)}>{sp.icon} <TextePublic text={sp.name} />{!sp.available && ` · ${t('toCome')}`}</button>
                      ))}
                    </div>
                  </>
                )}
                {!isProf && <StudyLanguages value={studyLanguages} onChange={setStudyLanguages} />}
                {isProf ? (
                  <>
                    <span className="welcome-label">{t('whatDoYouTeach')}</span>
                    <div className="flex flex-wrap gap-2">
                      {TAUGHT.map((s) => (<button key={s.id} type="button" onClick={() => toggleTaught(s.id)} className={seg(taught.includes(s.id))}>{s.icon} <TextePublic text={s.label} /></button>))}
                    </div>
                    <span className="welcome-label">{t('howManyClasses')}</span>
                    <div className="flex flex-wrap gap-2">{[1, 2, 3, 4, 5, 6].map((n) => (<button key={n} type="button" onClick={() => setNClasses(n)} className={seg(nClasses === n)}>{n}</button>))}</div>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">🔑 {t('codesWillBeGenerated')}</p>
                  </>
                ) : (
                  <>
                    <label className="welcome-label" htmlFor="w-cc">{t('classCodeOptional')}</label>
                    <input id="w-cc" className="welcome-input" value={classCodeInput} onChange={(e) => setClassCodeInput(e.target.value)} placeholder="ex : stmg-a3k9p" maxLength={2000} />
                  </>
                )}
                <span className="welcome-label" id="w-source">{t('heardTitle')} <span className="font-normal">({t('optional')})</span></span>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="w-source" data-source-inscription>
                  {SOURCES.map(([id, ico]) => (
                    <button key={id} type="button" aria-pressed={source === id} onClick={() => setSource((v) => (v === id ? '' : id))} className={seg(source === id)}>{ico} {t('heard_' + id)}</button>
                  ))}
                </div>
                <div className="mt-3">
                  <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{t('consentText')}{' '}<button type="button" onClick={() => setShowPrivacy((v) => !v)} className="font-semibold text-[#84671b] underline">{t('readPrivacy')}</button></span>
                  </label>
                  {showPrivacy && (
                    <div className="mt-2 max-h-40 overflow-y-auto rounded-xl bg-black/5 p-3 text-xs leading-relaxed text-slate-600 dark:bg-white/5 dark:text-slate-300">
                      {t('privacySummary')}
                      {/* Textes complets, dans un nouvel onglet pour ne pas quitter l'inscription */}
                      <span className="mt-2 flex gap-3 font-semibold">
                        <a href="./#/cgu" target="_blank" rel="noopener" className="text-[#84671b] underline">{t('termsOfUse')}</a>
                        <a href="./#/confidentialite" target="_blank" rel="noopener" className="text-[#84671b] underline">{t('privacyPolicy')}</a>
                      </span>
                    </div>
                  )}
                </div>
                {err && <p role="alert" className="mt-3 text-sm font-semibold text-rose-600">{err}</p>}
                {info && <p className="mt-3 text-sm font-semibold text-emerald-700">{info}</p>}
                {!step3Ok && !busy && <p className="welcome-aide mt-3" role="status">{manqueInscription}</p>}
                <div className="mt-3 flex gap-2">
                  <button type="button" className={backBtn} disabled={busy} onClick={() => setSignupStep(2)}>{t('back')}</button>
                  <button type="button" className="welcome-cta !mt-0 flex-1" disabled={!step3Ok || busy} onClick={() => submitForm()}>{busy ? t('pleaseWait') : oauthNew ? t('finishSignup') : t('createMyAccount')}</button>
                </div>
              </>
            )}

            {!isParent && <button type="button" className="welcome-skip" disabled={busy} onClick={goLogin}>{t('haveAccountAlready')}</button>}
          </>
        )}
      </div>
  )
  return enVitrine ? (
    <FenetreAccueil key="vitrine" className="est-vitrine" aria-label={t('loginTab')}>
      <Vitrine onCommencer={() => setEssai(true)} onConnexion={allerConnexion}>{carte}</Vitrine>
    </FenetreAccueil>
  ) : (
    <FenetreAccueil key="formulaire" aria-label={authMode === 'login' ? t('loginTab') : t('letsMeet')}>{carte}</FenetreAccueil>
  )
}
