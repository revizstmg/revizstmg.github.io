// Calcul guidé : une entreprise générée, un compte de résultat, puis un calcul par ligne, dans l'ordre du cours.
import { useEffect, useMemo, useState } from 'react'
import { useLabo } from '../contexte.js'
import { corriger } from '../generateurs.js'
import { fmtEuro, lireNombre, melanger, remplir } from '../saisie.js'

const XP_SANS_INDICE = 5
const XP_AVEC_INDICE = 3
const XP_ENTREPRISE = 25
const XP_ANALYSE = 10
const ERREURS_AVANT_SOLUTION = 2

export default function CalculGuide() {
  const { entreprise, memoire } = useLabo()
  let stock = memoire.current.calcul
  if (!stock || stock.seq !== entreprise.seq) {
    stock = memoire.current.calcul = { seq: entreprise.seq, saisies: {}, etats: {}, bouclee: false, analyse: { choix: [], valide: false } }
  }
  return <Calcul key={entreprise.seq} stock={stock} />
}

function Calcul({ stock }) {
  const { entreprise, nouvelleEntreprise, gagner, badge } = useLabo()
  const [saisies, setSaisies] = useState(stock.saisies)
  const [etats, setEtats] = useState(stock.etats) // id → { fini: 'juste' | 'solution', erreurs, indice, message, ton }
  useEffect(() => { stock.saisies = saisies; stock.etats = etats }, [saisies, etats, stock])

  const lignes = entreprise.lignes
  const termines = lignes.filter((l) => etats[l.id]?.fini).length
  const tout = termines === lignes.length

  const maj = (id, patch) => setEtats((e) => ({ ...e, [id]: { erreurs: 0, indice: false, ...e[id], ...patch } }))

  const verifier = (l) => {
    const e = etats[l.id] || { erreurs: 0, indice: false }
    const brut = saisies[l.id] ?? ''
    const n = lireNombre(brut, { entier: l.unite === '€' })
    if (n === null) {
      maj(l.id, { message: brut.trim() ? 'Je ne comprends pas cette saisie : écris un nombre (espaces, virgule ou point acceptés).' : 'Écris ta réponse avant de vérifier.', ton: 'info' })
      return
    }
    const r = corriger(l, n)
    if (r.statut === 'juste') {
      const xp = e.indice ? XP_AVEC_INDICE : XP_SANS_INDICE
      maj(l.id, { fini: 'juste', message: `Juste ! ${l.calcul}`, ton: 'ok' })
      gagner(xp, e.indice ? 'avec indice' : 'sans indice')
    } else {
      const erreurs = e.erreurs + 1
      const base = r.message || 'Ce n’est pas la bonne valeur. Vérifie ton calcul, ou touche « Indice ».'
      maj(l.id, { erreurs, message: erreurs >= ERREURS_AVANT_SOLUTION ? `${base} Tu peux voir la solution.` : base, ton: 'ko' })
    }
  }
  const indice = (l) => maj(l.id, { indice: true })
  const solution = (l) => maj(l.id, { fini: 'solution', message: `Solution : ${l.calcul}`, ton: 'info' })

  // Entreprise bouclée : bonus d'XP, et badge si aucun indice ni solution n'a servi.
  useEffect(() => {
    if (!tout || stock.bouclee) return
    stock.bouclee = true
    gagner(XP_ENTREPRISE, 'entreprise bouclée')
    if (lignes.every((l) => etats[l.id]?.fini === 'juste' && !etats[l.id]?.indice)) badge('entreprise-sans-indice')
  }, [tout]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="space-y-3" aria-labelledby="calcul-titre" data-no-translate lang="fr">
      <div className="card p-4">
        <h2 id="calcul-titre" className="font-display text-xl font-medium">Calcul guidé</h2>
        <p className="mt-1 text-sm" data-entreprise><strong>{entreprise.nom}</strong>, entreprise fictive : {entreprise.activite}. Calcule chaque ligne dans l’ordre. Montants en euros, taux en pourcentage à 0,1 point près.</p>
        <p className="mt-2 text-sm font-semibold" data-calcul-avancement>{termines} calcul{termines > 1 ? 's' : ''} terminé{termines > 1 ? 's' : ''} sur {lignes.length}</p>
      </div>

      <details className="card p-4" open data-compte>
        <summary className="labo-resume">Compte de résultat de {entreprise.nom}</summary>
        <div className="mt-3 space-y-4">
          {entreprise.compte.map((s) => (
            <table key={s.id} className="labo-table">
              <caption>{s.titre}</caption>
              <tbody>
                {s.lignes.length ? s.lignes.map((l) => (
                  <tr key={l.id}><th scope="row">{l.label}</th><td>{fmtEuro(l.montant)}</td></tr>
                )) : <tr><th scope="row">Aucune opération</th><td>0 €</td></tr>}
              </tbody>
            </table>
          ))}
          <p className="text-sm"><strong>Chiffre d’affaires de l’année précédente (N{'−'}1) :</strong> {fmtEuro(entreprise.caN1)}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm labo-doux">
            {entreprise.notes.map((n) => <li key={n}>{n}</li>)}
          </ul>
        </div>
      </details>

      <ol className="space-y-3" data-lignes>
        {lignes.map((l, k) => {
          const e = etats[l.id] || { erreurs: 0, indice: false }
          const fini = !!e.fini
          return (
            <li key={l.id} className="card p-4" data-ligne={l.id}>
              <form onSubmit={(ev) => { ev.preventDefault(); if (!fini) verifier(l) }}>
                <label htmlFor={`calc-${l.id}`} className="block font-semibold">{k + 1}. {l.label} <span className="font-normal labo-doux">({l.unite === '%' ? 'en %' : 'en €'})</span></label>
                <div className="mt-2 flex gap-2">
                  <input
                    id={`calc-${l.id}`}
                    className="labo-champ"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    value={saisies[l.id] ?? ''}
                    disabled={fini}
                    aria-describedby={`calc-msg-${l.id}`}
                    aria-invalid={e.ton === 'ko' ? true : undefined}
                    onChange={(ev) => setSaisies({ ...saisies, [l.id]: ev.target.value })}
                  />
                  <button type="submit" className="btn-primary labo-bouton-champ" disabled={fini}>Vérifier</button>
                </div>
                {!fini && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className="btn-ghost labo-petit" data-indice onClick={() => indice(l)} aria-expanded={e.indice}>💡 Indice</button>
                    {e.erreurs >= ERREURS_AVANT_SOLUTION && <button type="button" className="btn-ghost labo-petit" data-solution onClick={() => solution(l)}>Voir la solution</button>}
                  </div>
                )}
                {e.indice && !fini && (
                  <p className="mt-2 text-sm" data-indice-texte><strong>Formule :</strong> {l.formule}<span className="block labo-doux">Avec les chiffres : {l.chiffres}</span></p>
                )}
                <p id={`calc-msg-${l.id}`} role="status" className={`mt-2 text-sm ${e.ton === 'ok' ? 'labo-ok' : e.ton === 'ko' ? 'labo-ko' : ''}`} data-message>
                  {e.message ? <>{e.ton === 'ok' ? '✓ ' : e.ton === 'ko' ? '✗ ' : ''}{e.message}</> : ''}
                </p>
              </form>
            </li>
          )
        })}
      </ol>

      {tout && <Analyse stock={stock} />}

      <button type="button" className="btn-primary w-full" data-nouvelle-entreprise onClick={nouvelleEntreprise}>Nouvelle entreprise</button>
    </section>
  )
}

