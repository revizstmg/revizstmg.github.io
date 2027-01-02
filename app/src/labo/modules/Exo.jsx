// Un exercice seul, quel que soit son type : sert à la séance mélangée et à la banque d'erreurs.
// `onFini(juste)` est appelé une fois, à la correction ; `onSuite` passe à l'exercice suivant. L'XP est donnée ici, sauf si `revue`.
import { useEffect, useRef, useState } from 'react'
import { useLabo } from '../contexte.js'
import { fmtNombre, lireNombre, melanger } from '../saisie.js'
import { ordreDesChoix } from '../tirage.js'
import { SEUIL_EXO, nombreSaisi, corrigerSaisie, estNumerique } from '../exercices.js'
import { BarreAction, Question, Retour, Touche } from './commun.jsx'
import { BoutonMoins } from '../../games/common.jsx'
import { CarteVF } from './VraiFaux.jsx'
import { Exercice } from './Classer.jsx'
import { ElementsFormule, corrigeFormule } from './PlusOuMoins.jsx'
import { T } from '../../localisation/phrase.js'
import { Txt } from './bidi.jsx'

const XP = { qcm: 10, vf: 3, saisie: 10, classer: 10, pm: 10, cas: 6 }

export default function Exo({ exo, revue, ...props }) {
  const { gagner } = useLabo()
  const xp = (juste, part = 1) => { if (!revue && juste) gagner(XP[exo.type] * part) }
  const Vue = { qcm: Qcm, vf: Vf, saisie: Saisie, classer: Classer, pm: Formule, cas: Cas }[exo.type]
  return <Vue item={exo.item} xp={xp} {...props} />
}

function Qcm({ item, xp, onFini, onSuite, libelleSuite }) {
  const [ordre] = useState(() => ordreDesChoix(item.choix.length))
  const [reponse, setReponse] = useState(null)
  const [indice, setIndice] = useState(false)
  return (
    <Question q={item} choix={ordre.map((k) => ({ texte: item.choix[k], bonne: k === item.bonne, k }))} reponse={reponse} indice={indice} onIndice={() => setIndice(true)}
      onRepondre={(k) => { if (reponse !== null) return; const juste = k === item.bonne; setReponse(k); xp(juste, indice ? 0.5 : 1); onFini(juste) }}
      onSuite={onSuite} libelleSuite={libelleSuite} attrQuestion={{ 'data-qcm-question': '' }} />
  )
}

function Vf({ item, xp, onFini, onSuite, libelleSuite }) {
  const [reponse, setReponse] = useState(null)
  return <CarteVF s={item} sansTete reponse={reponse} onRepondre={(v) => { if (reponse !== null) return; const juste = v === item.vrai; setReponse(v); xp(juste); onFini(juste) }} onSuite={onSuite} libelleSuite={libelleSuite} />
}

function Classer({ item, xp, onFini, onSuite, libelleSuite }) {
  return <Exercice exercice={item} revue sansTete suivant={onSuite} libelleSuite={libelleSuite} aVerifie={(sansFaute, part) => { const juste = part >= SEUIL_EXO; xp(juste, part); onFini(juste) }} />
}

function Formule({ item, xp, onFini, onSuite, libelleSuite }) {
  const [elements] = useState(() => melanger(item.elements))
  const [choix, setChoix] = useState({})
  const [verifie, setVerifie] = useState(false)
  const refSuite = useRef(null)
  useEffect(() => { if (verifie) refSuite.current?.focus() }, [verifie])
  const complet = elements.every((e) => choix[e.id])
  const verifier = () => { setVerifie(true); const part = elements.filter((e) => choix[e.id] === e.signe).length / elements.length; const juste = part >= SEUIL_EXO; xp(juste, part); onFini(juste) }
  return (
    <section className="space-y-3">
      <div className="card p-4">
        <p className="font-semibold"><Txt>{item.resultat}</Txt> = …</p>
        <ElementsFormule formule={item} elements={elements} choix={choix} setChoix={setChoix} verifie={verifie} />
        {verifie && <div className="mt-3 space-y-2" data-resultat-pm>{corrigeFormule(item, elements, choix)}</div>}
      </div>
      <BarreAction>
        {verifie ? <button type="button" className="btn-primary w-full" ref={refSuite} data-suite onClick={onSuite}>{libelleSuite}</button>
          : <button type="button" className="btn-primary w-full" data-verifier disabled={!complet} onClick={verifier}>Vérifier</button>}
      </BarreAction>
    </section>
  )
}

