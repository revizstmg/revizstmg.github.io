// QCM : une question à la fois, ordre et choix mélangés, indice facultatif (10 XP sans indice, 5 avec).
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { adresseCours } from '../index.js'
import { melanger } from '../saisie.js'

const NB_QUESTIONS = 10
const XP_SANS_INDICE = 10
const XP_AVEC_INDICE = 5

const tirer = (liste) => melanger(liste).slice(0, NB_QUESTIONS).map((q) => ({ ...q, choix: melanger(q.choix.map((texte, k) => ({ texte, bonne: k === q.bonne }))) }))

export default function Qcm() {
  const { donnees, gagner, badge, labo, resultat } = useLabo()
  const [partie, setPartie] = useState(0)
  return <Partie key={partie} liste={donnees.qcm} gagner={gagner} badge={badge} resultat={resultat} labo={labo} rejouer={() => setPartie((p) => p + 1)} />
}

const notionDe = (q) => q.notion || String(q.question).split('\n')[0]

function Partie({ liste, gagner, badge, resultat, labo, rejouer }) {
  const [questions] = useState(() => tirer(liste))
  const [i, setI] = useState(0)
  const [reponse, setReponse] = useState(null) // index du choix touché
  const [indice, setIndice] = useState(false)
  const [score, setScore] = useState(0)
  const [ratees, setRatees] = useState([])
  const refTitre = useRef(null)
  const refSuite = useRef(null)
  const q = questions[i]
  const fini = i >= questions.length

  useEffect(() => { if (i > 0) refTitre.current?.focus() }, [i]) // le focus suit la question (pas à l'ouverture de l'onglet)
  useEffect(() => { if (reponse !== null) refSuite.current?.focus() }, [reponse])
  useEffect(() => {
    if (!fini || questions.length === 0) return
    resultat('qcm', (score / questions.length) * 100)
    if (ratees.length === 0) badge('sans-faute-qcm')
  }, [fini]) // eslint-disable-line react-hooks/exhaustive-deps

  const repondre = (k) => {
    if (reponse !== null) return
    setReponse(k)
    if (q.choix[k].bonne) { setScore(score + 1); gagner(indice ? XP_AVEC_INDICE : XP_SANS_INDICE, indice ? 'avec indice' : 'sans indice') }
    else setRatees([...ratees, q])
  }
  const suite = () => { setI(i + 1); setReponse(null); setIndice(false) }

  if (fini) {
    const pct = Math.round((score / questions.length) * 100)
    const message = pct === 100 ? 'Sans faute : bravo !' : pct >= 70 ? 'Très bien, il reste quelques points à consolider.' : pct >= 40 ? 'Pas mal, relis les notions ci-dessous puis rejoue.' : 'Pas de panique : relis la fiche de cours puis rejoue.'
    return (
      <section className="card p-4 space-y-3" data-no-translate lang="fr" data-qcm-fin>
        <h2 className="font-display text-xl font-medium" ref={refTitre} tabIndex={-1}>Résultat du QCM</h2>
        <p className="text-lg font-semibold" role="status">{score} sur {questions.length}</p>
        <p className="text-sm">{message}</p>
        {ratees.length > 0 && (
          <div>
            <h3 className="font-semibold">Notions à revoir</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
              {[...new Map(ratees.map((r) => [notionDe(r), r])).entries()].map(([n, r]) => (
                <li key={n}>{n}{r.section != null && <> <Link className="lien-retour" to={adresseCours(labo, r.section)}>(revoir la section)</Link></>}</li>
              ))}
            </ul>
          </div>
        )}
        <button type="button" className="btn-primary w-full" data-rejouer onClick={rejouer}>Rejouer</button>
      </section>
    )
  }

  return (
    <section className="space-y-3" aria-labelledby="qcm-titre" data-no-translate lang="fr">
      <div className="card p-4">
        <h2 id="qcm-titre" className="font-display text-xl font-medium">QCM</h2>
        <div className="labo-xp mt-2" role="progressbar" aria-label="Avancement du QCM" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={i}><span style={{ width: `${(i / questions.length) * 100}%` }} /></div>
        <p className="mt-1 text-sm labo-doux" data-qcm-compteur>Question {i + 1} sur {questions.length}</p>
      </div>
      <div className="card p-4 space-y-3">
        <p className="font-semibold leading-snug whitespace-pre-line" ref={refTitre} tabIndex={-1} data-qcm-question>{q.question}</p>
        <ul className="space-y-2">
          {q.choix.map((c, k) => {
            const choisi = reponse === k
            const classe = reponse === null ? '' : c.bonne ? 'labo-juste' : choisi ? 'labo-faux' : ''
            return (
              <li key={k}>
                <button type="button" className={`labo-reponse ${classe}`} data-choix={c.bonne ? 'bonne' : 'mauvaise'} disabled={reponse !== null} onClick={() => repondre(k)}>
                  <span>{c.texte}</span>
                  {reponse !== null && (c.bonne || choisi) && <span className="labo-pm-etat">{c.bonne ? '✓ Bonne réponse' : '✗ Ta réponse'}</span>}
                </button>
              </li>
            )
          })}
        </ul>
        {reponse === null && q.indice && (
          <div>
            <button type="button" className="btn-ghost" data-indice aria-expanded={indice} onClick={() => setIndice(true)} disabled={indice}>💡 Indice (10 XP sans, 5 XP avec)</button>
            {indice && <p className="mt-2 text-sm" role="status" data-indice-texte>{q.indice}</p>}
          </div>
        )}
        <div role="status" aria-live="polite">
          {reponse !== null && (
            <div className="space-y-3" data-explication>
              <p className="text-sm"><strong>{q.choix[reponse].bonne ? 'Bien joué. ' : 'Pas tout à fait. '}</strong>{q.explication}</p>
              <button type="button" className="btn-primary w-full" ref={refSuite} data-suite onClick={suite}>{i + 1 < questions.length ? 'Question suivante' : 'Voir mon résultat'}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
