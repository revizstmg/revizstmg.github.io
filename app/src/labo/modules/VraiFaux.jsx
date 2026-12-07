// Vrai/Faux éclair : 60 secondes, +3 XP par bonne réponse, −3 s par erreur, correction des ratées à la fin.
import { useEffect, useRef, useState } from 'react'
import { useLabo } from '../contexte.js'
import { melanger } from '../saisie.js'
import { MIN_REPONSES_VF } from '../progression.js'

const DUREE_MS = 60000
const PENALITE_MS = 3000
const XP_BONNE = 3
const SEUIL_BADGE = 15

export default function VraiFaux() {
  const { donnees, gagner, badge, meilleur, etat, resultat } = useLabo()
  const [partie, setPartie] = useState(0)
  const [phase, setPhase] = useState('accueil') // accueil | jeu | fin
  const [bilan, setBilan] = useState(null)
  const record = etat.meilleurs?.vf || 0

  const terminer = (b) => {
    const nouveau = meilleur('vf', b.bonnes)
    if (b.bonnes >= SEUIL_BADGE) badge('vf-15')
    // Pour la maîtrise : assez de réponses données (une manche de 2 réponses justes ne prouve rien).
    if (b.total >= Math.min(MIN_REPONSES_VF, donnees.vraiFaux.length)) resultat('vraiFaux', (b.bonnes / b.total) * 100)
    setBilan({ ...b, nouveau })
    setPhase('fin')
  }

  if (phase === 'jeu') return <Manche key={partie} liste={donnees.vraiFaux} gagner={gagner} terminer={terminer} />
  return (
    <section className="card p-4 space-y-3" aria-labelledby="vf-titre" data-no-translate lang="fr">
      <h2 id="vf-titre" className="font-display text-xl font-medium">Vrai/Faux éclair</h2>
      {phase === 'fin' && bilan ? (
        <div className="space-y-3" data-vf-fin>
          <p className="text-lg font-semibold" role="status">{bilan.bonnes} bonne{bilan.bonnes > 1 ? 's' : ''} réponse{bilan.bonnes > 1 ? 's' : ''} sur {bilan.total}{bilan.nouveau && bilan.bonnes > 0 ? ' : nouveau record !' : ''}</p>
          {bilan.bonnes >= SEUIL_BADGE && <p className="text-sm">Badge « 15+ en Vrai/Faux » obtenu.</p>}
          {bilan.ratees.length > 0 && (
            <div>
              <h3 className="font-semibold">À retenir</h3>
              <ul className="mt-1 space-y-2 text-sm">
                {bilan.ratees.map((r) => (
                  <li key={r.id}><span className="block">« {r.texte} »</span><strong>{r.vrai ? 'C’était vrai.' : 'C’était faux.'}</strong> {r.explication}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <p className="text-sm">Tu as 60 secondes. Chaque bonne réponse rapporte {XP_BONNE} XP, chaque erreur te coûte {PENALITE_MS / 1000} secondes.</p>
      )}
      <p className="text-sm labo-doux" data-vf-record>Meilleur score : {record} bonne{record > 1 ? 's' : ''} réponse{record > 1 ? 's' : ''}</p>
      <button type="button" className="btn-primary w-full" data-vf-start onClick={() => { setPartie((p) => p + 1); setPhase('jeu') }}>{phase === 'fin' ? 'Rejouer' : 'Commencer'}</button>
    </section>
  )
}

function Manche({ liste, gagner, terminer }) {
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
      setRetour('Bonne réponse')
    } else {
      setRatees([...ratees, s])
      fin.current -= PENALITE_MS
      setRestant(Math.max(0, fin.current - Date.now()))
      setRetour(`Raté : moins ${PENALITE_MS / 1000} secondes`)
    }
    setI(i + 1)
  }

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
          <p className="text-lg font-semibold leading-snug" data-vf-enonce>{s.texte}</p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn-primary labo-gros" data-vf-reponse="vrai" onClick={() => repondre(true)}>Vrai</button>
            <button type="button" className="btn-primary labo-gros" data-vf-reponse="faux" onClick={() => repondre(false)}>Faux</button>
          </div>
          <p className="min-h-[1.25rem] text-sm labo-doux" role="status" aria-live="polite">{retour}</p>
        </div>
      )}
    </section>
  )
}
