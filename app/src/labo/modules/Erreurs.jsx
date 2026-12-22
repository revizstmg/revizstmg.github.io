// Banque « À revoir » : rejoue uniquement les items ratés du Labo (QCM, vrai/faux, flashcards, classer), avec une répétition
// espacée simple : un item juste deux fois de suite sort de la banque ; un item raté revient en fin de file (3 passages au plus par séance).
import { useRef, useState } from 'react'
import { useLabo } from '../contexte.js'
import { SORTIE_BANQUE } from '../suivi.js'
import { ordreDesChoix } from '../tirage.js'
import { Astuce, BarreAction, Question, Suite, Touche, useRaccourcis } from './commun.jsx'
import Exo from './Exo.jsx'
import { TYPES_EXO, cleExo } from '../exercices.js'
import { CarteVF } from './VraiFaux.jsx'
import { Exercice } from './Classer.jsx'
import { Lecteur } from './Lecture.jsx'
import { evaluer, planDuTexte, trouverQuestion } from '../lecture.js'
import CarteQuestion from '../epreuve/Question.jsx'
import { Riche } from '../epreuve/Riche.jsx'
import { epreuveDeVersion } from '../epreuve/epreuve.js'
import { corrigerQuestion } from '../epreuve/corriger.js'

const PASSAGES = 3
const NOMS = { qcm: 'QCM', vf: 'Vrai/Faux', flash: 'Flashcard', classer: 'Classer', lecture: 'Lecture', epreuve: 'Épreuve', saisie: 'Réponse à écrire', cas: 'Cas', pm: '+ ou −' }

const construire = (erreurs) => erreurs.map((e) => ({ type: e.m, id: e.id, suite: e.suite, essais: 0 }))

export default function Erreurs() {
  const { erreurs, nbErreurs, donnees, noter, epreuves, labo, exos } = useLabo()
  const [file, setFile] = useState(() => construire(erreurs))
  const [bilan, setBilan] = useState({ vus: 0, sortis: 0 })
  const [seance, setSeance] = useState(0)
  const resultat = useRef(null) // résultat de l'item en cours, appliqué à « Suivant »
  const courant = file[0]

  const repondu = (juste) => {
    noter(courant.type, courant.id, juste)
    resultat.current = { juste, suite: juste ? courant.suite + 1 : 0 }
  }
  const suivant = () => {
    const r = resultat.current || { juste: false, suite: courant.suite }
    resultat.current = null
    const sorti = r.juste && r.suite >= SORTIE_BANQUE
    const reste = file.slice(1)
    if (!sorti && courant.essais + 1 < PASSAGES) reste.push({ ...courant, suite: r.suite, essais: courant.essais + 1 })
    setBilan((b) => ({ vus: b.vus + 1, sortis: b.sortis + (sorti ? 1 : 0) }))
    setFile(reste)
  }
  const recommencer = () => { setBilan({ vus: 0, sortis: 0 }); setFile(construire(erreurs)); setSeance((s) => s + 1) }

  if (!courant) {
    return (
      <section className="card p-4 space-y-3" data-no-translate lang="fr" data-erreurs-fin>
        <h2 className="font-display text-xl font-medium">À revoir</h2>
        <p className="text-lg font-semibold" role="status">{bilan.vus === 0 ? 'Rien à revoir.' : bilan.sortis > 0 ? `${bilan.sortis} erreur${bilan.sortis > 1 ? 's' : ''} réglée${bilan.sortis > 1 ? 's' : ''}.` : 'Séance terminée.'}</p>
        {nbErreurs > 0 && <p className="text-sm">Il en reste {nbErreurs}.</p>}
        <Suite module="erreurs" sansErreurs rejouer={nbErreurs > 0 ? recommencer : undefined} libelleRejouer={`Revoir (${nbErreurs})`} />
      </section>
    )
  }

  const compteur = (
    <p className="mt-1 text-sm labo-doux" data-erreurs-compteur data-no-translate lang="fr">{NOMS[courant.type]} · il en reste {nbErreurs}</p>
  )
  const cle = `${seance}-${bilan.vus}-${courant.type}-${courant.id}`
  return (
    <div className="space-y-3" data-erreurs data-no-translate lang="fr">
      <Astuce cle="erreurs">Juste deux fois de suite : l’erreur sort de la liste.</Astuce>
      {courant.type === 'qcm' && <RevueQcm key={cle} q={donnees.qcm.find((x) => x.id === courant.id)} compteur={compteur} repondu={repondu} suivant={suivant} />}
      {courant.type === 'vf' && <RevueVF key={cle} s={donnees.vraiFaux.find((x) => x.id === courant.id)} compteur={compteur} repondu={repondu} suivant={suivant} />}
      {courant.type === 'flash' && <RevueFlash key={cle} carte={donnees.flashcards.find((x) => x.id === courant.id)} compteur={compteur} repondu={repondu} suivant={suivant} />}
      {courant.type === 'lecture' && <RevueLecture key={cle} item={trouverQuestion(donnees, courant.id)} compteur={compteur} repondu={repondu} suivant={suivant} />}
      {courant.type === 'epreuve' && <RevueEpreuve key={cle} item={courant.id} epreuves={epreuves} labo={labo} compteur={compteur} repondu={repondu} suivant={suivant} />}
      {['saisie', 'cas', 'pm'].includes(courant.type) && <div key={cle} className="space-y-3"><Entete compteur={compteur} /><p className="labo-consigne">{TYPES_EXO[courant.type].consigne}</p><Exo revue exo={exos.find((e) => e.cle === cleExo(courant.type, courant.id))} onFini={repondu} onSuite={suivant} libelleSuite="Suivant" /></div>}
      {courant.type === 'classer' && (() => { const k = donnees.classer.findIndex((x) => x.id === courant.id); return <Exercice key={cle} exercice={donnees.classer[k]} numero={k} total={donnees.classer.length} revue suivant={suivant} aVerifie={repondu} /> })()}
    </div>
  )
}

