// Flashcards : recto/verso, « Je savais / Je ne savais pas », cartes ratées remises en fin de paquet.
// Le paquet en cours survit au changement d'onglet et au rechargement ; « Je ne savais pas » met la carte dans la banque « À revoir ».
// Clavier : Espace retourne, flèche gauche = je ne savais pas, flèche droite = je savais.
import { useEffect, useState } from 'react'
import { useLabo } from '../contexte.js'
import { melanger } from '../saisie.js'
import { Txt } from './bidi.jsx'
import { T } from '../../localisation/phrase.js'
import { Astuce, BarreAction, Suite, Touche, useRaccourcis } from './commun.jsx'

// Reprise valable : toutes les cartes existent encore et la position est dans le paquet.
function reprendre(cartes, r) {
  if (!r || !Array.isArray(r.ids) || !r.ids.length || !r.ids.every((id) => cartes.some((c) => c.id === id))) return null
  const pos = Number(r.pos)
  if (!Number.isInteger(pos) || pos < 0 || pos >= r.ids.length) return null
  return { ids: r.ids, pos, verso: !!r.verso, vu: !!r.vu, ratees: Math.max(0, Number(r.ratees) || 0) }
}
const neuf = (cartes) => ({ ids: melanger(cartes).map((c) => c.id), pos: 0, verso: false, vu: false, ratees: 0 })

export default function Flashcards() {
  const { donnees, reprise, memoire } = useLabo()
  const deja = (memoire.current.flashcards ||= new Set()) // cartes déjà retournées (l'XP ne se gagne qu'une fois)
  const [depart, setDepart] = useState(() => reprendre(donnees.flashcards, reprise.lire('flashcards')) || neuf(donnees.flashcards))
  const [partie, setPartie] = useState(0)
  return <Paquet key={partie} cartes={donnees.flashcards} depart={depart} deja={deja} rejouer={() => { reprise.effacer('flashcards'); setDepart(neuf(donnees.flashcards)); setPartie((p) => p + 1) }} />
}

function Paquet({ cartes, depart, deja, rejouer }) {
  const { gagner, resultat, reprise, noter } = useLabo()
  const [p, setP] = useState(depart)
  const carte = cartes.find((c) => c.id === p.ids[p.pos])

  useEffect(() => { if (carte && (p.pos > 0 || p.verso)) reprise.ecrire('flashcards', p) }, [p]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!carte) { reprise.effacer('flashcards'); resultat('flashcards', 100) } }, [carte]) // eslint-disable-line react-hooks/exhaustive-deps

  const retourner = () => {
    if (!p.verso && !deja.has(carte.id)) { deja.add(carte.id); gagner(2, T('carte retournée')) }
    setP({ ...p, verso: !p.verso, vu: true })
  }
  const suivante = (sue) => {
    noter('flash', carte.id, sue)
    setP({ ids: sue ? p.ids : [...p.ids, carte.id], pos: p.pos + 1, verso: false, vu: false, ratees: p.ratees + (sue ? 0 : 1) })
  }
  useRaccourcis({
    Espace: () => { if (!carte) return false; retourner() },
    ArrowRight: () => { if (!carte || !p.vu) return false; suivante(true) },
    ArrowLeft: () => { if (!carte || !p.vu) return false; suivante(false) },
  })

  if (!carte) {
    return (
      <section className="card p-4 space-y-3" data-flash-fin>
        <h2 className="font-display text-xl font-medium">Paquet terminé</h2>
        <p className="text-sm" role="status">{`Tu as vu les ${cartes.length} cartes`}{p.ratees ? ` et revu ${p.ratees} fois une carte ratée` : ' sans aucune erreur'}.</p>
        <Suite module="flashcards" rejouer={rejouer} libelleRejouer={T('Rejouer le paquet')} />
      </section>
    )
  }
  return (
    <section className="space-y-3" aria-labelledby="flash-titre">
      <div className="card p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="flash-titre" className="font-display text-xl font-medium">Flashcards</h2>
          {p.pos > 0 && <button type="button" className="btn-ghost labo-petit" data-recommencer onClick={rejouer}>Recommencer</button>}
        </div>
        <p className="mt-1 text-sm labo-doux" data-flash-compteur>{`Carte ${p.pos + 1} sur ${p.ids.length}`}{p.ratees ? ` (dont ${p.ratees} à revoir)` : ''}</p>
      </div>
      <Astuce cle="flashcards">Espace pour retourner, ← je ne savais pas, → je savais.</Astuce>
      <button type="button" className="labo-carte" data-flash-carte onClick={retourner} aria-label={p.verso ? 'Réponse affichée. Touche pour revenir à la question.' : 'Question affichée. Touche pour retourner la carte.'}>
        <span key={`${carte.id}-${p.verso}`} className="labo-carte-face">
          <span className="labo-kicker">{p.verso ? 'Réponse' : 'Question'}</span>
          <span className="labo-carte-texte"><Txt>{p.verso ? carte.verso : carte.recto}</Txt></span>
        </span>
      </button>
      <BarreAction>
        {p.vu ? (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn-ghost" data-flash-sais-pas onClick={() => suivante(false)}><Touche>←</Touche> Je ne savais pas</button>
            <button type="button" className="btn-primary" data-flash-sais onClick={() => suivante(true)}>Je savais <Touche>→</Touche></button>
          </div>
        ) : (
          <button type="button" className="btn-primary w-full" data-flash-retourner onClick={retourner}>Retourner la carte <Touche>Espace</Touche></button>
        )}
      </BarreAction>
    </section>
  )
}
