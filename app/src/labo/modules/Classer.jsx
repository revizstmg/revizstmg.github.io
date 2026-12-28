// Classer : une consigne, des catégories et des éléments ; l'élève range chaque élément dans une catégorie (boutons, pas de
// glisser-déposer), puis « Vérifier » : vert/rouge par élément, X sur Y, explication. +2 XP par élément bien rangé.
// L'exercice en cours survit au changement d'onglet et au rechargement ; un exercice raté entre dans la banque « À revoir ».
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { adresseCours } from '../index.js'
import { melanger } from '../saisie.js'
import { Astuce, BarreAction, Suite, Touche, useRaccourcis } from './commun.jsx'
import { T } from '../../localisation/phrase.js'
import { Txt } from './bidi.jsx'

const XP_ELEMENT = 2
const XP_PARFAIT = 5

// Un exercice enregistré est repris s'il existe encore avec les mêmes éléments et catégories.
function reprendre(exercices, r) {
  if (!r) return null
  const courant = Number(r.courant)
  const ex = exercices[courant]
  if (!Number.isInteger(courant) || !ex || ex.id !== r.exerciceId) return null
  const ids = ex.elements.map((e) => e.id)
  if (!Array.isArray(r.ordre) || r.ordre.length !== ids.length || !r.ordre.every((id) => ids.includes(id))) return null
  const rangs = {}
  for (const [e, c] of Object.entries(r.rangs && typeof r.rangs === 'object' ? r.rangs : {})) if (ids.includes(e) && ex.categories.some((x) => x.id === c)) rangs[e] = c
  return { courant, ordre: r.ordre, rangs, verifie: !!r.verifie && Object.keys(rangs).length === ids.length }
}

export default function Classer() {
  const { donnees, memoire, reprise } = useLabo()
  const exercices = donnees.classer
  const deja = (memoire.current.classer ||= new Set()) // exercices dont l'XP est déjà gagnée pendant la visite
  const [depart, setDepart] = useState(() => reprendre(exercices, reprise.lire('classer')))
  const [courant, setCourant] = useState(depart?.courant || 0)
  const [partie, setPartie] = useState(0)
  const suivant = () => { setDepart(null); setCourant((c) => (c + 1) % exercices.length); setPartie((p) => p + 1) }
  const recommencer = () => { reprise.effacer('classer'); setDepart(null); setPartie((p) => p + 1) }
  return <Exercice key={`${courant}-${partie}`} exercice={exercices[courant]} numero={courant} total={exercices.length} deja={deja} suivant={suivant} depart={depart} recommencer={recommencer} />
}