function Entete({ compteur }) {
  return (
    <div className="card p-4" data-no-translate lang="fr">
      <h2 className="font-display text-xl font-medium">À revoir</h2>
      {compteur}
    </div>
  )
}

function RevueQcm({ q, compteur, repondu, suivant }) {
  const [ordre] = useState(() => ordreDesChoix(q.choix.length))
  const [reponse, setReponse] = useState(null)
  const choix = ordre.map((k) => ({ texte: q.choix[k], bonne: k === q.bonne, k }))
  return (
    <Question
      q={q}
      choix={choix}
      reponse={reponse}
      onRepondre={(k) => { if (reponse !== null) return; setReponse(k); repondu(k === q.bonne) }}
      onSuite={suivant}
      libelleSuite="Suivant"
      attrQuestion={{ 'data-qcm-question': '' }}
      enTete={<Entete compteur={compteur} />}
    />
  )
}

function RevueVF({ s, compteur, repondu, suivant }) {
  const [reponse, setReponse] = useState(null)
  return <CarteVF s={s} reponse={reponse} onRepondre={(v) => { if (reponse !== null) return; setReponse(v); repondu(v === s.vrai) }} onSuite={suivant} libelleSuite="Suivant" compteur={compteur} />
}

function RevueFlash({ carte, compteur, repondu, suivant }) {
  const [verso, setVerso] = useState(false)
  const [vu, setVu] = useState(false)
  const [fait, setFait] = useState(false)
  const retourner = () => { setVerso(!verso); setVu(true) }
  const juger = (sue) => { if (fait) return; setFait(true); repondu(sue); suivant() }
  useRaccourcis({
    Espace: () => retourner(),
    ArrowRight: () => { if (!vu) return false; juger(true) },
    ArrowLeft: () => { if (!vu) return false; juger(false) },
  })
  return (
    <section className="space-y-3" data-no-translate lang="fr">
      <Entete compteur={compteur} />
      <button type="button" className="labo-carte" data-flash-carte onClick={retourner} aria-label={verso ? 'Réponse affichée. Touche pour revenir à la question.' : 'Question affichée. Touche pour retourner la carte.'}>
        <span key={verso} className="labo-carte-face">
          <span className="labo-kicker">{verso ? 'Réponse' : 'Question'}</span>
          <span className="labo-carte-texte">{verso ? carte.verso : carte.recto}</span>
        </span>
      </button>
      <BarreAction>
        {vu ? (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn-ghost" data-flash-sais-pas onClick={() => juger(false)}><Touche>←</Touche> Je ne savais pas</button>
            <button type="button" className="btn-primary" data-flash-sais onClick={() => juger(true)}>Je savais <Touche>→</Touche></button>
          </div>
        ) : (
          <button type="button" className="btn-primary w-full" data-flash-retourner onClick={retourner}>Retourner la carte <Touche>Espace</Touche></button>
        )}
      </BarreAction>
    </section>
  )
}

// Une question de lecture à revoir : le texte reste à côté, comme dans la partie.
function RevueLecture({ item, compteur, repondu, suivant }) {
  const [plan] = useState(() => planDuTexte(item.texte)[item.rang])
  const [rep, setRep] = useState(null)
  const surReponse = (r) => {
    const avant = evaluer(item.texte, item.question, rep)
    const apres = evaluer(item.texte, item.question, r)
    setRep(r)
    if (!avant.fini && apres.fini) repondu(apres.juste)
  }
  return <Lecteur texte={item.texte} q={item.question} qi={item.rang} planQ={plan} rep={rep} onRep={surReponse} onSuite={suivant} libelleSuite="Suivant" entete={<Entete compteur={compteur} />} />
}

// Une question d'épreuve à revoir : la même carte qu'en mode guidé (indice, vérifier, correction tout de suite).
function RevueEpreuve({ item, epreuves, labo, compteur, repondu, suivant }) {
  const [vid, cle] = String(item).split('|')
  const ep = epreuveDeVersion(epreuves, vid)
  const ex = ep.exercices.find((x) => x.questions.some((q) => `${x.id}.${q.id}` === cle))
  const q = ex.questions.find((x) => `${ex.id}.${x.id}` === cle)
  const [valeur, setValeur] = useState(undefined)
  const [verifie, setVerifie] = useState(false)
  const [indice, setIndice] = useState(false)
  const res = verifie ? corrigerQuestion(q, valeur) : null
  const verifier = () => { if (verifie) return; setVerifie(true); repondu(corrigerQuestion(q, valeur).statut === 'juste') }
  return (
    <div className="space-y-3" data-no-translate lang="fr">
      <Entete compteur={compteur} />
      <div className="ep-enonce"><p className="ep-riche"><strong>{ex.titre}</strong></p><Riche texte={ex.enonce} /></div>
      <CarteQuestion idQ={`r-${cle.replace('.', '-')}`} q={q} ex={ex} numero={ex.questions.indexOf(q) + 1} mode="guide" valeur={valeur} onChange={setValeur} labo={labo} graine={vid} verifie={verifie} res={res} onVerifier={verifier} indice={indice} onIndice={() => setIndice((i) => !i)} />
      {verifie && <BarreAction><button type="button" className="btn-primary w-full" onClick={suivant} data-erreurs-suivant>Suivant</button></BarreAction>}
    </div>
  )
}
