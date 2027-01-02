// La séance : 5, 10 ou 20 exercices du niveau choisi, tous types mélangés (exercices.js), lancée par « Commencer ».
// Chaque exercice affiche sa consigne. La séance survit au rechargement (reprise) ; à la fin : score, erreurs, et la suite.
import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { adresseLabo } from '../index.js'
import { NIVEAUX_EXO, TYPES_EXO, avancement, nomNiveau, tirerSeance } from '../exercices.js'
import { exosFaits } from '../progression.js'
import Exo from './Exo.jsx'
import { T } from '../../localisation/phrase.js'
import { Txt } from './bidi.jsx'

// Une séance enregistrée n'est reprise que si tous ses exercices existent encore.
export function lireSeance(r, exos) {
  if (!r || !Array.isArray(r.cles) || !r.cles.length || !r.cles.every((c) => exos.some((e) => e.cle === c))) return null
  const i = Number(r.i)
  if (!Number.isInteger(i) || i < 0 || i > r.cles.length) return null
  return { niveau: r.niveau, taille: r.taille, cles: r.cles, i, rates: Array.isArray(r.rates) ? r.rates.filter((c) => r.cles.includes(c)) : [] }
}
export const neuve = (exos, niveau, taille, fait) => ({ niveau, taille, cles: tirerSeance(exos, niveau, taille, fait).map((e) => e.cle), i: 0, rates: [] })

// Ce qu'on montre d'un exercice raté dans le bilan.
const enonce = (e) => e.item.question || e.item.texte || e.item.titre || e.item.resultat || e.item.consigne

export default function Seance() {
  const { labo, exos, reprise, progression, noter, aller, nbErreurs, changerNiveau } = useLabo()
  const [p, setP] = useState(() => lireSeance(reprise.lire('seance'), exos))
  const refTitre = useRef(null)
  const refFin = useRef(null)
  const fini = p && p.i >= p.cles.length
  useEffect(() => { if (fini) refFin.current?.focus({ preventScroll: true }) }, [fini])
  useEffect(() => { if (p && p.i > 0 && !fini) { refTitre.current?.focus({ preventScroll: true }); window.scrollTo(0, 0) } }, [p?.i]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <Navigate to={adresseLabo(labo, 'parcours')} replace />
  const total = p.cles.length

  if (fini) {
    const bons = total - p.rates.length
    const av = avancement(exos, exosFaits(progression, labo.id))
    const suivant = av.niveaux.find((x) => x.n > p.niveau)
    const precedent = [...av.niveaux].reverse().find((x) => x.n < p.niveau)
    const monter = bons / total >= 0.8 && suivant
    const descendre = bons / total < 0.4 && precedent
    const relancer = (niveau) => { changerNiveau(niveau); const s = neuve(exos, niveau, p.taille, exosFaits(progression, labo.id)); reprise.ecrire('seance', s); setP(s); window.scrollTo(0, 0) }
    const rates = p.rates.map((c) => exos.find((e) => e.cle === c)).filter(Boolean)
    return (
      <section className="card p-4 space-y-4" data-seance-fin>
        <div className="text-center">
          <p className="labo-score" role="status"><strong>{bons}</strong> / {total}</p>
          <h2 ref={refFin} tabIndex={-1} className="font-display text-xl font-medium">{bons === total ? 'Sans faute, bravo !' : bons / total >= 0.7 ? 'Bien joué !' : bons / total >= 0.4 ? 'Tu progresses.' : 'Pas de panique, on recommence.'}</h2>
          <p className="mt-1 text-sm labo-doux">{av.reussis > 1 ? `${av.reussis} exercices réussis sur ${av.total} dans ce chapitre.` : `${av.reussis} exercice réussi sur ${av.total} dans ce chapitre.`}</p>
        </div>
        {monter && <button type="button" className="btn-primary labo-gros w-full" data-seance-niveau={suivant.n} onClick={() => relancer(suivant.n)}>{`Passer au niveau ${nomNiveau(suivant.n)}`}</button>}
        {descendre && <button type="button" className="btn-primary labo-gros w-full" data-seance-niveau={precedent.n} onClick={() => relancer(precedent.n)}>{`Essayer le niveau ${nomNiveau(precedent.n)}`}</button>}
        <button type="button" className={`${monter || descendre ? 'btn-ghost' : 'btn-primary labo-gros'} w-full`} data-seance-encore onClick={() => relancer(p.niveau)}>{`Continuer en ${nomNiveau(p.niveau)}`}</button>
        {nbErreurs > 0 && <button type="button" className="btn-ghost w-full" data-vers-erreurs onClick={() => aller('erreurs')}>{`Revoir mes erreurs (${nbErreurs})`}</button>}
        <button type="button" className="btn-ghost w-full" data-vers-parcours onClick={() => { reprise.effacer('seance'); aller('parcours') }}>Retour au chapitre</button>
        {rates.length > 0 && (
          <details>
            <summary className="labo-resume">{`Les exercices ratés (${rates.length})`}</summary>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{rates.map((e) => <li key={e.cle}><Txt>{enonce(e)}</Txt></li>)}</ul>
          </details>
        )}
      </section>
    )
  }

  const exo = exos.find((e) => e.cle === p.cles[p.i])
  // La réponse est notée tout de suite : la reprise repart à l'exercice suivant.
  const repondu = (juste) => {
    noter(exo.type, exo.id, juste)
    const rates = juste ? p.rates : [...p.rates, exo.cle]
    setP({ ...p, rates })
    reprise.ecrire('seance', { ...p, rates, i: p.i + 1 }) // le bilan aussi survit au rechargement
  }
  return (
    <div className="space-y-3" data-seance data-exo={exo.cle} data-exo-type={exo.type}>
      <div className="labo-seance-tete">
        <div className="labo-xp" role="progressbar" aria-label={T('Avancement de la séance')} aria-valuemin={0} aria-valuemax={total} aria-valuenow={p.i}><span style={{ width: `${(p.i / total) * 100}%` }} /></div>
        <h2 ref={refTitre} tabIndex={-1} className="labo-seance-titre" data-seance-compteur><span>{`Exercice ${p.i + 1} sur ${total}`}</span><span className="labo-niveau-badge" data-niveau={p.niveau}>{nomNiveau(p.niveau)}</span></h2>
      </div>
      <p className="labo-consigne" data-consigne>{T(TYPES_EXO[exo.type].consigne)}</p>
      <Exo key={`${p.i}-${exo.cle}`} exo={exo} onFini={repondu} onSuite={() => setP((x) => ({ ...x, i: x.i + 1 }))} libelleSuite={p.i + 1 < total ? T('Suivant') : T('Voir mon score')} />
    </div>
  )
}