// Un cas : le contexte reste affiché, les questions se suivent ; réussi si au moins 3 réponses sur 4 sont justes.
function Cas({ item, xp, onFini, onSuite, libelleSuite }) {
  const [ordres] = useState(() => item.etapes.map((e) => ordreDesChoix(e.choix.length)))
  const [i, setI] = useState(0)
  const [reponse, setReponse] = useState(null)
  const [bons, setBons] = useState(0)
  const e = item.etapes[i]
  const nb = item.etapes.length
  const derniere = i + 1 === nb
  const repondre = (k) => {
    if (reponse !== null) return
    const juste = k === e.bonne
    const total = bons + (juste ? 1 : 0)
    setReponse(k); setBons(total); xp(juste)
    if (derniere) onFini(total / nb >= SEUIL_EXO)
  }
  return (
    <div className="space-y-3">
      <div className="card p-4"><p className="font-semibold"><Txt>{item.titre}</Txt></p><p className="mt-1 text-sm whitespace-pre-line" data-cas-contexte><Txt>{item.contexte}</Txt></p></div>
      <Question key={e.id} q={e} choix={ordres[i].map((k) => ({ texte: e.choix[k], bonne: k === e.bonne, k }))} reponse={reponse} onRepondre={repondre} avance={i > 0}
        onSuite={() => { if (derniere) onSuite(); else { setI(i + 1); setReponse(null) } }} libelleSuite={derniere ? libelleSuite : T('Question suivante')} attrQuestion={{ 'data-cas-question': '' }}
        enTete={<p className="text-sm font-semibold labo-doux" data-cas-etape>{`Question ${i + 1} sur ${nb}`}</p>} />
    </div>
  )
}

// Réponse à écrire : un nombre (lecture tolérante : espaces, €, virgule) ou un mot. Une saisie illisible n'est pas comptée fausse.
function Saisie({ item, xp, onFini, onSuite, libelleSuite }) {
  const { labo } = useLabo()
  const [valeur, setValeur] = useState('')
  const [indice, setIndice] = useState(false)
  const [message, setMessage] = useState('')
  const [statut, setStatut] = useState(null)
  const refSuite = useRef(null)
  const chiffre = estNumerique(item)
  useEffect(() => { if (statut) refSuite.current?.focus() }, [statut])
  const verifier = (ev) => {
    ev.preventDefault()
    if (statut) return
    if (!valeur.trim()) { setMessage(T('Écris ta réponse avant de vérifier.')); return }
    const n = chiffre ? nombreSaisi(item, valeur, (v) => lireNombre(v, { entier: Number.isInteger(item.reponse) })) : null
    if (chiffre && n === null) { setMessage(T('Écris seulement un nombre, par exemple 1 250 ou 12,5.')); return }
    if (n === 'unite') { setMessage(T('Vérifie l’unité : la réponse attendue est en {v0}.', item.unite)); return }
    const s = corrigerSaisie(item, valeur, n, { langue: /^(p1-)?lng-/.test(labo?.id || '') })
    setMessage(''); setStatut(s); xp(s !== 'faux', indice ? 0.5 : 1); onFini(s !== 'faux')
  }
  const attendu = chiffre ? `${fmtNombre(item.reponse, Number.isInteger(item.reponse) ? 0 : (String(item.reponse).split('.')[1] || '').length)}${item.unite ? ` ${item.unite}` : ''}` : item.accepte[0]
  const id = `saisie-${item.id}`
  return (
    <form className="space-y-3" onSubmit={verifier}>
      <div className="card p-4 space-y-3">
        <label htmlFor={id} className="block font-semibold leading-snug whitespace-pre-line" data-saisie-question><Txt>{item.question}</Txt></label>
        <div className={`labo-saisie ${statut ? (statut === 'faux' ? 'labo-faux' : 'labo-juste') : ''}`}>
          {chiffre && <BoutonMoins val={valeur} setVal={setValeur} disabled={!!statut} />}
          <input id={id} data-saisie value={valeur} onChange={(e) => setValeur(e.target.value)} readOnly={!!statut} inputMode={chiffre ? 'decimal' : 'text'} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-describedby={`${id}-msg`} />
          {chiffre && item.unite && <span>{item.unite}</span>}
        </div>
        <p id={`${id}-msg`} role="status" className="text-sm">{message}</p>
        {!statut && item.indice && (indice ? <p className="text-sm" data-indice-texte><Txt>{item.indice}</Txt></p> : <button type="button" className="btn-ghost" data-indice onClick={() => setIndice(true)}>💡 Indice</button>)}
        {statut && <div role="status"><p className="font-semibold" data-saisie-attendu>{statut === 'accent' ? 'Juste, mais attention à l’accent : ' : 'Réponse : '}<Txt>{attendu}</Txt></p><Retour juste={statut !== 'faux'} q={item} labo={labo} /></div>}
      </div>
      <BarreAction>
        {statut ? <button type="button" className="btn-primary w-full" ref={refSuite} data-suite onClick={onSuite}>{libelleSuite} <Touche>Entrée</Touche></button>
          : <button type="submit" className="btn-primary w-full" data-verifier>Vérifier <Touche>Entrée</Touche></button>}
      </BarreAction>
    </form>
  )
}
