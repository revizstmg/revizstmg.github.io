// Classer : une consigne, des catégories et des éléments ; l'élève range chaque élément dans une catégorie (boutons, pas de
// glisser-déposer), puis « Vérifier » : vert/rouge par élément, X sur Y, explication. +2 XP par élément bien rangé.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLabo } from '../contexte.js'
import { melanger } from '../saisie.js'

const XP_ELEMENT = 2
const XP_PARFAIT = 5

export default function Classer() {
  const { donnees, memoire } = useLabo()
  const exercices = donnees.classer
  const deja = (memoire.current.classer ||= new Set()) // exercices dont l'XP est déjà gagnée pendant la visite
  const [courant, setCourant] = useState(0)
  const [partie, setPartie] = useState(0)
  const suivant = () => { setCourant((c) => (c + 1) % exercices.length); setPartie((p) => p + 1) }
  return <Exercice key={`${courant}-${partie}`} exercice={exercices[courant]} numero={courant} total={exercices.length} deja={deja} suivant={suivant} />
}

function Exercice({ exercice, numero, total, deja, suivant }) {
  const { gagner, badge, resultat } = useLabo()
  const elements = useMemo(() => melanger(exercice.elements), [exercice])
  const [rangs, setRangs] = useState({}) // id d'élément → id de catégorie
  const [verifie, setVerifie] = useState(false)
  const refBilan = useRef(null)
  const libelleDe = (id) => exercice.categories.find((c) => c.id === id)?.libelle || id
  const places = elements.filter((e) => rangs[e.id]).length
  const justes = elements.filter((e) => rangs[e.id] === e.categorie).length

  useEffect(() => { if (verifie) refBilan.current?.focus() }, [verifie])

  const verifier = () => {
    setVerifie(true)
    resultat('classer', (justes / elements.length) * 100)
    if (deja.has(exercice.id)) return
    deja.add(exercice.id)
    if (justes > 0) gagner(justes * XP_ELEMENT, `${justes} bien rangé${justes > 1 ? 's' : ''}`)
    if (justes === elements.length) { gagner(XP_PARFAIT, 'sans erreur'); badge('classer-parfait') }
  }

  return (
    <section className="space-y-3" aria-labelledby="classer-titre" data-no-translate lang="fr">
      <div className="card p-4">
        <h2 id="classer-titre" className="font-display text-xl font-medium">Classer{exercice.titre ? ` : ${exercice.titre}` : ''}</h2>
        <p className="mt-1 text-sm labo-doux" data-classer-compteur>Exercice {numero + 1} sur {total}</p>
        <p className="mt-2 text-sm" data-classer-consigne>{exercice.consigne}</p>
        <p className="mt-2 text-sm labo-doux">Pour chaque élément, touche la catégorie où il va. {places} sur {elements.length} rangés.</p>
      </div>

      <ul className="labo-classer" data-classer-liste>
        {elements.map((e) => {
          const choisi = rangs[e.id]
          const bon = verifie && choisi === e.categorie
          const mauvais = verifie && choisi !== e.categorie
          return (
            <li key={e.id} className={`labo-classer-element ${bon ? 'labo-juste' : mauvais ? 'labo-faux' : ''}`} data-element={e.id}>
              <p id={`cl-${e.id}`} className="font-semibold leading-snug">{e.texte}</p>
              <div className="labo-classer-choix" role="group" aria-labelledby={`cl-${e.id}`}>
                {exercice.categories.map((c) => (
                  <button key={c.id} type="button" className={`labo-choix ${choisi === c.id ? 'labo-choix-actif' : ''}`} aria-pressed={choisi === c.id} data-categorie={c.id} disabled={verifie} onClick={() => setRangs({ ...rangs, [e.id]: c.id })}>{c.libelle}</button>
                ))}
              </div>
              {verifie && (
                <p className="mt-2 text-sm" data-resultat-element>
                  <strong>{bon ? '✓ Bien rangé.' : `✗ ${choisi ? 'Pas là.' : 'Non rangé.'} C’était : ${libelleDe(e.categorie)}.`}</strong>
                  {e.explication ? ` ${e.explication}` : ''}
                </p>
              )}
            </li>
          )
        })}
      </ul>

      {!verifie ? (
        <button type="button" className="btn-primary w-full" data-verifier disabled={places < elements.length} onClick={verifier}>Vérifier</button>
      ) : (
        <div className="card p-4 space-y-3" data-classer-fin>
          <p className="text-lg font-semibold" role="status" ref={refBilan} tabIndex={-1}>{justes} sur {elements.length} bien rangés{justes === elements.length ? ' : sans faute !' : ''}</p>
          {exercice.explication && <p className="text-sm">{exercice.explication}</p>}
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn-ghost" data-recommencer onClick={() => { setRangs({}); setVerifie(false) }}>Recommencer</button>
            <button type="button" className="btn-primary" data-suivant onClick={suivant}>{total > 1 ? 'Exercice suivant' : 'Rejouer'}</button>
          </div>
        </div>
      )}
    </section>
  )
}
