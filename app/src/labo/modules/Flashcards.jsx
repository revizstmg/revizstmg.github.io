// Flashcards : recto/verso, « Je savais / Je ne savais pas », cartes ratées remises en fin de paquet.
import { useEffect, useState } from 'react'
import { useLabo } from '../contexte.js'
import { melanger } from '../saisie.js'

export default function Flashcards() {
  const { donnees, gagner, memoire, resultat } = useLabo()
  const deja = (memoire.current.flashcards ||= new Set()) // cartes déjà retournées (l'XP ne se gagne qu'une fois)
  const [partie, setPartie] = useState(0)
  return <Paquet key={partie} cartes={donnees.flashcards} gagner={gagner} resultat={resultat} deja={deja} rejouer={() => setPartie((p) => p + 1)} />
}

function Paquet({ cartes, gagner, resultat, deja, rejouer }) {
  const [paquet, setPaquet] = useState(() => melanger(cartes))
  const [pos, setPos] = useState(0)
  const [verso, setVerso] = useState(false)
  const [vu, setVu] = useState(false)
  const [ratees, setRatees] = useState(0)
  const carte = paquet[pos]
  useEffect(() => { if (!carte) resultat('flashcards', 100) }, [carte]) // eslint-disable-line react-hooks/exhaustive-deps

  const retourner = () => {
    if (!verso && !deja.has(carte.id)) { deja.add(carte.id); gagner(2, 'carte retournée') }
    setVerso(!verso)
    setVu(true)
  }
  const suivante = (sue) => {
    if (!sue) { setPaquet([...paquet, carte]); setRatees(ratees + 1) }
    setPos(pos + 1); setVerso(false); setVu(false)
  }

  if (!carte) {
    return (
      <section className="card p-4 space-y-3" data-no-translate lang="fr" data-flash-fin>
        <h2 className="font-display text-xl font-medium">Paquet terminé</h2>
        <p className="text-sm" role="status">Tu as vu les {cartes.length} cartes{ratees ? ` et revu ${ratees} fois une carte ratée` : ' sans aucune erreur'}.</p>
        <button type="button" className="btn-primary w-full" onClick={rejouer}>Rejouer le paquet</button>
      </section>
    )
  }
  return (
    <section className="space-y-3" aria-labelledby="flash-titre" data-no-translate lang="fr">
      <div className="card p-4">
        <h2 id="flash-titre" className="font-display text-xl font-medium">Flashcards</h2>
        <p className="mt-1 text-sm labo-doux" data-flash-compteur>Carte {pos + 1} sur {paquet.length}{ratees ? ` (dont ${ratees} à revoir)` : ''}</p>
      </div>
      <button type="button" className="labo-carte" data-flash-carte onClick={retourner} aria-label={verso ? 'Réponse affichée. Touche pour revenir à la question.' : 'Question affichée. Touche pour retourner la carte.'}>
        <span key={`${carte.id}-${verso}`} className="labo-carte-face">
          <span className="labo-kicker">{verso ? 'Réponse' : 'Question'}</span>
          <span className="labo-carte-texte">{verso ? carte.verso : carte.recto}</span>
        </span>
      </button>
      {vu ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn-primary" data-flash-sais onClick={() => suivante(true)}>Je savais</button>
          <button type="button" className="btn-ghost" data-flash-sais-pas onClick={() => suivante(false)}>Je ne savais pas</button>
        </div>
      ) : (
        <p className="text-center text-sm labo-doux">Retourne la carte pour voir la réponse.</p>
      )}
    </section>
  )
}
