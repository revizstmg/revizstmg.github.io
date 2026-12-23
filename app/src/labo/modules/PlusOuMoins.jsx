// « + ou − ? » : on place chaque élément d'une formule (+, −, ou ✗ s'il n'en fait pas partie), puis on vérifie.
import { useState } from 'react'
import { useLabo } from '../contexte.js'
import { SEUIL_EXO } from '../exercices.js'
import { melanger } from '../saisie.js'
import { Suite } from './commun.jsx'

const CYCLE = [null, '+', '-', 'x']
const SYMBOLE = { '+': '+', '-': '−', x: '✗' }
const DIT = { '+': 'plus', '-': 'moins', x: 'ne fait pas partie de la formule' }
const XP_PARFAIT = 15

export default function PlusOuMoins() {
  const { donnees, memoire } = useLabo()
  const reussies = (memoire.current.plusMoins ||= new Set())
  const [courante, setCourante] = useState(0)
  const [partie, setPartie] = useState(0)
  const [, forcer] = useState(0)
  const formules = donnees.plusMoins
  return (
    <section className="space-y-3" aria-labelledby="pm-titre" data-no-translate lang="fr">
      <div className="card p-4">
        <h2 id="pm-titre" className="font-display text-xl font-medium">+ ou − ?</h2>
        <p className="mt-1 text-sm">Pour chaque élément, touche pour choisir : <strong>+</strong> (il s’ajoute), <strong>{'−'}</strong> (il se retire) ou <strong>✗</strong> (il n’est pas dans cette formule). Attention aux pièges.</p>
        <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Choisir une formule">
          {formules.map((f, i) => (
            <button key={f.id} type="button" className={`labo-choix ${i === courante ? 'labo-choix-actif' : ''}`} aria-pressed={i === courante} data-formule={f.id} onClick={() => { setCourante(i); setPartie((p) => p + 1) }}>
              {reussies.has(f.id) && <span aria-hidden>✓ </span>}{f.resultat}{reussies.has(f.id) && <span className="sr-only"> (réussie)</span>}
            </button>
          ))}
        </div>
      </div>
      <Formule key={`${formules[courante].id}-${partie}`} formule={formules[courante]} total={formules.length} reussies={reussies} onReussie={() => forcer((n) => n + 1)}
        suivante={() => { setCourante((courante + 1) % formules.length); setPartie((p) => p + 1) }} recommencer={() => setPartie((p) => p + 1)} />
    </section>
  )
}

function Formule({ formule, total, reussies, onReussie, suivante, recommencer }) {
  const { gagner, resultat, noter } = useLabo()
  const [elements] = useState(() => melanger(formule.elements))
  const [choix, setChoix] = useState({})
  const [verifie, setVerifie] = useState(false)

  const bien = elements.filter((el) => choix[el.id] === el.signe).length
  const verifier = () => {
    setVerifie(true)
    noter('pm', formule.id, bien / elements.length >= SEUIL_EXO)
    if (bien === elements.length && !reussies.has(formule.id)) {
      reussies.add(formule.id)
      gagner(XP_PARFAIT, 'formule parfaite')
      resultat('plusMoins', 100)
      onReussie()
    }
  }

  return (
    <div className="space-y-3" data-no-translate lang="fr">
      <div className="card p-4">
        <p className="font-semibold">{formule.resultat} = …</p>
        <ElementsFormule formule={formule} elements={elements} choix={choix} setChoix={setChoix} verifie={verifie} />
        {!verifie && <button type="button" className="btn-primary mt-4 w-full" data-verifier disabled={!Object.values(choix).some(Boolean)} onClick={verifier}>Vérifier</button>}
      </div>

      {verifie && (
        <div className="card p-4 space-y-2" data-resultat-pm>
          <p className="font-semibold" role="status">{bien}/{elements.length} bien placés{bien === elements.length ? ` : parfait, +${XP_PARFAIT} XP la première fois` : ''}</p>
          {corrigeFormule(formule, elements, choix)}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button type="button" className="btn-ghost" onClick={recommencer}>Recommencer</button>
            <button type="button" className="btn-primary" onClick={suivante}>Formule suivante</button>
          </div>
          {reussies.size >= total && <Suite module="plusMoins" focus={false} />}
        </div>
      )}
    </div>
  )
}

// Les éléments à placer (un toucher fait tourner : + puis − puis ✗) ; partagés avec la séance mélangée (Exo.jsx).
export function ElementsFormule({ formule, elements, choix, setChoix, verifie }) {
  const tourner = (el) => {
    if (verifie) return
    const k = CYCLE.indexOf(choix[el.id] || null)
    setChoix({ ...choix, [el.id]: CYCLE[(k + 1) % CYCLE.length] || '+' }) // + → − → ✗ → +
  }
  return (
    <ul className="mt-3 space-y-2" aria-label={`Éléments de la formule : ${formule.resultat}`} data-no-translate lang="fr">
      {elements.map((el) => {
        const c = choix[el.id] || null
        const juste = verifie && c === el.signe
        const faux = verifie && c !== el.signe
        return (
          <li key={el.id}>
            <button
              type="button"
              className={`labo-pm ${juste ? 'labo-juste' : ''} ${faux ? 'labo-faux' : ''}`}
              data-element={el.id}
              disabled={verifie}
              aria-label={`${el.texte} : ${c ? DIT[c] : 'pas encore placé'}${verifie ? (juste ? '. Bien placé.' : `. Mal placé, la bonne réponse est : ${DIT[el.signe]}.`) : '. Touche pour changer.'}`}
              onClick={() => tourner(el)}
            >
              <span className="labo-signe" aria-hidden>{c ? SYMBOLE[c] : '?'}</span>
              <span className="labo-pm-texte">{el.texte}</span>
              {verifie && <span className="labo-pm-etat" aria-hidden>{juste ? '✓' : `✗ ${SYMBOLE[el.signe]}`}</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function corrigeFormule(formule, elements, choix) {
  return (
    <>
      <p className="formula" data-formule-complete data-no-translate lang="fr">{formule.formule}</p>
      {formule.piege && <p className="text-sm" data-no-translate lang="fr"><strong>Piège :</strong> {formule.piege}</p>}
      <ul className="space-y-1 text-sm" data-no-translate lang="fr">
        {elements.filter((el) => choix[el.id] !== el.signe && el.note).map((el) => <li key={el.id}><strong>{el.texte}</strong> : {el.note}</li>)}
      </ul>
    </>
  )
}