// `revue` : dans la banque « À revoir » (pas d'XP, pas de score de module, un seul bouton) ; `aVerifie(juste)` y annonce le résultat.
export function Exercice({ exercice, numero, total, deja, suivant, depart, recommencer, revue, aVerifie, sansTete, libelleSuite = T('Suivant') }) {
  const { gagner, badge, resultat, labo, reprise, noter } = useLabo()
  const [elements] = useState(() => (depart ? depart.ordre.map((id) => exercice.elements.find((e) => e.id === id)) : melanger(exercice.elements)))
  const [rangs, setRangs] = useState(depart?.rangs || {}) // id d'élément → id de catégorie
  const [verifie, setVerifie] = useState(!!depart?.verifie)
  const refBilan = useRef(null)
  const libelleDe = (id) => exercice.categories.find((c) => c.id === id)?.libelle || id
  const places = elements.filter((e) => rangs[e.id]).length
  const justes = elements.filter((e) => rangs[e.id] === e.categorie).length
  const complet = places === elements.length

  useEffect(() => { if (verifie) refBilan.current?.focus() }, [verifie])
  useEffect(() => {
    if (revue) return
    if (places > 0 || verifie) reprise.ecrire('classer', { courant: numero, exerciceId: exercice.id, ordre: elements.map((e) => e.id), rangs, verifie })
  }, [rangs, verifie]) // eslint-disable-line react-hooks/exhaustive-deps

  const verifier = () => {
    setVerifie(true)
    if (revue) { aVerifie?.(justes === elements.length, justes / elements.length); return }
    noter('classer', exercice.id, justes === elements.length)
    resultat('classer', (justes / elements.length) * 100)
    if (deja.has(exercice.id)) return
    deja.add(exercice.id)
    if (justes > 0) gagner(justes * XP_ELEMENT, T('{v0} bien rangé{v1}', justes, justes > 1 ? 's' : ''))
    if (justes === elements.length) { gagner(XP_PARFAIT, T('sans erreur')); badge('classer-parfait') }
  }
  useRaccourcis({
    Enter: () => { if (verifie) { suivant(); return } if (!complet) return false; verifier() },
  })

  return (
    <section className="space-y-3" aria-labelledby="classer-titre">
      <div className="card p-4">
        <div className={sansTete ? 'hidden' : 'flex items-center justify-between gap-3'}>
          <h2 id="classer-titre" className="font-display text-xl font-medium">Classer{exercice.titre ? <> : <Txt>{exercice.titre}</Txt></> : ''}</h2>
          {!revue && !verifie && places > 0 && <button type="button" className="btn-ghost labo-petit" data-recommencer-debut onClick={() => recommencer()}>Effacer</button>}
        </div>
        {!revue && <p className="mt-1 text-sm labo-doux" data-classer-compteur>{`Exercice ${numero + 1} sur ${total}`}</p>}
        <p className={sansTete ? 'font-semibold leading-snug' : 'mt-2 text-sm'} data-classer-consigne><Txt>{exercice.consigne}</Txt></p>
        <p className="mt-2 text-sm labo-doux">{!sansTete && 'Touche la catégorie de chaque élément. '}{`${places} sur ${elements.length} rangés.`}</p>
      </div>
      {!sansTete && <Astuce cle="classer">Un élément, une catégorie.</Astuce>}

      <ul className="labo-classer" data-classer-liste>
        {elements.map((e) => {
          const choisi = rangs[e.id]
          const bon = verifie && choisi === e.categorie
          const mauvais = verifie && choisi !== e.categorie
          return (
            <li key={e.id} className={`labo-classer-element ${bon ? 'labo-juste' : mauvais ? 'labo-faux' : ''}`} data-element={e.id}>
              <p id={`cl-${e.id}`} className="font-semibold leading-snug"><Txt>{e.texte}</Txt></p>
              <div className="labo-classer-choix" role="group" aria-labelledby={`cl-${e.id}`}>
                {exercice.categories.map((c) => (
                  <button key={c.id} type="button" className={`labo-choix ${choisi === c.id ? 'labo-choix-actif' : ''}`} aria-pressed={choisi === c.id} data-categorie={c.id} disabled={verifie} onClick={() => setRangs({ ...rangs, [e.id]: c.id })}><Txt>{c.libelle}</Txt></button>
                ))}
              </div>
              {verifie && (
                <p className="mt-2 text-sm" data-resultat-element>
                  <strong>{bon ? '✓ Bien rangé.' : `✗ ${choisi ? 'Pas là.' : 'Non rangé.'} C’était : ${libelleDe(e.categorie)}.`}</strong>
                  {e.explication ? <> <Txt>{e.explication}</Txt></> : ''}
                </p>
              )}
            </li>
          )
        })}
      </ul>

      {!verifie ? (
        <BarreAction>
          <button type="button" className="btn-primary w-full" data-verifier disabled={!complet} onClick={verifier}>Vérifier <Touche>Entrée</Touche></button>
        </BarreAction>
      ) : (
        <div className="card p-4 space-y-3" data-classer-fin>
          <p className="text-lg font-semibold" role="status" ref={refBilan} tabIndex={-1}>{`${justes} sur ${elements.length} bien rangés`}{justes === elements.length ? ' : sans faute !' : ''}</p>
          {exercice.explication && <p className="text-sm"><Txt>{exercice.explication}</Txt></p>}
          {exercice.section != null && <Link className="lien-retour" data-revoir-cours to={adresseCours(labo, exercice.section)}>Revoir dans le cours</Link>}
          {revue ? (
            <button type="button" className="btn-primary w-full" data-suite onClick={suivant}>{libelleSuite} <Touche>Entrée</Touche></button>
          ) : (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" className="btn-ghost" data-recommencer onClick={() => { setRangs({}); setVerifie(false) }}>Recommencer</button>
                <button type="button" className="btn-primary" data-suivant onClick={suivant}>{total > 1 ? 'Exercice suivant' : 'Rejouer'}</button>
              </div>
              {numero + 1 === total && <Suite module="classer" focus={false} />}
            </>
          )}
        </div>
      )}
    </section>
  )
}
