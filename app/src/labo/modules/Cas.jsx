// Cas : une mise en situation (contexte court) puis 2 à 5 étapes à choix unique (ex. droit : qualifier les faits, énoncer la règle,
// appliquer ; management : diagnostic, décision). Correction à chaque étape, score final. +6 XP par étape réussie, +10 si sans faute.
// Le cas en cours survit au changement d'onglet et au rechargement.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { adresseCours } from '../index.js'
import { SEUIL_EXO, cleExo } from '../exercices.js'
import { exosFaits } from '../progression.js'
import { ordreDesChoix, ordreValide } from '../tirage.js'
import { Astuce, Question, Suite } from './commun.jsx'
import { T } from '../../localisation/phrase.js'
import { Txt } from './bidi.jsx'

const XP_ETAPE = 6
const XP_PARFAIT = 10

const neuf = (cas, courant) => ({ courant, ordres: cas.etapes.map((e) => ordreDesChoix(e.choix.length)), i: 0, reponse: null, score: 0, ratees: [] })

function reprendre(liste, r) {
  if (!r) return null
  const courant = Number(r.courant)
  const cas = liste[courant]
  if (!Number.isInteger(courant) || !cas || cas.id !== r.casId) return null
  if (!Array.isArray(r.ordres) || r.ordres.length !== cas.etapes.length || !r.ordres.every((o, k) => ordreValide(o, cas.etapes[k].choix.length))) return null
  const i = Number(r.i)
  if (!Number.isInteger(i) || i < 0 || i > cas.etapes.length) return null
  return { courant, ordres: r.ordres, i, reponse: Number.isInteger(r.reponse) ? r.reponse : null, score: Math.max(0, Number(r.score) || 0), ratees: Array.isArray(r.ratees) ? r.ratees.filter((id) => cas.etapes.some((e) => e.id === id)) : [] }
}

export default function Cas() {
  const { donnees, reprise, progression, labo } = useLabo()
  const cas = donnees.cas
  const [depart, setDepart] = useState(() => reprendre(cas, reprise.lire('cas')))
  const [courant, setCourant] = useState(() => {
    if (depart) return depart.courant
    const ok = new Set(exosFaits(progression, labo.id)?.ok || [])
    return Math.max(0, cas.findIndex((c) => !ok.has(cleExo('cas', c.id)))) // le premier cas pas encore réussi
  })
  const [partie, setPartie] = useState(0)
  const suivant = () => { setDepart(null); setCourant((c) => (c + 1) % cas.length); setPartie((p) => p + 1) }
  return <Partie key={`${courant}-${partie}`} cas={cas[courant]} numero={courant} total={cas.length} suivant={suivant} depart={depart} />
}

function Partie({ cas, numero, total, suivant, depart }) {
  const { labo, gagner, badge, resultat, reprise, noter } = useLabo()
  const [p, setP] = useState(() => depart || neuf(cas, numero))
  const [avance, setAvance] = useState(false)
  const nb = cas.etapes.length
  const fini = p.i >= nb
  const e = cas.etapes[p.i]
  const choix = e ? p.ordres[p.i].map((k) => ({ texte: e.choix[k], bonne: k === e.bonne, k })) : []

  useEffect(() => { if (!fini && (p.i > 0 || p.reponse !== null)) reprise.ecrire('cas', { ...p, casId: cas.id }) }, [p]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!fini) return
    reprise.effacer('cas')
    resultat('cas', (p.score / nb) * 100)
    noter('cas', cas.id, p.score / nb >= SEUIL_EXO)
    if (p.score === nb) { gagner(XP_PARFAIT, T('cas sans faute')); badge('cas-parfait') }
  }, [fini]) // eslint-disable-line react-hooks/exhaustive-deps

  const repondre = (k) => {
    if (p.reponse !== null) return
    const juste = k === e.bonne
    if (juste) gagner(XP_ETAPE, T('étape réussie'))
    setP({ ...p, reponse: k, score: p.score + (juste ? 1 : 0), ratees: juste ? p.ratees : [...p.ratees, e.id] })
  }
  const suite = () => { setAvance(true); setP({ ...p, i: p.i + 1, reponse: null }) }
  const refaire = () => { setAvance(false); setP(neuf(cas, numero)) }

  const entete = (
    <div className="card p-4 space-y-2">
      <h2 id="cas-titre" className="font-display text-xl font-medium">Cas{cas.titre ? <> : <Txt>{cas.titre}</Txt></> : ''}</h2>
      <p className="text-sm labo-doux" data-cas-compteur>{`Cas ${numero + 1} sur ${total}`}</p>
      <p className="text-sm whitespace-pre-line" data-cas-contexte><Txt>{cas.contexte}</Txt></p>
    </div>
  )

  if (fini) {
    const ratees = p.ratees.map((id) => cas.etapes.find((x) => x.id === id)).filter(Boolean)
    return (
      <section className="space-y-3" aria-labelledby="cas-titre" data-cas-fin>
        {entete}
        <div className="card p-4 space-y-3">
          <p className="text-lg font-semibold" role="status" tabIndex={-1}>{`${p.score} étape${p.score > 1 ? 's' : ''} réussie${p.score > 1 ? 's' : ''} sur ${nb}`}{p.score === nb ? ' : cas résolu sans faute !' : ''}</p>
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
            <button type="button" className="btn-ghost" data-rejouer onClick={refaire}>Refaire ce cas</button>
            <button type="button" className="btn-primary" data-suivant onClick={suivant}>{total > 1 ? 'Cas suivant' : 'Rejouer'}</button>
          </div>
          {numero + 1 === total && <Suite module="cas" focus={false} />}
        </div>
      </section>
    )
  }

  return (
    <>
      {p.i === 0 && p.reponse === null && <Astuce cle="cas">Touches 1 à 4 pour répondre, Entrée pour continuer.</Astuce>}
      <Question
        key={`${p.i}-${e.id}`}
        q={e}
        choix={choix}
        reponse={p.reponse}
        onRepondre={repondre}
        onSuite={suite}
        libelleSuite={p.i + 1 < nb ? T('Étape suivante') : T('Voir mon score')}
        avance={avance}
        attrQuestion={{ 'data-cas-question': '' }}
        enTete={(
          <>
            {entete}
            <div className="card p-4 space-y-2">
              <ol className="labo-etapes" aria-label={T('Étapes du cas')}>
                {cas.etapes.map((x, k) => <li key={x.id} className="labo-etape-pastille" aria-current={k === p.i ? 'step' : undefined}>{k + 1}<span className="sr-only">{` sur ${nb}`}</span></li>)}
              </ol>
              <p className="text-sm labo-doux" data-cas-etape>{`Étape ${p.i + 1} sur ${nb}`}{e.titre ? <> : <Txt>{e.titre}</Txt></> : ''}</p>
            </div>
          </>
        )}
      />
    </>
  )
}
