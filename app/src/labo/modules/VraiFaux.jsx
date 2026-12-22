// Vrai/Faux : manche éclair de 60 secondes (+3 XP par bonne réponse, −3 s par erreur) ou entraînement sans chrono
// (10, 20 ou toutes les phrases, avec explication après chaque réponse ; la partie survit au changement d'onglet).
// Chaque erreur entre dans la banque « À revoir ».
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { adresseCours } from '../index.js'
import { melanger } from '../saisie.js'
import { tirer } from '../tirage.js'
import { MIN_REPONSES_VF } from '../progression.js'
import { Astuce, BarreAction, ChoixNombre, Retour, Suite, Touche, useRaccourcis } from './commun.jsx'
import { Txt } from './bidi.jsx'

const DUREE_MS = 60000
const PENALITE_MS = 3000
const XP_BONNE = 3
const XP_LIBRE = 2
const SEUIL_BADGE = 15

const titreVF = (s) => (s.vrai ? 'C’était vrai. ' : 'C’était faux. ')

export default function VraiFaux() {
  const { donnees, badge, meilleur, etat, resultat, reprise } = useLabo()
  const liste = donnees.vraiFaux
  const [partie, setPartie] = useState(0)
  const [phase, setPhase] = useState('accueil') // accueil | taille | jeu | libre | fin
  const [bilan, setBilan] = useState(null)
  const [libre, setLibre] = useState(null)
  const record = etat.meilleurs?.vf || 0
  const enCours = reprendreLibre(liste, reprise.lire('vraiFaux'))

  const terminer = (b) => {
    const nouveau = meilleur('vf', b.bonnes)
    if (b.bonnes >= SEUIL_BADGE) badge('vf-15')
    // Pour la maîtrise : assez de réponses données (une manche de 2 réponses justes ne prouve rien).
    if (b.total >= Math.min(MIN_REPONSES_VF, liste.length)) resultat('vraiFaux', (b.bonnes / b.total) * 100)
    setBilan({ ...b, nouveau })
    setPhase('fin')
  }
  const lancer = () => { setPartie((p) => p + 1); setPhase('jeu') }
  const commencerLibre = (n) => { setLibre({ ids: tirer(liste, n).map((s) => s.id), i: 0, bonnes: 0, ratees: [], reponse: null }); setPhase('libre') }

  if (phase === 'jeu') return <Manche key={partie} liste={liste} terminer={terminer} />
  if (phase === 'libre') return <Libre liste={liste} depart={libre} quitter={() => setPhase('accueil')} recommencer={() => { reprise.effacer('vraiFaux'); setPhase('taille') }} />
  return (
    <section className="card p-4 space-y-3" aria-labelledby="vf-titre" data-no-translate lang="fr">
      <h2 id="vf-titre" className="font-display text-xl font-medium">Vrai/Faux</h2>
      {phase === 'fin' && bilan ? (
        <div className="space-y-3" data-vf-fin>
          <p className="text-lg font-semibold" role="status">{bilan.bonnes} bonne{bilan.bonnes > 1 ? 's' : ''} réponse{bilan.bonnes > 1 ? 's' : ''} sur {bilan.total}{bilan.nouveau && bilan.bonnes > 0 ? ' : nouveau record !' : ''}</p>
          {bilan.bonnes >= SEUIL_BADGE && <p className="text-sm">Badge « 15+ en Vrai/Faux » obtenu.</p>}
          <ARetenir ratees={bilan.ratees} />
        </div>
      ) : phase === 'taille' ? (
        <ChoixNombre total={liste.length} titre="Combien de phrases ?" onChoix={commencerLibre} />
      ) : (
        <>
          <Astuce cle="vraiFaux">V pour vrai, F pour faux. 60 s en éclair, ou sans chrono.</Astuce>
          <p className="text-sm">Éclair : 60 secondes, {XP_BONNE} XP par bonne réponse, chaque erreur coûte {PENALITE_MS / 1000} s.</p>
        </>
      )}
      <p className="text-sm labo-doux" data-vf-record>Meilleur score : {record} bonne{record > 1 ? 's' : ''} réponse{record > 1 ? 's' : ''}</p>
      {phase !== 'taille' && (
        <div className="space-y-2">
          {phase === 'fin' ? (
            <Suite module="vraiFaux" rejouer={lancer} attrRejouer={{ 'data-vf-start': '' }} />
          ) : (
            <>
              {enCours && <button type="button" className="btn-primary w-full" data-reprendre onClick={() => { setLibre(enCours); setPhase('libre') }}>Reprendre sans chrono ({enCours.i + 1}/{enCours.ids.length})</button>}
              <button type="button" className={`${enCours ? 'btn-ghost' : 'btn-primary'} w-full`} data-vf-start onClick={lancer}>Manche éclair (60 s)</button>
              <button type="button" className="btn-ghost w-full" data-vf-libre onClick={() => { reprise.effacer('vraiFaux'); setPhase('taille') }}>{enCours ? 'Recommencer sans chrono' : 'Sans chrono'}</button>
            </>
          )}
        </div>
      )}
    </section>
  )
}

