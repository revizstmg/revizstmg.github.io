import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useStore } from './store.jsx'
import { JEUX, modeMaths, accueilMaths } from './data/jeuMaths.js'
import { getChapter } from './data/index.js'
import Layout from './components/Layout.jsx'
import EcranSecours from './components/EcranSecours.jsx'
import Introuvable from './pages/Introuvable.jsx'
import { getLinkedChild } from './parent.js'
import { destination, destinationAtteinte } from './destination.js'
import AvecCompte from './components/CompteRequis.jsx'
import GardeAcces from './components/Reserve.jsx'
import { Chargement, ContenuMatiere, ContenuFiliere } from './content/Contenu.jsx'
import { getLabo, ongletParDefaut } from './labo/index.js'

// Chaque page est un fichier compilé à part, chargé quand on l'ouvre.
const ExampleStudy = lazy(() => import('./pages/ExampleStudy.jsx'))
const Offers = lazy(() => import('./pages/Offers.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))
const JeuMathsPage = lazy(() => import('./pages/JeuMathsPage.jsx'))
const RevisionMaths = lazy(() => import('./pages/RevisionMaths.jsx'))
const ChoixModeMaths = lazy(() => import('./pages/RevisionMaths.jsx').then((m) => ({ default: m.ChoixModeMaths })))
const ModeScroll = lazy(() => import('./pages/ModeScroll.jsx'))
const ChapitresScroll = lazy(() => import('./pages/ModeScroll.jsx').then((m) => ({ default: m.ChapitresScroll })))
const FluxScroll = lazy(() => import('./pages/ModeScroll.jsx').then((m) => ({ default: m.FluxScroll })))
const Landing = lazy(() => import('./pages/Landing.jsx'))
const Home = lazy(() => import('./pages/Home.jsx'))
const Subject = lazy(() => import('./pages/Subject.jsx'))
const Theme = lazy(() => import('./pages/Theme.jsx'))
const Chapter = lazy(() => import('./pages/Chapter.jsx'))
const Favoris = lazy(() => import('./pages/Favoris.jsx'))
const Badges = lazy(() => import('./pages/Badges.jsx'))
const Leaderboard = lazy(() => import('./pages/Leaderboard.jsx'))
const Classe = lazy(() => import('./pages/Classe.jsx'))
const Settings = lazy(() => import('./pages/Settings.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const Coach = lazy(() => import('./pages/Coach.jsx'))
const Revise = lazy(() => import('./pages/Revise.jsx'))
const Parent = lazy(() => import('./pages/Parent.jsx'))
const FlashcardsPage = lazy(() => import('./pages/FlashcardsPage.jsx'))
const Excellence = lazy(() => import('./pages/Excellence.jsx'))
const BacBlanc = lazy(() => import('./pages/BacBlanc.jsx'))
const Programme = lazy(() => import('./pages/Programme.jsx'))
const GrandOral = lazy(() => import('./pages/GrandOral.jsx'))
const EtudeGestion = lazy(() => import('./pages/EtudeGestion.jsx'))
const CoachAI = lazy(() => import('./pages/CoachAI.jsx'))
const PhotoFiche = lazy(() => import('./pages/PhotoFiche.jsx'))
const DailyChallenge = lazy(() => import('./pages/DailyChallenge.jsx'))
const FormulaWorkshop = lazy(() => import('./pages/FormulaWorkshop.jsx'))
const Methodo = lazy(() => import('./pages/Methodo.jsx'))
const SportBac = lazy(() => import('./pages/SportBac.jsx'))
const Shop = lazy(() => import('./pages/Shop.jsx'))
const Privacy = lazy(() => import('./pages/Privacy.jsx'))
const Cgu = lazy(() => import('./pages/Cgu.jsx'))
const Faq = lazy(() => import('./pages/Faq.jsx'))
const Guide = lazy(() => import('./pages/Guide.jsx'))
const Friends = lazy(() => import('./pages/Friends.jsx'))
const MesNotes = lazy(() => import('./pages/MesNotes.jsx'))
const Cours = lazy(() => import('./pages/Cours.jsx'))
const Seance = lazy(() => import('./pages/Seance.jsx'))
const Vacances = lazy(() => import('./pages/Vacances.jsx'))
const Avenir = lazy(() => import('./pages/Avenir.jsx'))
const Parcours = lazy(() => import('./pages/Parcours.jsx'))
const Missions = lazy(() => import('./pages/Missions.jsx'))
const Labo = lazy(() => import('./labo/Labo.jsx'))
const LaboAuto = lazy(() => import('./labo/LaboAuto.jsx'))
const LaboEspace = lazy(() => import('./labo/LaboEspace.jsx'))
const LaboCouts = lazy(() => import('./labo/LaboCouts.jsx'))
const LaboMatiere = lazy(() => import('./labo/LaboEspace.jsx').then((m) => ({ default: m.LaboMatiere })))
const LaboAutoParDefaut = lazy(() => import('./labo/LaboAuto.jsx').then((m) => ({ default: m.LaboAutoParDefaut })))

// Rétro-compatibilité : les anciens liens /subject/:sid/chapter/:cid
// (où le chapitre était en fait un thème) redirigent vers la page Thème.
const Languages = lazy(() => import('./pages/Languages.jsx'))
function LanguageResources({ children }) {
  const { sid, tid } = useParams()
  // Les anciennes adresses de thème ou de chapitre (p1-lng-en, lng-ar-p1-gram…) ouvrent le hub sur la langue annoncée.
  const langue = /(?:^|-)lng-(de|en|es|it|ar)(?:-|$)/.exec(tid || '')?.[1] || null
  return ['langues', 'p1-langues'].includes(sid) ? <Languages key={tid || 'hub'} langueInitiale={langue} /> : children
}

// Maths : le jeu est imposé. Ouvrir la matière ou un chapitre de maths mène directement à la prochaine mission
// de l'élève (le cours reste visible pour les profs, ou avec ?cours dans l'adresse).
function MathsEnJeu({ page, children }) {
  const { sid, tid } = useParams()
  const { state } = useStore()
  const [sp] = useSearchParams()
  if (state.account?.role === 'prof' || sp.has('cours')) return children
  const mode = modeMaths()
  if (page === 'theme' && JEUX[tid] && getChapter(tid)?.subjectId === sid) return <Navigate to={mode === 'reviser' ? `/maths-reviser/${tid}` : mode === 'entreprise' ? `/jeu-maths/${tid}` : '/maths-mode'} replace />
  if (page === 'matiere' && ['maths', 'p1-maths'].includes(sid)) return <Navigate to={accueilMaths()} replace />
  return children
}

// /labo/:id ouvre le premier onglet du Labo : l'adresse porte toujours l'onglet, la page ne se recrée donc pas d'un onglet à l'autre.
function LaboOngletParDefaut() {
  const { id } = useParams()
  const labo = getLabo(id)
  return <Navigate to={`/labo/${id}/${labo ? ongletParDefaut(labo) : 'escalier'}`} replace />
}

function OldChapterRedirect() {
  const { sid, cid } = useParams()
  return <Navigate to={`/subject/${sid}/theme/${cid}`} replace />
}

// Entrée « / » : un utilisateur qui a déjà une filière va directement à son
// accueil (redirection synchrone au rendu = aucun écran « choisis ta matière »
// qui clignote à l'ouverture). Sinon on affiche l'écran de choix.
// Le changement de filière volontaire passe par la route « /changer ».
function RootEntry() {
  const { state } = useStore()
  if (state.track) return <Navigate to={destination()} replace />
  // Un parent déjà relié à un enfant (et sans filière élève) ouvre directement
  // son espace de suivi.
  if (getLinkedChild()) return <Navigate to="/parent" replace />
  return <Landing />
}

export default function App() {
  const { pathname } = useLocation()
  const { state } = useStore()
  const pret = !!state.track
  useEffect(() => { if (pret) destinationAtteinte(pathname) }, [pret, pathname])
  return (
    <Layout>
      <EcranSecours cle={pathname}>
      <Suspense fallback={<Chargement />}>
      <GardeAcces>
      <Routes>
        <Route path="/" element={<RootEntry />} />
        <Route path="/exemple-bilan" element={<ExampleStudy />} />
        <Route path="/offres" element={<Offers />} />
        <Route path="/changer" element={<Landing />} />
        <Route path="/accueil" element={<Home />} />
        <Route path="/cours" element={<Cours />} />
        <Route path="/missions/:sid/:tid/:cidx" element={<ContenuMatiere><Missions /></ContenuMatiere>} />
        <Route path="/maths-mode" element={<ContenuMatiere><ChoixModeMaths /></ContenuMatiere>} />
        <Route path="/maths-reviser" element={<ContenuMatiere><RevisionMaths /></ContenuMatiere>} />
        <Route path="/maths-reviser/:tid" element={<ContenuMatiere><RevisionMaths /></ContenuMatiere>} />
        <Route path="/maths-reviser/:tid/:cidx" element={<ContenuMatiere><RevisionMaths /></ContenuMatiere>} />
        <Route path="/maths-reviser/:tid/:cidx/:sous" element={<ContenuMatiere><RevisionMaths /></ContenuMatiere>} />
        <Route path="/jeu-maths" element={<ContenuMatiere><JeuMathsPage /></ContenuMatiere>} />
        <Route path="/jeu-maths/:tid" element={<ContenuMatiere><JeuMathsPage /></ContenuMatiere>} />
        <Route path="/jeu-maths/:tid/:cidx" element={<ContenuMatiere><JeuMathsPage /></ContenuMatiere>} />
        <Route path="/jeu-maths/:tid/:cidx/:sous" element={<ContenuMatiere><JeuMathsPage /></ContenuMatiere>} />
        <Route path="/labo" element={<LaboEspace />} />
        <Route path="/labo/outils/couts" element={<LaboCouts />} />
        <Route path="/labo/m" element={<Navigate to="/labo" replace />} />
        <Route path="/labo/m/:matiere" element={<LaboMatiere />} />
        <Route path="/labo/auto/:themeId/:idx" element={<LaboAutoParDefaut />} />
        <Route path="/labo/auto/:themeId/:idx/:onglet" element={<LaboAuto />} />
        <Route path="/labo/:id" element={<LaboOngletParDefaut />} />
        <Route path="/labo/:id/:onglet" element={<Labo />} />
        <Route path="/labo/:id/:onglet/:version" element={<Labo />} />
        <Route path="/seance" element={<ContenuFiliere><Seance /></ContenuFiliere>} />
        <Route path="/vacances" element={<Vacances />} />
        <Route path="/parcours-avenir" element={<Avenir />} />
        <Route path="/parcours" element={<ContenuFiliere><Parcours /></ContenuFiliere>} />
        <Route path="/subject/:sid" element={<LanguageResources><MathsEnJeu page="matiere"><ContenuMatiere><Subject /></ContenuMatiere></MathsEnJeu></LanguageResources>} />
        <Route path="/subject/:sid/theme/:tid" element={<LanguageResources><MathsEnJeu page="theme"><ContenuMatiere><Theme /></ContenuMatiere></MathsEnJeu></LanguageResources>} />
        <Route path="/subject/:sid/theme/:tid/chapter/:cidx" element={<LanguageResources><ContenuMatiere><Chapter /></ContenuMatiere></LanguageResources>} />
        <Route path="/subject/:sid/chapter/:cid" element={<LanguageResources><OldChapterRedirect /></LanguageResources>} />
        <Route path="/favoris" element={<Favoris />} />
        <Route path="/mes-notes" element={<MesNotes />} />
        <Route path="/badges" element={<Badges />} />
        <Route path="/classe" element={<AvecCompte quoi="rejoindre ta classe"><Classe /></AvecCompte>} />
        <Route path="/moi" element={<Profile />} />
        <Route path="/parametres" element={<Settings />} />
        <Route path="/coach" element={<Coach />} />
        <Route path="/revision" element={<Revise />} />
        <Route path="/revision/deck/:deckId" element={<FlashcardsPage />} />
        <Route path="/parent" element={<Parent />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/scroll" element={<ModeScroll />} />
        <Route path="/scroll/:sid/:tid" element={<ContenuMatiere><ChapitresScroll /></ContenuMatiere>} />
        <Route path="/scroll/:sid/:tid/:cidx" element={<ContenuMatiere><FluxScroll /></ContenuMatiere>} />
        <Route path="/excellence-economique" element={<Excellence />} />
        <Route path="/bac-blanc" element={<ContenuFiliere><BacBlanc /></ContenuFiliere>} />
        <Route path="/programme" element={<Programme />} />
        <Route path="/grand-oral" element={<GrandOral />} />
        <Route path="/etude-de-gestion" element={<EtudeGestion />} />
        <Route path="/coach-ia" element={<ContenuFiliere><CoachAI /></ContenuFiliere>} />
        <Route path="/fiches-photo" element={<PhotoFiche />} />
        <Route path="/defi" element={<ContenuFiliere><DailyChallenge /></ContenuFiliere>} />
        <Route path="/express" element={<Navigate to="/atelier-formules" replace />} />
        <Route path="/formules" element={<Navigate to="/atelier-formules" replace />} />
        <Route path="/atelier-formules" element={<FormulaWorkshop />} />
        <Route path="/methodo" element={<Methodo />} />
        <Route path="/sport-bac" element={<SportBac />} />
        <Route path="/boutique" element={<Shop />} />
        <Route path="/confidentialite" element={<Privacy />} />
        <Route path="/cgu" element={<Cgu />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/classement" element={<AvecCompte quoi="apparaître au classement"><Leaderboard /></AvecCompte>} />
        <Route path="/amis" element={<AvecCompte quoi="ajouter des amis et les défier"><ContenuFiliere><Friends /></ContenuFiliere></AvecCompte>} />
        <Route path="*" element={<Introuvable />} />
      </Routes>
      </GardeAcces>
      </Suspense>
      </EcranSecours>
    </Layout>
  )
}
