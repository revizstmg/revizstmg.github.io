import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { JEUX, PERSOS } from '../data/jeuMaths.js'
import { partieDe } from '../data/jeuChapitres.js'
import { exercicesFiche } from '../data/jeuModeles.js'
import { getChapter } from '../data/index.js'
import { useStore } from '../store.jsx'
import { chargerJeu } from '../data/jeuMaths.js'
import '../components/JeuMaths.css'

// Fiche d'exercices d'un chapitre : énoncés gradués, puis corrigé sur une page à part. S'imprime ou s'enregistre en PDF.
// Tout est en français (cours de maths) : data-no-translate.
const NIV = { 1: 'Pour démarrer', 2: 'Pour s’entraîner', 3: 'Pour aller plus loin' }

// `reviser` : fiche ouverte depuis le mode Réviser → même mode au retour, énoncés de maths neutres (ni métier, ni entreprise).
export default function FicheExercices({ tid, partie, reviser = false }) {
  const mission = JEUX[tid]
  const { state } = useStore()
  const boutique = chargerJeu(state.account?.id || null).nom || 'ta boutique'
  const chap = partieDe(tid, partie)
  const [tirage, setTirage] = useState(0)
  const exos = useMemo(() => (chap ? exercicesFiche(chap, mission?.metier?.perso || 'lea', Math.random, { neutre: reviser }) : []), [chap, mission, tirage, reviser]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!mission || !chap) return null
  const theme = getChapter(tid)
  const perso = PERSOS[mission.metier?.perso]
  const groupes = [1, 2, 3].map((n) => ({ n, liste: exos.map((e, i) => ({ ...e, i })).filter((e) => (e.niveau || 1) === n) })).filter((g) => g.liste.length)
  const generee = reviser || !chap.exercices?.length
  return (
    <div data-no-translate lang="fr" className="jm jm-fiche-page">
      <div className="jm-fiche-outils no-print">
        <button type="button" className="jm-bouton" onClick={() => window.print()} data-imprimer>🖨️ Imprimer / Enregistrer en PDF</button>
        {generee && <button type="button" className="jm-bouton-secondaire" onClick={() => setTirage((t) => t + 1)}>🎲 Nouveaux chiffres</button>}
        <Link to={reviser ? `/maths-reviser/${tid}/${partie}` : `/jeu-maths/${tid}/${partie}`} className="jm-bouton-secondaire" data-retour-chapitre>◂ Retour au chapitre</Link>
      </div>
      <article className="jm-fiche">
        <header className="jm-fiche-entete">
          <p className="jm-fiche-theme">{theme?.name}</p>
          <h1>{chap.titre}</h1>
          {reviser
            ? <p>Fiche d’exercices de maths</p>
            : <p>Fiche d’exercices · problème de l’entreprise : <b>{chap.probleme}</b></p>}
          {!reviser && perso && <p>{perso.nom}, {mission.metier.poste.toLowerCase()} : « {mission.metier.mission} »</p>}
          <p className="jm-fiche-nom">Nom : ______________________ &nbsp; Date : ____ / ____ / ________</p>
        </header>
        {groupes.map((g) => (
          <section key={g.n} className="jm-fiche-groupe">
            <h2>{'★'.repeat(g.n)} {NIV[g.n]}</h2>
            <ol start={g.liste[0].i + 1}>
              {g.liste.map((e) => (
                <li key={e.i} value={e.i + 1} className="jm-fiche-exo">
                  <p>{e.enonce.replace(/\{nom\}/g, boutique)}</p>
                  {e.indications && <p className="jm-fiche-indic">Indication : {e.indications}</p>}
                  <p className="jm-fiche-cadre" aria-hidden />
                </li>
              ))}
            </ol>
          </section>
        ))}
        <section className="jm-fiche-corrige">
          <h2>Corrigé</h2>
          <ol>{exos.map((e, i) => <li key={i} value={i + 1} className="jm-fiche-exo"><p>{e.corrige.replace(/\{nom\}/g, boutique)}</p></li>)}</ol>
        </section>
      </article>
    </div>
  )
}
