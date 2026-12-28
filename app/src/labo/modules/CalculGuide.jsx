// Calcul guidé : des données générées (contexte), puis un calcul par ligne, dans l'ordre du cours, et un commentaire final facultatif.
// Générique : tout ce qui vient d'un générateur normalisé (calcul.js). Pour Gestion-Finance : l'entreprise, son compte de résultat.
import { Txt } from './bidi.jsx'
import { useEffect, useMemo, useState } from 'react'
import { useLabo } from '../contexte.js'
import { corrigerLigne, libelleUnite } from '../calcul.js'
import { T } from '../../localisation/phrase.js'
import { fmtEuro, fmtNombre, lireNombre, melanger, remplir } from '../saisie.js'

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
  const { entreprise, garderLeCalcul, nouvelleEntreprise, gagner, badge, resultat } = useLabo()
  const [saisies, setSaisies] = useState(stock.saisies)
  const [etats, setEtats] = useState(stock.etats) // id → { fini: 'juste' | 'solution', erreurs, indice, message, ton }
  useEffect(() => { stock.saisies = saisies; stock.etats = etats; garderLeCalcul?.() }, [saisies, etats, stock, garderLeCalcul])

  const lignes = entreprise.lignes
  const termines = lignes.filter((l) => etats[l.id]?.fini).length
  const tout = termines === lignes.length

  const maj = (id, patch) => setEtats((e) => ({ ...e, [id]: { erreurs: 0, indice: false, ...e[id], ...patch } }))

  const verifier = (l) => {
    const e = etats[l.id] || { erreurs: 0, indice: false }
    const brut = saisies[l.id] ?? ''
    const n = lireNombre(brut, { entier: l.entier })
    if (n === null) {
      maj(l.id, { message: brut.trim() ? T('Je ne comprends pas cette saisie : écris un nombre (espaces, virgule ou point acceptés).') : T('Écris ta réponse avant de vérifier.'), ton: 'info' })
      return
    }
    const r = corrigerLigne(l, n)
    if (r.statut === 'juste') {
      const xp = e.indice ? XP_AVEC_INDICE : XP_SANS_INDICE
      maj(l.id, { fini: 'juste', message: T('Juste ! {v0}', l.solution), ton: 'ok' })
      gagner(xp, e.indice ? T('avec indice') : T('sans indice'))
    } else {
      const erreurs = e.erreurs + 1
      const base = r.message || T('Ce n’est pas la bonne valeur. Vérifie ton calcul, ou touche « Indice ».')
      maj(l.id, { erreurs, message: erreurs >= ERREURS_AVANT_SOLUTION ? T('{v0} Tu peux voir la solution.', base) : base, ton: 'ko' })
    }
  }
  const indice = (l) => maj(l.id, { indice: true })
  const solution = (l) => maj(l.id, { fini: 'solution', message: T('Solution : {v0}', l.solution), ton: 'info' })

  // Entreprise bouclée : bonus d'XP, et badge si aucun indice ni solution n'a servi.
  useEffect(() => {
    if (!tout || stock.bouclee) return
    stock.bouclee = true
    resultat('calcul', (lignes.filter((l) => etats[l.id]?.fini === 'juste').length / lignes.length) * 100)
    // Tout afficher sans rien calculer ne rapporte rien ; sinon le bonus suit la part de lignes trouvées.
    const trouvees = lignes.filter((l) => etats[l.id]?.fini === 'juste').length
    if (trouvees) gagner(Math.max(1, Math.round((XP_ENTREPRISE * trouvees) / lignes.length)), T('entreprise bouclée'))
    if (lignes.every((l) => etats[l.id]?.fini === 'juste' && !etats[l.id]?.indice)) badge('entreprise-sans-indice')
  }, [tout]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="space-y-3" aria-labelledby="calcul-titre">
      <div className="card p-4">
        <h2 id="calcul-titre" className="font-display text-xl font-medium">Calcul guidé</h2>
        {entreprise.nom
          ? <p className="mt-1 text-sm" data-entreprise><strong><Txt>{entreprise.nom}</Txt></strong>{`, entreprise fictive : ${entreprise.activite}. Calcule chaque ligne dans l’ordre. Montants en euros, taux en pourcentage à 0,1 point près.`}</p>
          : <p className="mt-1 text-sm" data-entreprise><strong><Txt>{entreprise.titre}</Txt></strong>{entreprise.consigne ? <> <Txt>{entreprise.consigne}</Txt></> : ' Calcule chaque ligne dans l’ordre.'}</p>}
        <p className="mt-2 text-sm font-semibold" data-calcul-avancement>{`${termines} calcul${termines > 1 ? 's' : ''} terminé${termines > 1 ? 's' : ''} sur ${lignes.length}`}</p>
      </div>

      {entreprise.compte ? (
      <details className="card p-4" open data-compte>
        <summary className="labo-resume">{`Compte de résultat de ${entreprise.nom}`}</summary>
        <div className="mt-3 space-y-4">
          {entreprise.compte.map((s) => (
            <table key={s.id} className="labo-table">
              <caption><Txt>{s.titre}</Txt></caption>
              <tbody>
                {s.lignes.length ? s.lignes.map((l) => (
                  <tr key={l.id}><th scope="row"><Txt>{l.label}</Txt></th><td>{fmtEuro(l.montant)}</td></tr>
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
      ) : entreprise.contexte?.length > 0 && (
        <details className="card p-4" open data-contexte>
          <summary className="labo-resume">Les données</summary>
          <table className="labo-table mt-3">
            <caption className="sr-only">Données de l’énoncé</caption>
            <tbody>
              {entreprise.contexte.map((c) => (
                <tr key={c.libelle}><th scope="row"><Txt>{c.libelle}</Txt></th><td>{typeof c.valeur === 'number' ? (c.unite === '€' ? fmtEuro(c.valeur) : `${fmtNombre(c.valeur, Number.isInteger(c.valeur) ? 0 : 2)}${c.unite ? ` ${c.unite}` : ''}`) : `${c.valeur}${c.unite ? ` ${c.unite}` : ''}`}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      )}

      <ol className="space-y-3" data-lignes>
        {lignes.map((l, k) => {
          const e = etats[l.id] || { erreurs: 0, indice: false }
          const fini = !!e.fini
          return (
            <li key={l.id} className="card p-4" data-ligne={l.id}>
              <form onSubmit={(ev) => { ev.preventDefault(); if (!fini) verifier(l) }}>
                <label htmlFor={`calc-${l.id}`} className="block font-semibold">{k + 1}. <Txt>{l.libelle}</Txt><span className="font-normal labo-doux">{libelleUnite(l.unite)}</span></label>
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
                  <p className="mt-2 text-sm" data-indice-texte><strong>Formule :</strong> {l.formule}{l.chiffres && <span className="block labo-doux">{`Avec les chiffres : ${l.chiffres}`}</span>}</p>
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

      <button type="button" className="btn-primary w-full" data-nouvelle-entreprise onClick={nouvelleEntreprise}>{entreprise.nom ? 'Nouvelle entreprise' : 'Nouvelles données'}</button>
    </section>
  )
}

// Commentaire final : on choisit les phrases justes parmi les propositions, puis on lit l'analyse modèle.
// Deux sources : `entreprise.analyse` (le générateur dit lui-même quelles phrases sont justes), ou, pour Gestion-Finance,
// le JSON du Labo (donnees.analyse) et les conditions du générateur.
function analyseDe(entreprise, generateur, donnees) {
  if (entreprise.analyse) {
    const a = entreprise.analyse
    return { consigne: a.consigne, propositions: a.propositions.map((p) => ({ id: p.id, texte: p.texte, vraie: !!p.vraie })), modele: { titre: a.modele.titre, texte: a.modele.texte } }
  }
  if (!donnees?.analyse || !generateur?.conditions) return null
  const variables = generateur.variables(entreprise)
  return {
    propositions: donnees.analyse.propositions.map((p) => ({ id: p.id, texte: remplir(p.texte, variables), vraie: !!generateur.conditions[p.cond](entreprise) })),
    modele: { titre: donnees.analyse.modele.titre, suite: remplir(donnees.analyse.modele.conclusions[generateur.cas(entreprise)], variables) },
  }
}

function Analyse({ stock }) {
  const { entreprise, generateur, donnees, gagner } = useLabo()
  const analyse = useMemo(() => analyseDe(entreprise, generateur, donnees), [entreprise, generateur, donnees])
  const propositions = analyse?.propositions || []
  const ordre = useMemo(() => melanger(propositions), [propositions, entreprise.seq])
  const vraies = propositions.filter((p) => p.vraie)
  const [choix, setChoix] = useState(stock.analyse.choix)
  const [valide, setValide] = useState(stock.analyse.valide)
  useEffect(() => { stock.analyse = { choix, valide } }, [choix, valide, stock])
  if (!analyse) return null

  const bascule = (id) => { if (!valide) setChoix(choix.includes(id) ? choix.filter((c) => c !== id) : choix.length < vraies.length ? [...choix, id] : choix) }
  const trouvees = choix.filter((id) => vraies.some((p) => p.id === id)).length
  const valider = () => { setValide(true); if (trouvees === vraies.length) gagner(XP_ANALYSE, T('analyse juste')) }
  const sujet = entreprise.nom || T('cette situation')

  return (
    <div className="card p-4 space-y-3" data-analyse>
      <h3 className="font-display text-lg font-medium">Ton commentaire d’analyse</h3>
      <fieldset>
        <legend className="text-sm font-semibold">{analyse.consigne || `Choisis les ${vraies.length} phrases qui décrivent la situation de ${sujet}`}{` (${choix.length} sur ${vraies.length})`}</legend>
        <ul className="mt-2 space-y-2">
          {ordre.map((p) => {
            const coche = choix.includes(p.id)
            const juste = valide && p.vraie
            return (
              <li key={p.id}>
                <label className={`labo-case ${valide && coche ? (juste ? 'labo-juste' : 'labo-faux') : ''}`}>
                  <input type="checkbox" checked={coche} disabled={valide || (!coche && choix.length >= vraies.length)} onChange={() => bascule(p.id)} data-phrase={p.id} />
                  <span><Txt>{p.texte}</Txt>{valide && coche ? <strong>{juste ? ' ✓ Juste' : ' ✗ Ne correspond pas à cette situation'}</strong> : ''}{valide && !coche && juste ? <strong> (c’était une bonne phrase)</strong> : ''}</span>
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>
      {!valide && <button type="button" className="btn-primary w-full" data-valider-analyse disabled={choix.length !== vraies.length} onClick={valider}>Valider mon commentaire</button>}
      {valide && (
        <div className="space-y-2" data-analyse-modele>
          <p className="font-semibold" role="status">{`${trouvees} sur ${vraies.length} phrases justes`}</p>
          <h4 className="font-semibold"><Txt>{analyse.modele.titre}</Txt></h4>
          <p className="text-sm">{analyse.modele.texte || `${vraies.map((p) => p.texte).join(' ')} ${analyse.modele.suite}`}</p>
        </div>
      )}
    </div>
  )
}
