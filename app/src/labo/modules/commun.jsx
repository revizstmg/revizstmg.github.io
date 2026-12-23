// Briques communes aux modules du Labo : raccourcis clavier, barre d'action collée en bas, astuce de première visite,
// retour après réponse (explication + lien vers le cours), question à choix, choix du nombre de questions, fin de partie.
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { ONGLETS, adresseCours } from '../index.js'
import { nomDuModule, prochaineEtape } from '../progression.js'
import { taillesProposees } from '../tirage.js'
import { Txt } from './bidi.jsx'

// Raccourcis clavier : { '1': fn, Enter: fn, Espace: fn, ArrowLeft: fn, v: fn … }. Le gestionnaire renvoie false pour laisser
// la touche faire son travail habituel. Entrée et Espace sur un bouton ou un lien : le clic natif s'en charge, pas de doublon.
export function useRaccourcis(touches, actif = true) {
  const ref = useRef(touches)
  ref.current = touches
  useEffect(() => {
    if (!actif) return undefined
    const surTouche = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target
      const tag = t?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return
      if (t?.closest?.('[role="tablist"]')) return
      const cle = e.key === ' ' ? 'Espace' : e.key.length === 1 ? e.key.toLowerCase() : e.key
      const h = ref.current[cle]
      if (!h) return
      if ((cle === 'Enter' || cle === 'Espace') && (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY')) return
      if (h(e) !== false) e.preventDefault()
    }
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [actif])
}

// Barre d'action collée en bas de l'écran (au-dessus de la barre de navigation du site).
export function BarreAction({ children }) {
  return <div className="labo-barre-action" data-barre-action>{children}</div>
}

// Touche de raccourci affichée près d'un bouton (visible seulement avec un clavier).
export const Touche = ({ children }) => <kbd className="labo-touche" aria-hidden>{children}</kbd>

// Vrai sur un appareil avec souris (donc clavier) : les astuces de touches n'ont pas de sens au téléphone.
export const AVEC_CLAVIER = typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches

// Astuce de première visite : une phrase courte, fermable, mémorisée par compte.
export function Astuce({ cle, children }) {
  const { astuces } = useLabo()
  if (astuces.vue(cle)) return null
  return (
    <div className="labo-astuce" role="note" data-labo-astuce={cle} data-no-translate lang="fr">
      <p className="min-w-0 flex-1 text-sm">{children}</p>
      <button type="button" className="btn-ghost labo-petit" onClick={() => astuces.voir(cle)}>Compris</button>
    </div>
  )
}

// Explication après une réponse : celle de la réponse choisie si l'item porte `retours`, sinon l'explication générale ;
// et le lien « Revoir dans le cours » quand l'item a une section. `choisi` : index d'origine du choix touché.
export function texteRetour(q, juste, choisi) {
  const propre = !juste && Array.isArray(q.retours) && typeof q.retours[choisi] === 'string' ? q.retours[choisi].trim() : ''
  return propre || q.explication || ''
}
export function Retour({ juste, q, choisi, labo, titre }) {
  const lien = q.section != null && labo
  return (
    <div className="space-y-2" data-explication data-no-translate lang="fr">
      <p className="text-sm"><strong>{titre || (juste ? 'Bien joué. ' : 'Pas tout à fait. ')}</strong><Txt>{texteRetour(q, juste, choisi)}</Txt></p>
      {lien && <Link className="lien-retour labo-lien" data-revoir-cours to={adresseCours(labo, q.section)}>Revoir dans le cours</Link>}
    </div>
  )
}

// Question à choix unique (QCM, étape d'un cas) : choix numérotés (touches 1 à 4), indice facultatif, retour, barre « Suivant ».
// `choix` : [{ texte, bonne, k }] dans l'ordre d'affichage (k = index d'origine). Le parent garde l'état (réponse, indice).
export function Question({ q, choix, reponse, indice, onRepondre, onIndice, onSuite, libelleSuite, avance = false, attrQuestion, enTete, xpIndice }) {
  const { labo } = useLabo()
  const refTitre = useRef(null)
  const refSuite = useRef(null)
  const repondu = reponse !== null && reponse !== undefined
  const touche = choix.find((c) => c.k === reponse)

  useEffect(() => { if (avance) refTitre.current?.focus() }, [avance])
  useEffect(() => { if (repondu) refSuite.current?.focus() }, [repondu])
  const raccourcis = {}
  choix.forEach((c, pos) => { raccourcis[String(pos + 1)] = () => { if (repondu) return false; onRepondre(c.k) } })
  raccourcis.Enter = () => { if (!repondu) return false; onSuite() }
  raccourcis.Espace = raccourcis.Enter
  useRaccourcis(raccourcis)

  return (
    <section className="space-y-3" data-no-translate lang="fr">
      {enTete}
      <div className="card p-4 space-y-3">
        <p className="font-semibold leading-snug whitespace-pre-line" ref={refTitre} tabIndex={-1} {...attrQuestion}><Txt>{q.question}</Txt></p>
        <ul className="space-y-2">
          {choix.map((c, pos) => {
            const choisi = reponse === c.k
            const classe = !repondu ? '' : c.bonne ? 'labo-juste' : choisi ? 'labo-faux' : ''
            return (
              <li key={c.k}>
                <button type="button" className={`labo-reponse ${classe}`} data-choix={c.bonne ? 'bonne' : 'mauvaise'} disabled={repondu} onClick={() => onRepondre(c.k)}>
                  <span className="labo-reponse-ligne"><Touche>{pos + 1}</Touche><span><Txt>{c.texte}</Txt></span></span>
                  {repondu && (c.bonne || choisi) && <span className="labo-pm-etat">{c.bonne ? '✓ Bonne réponse' : '✗ Ta réponse'}</span>}
                </button>
              </li>
            )
          })}
        </ul>
        {!repondu && q.indice && onIndice && (
          <div>
            <button type="button" className="btn-ghost" data-indice aria-expanded={indice} onClick={onIndice} disabled={indice}>💡 Indice{xpIndice ? ` (${xpIndice})` : ''}</button>
            {indice && <p className="mt-2 text-sm" role="status" data-indice-texte><Txt>{q.indice}</Txt></p>}
          </div>
        )}
        <div role="status" aria-live="polite">
          {repondu && touche && <Retour juste={touche.bonne} q={q} choisi={reponse} labo={labo} />}
        </div>
      </div>
      {repondu && (
        <BarreAction>
          <button type="button" className="btn-primary w-full" ref={refSuite} data-suite onClick={onSuite}>{libelleSuite} <Touche>Entrée</Touche></button>
        </BarreAction>
      )}
    </section>
  )
}

// Choix du nombre de questions avant de commencer : 10, 20 (s'il y en a plus) ou toutes.
export function ChoixNombre({ total, onChoix, titre = 'Combien de questions ?' }) {
  const { nombres } = taillesProposees(total)
  return (
    <div className="space-y-2" data-choix-nombre data-no-translate lang="fr">
      <p className="font-semibold">{titre}</p>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${nombres.length + 1}, minmax(0, 1fr))` }}>
        {nombres.map((n) => <button key={n} type="button" className="btn-ghost labo-gros-choix" data-nb={n} onClick={() => onChoix(n)}>{n}</button>)}
        <button type="button" className="btn-primary labo-gros-choix" data-nb="toutes" onClick={() => onChoix(total)}>{nombres.length ? `Toutes (${total})` : `Commencer (${total})`}</button>
      </div>
    </div>
  )
}

// Fin de partie : la prochaine étape proposée, rejouer, retour au parcours, erreurs à revoir. Jamais de cul-de-sac.
export function Suite({ module, rejouer, libelleRejouer = 'Rejouer', sansErreurs = false, attrRejouer, focus = true }) {
  const { etapes, aller, nbErreurs } = useLabo()
  const refPrincipal = useRef(null)
  const prochaine = prochaineEtape(etapes, module)
  const ailleurs = prochaine && prochaine.module !== module ? prochaine : null
  useEffect(() => { if (focus) refPrincipal.current?.focus({ preventScroll: true }) }, [focus])
  const nomProchaine = ailleurs ? nomDuModule(ailleurs.module) : ''
  const principal = ailleurs
    ? <button type="button" className="btn-primary w-full" ref={refPrincipal} data-prochaine-etape={ailleurs.module} data-no-translate lang="fr" onClick={() => aller(ailleurs.module)}>Suite : {nomProchaine}</button>
    : rejouer
      ? <button type="button" className="btn-primary w-full" ref={refPrincipal} data-rejouer onClick={rejouer} {...attrRejouer} data-no-translate lang="fr">{libelleRejouer}</button>
      : <button type="button" className="btn-primary w-full" ref={refPrincipal} data-vers-parcours data-no-translate lang="fr" onClick={() => aller('parcours')}>Parcours</button>
  return (
    <div className="space-y-2" data-suite-partie data-no-translate lang="fr">
      {principal}
      <div className={`grid gap-2 ${ailleurs && rejouer ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {ailleurs && rejouer && <button type="button" className="btn-ghost" data-rejouer onClick={rejouer} {...attrRejouer}>{libelleRejouer}</button>}
        {(ailleurs || rejouer) && <button type="button" className="btn-ghost" data-vers-parcours onClick={() => aller('parcours')}>Parcours</button>}
      </div>
      {!sansErreurs && nbErreurs > 0 && <button type="button" className="btn-ghost w-full" data-vers-erreurs onClick={() => aller('erreurs')}>🔁 Revoir mes erreurs ({nbErreurs})</button>}
    </div>
  )
}

export const ongletDuModule = (module) => ONGLETS.find((o) => o.module === module)?.id || module