function ARetenir({ ratees }) {
  const { labo } = useLabo()
  if (!ratees.length) return null
  return (
    <div data-no-translate lang="fr">
      <h3 className="font-semibold">À retenir</h3>
      <ul className="mt-1 space-y-2 text-sm">
        {ratees.map((r) => (
          <li key={r.id}>
            <span className="block">« <Txt>{r.texte}</Txt> »</span><strong>{r.vrai ? 'C’était vrai.' : 'C’était faux.'}</strong> <Txt>{r.explication}</Txt>
            {r.section != null && <> <Link className="lien-retour" to={adresseCours(labo, r.section)}>Revoir dans le cours</Link></>}
          </li>
        ))}
      </ul>
    </div>
  )
}

// Une phrase à juger, avec explication et barre « Suivant » : sert à l'entraînement sans chrono et à la banque « À revoir ».
export function CarteVF({ s, reponse, onRepondre, onSuite, libelleSuite, compteur, avance, sansTete }) {
  const { labo } = useLabo()
  const refSuite = useRef(null)
  const refEnonce = useRef(null)
  const repondu = reponse !== null && reponse !== undefined
  useEffect(() => { if (avance) refEnonce.current?.focus() }, [avance])
  useEffect(() => { if (repondu) refSuite.current?.focus() }, [repondu])
  useRaccourcis({
    v: () => { if (repondu) return false; onRepondre(true) },
    f: () => { if (repondu) return false; onRepondre(false) },
    Enter: () => { if (!repondu) return false; onSuite() },
    Espace: () => { if (!repondu) return false; onSuite() },
  })
  return (
    <section className="space-y-3" aria-label="Vrai ou faux" data-no-translate lang="fr">
      {!sansTete && <div className="card p-4">
        <h2 id="vf-libre" className="font-display text-xl font-medium">Vrai ou faux ?</h2>
        {compteur}
      </div>}
      <div className="card p-4 space-y-4">
        <p className="text-lg font-semibold leading-snug" ref={refEnonce} tabIndex={-1} data-vf-enonce><Txt>{s.texte}</Txt></p>
        <div className="grid grid-cols-2 gap-3">
          {[[true, 'Vrai', 'V'], [false, 'Faux', 'F']].map(([v, nom, touche]) => {
            const classe = !repondu ? '' : s.vrai === v ? 'labo-juste' : reponse === v ? 'labo-faux' : ''
            return <button key={nom} type="button" className={`btn-primary labo-gros ${classe}`} data-vf-reponse={nom.toLowerCase()} disabled={repondu} onClick={() => onRepondre(v)}>{nom} <Touche>{touche}</Touche></button>
          })}
        </div>
        <div role="status" aria-live="polite">
          {repondu && <Retour juste={reponse === s.vrai} q={s} choisi={null} labo={labo} titre={`${reponse === s.vrai ? 'Bien joué. ' : 'Raté. '}${titreVF(s)}`} />}
        </div>
      </div>
      {repondu && (
        <BarreAction>
          <button type="button" className="btn-primary w-full" ref={refSuite} data-suite onClick={onSuite}>{libelleSuite} <Touche>Entrée</Touche></button>
        </BarreAction>
      )}
    </section>
  )
}

function reprendreLibre(liste, r) {
  if (!r || !Array.isArray(r.ids) || !r.ids.length || !r.ids.every((id) => liste.some((s) => s.id === id))) return null
  const i = Number(r.i)
  if (!Number.isInteger(i) || i < 0 || i >= r.ids.length) return null
  return { ids: r.ids, i, bonnes: Math.max(0, Number(r.bonnes) || 0), ratees: Array.isArray(r.ratees) ? r.ratees.filter((id) => liste.some((s) => s.id === id)) : [], reponse: typeof r.reponse === 'boolean' ? r.reponse : null }
}