// Mini-commentaire : trois phrases justes à choisir parmi six, puis l'analyse modèle.
function Analyse({ stock }) {
  const { entreprise, generateur, donnees, gagner } = useLabo()
  const propositions = donnees.analyse.propositions
  const ordre = useMemo(() => melanger(propositions), [propositions, entreprise.seq])
  const vraies = propositions.filter((p) => generateur.conditions[p.cond](entreprise))
  const variables = generateur.variables(entreprise)
  const [choix, setChoix] = useState(stock.analyse.choix)
  const [valide, setValide] = useState(stock.analyse.valide)
  useEffect(() => { stock.analyse = { choix, valide } }, [choix, valide, stock])

  const bascule = (id) => { if (!valide) setChoix(choix.includes(id) ? choix.filter((c) => c !== id) : choix.length < vraies.length ? [...choix, id] : choix) }
  const trouvees = choix.filter((id) => vraies.some((p) => p.id === id)).length
  const valider = () => { setValide(true); if (trouvees === vraies.length) gagner(XP_ANALYSE, 'analyse juste') }
  const modele = donnees.analyse.modele

  return (
    <div className="card p-4 space-y-3" data-analyse data-no-translate lang="fr">
      <h3 className="font-display text-lg font-medium">Ton commentaire d’analyse</h3>
      <fieldset>
        <legend className="text-sm font-semibold">Choisis les {vraies.length} phrases qui décrivent la situation de {entreprise.nom} ({choix.length} sur {vraies.length})</legend>
        <ul className="mt-2 space-y-2">
          {ordre.map((p) => {
            const coche = choix.includes(p.id)
            const juste = valide && vraies.some((v) => v.id === p.id)
            return (
              <li key={p.id}>
                <label className={`labo-case ${valide && coche ? (juste ? 'labo-juste' : 'labo-faux') : ''}`}>
                  <input type="checkbox" checked={coche} disabled={valide || (!coche && choix.length >= vraies.length)} onChange={() => bascule(p.id)} data-phrase={p.id} />
                  <span>{remplir(p.texte, variables)}{valide && coche ? <strong>{juste ? ' ✓ Juste' : ' ✗ Ne correspond pas à cette entreprise'}</strong> : ''}{valide && !coche && juste ? <strong> (c’était une bonne phrase)</strong> : ''}</span>
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>
      {!valide && <button type="button" className="btn-primary w-full" data-valider-analyse disabled={choix.length !== vraies.length} onClick={valider}>Valider mon commentaire</button>}
      {valide && (
        <div className="space-y-2" data-analyse-modele>
          <p className="font-semibold" role="status">{trouvees} sur {vraies.length} phrases justes</p>
          <h4 className="font-semibold">{modele.titre}</h4>
          <p className="text-sm">{vraies.map((p) => remplir(p.texte, variables)).join(' ')} {remplir(modele.conclusions[generateur.cas(entreprise)], variables)}</p>
        </div>
      )}
    </div>
  )
}
