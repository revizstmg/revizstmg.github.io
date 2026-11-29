import { Navigate, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { getChapter } from '../data/index.js'
import { JEUX } from '../data/jeuMaths.js'
import JeuMaths from '../components/JeuMaths.jsx'
import Introuvable from './Introuvable.jsx'

// Mission de maths : le jeu d'entreprise d'un thème (voir data/jeuMaths.js).
export default function JeuMathsPage() {
  const { tid } = useParams()
  const { state } = useStore()
  const theme = getChapter(tid)
  if (!state.track) return <Navigate to="/" replace />
  if (!theme || !JEUX[tid]) return <Introuvable />
  return <JeuMaths tid={tid} retour={`/subject/${theme.subjectId}/theme/${tid}`} />
}