// Entraînement sans chrono : une phrase à la fois, explication après chaque réponse, reprise possible.
function Libre({ liste, depart, quitter, recommencer }) {
  const { gagner, resultat, reprise, noter } = useLabo()
  const [p, setP] = useState(depart)
  const [avance, setAvance] = useState(false)
  const total = p.ids.length
  const fini = p.i >= total
  const s = liste.find((x) => x.id === p.ids[p.i])

  useEffect(() => { if (!fini && (p.i > 0 || p.reponse !== null)) reprise.ecrire('vraiFaux', p) }, [p]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!fini) return
    reprise.effacer('vraiFaux')
    const donnees = p.bonnes + p.ratees.length
    if (donnees >= Math.min(MIN_REPONSES_VF, liste.length)) resultat('vraiFaux', (p.bonnes / donnees) * 100)
  }, [fini]) // eslint-disable-line react-hooks/exhaustive-deps

  const repondre = (v) => {
    if (p.reponse !== null) return
    const juste = v === s.vrai
    noter('vf', s.id, juste)
    if (juste) gagner(XP_LIBRE)
    setP({ ...p, reponse: v, bonnes: p.bonnes + (juste ? 1 : 0), ratees: juste ? p.ratees : [...p.ratees, s.id] })
  }
  const suite = () => { setAvance(true); setP({ ...p, i: p.i + 1, reponse: null }) }

  if (fini) {
    const ratees = p.ratees.map((id) => liste.find((x) => x.id === id)).filter(Boolean)
    return (
      <section className="card p-4 space-y-3" data-no-translate lang="fr" data-vf-fin data-vf-libre-fin>
        <h2 className="font-display text-xl font-medium">Résultat</h2>
        <p className="text-lg font-semibold" role="status">{p.bonnes} bonne{p.bonnes > 1 ? 's' : ''} réponse{p.bonnes > 1 ? 's' : ''} sur {total}</p>
        <ARetenir ratees={ratees} />
        <Suite module="vraiFaux" rejouer={recommencer} />
      </section>
    )
  }
  return (
    <CarteVF
      key={`${p.i}-${s.id}`}
      s={s}
      reponse={p.reponse}
      onRepondre={repondre}
      onSuite={suite}
      avance={avance}
      libelleSuite={p.i + 1 < total ? 'Phrase suivante' : 'Voir mon résultat'}
      compteur={(
        <div className="mt-1 flex items-center justify-between gap-3" data-no-translate lang="fr">
          <p className="text-sm labo-doux" data-vf-compteur>Phrase {p.i + 1} sur {total}</p>
          <button type="button" className="btn-ghost labo-petit" onClick={quitter}>Quitter</button>
        </div>
      )}
    />
  )
}

function Manche({ liste, terminer }) {
  const { gagner, noter } = useLabo()
  const [ordre] = useState(() => melanger(liste))
  const [i, setI] = useState(0)
  const [bonnes, setBonnes] = useState(0)
  const [ratees, setRatees] = useState([])
  const [restant, setRestant] = useState(DUREE_MS)
  const [retour, setRetour] = useState('')
  const fin = useRef(Date.now() + DUREE_MS)
  const clos = useRef(false)
  const etatFinal = useRef({ bonnes: 0, ratees: [], total: 0 })
  etatFinal.current = { bonnes, ratees, total: bonnes + ratees.length }

  const finir = () => { if (clos.current) return; clos.current = true; terminer(etatFinal.current) }

  useEffect(() => {
    const t = setInterval(() => {
      const r = Math.max(0, fin.current - Date.now())
      setRestant(r)
      if (r <= 0) finir()
    }, 200)
    return () => clearInterval(t)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (i >= ordre.length) finir() }, [i]) // eslint-disable-line react-hooks/exhaustive-deps

  const s = ordre[i]
  const repondre = (reponse) => {
    if (!s || clos.current) return
    if (reponse === s.vrai) {
      setBonnes(bonnes + 1)
      gagner(XP_BONNE)
      noter('vf', s.id, true)
      setRetour('Bonne réponse')
    } else {
      setRatees([...ratees, s])
      noter('vf', s.id, false)
      fin.current -= PENALITE_MS
      setRestant(Math.max(0, fin.current - Date.now()))
      setRetour(`Raté : moins ${PENALITE_MS / 1000} secondes`)
    }
    setI(i + 1)
  }
  useRaccourcis({ v: () => repondre(true), f: () => repondre(false) })

  const pct = Math.max(0, Math.min(100, (restant / DUREE_MS) * 100))
  return (
    <section className="space-y-3" aria-labelledby="vf-manche" data-no-translate lang="fr">
      <div className="card p-4">
        <h2 id="vf-manche" className="font-display text-xl font-medium">Vrai ou faux ?</h2>
        <div className="labo-xp mt-2" aria-hidden><span className="labo-temps" style={{ width: `${pct}%` }} /></div>
        <p className="mt-1 flex justify-between text-sm" role="timer" data-vf-temps><span>Temps : {Math.ceil(restant / 1000)} s</span><span data-vf-score>Score : {bonnes}</span></p>
      </div>
      {s && (
        <div className="card p-4 space-y-4">
          <p className="text-lg font-semibold leading-snug" data-vf-enonce><Txt>{s.texte}</Txt></p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn-primary labo-gros" data-vf-reponse="vrai" onClick={() => repondre(true)}>Vrai <Touche>V</Touche></button>
            <button type="button" className="btn-primary labo-gros" data-vf-reponse="faux" onClick={() => repondre(false)}>Faux <Touche>F</Touche></button>
          </div>
          <p className="min-h-[1.25rem] text-sm labo-doux" role="status" aria-live="polite">{retour}</p>
        </div>
      )}
    </section>
  )
}
