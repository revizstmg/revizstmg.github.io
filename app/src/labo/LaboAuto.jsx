// Pages du Labo léger d'un chapitre : /labo/auto/:themeId/:idx (premier onglet) et /labo/auto/:themeId/:idx/:onglet.
// Le contenu de la matière est chargé à la demande (Contenu), puis le même moteur que les Labos riches prend le relais.
import { Navigate, useParams } from 'react-router-dom'
import Contenu from '../content/Contenu.jsx'
import Introuvable from '../pages/Introuvable.jsx'
import { ALL_CHAPTERS } from '../data/index.js'
import { laboAuto } from './auto.js'
import { adresseLabo, ongletParDefaut } from './index.js'
import { LaboMoteur } from './Labo.jsx'

function Charge({ children }) {
  const { themeId } = useParams()
  const matiere = ALL_CHAPTERS[themeId]?.subjectId
  if (!matiere) return <Introuvable />
  return <Contenu matieres={[matiere]}>{children}</Contenu>
}

export default function LaboAuto() {
  const { themeId, idx, onglet } = useParams()
  return (
    <Charge>
      <Ouvert themeId={themeId} idx={idx} onglet={onglet} />
    </Charge>
  )
}
function Ouvert({ themeId, idx, onglet }) {
  const labo = laboAuto(themeId, idx)
  if (!labo) return <Introuvable />
  return <LaboMoteur key={labo.id} labo={labo} onglet={onglet} />
}

export function LaboAutoParDefaut() {
  const { themeId, idx } = useParams()
  return (
    <Charge>
      <Redirection themeId={themeId} idx={idx} />
    </Charge>
  )
}
function Redirection({ themeId, idx }) {
  const labo = laboAuto(themeId, idx)
  return labo ? <Navigate to={adresseLabo(labo, ongletParDefaut(labo))} replace /> : <Introuvable />
}
