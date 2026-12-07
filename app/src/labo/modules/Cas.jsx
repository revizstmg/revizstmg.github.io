// Cas : une mise en situation (contexte court) puis 2 à 5 étapes à choix unique (ex. droit : qualifier les faits, énoncer la règle,
// appliquer ; management : diagnostic, décision). Correction à chaque étape, score final. +6 XP par étape réussie, +10 si sans faute.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { melanger } from '../saisie.js'
import { adresseCours } from '../index.js'

const XP_ETAPE = 6
const XP_PARFAIT = 10

export default function Cas() {
  const { donnees } = useLabo()
  const cas = donnees.cas
  const [courant, setCourant] = useState(0)
  const [partie, setPartie] = useState(0)
  const suivant = () => { setCourant((c) => (c + 1) % cas.length); setPartie((p) => p + 1) }
  return <Partie key={`${courant}-${partie}`} cas={cas[courant]} numero={courant} total={cas.length} suivant={suivant} />
}

function Partie({ cas, numero, total, suivant }) {
  const { labo, gagner, badge, resultat } = useLabo()
  const [etapes] = useState(() => cas.etapes.map((e) => ({ ...e, choix: melanger(e.choix.map((texte, k) => ({ texte, bonne: k === e.bonne }))) })))
  const [i, setI] = useState(0)
  const [reponse, setReponse] = useState(null)
  const [score, setScore] = useState(0)
  const [ratees, setRatees] = useState([])
  const refTitre = useRef(null)
  const refSuite = useRef(null)
  const fini = i >= etapes.length
  const e = etapes[i]

  useEffect(() => { if (i > 0) refTitre.current?.focus() }, [i])
  useEffect(() => { if (reponse !== null) refSuite.current?.focus() }, [reponse])
  useEffect(() => {
    if (!fini) return
    resultat('cas', (score / etapes.length) * 100)
    if (score === etapes.length) { gagner(XP_PARFAIT, 'cas sans faute'); badge('cas-parfait') }
  }, [fini]) // eslint-disable-line react-hooks/exhaustive-deps

  const repondre = (k) => {
    if (reponse !== null) return
    setReponse(k)
    if (e.choix[k].bonne) { setScore(score + 1); gagner(XP_ETAPE, 'étape réussie') } else setRatees([...ratees, e])
  }
  const suite = () => { setI(i + 1); setReponse(null) }

  const entete = (
    <div className="card p-4 space-y-2" data-no-translate lang="fr">
      <h2 id="cas-titre" className="font-display text-xl font-medium">Cas{cas.titre ? ` : ${cas.titre}` : ''}</h2>
      <p className="text-sm labo-doux" data-cas-compteur>Cas {numero + 1} sur {total}</p>
      <p className="text-sm whitespace-pre-line" data-cas-contexte>{cas.contexte}</p>
    </div>
  )

  if (fini) {
    return (
      <section className="space-y-3" aria-labelledby="cas-titre" data-no-translate lang="fr" data-cas-fin>
        {entete}
        <div className="card p-4 space-y-3">
          <p className="text-lg font-semibold" role="status" ref={refTitre} tabIndex={-1}>{score} étape{score > 1 ? 's' : ''} réussie{score > 1 ? 's' : ''} sur {etapes.length}{score === etapes.length ? ' : cas résolu sans faute !' : ''}</p>
          {ratees.length > 0 && (
            <div>
              <h3 className="font-semibold">À revoir</h3>
              <ul className="mt-1 space-y-2 text-sm">
                {ratees.map((r) => (
                  <li key={r.id}>
                    <span className="block">{r.titre || r.question}</span>
                    <span className="block labo-doux">{r.explication}</span>
                    {r.section != null && <Link className="lien-retour" to={adresseCours(labo, r.section)}>Revoir la section du cours</Link>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn-ghost" data-rejouer onClick={() => { setI(0); setReponse(null); setScore(0); setRatees([]) }}>Refaire ce cas</button>
            <button type="button" className="btn-primary" data-suivant onClick={suivant}>{total > 1 ? 'Cas suivant' : 'Rejouer'}</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-3" aria-labelledby="cas-titre" data-no-translate lang="fr">
      {entete}
      <div className="card p-4 space-y-3">
        <ol className="labo-etapes" aria-label="Étapes du cas">
          {etapes.map((x, k) => <li key={x.id} className="labo-etape-pastille" aria-current={k === i ? 'step' : undefined}>{k + 1}<span className="sr-only"> sur {etapes.length}</span></li>)}
        </ol>
        <p className="text-sm labo-doux" data-cas-etape>Étape {i + 1} sur {etapes.length}{e.titre ? ` : ${e.titre}` : ''}</p>
        <p className="font-semibold leading-snug" ref={refTitre} tabIndex={-1} data-cas-question>{e.question}</p>
        <ul className="space-y-2">
          {e.choix.map((c, k) => {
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
        <div role="status" aria-live="polite">
          {reponse !== null && (
            <div className="space-y-3" data-explication>
              <p className="text-sm"><strong>{e.choix[reponse].bonne ? 'Bien joué. ' : 'Pas tout à fait. '}</strong>{e.explication}</p>
              <button type="button" className="btn-primary w-full" ref={refSuite} data-suite onClick={suite}>{i + 1 < etapes.length ? 'Étape suivante' : 'Voir mon score'}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
