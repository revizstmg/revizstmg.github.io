// Escalier des SIG : des barres proportionnelles du chiffre d'affaires au résultat net, puis la CAF (hors SIG).
import { Txt } from './bidi.jsx'
import { useEffect, useState } from 'react'
import { useLabo } from '../contexte.js'
import { T } from '../../localisation/phrase.js'
import { fmtEuro } from '../saisie.js'

export default function Escalier() {
  const { entreprise, nouvelleEntreprise, resultat } = useLabo()
  const [choix, setChoix] = useState(null)
  useEffect(() => { setChoix(null) }, [entreprise.seq])
  useEffect(() => { if (choix) resultat('escalier', 100) }, [choix]) // eslint-disable-line react-hooks/exhaustive-deps

  const barres = entreprise.escalier
  const caf = entreprise.caf
  const maximum = Math.max(1, ...barres.map((b) => Math.abs(b.montant)), Math.abs(caf.montant))
  const largeur = (m) => `${Math.max(2, Math.round((Math.abs(m) / maximum) * 100))}%`
  const detail = choix === 'caf' ? caf : barres.find((b) => b.id === choix) || null

  return (
    <section className="space-y-3" aria-labelledby="escalier-titre">
      <div className="card p-4">
        <h2 id="escalier-titre" className="font-display text-xl font-medium">Escalier des soldes intermédiaires de gestion</h2>
        <p className="mt-1 text-sm" data-entreprise><strong><Txt>{entreprise.nom}</Txt></strong>{`, entreprise fictive : ${entreprise.activite}. Touche une barre pour voir sa formule et son montant.`}</p>
      </div>

      <ul className="labo-escalier" aria-label={T('Soldes intermédiaires de gestion de l’entreprise')}>
        {barres.map((b) => (
          <li key={b.id}>
            <button type="button" className="labo-ligne-barre" aria-pressed={choix === b.id} data-barre={b.id} onClick={() => setChoix(choix === b.id ? null : b.id)}>
              <span className="labo-barre-tete"><span><Txt>{b.label}</Txt></span><span className="labo-montant">{fmtEuro(b.montant)}</span></span>
              <span className="labo-piste" aria-hidden><span className={`labo-barre ${b.montant < 0 ? 'labo-barre-neg' : ''}`} style={{ width: largeur(b.montant) }} /></span>
            </button>
          </li>
        ))}
      </ul>

      <div className="labo-hors-sig">
        <p className="text-sm font-semibold">Hors des SIG : la capacité d’autofinancement</p>
        <ul className="labo-escalier">
          <li>
            <button type="button" className="labo-ligne-barre" aria-pressed={choix === 'caf'} data-barre="caf" onClick={() => setChoix(choix === 'caf' ? null : 'caf')}>
              <span className="labo-barre-tete"><span>CAF</span><span className="labo-montant">{fmtEuro(caf.montant)}</span></span>
              <span className="labo-piste" aria-hidden><span className="labo-barre labo-barre-caf" style={{ width: largeur(caf.montant) }} /></span>
            </button>
          </li>
        </ul>
        <p className="mt-1 text-xs labo-doux">La CAF n’est pas un solde intermédiaire de gestion : elle se calcule à part.</p>
      </div>

      <div className="card p-4" role="status" aria-live="polite" data-detail-barre>
        {detail ? (
          <>
            <p className="font-semibold"><Txt>{detail.label}</Txt> : {fmtEuro(detail.montant)}</p>
            <p className="mt-2 text-sm">{detail.formule}</p>
            <p className="mt-1 text-sm labo-doux">{`Avec les chiffres : ${detail.calcul}`}</p>
            {detail.formuleSous && <p className="mt-2 text-sm">{`Méthode soustractive : ${detail.formuleSous}`}<span className="block labo-doux">{`Avec les chiffres : ${detail.calculSous}`}</span></p>}
          </>
        ) : (
          <p className="text-sm labo-doux">Aucune barre choisie pour le moment.</p>
        )}
      </div>

      <button type="button" className="btn-primary w-full" data-nouvelle-entreprise onClick={nouvelleEntreprise}>Nouvelle entreprise</button>
    </section>
  )
}
