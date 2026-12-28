// QCM : une question à la fois, ordre et choix mélangés, indice facultatif (10 XP sans indice, 5 avec).
// 10, 20 ou toutes les questions (niveaux équilibrés s'ils existent). La partie en cours survit au changement d'onglet
// et au rechargement (reprise) ; chaque erreur entre dans la banque « À revoir ».
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { adresseCours } from '../index.js'
import { ordreDesChoix, ordreValide, tirer } from '../tirage.js'
import { T } from '../../localisation/phrase.js'
import { AVEC_CLAVIER, Astuce, ChoixNombre, Question, Suite } from './commun.jsx'

const XP_SANS_INDICE = 10
const XP_AVEC_INDICE = 5
const PETIT = 10 // jusqu'à ce nombre de questions, on commence sans choisir

const nouvelle = (liste, n) => ({ questions: tirer(liste, n).map((q) => ({ id: q.id, ordre: ordreDesChoix(q.choix.length) })), i: 0, reponse: null, indice: false, score: 0, ratees: [] })

// Une reprise enregistrée n'est reprise que si toutes ses questions existent encore telles quelles.
function reprendre(liste, r) {
  if (!r || !Array.isArray(r.questions) || !r.questions.length) return null
  if (!r.questions.every((x) => { const q = liste.find((y) => y.id === x?.id); return q && ordreValide(x.ordre, q.choix.length) })) return null
  const i = Number(r.i)
  if (!Number.isInteger(i) || i < 0 || i >= r.questions.length) return null
  return { questions: r.questions, i, reponse: Number.isInteger(r.reponse) ? r.reponse : null, indice: !!r.indice, score: Math.max(0, Number(r.score) || 0), ratees: Array.isArray(r.ratees) ? r.ratees.filter((id) => liste.some((q) => q.id === id)) : [] }
}

export default function Qcm() {
  const { donnees, reprise } = useLabo()
  const liste = donnees.qcm
  const [partie, setPartie] = useState(() => {
    const r = reprendre(liste, reprise.lire('qcm'))
    if (r) return { phase: 'debut', reprise: r }
    return liste.length <= PETIT ? { phase: 'jeu', p: nouvelle(liste, liste.length) } : { phase: 'debut' }
  })
  const commencer = (n) => setPartie({ phase: 'jeu', p: nouvelle(liste, n) })
  const rejouer = () => { reprise.effacer('qcm'); if (liste.length <= PETIT) commencer(liste.length); else setPartie({ phase: 'debut' }) }

  if (partie.phase === 'jeu') return <Partie liste={liste} depart={partie.p} rejouer={rejouer} />
  const r = partie.reprise
  return (
    <section className="card p-4 space-y-4" aria-labelledby="qcm-titre" data-qcm-debut>
      <h2 id="qcm-titre" className="font-display text-xl font-medium">QCM</h2>
      {AVEC_CLAVIER && <Astuce cle="qcm">Touches 1 à 4 pour répondre, Entrée pour continuer.</Astuce>}
      {r && (
        <div className="space-y-2">
          <button type="button" className="btn-primary w-full" data-reprendre onClick={() => setPartie({ phase: 'jeu', p: r })}>{`Reprendre à la question ${r.i + 1}/${r.questions.length}`}</button>
          <button type="button" className="btn-ghost w-full" data-recommencer onClick={() => setPartie({ phase: 'debut' })}>Recommencer</button>
        </div>
      )}
      {!r && <ChoixNombre total={liste.length} onChoix={commencer} />}
    </section>
  )
}

const notionDe = (q) => q.notion || String(q.question).split('\n')[0]

function Partie({ liste, depart, rejouer }) {
  const { gagner, badge, resultat, labo, reprise, noter } = useLabo()
  const [p, setP] = useState(depart)
  const [avance, setAvance] = useState(false)
  const total = p.questions.length
  const fini = p.i >= total
  const courante = p.questions[p.i]
  const q = courante && liste.find((x) => x.id === courante.id)
  const choix = q ? courante.ordre.map((k) => ({ texte: q.choix[k], bonne: k === q.bonne, k })) : []

  useEffect(() => { if (!fini && (p.i > 0 || p.reponse !== null)) reprise.ecrire('qcm', p) }, [p]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!fini || total === 0) return
    reprise.effacer('qcm')
    resultat('qcm', (p.score / total) * 100)
    if (p.ratees.length === 0) badge('sans-faute-qcm')
  }, [fini]) // eslint-disable-line react-hooks/exhaustive-deps

  const repondre = (k) => {
    if (p.reponse !== null) return
    const juste = k === q.bonne
    noter('qcm', q.id, juste)
    if (juste) gagner(p.indice ? XP_AVEC_INDICE : XP_SANS_INDICE, p.indice ? T('avec indice') : T('sans indice'))
    setP({ ...p, reponse: k, score: p.score + (juste ? 1 : 0), ratees: juste ? p.ratees : [...p.ratees, q.id] })
  }
  const suite = () => { setAvance(true); setP({ ...p, i: p.i + 1, reponse: null, indice: false }) }

  if (fini) {
    const pct = Math.round((p.score / total) * 100)
    const message = pct === 100 ? T('Sans faute : bravo !') : pct >= 70 ? T('Très bien, il reste quelques points à consolider.') : pct >= 40 ? T('Pas mal, relis les notions ci-dessous puis rejoue.') : T('Pas de panique : relis la fiche de cours puis rejoue.')
    const ratees = p.ratees.map((id) => liste.find((x) => x.id === id)).filter(Boolean)
    return (
      <section className="card p-4 space-y-3" data-qcm-fin>
        <h2 className="font-display text-xl font-medium" tabIndex={-1}>Résultat du QCM</h2>
        <p className="text-lg font-semibold" role="status">{`${p.score} sur ${total}`}</p>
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
        <Suite module="qcm" rejouer={rejouer} />
      </section>
    )
  }

  return (
    <>
    {p.i === 0 && p.reponse === null && AVEC_CLAVIER && <Astuce cle="qcm">Touches 1 à 4 pour répondre, Entrée pour continuer.</Astuce>}
    <Question
      key={`${p.i}-${q.id}`}
      q={q}
      choix={choix}
      reponse={p.reponse}
      indice={p.indice}
      onRepondre={repondre}
      onIndice={() => setP({ ...p, indice: true })}
      onSuite={suite}
      libelleSuite={p.i + 1 < total ? T('Question suivante') : T('Voir mon résultat')}
      avance={avance}
      attrQuestion={{ 'data-qcm-question': '' }}
      xpIndice={T('10 XP sans, 5 avec')}
      enTete={(
        <div className="card p-4">
          <h2 id="qcm-titre" className="font-display text-xl font-medium">QCM</h2>
          <div className="labo-xp mt-2" role="progressbar" aria-label={T('Avancement du QCM')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={p.i}><span style={{ width: `${(p.i / total) * 100}%` }} /></div>
          <p className="mt-1 text-sm labo-doux" data-qcm-compteur>{`Question ${p.i + 1} sur ${total}`}</p>
        </div>
      )}
    />
    </>
  )
}
