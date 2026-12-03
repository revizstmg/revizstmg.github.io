import './JeuMaths.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStoreOptional } from '../store.jsx'
import { CHAPITRES, partieDe } from '../data/jeuChapitres.js'
import { serie, OBJECTIF_NOTION, primeNotion, cleNotion, questionNotion } from '../data/jeuModeles.js'
import { AvatarSvg, BoutiqueSvg, CourbeCaisse, Visuel, Confettis } from './JeuIllustrations.jsx'
import { createPortal } from 'react-dom'
import { EPISODES, indexEpisode, episodesPour } from '../data/jeuHistoire.js'
import { subjectsForTrack } from '../data/tracks.js'
import { getChapter } from '../data/index.js'
import { JEUX, PERSOS, NIVEAUX, PALIER, CAISSE_DEPART, niveauDe, chargerJeu, sauverJeu, evalExpr, reponseJuste } from '../data/jeuMaths.js'

// Jeu de maths : une entreprise qui grandit, des personnages, un seul geste par scène.
// Le cours n'apparaît que comme fiche d'aide (ampoule) pendant le jeu, puis comme fiche de révision à la fin.
// Tout est en français (cours de maths) : data-no-translate.

const nb = (n, d = 2) => (Number.isFinite(n) ? n.toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/-/g, '−') : '—')
const euros = (n) => `${Math.round(n).toLocaleString('fr-FR')} €`

function Gras({ texte, nom }) {
  const t = String(texte).replace(/\{nom\}/g, nom || 'ta boutique')
  return t.split(/(\*\*[^*]+\*\*)/g).map((m, i) => (m.startsWith('**') ? <b key={i}>{m.slice(2, -2)}</b> : <span key={i}>{m}</span>))
}

function Entete({ jeu, titre, progression, onAide }) {
  const niveau = niveauDe(jeu.gagne)
  const reste = niveau >= NIVEAUX.length - 1 ? 1 : (jeu.gagne % PALIER) / PALIER
  return (
    <header data-no-translate lang="fr" className="jm-entete">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-extrabold leading-tight">🏪 {jeu.nom || 'Ta boutique'}</p>
        <p className="truncate text-xs font-semibold opacity-90">Niveau {niveau + 1} · {NIVEAUX[niveau]}</p>
        <div className="jm-niveau" role="progressbar" aria-label="Progression vers le niveau suivant" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(reste * 100)}><span style={{ width: `${reste * 100}%` }} /></div>
      </div>
      <p key={jeu.caisse} className="jm-caisse" aria-label={`Caisse : ${euros(jeu.caisse)}`}>💰 {euros(jeu.caisse)}</p>
      {onAide && <button type="button" onClick={onAide} className="jm-aide-bouton" aria-label="Ouvrir la fiche d’aide">💡</button>}
      {progression !== undefined && <div className="jm-progression" role="progressbar" aria-label={titre} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progression * 100)}><span style={{ width: `${progression * 100}%` }} /></div>}
    </header>
  )
}

function Perso({ id }) {
  const p = PERSOS[id]
  if (!p) return null
  return (
    <div data-no-translate lang="fr" className="flex items-center gap-3">
      <span className="jm-avatar" style={{ background: `${p.couleur}22` }} aria-hidden><AvatarSvg id={id} taille={54} /></span>
      <p className="text-sm font-bold leading-tight">{p.nom}<span className="block text-xs font-medium opacity-80">{p.role}</span></p>
    </div>
  )
}

function FicheAide({ fiche, mis, onFermer }) {
  useEffect(() => {
    const f = (e) => { if (e.key === 'Escape') onFermer() }
    document.addEventListener('keydown', f)
    return () => document.removeEventListener('keydown', f)
  }, [onFermer])
  // Rendue dans <body> : un ancêtre animé (transform) ferait « flotter » le tiroir au milieu de la page au lieu de le coller à l'écran.
  return createPortal(
    <div data-no-translate lang="fr" className="jm-tiroir" role="dialog" aria-modal="true" aria-label="Fiche d’aide">
      <div className="jm-tiroir-fond" onClick={onFermer} />
      <div className="jm-tiroir-corps">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">💡 Fiche d’aide</h2>
          <button type="button" onClick={onFermer} className="jm-bouton-secondaire" autoFocus>Fermer</button>
        </div>
        <ul className="mt-3 space-y-3">
          {fiche.metier && (
            <li className="rounded-2xl border-2 border-teal-600 bg-teal-50 p-3 dark:bg-teal-950/30">
              <p className="font-bold">💼 Le métier du chapitre</p>
              {fiche.metier.map((l, i) => <p key={i} className="mt-1 text-sm leading-relaxed"><Gras texte={l} /></p>)}
            </li>
          )}
          {fiche.aide.map((a) => (
            <li key={a.id} className={`rounded-2xl border-2 p-3 ${a.id === mis ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30' : 'border-slate-300 dark:border-slate-600'}`}>
              <p className="font-bold">{a.id === mis ? '👉 ' : ''}{a.titre}</p>
              {a.lignes.map((l, i) => <p key={i} className="mt-1 text-sm leading-relaxed"><Gras texte={l} /></p>)}
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  )
}

function Scene({ scene, nom, onFini, onGain, onAide, deja: dejaProp = false, sansArgent = false, sobre = false, compteNotion = false }) {
  const [deja] = useState(dejaProp) // gain déjà encaissé à une partie précédente : on ne le paie qu'une fois
  const plus = (n) => (sansArgent ? '' : deja ? ' (déjà encaissé)' : n > 0 ? ` +${euros(n)}` : '')
  const [choisi, setChoisi] = useState(null)
  const [saisie, setSaisie] = useState('')
  const [essai, setEssai] = useState(0)
  const [resultat, setResultat] = useState(null) // 'bon' | 'faux' | 'revele'
  const [curseur, setCurseur] = useState(scene.type === 'curseur' ? (scene.depart ?? scene.min) : 0)
  const titre = useRef(null)
  useEffect(() => { titre.current?.focus() }, [])
  const valeur = scene.type === 'saisie' ? evalExpr(saisie) : null

  if (scene.type === 'dialogue') {
    return (
      <>
      {scene.visuel && <div data-no-translate lang="fr" className="jm-scene"><Visuel v={scene.visuel} /></div>}
      <button type="button" data-no-translate lang="fr" onClick={() => onFini(0)} className="jm-scene jm-dialogue" ref={titre}>
        <Perso id={scene.perso} />
        <span className="jm-bulle"><Gras texte={scene.texte} nom={nom} /></span>
        <span className="jm-suite">Touche pour continuer ▸</span>
      </button>
      </>
    )
  }

  if (scene.type === 'choix') {
    const fini = choisi !== null
    const bonne = scene.cartes.findIndex((c) => c.ok)
    return (
      <div data-no-translate lang="fr" className="jm-scene">
        {!sobre && <Perso id={scene.perso} />}
        <p ref={titre} tabIndex={-1} className="jm-question">{scene.question}</p>
        <Visuel v={scene.visuel} />
        <div className="jm-cartes" role="group" aria-label="Réponses">
          {scene.cartes.map((c, i) => (
            <button key={i} type="button" disabled={fini} onClick={() => { setChoisi(i); if (c.ok) onGain(scene.gain) }}
              className={`jm-carte ${fini ? (i === bonne ? 'jm-bon' : i === choisi ? 'jm-faux' : 'jm-fade') : ''}`}>{c.t}</button>
          ))}
        </div>
        {fini && (
          <div role="status" className="jm-retour">
            {choisi === bonne && <Confettis />}
            <p><b>{choisi === bonne ? `Bien joué !${plus(scene.gain)}` : 'Pas tout à fait.'}</b></p>
            {choisi !== bonne && compteNotion && scene.aide && <p className="mt-1">Cette réponse ne compte pas pour la notion : il faut juste du premier coup.</p>}
            <p className="mt-1"><Gras texte={scene.cartes[choisi].retour} /></p>
            {choisi !== bonne && <p className="mt-1">La bonne réponse : <b>{scene.cartes[bonne].t}</b>. <Gras texte={scene.cartes[bonne].retour} /></p>}
            <button type="button" className="jm-bouton" onClick={() => onFini(choisi === bonne ? 1 : 0)}>Suite ▸</button>
          </div>
        )}
      </div>
    )
  }

  // saisie
  const valider = (e) => {
    e.preventDefault()
    if (resultat || (scene.type !== 'curseur' && valeur === null)) return
    if (reponseJuste(scene, scene.type === 'curseur' ? String(curseur) : saisie)) { setResultat('bon'); onGain(essai === 0 ? scene.gain : Math.round(scene.gain / 2)) }
    else if (essai === 0) setEssai(1)
    else setResultat('revele')
  }
  return (
    <form data-no-translate lang="fr" className="jm-scene" onSubmit={valider}>
      {!sobre && <Perso id={scene.perso} />}
      <p ref={titre} tabIndex={-1} className="jm-question">{scene.question}</p>
      <Visuel v={scene.visuel} />
      {scene.type === 'curseur' ? (
        <div className="jm-curseur">
          <p className="jm-curseur-valeur" aria-live="off"><b>{nb(curseur, 2)}</b> {scene.unite || ''}</p>
          <input type="range" min={scene.min} max={scene.max} step={scene.pas || 1} value={curseur} disabled={!!resultat} onChange={(e) => setCurseur(Number(e.target.value))}
            aria-label={scene.question} aria-valuetext={`${nb(curseur, 2)} ${scene.unite || ''}`} className="jm-range" data-etat={resultat === 'bon' ? 'bon' : resultat === 'revele' ? 'faux' : undefined} />
          <div className="jm-curseur-bornes"><span>{nb(scene.min, 2)}</span><span>{nb(scene.max, 2)}</span></div>
          {scene.formule && (() => {
            const sortie = evalExpr(scene.formule.replace(/\{x\}/g, `(${curseur})`))
            return <p className="jm-curseur-sortie" aria-live="polite">{scene.etiquette || 'Résultat'} : <b>{nb(sortie, 2)}</b> {scene.uniteSortie || ''}</p>
          })()}
        </div>
      ) : (
        <>
          <div className="flex items-stretch gap-2">
            <input value={saisie} onChange={(e) => setSaisie(e.target.value)} disabled={!!resultat} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              inputMode="text" enterKeyHint="done" aria-label="Ta réponse (tu peux écrire un calcul)" placeholder="Ta réponse ou calcul" className="jm-saisie" data-etat={resultat === 'bon' ? 'bon' : resultat === 'revele' ? 'faux' : undefined} />
            {scene.unite && <span className="jm-unite" aria-hidden>{scene.unite}</span>}
          </div>
          <p className="jm-calcul" aria-live="polite">{valeur === null ? (saisie.trim() ? 'Calcul incomplet…' : 'Tu peux écrire un calcul, par ex. 92000/80000') : `= ${nb(valeur, 4)}`}</p>
        </>
      )}
      {!resultat && <button type="submit" className="jm-bouton" disabled={scene.type !== 'curseur' && valeur === null}>Valider</button>}
      {essai === 1 && !resultat && (
        <div role="status" className="jm-retour">
          <p><b>Pas tout à fait… essaie encore !</b></p>
          <p className="mt-1">💡 {scene.indice}</p>
          <button type="button" className="jm-bouton-secondaire mt-2" onClick={() => onAide(scene.aide)}>Voir la fiche d’aide</button>
        </div>
      )}
      {resultat && (
        <div role="status" className="jm-retour">
          {resultat === 'bon' && <Confettis />}
          <p><b>{resultat === 'bon' ? `Bien joué !${plus(essai === 0 ? scene.gain : Math.round(scene.gain / 2))}` : `La réponse était ${nb(scene.reponse, 4)}${scene.unite ? ` ${scene.unite}` : ''}.`}</b></p>
          {essai > 0 && compteNotion && scene.aide && <p className="mt-1">Cette réponse ne compte pas pour la notion : il faut juste du premier coup.</p>}
          <p className="mt-1"><Gras texte={scene.explication} /></p>
          <button type="button" className="jm-bouton" onClick={() => onFini(resultat === 'bon' ? (essai === 0 ? 1 : 0.5) : 0)}>Suite ▸</button>
        </div>
      )}
    </form>
  )
}

// Défi de 3 minutes : 5 questions tirées de la mission, le chrono tourne, chaque bonne réponse rapporte 100 €.
function Defi({ mission, scenes, jeu, maj, jeuRef, tid, store, retour, onFin }) {
  const [duree] = useState(180)
  const [reste, setReste] = useState(180)
  const [k, setK] = useState(0)
  const [bonnes, setBonnes] = useState(0)
  const [fin, setFin] = useState(false)
  const [aide, setAide] = useState(null)
  const [prime, setPrime] = useState(0)
  const questions = useMemo(() => {
    const pool = scenes.filter((s) => s.type !== 'dialogue').map((s) => ({ ...s, gain: 0 }))
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]] }
    return pool.slice(0, 5)
  }, [scenes])
  useEffect(() => {
    if (fin) return undefined
    const id = setInterval(() => setReste((r) => r - 1), 1000)
    return () => clearInterval(id)
  }, [fin])
  useEffect(() => { if (reste <= 0 && !fin) terminer(bonnes) }) // eslint-disable-line react-hooks/exhaustive-deps
  const terminer = (b) => {
    setFin(true)
    const avant = jeuRef.current.defis?.[tid]?.meilleur || 0
    const prime = Math.max(0, b - avant) * 100 // la prime ne se paie que pour battre son record
    if (prime) maj({ caisse: jeuRef.current.caisse + prime, gagne: jeuRef.current.gagne + prime })
    maj({ defis: { ...(jeuRef.current.defis || {}), [tid]: { meilleur: Math.max(b, avant) } } })
    setPrime(prime)
  }
  const gain = () => {} // pas d'argent pendant le défi : la prime est versée à la fin
  const suite = (score) => {
    const b = bonnes + (score > 0 ? 1 : 0)
    setBonnes(b)
    if (k + 1 >= questions.length) terminer(b)
    else setK(k + 1)
  }
  const chrono = `${Math.floor(Math.max(0, reste) / 60)}:${String(Math.max(0, reste) % 60).padStart(2, '0')}`
  if (fin) {
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Défi" />
        <div className="jm-scene text-center">
          <p className="text-5xl" aria-hidden>⚡</p>
          <h1 className="jm-question">Défi terminé : {bonnes} sur {questions.length}</h1>
          <p className="text-sm">{prime ? `Record battu : +${euros(prime)} (100 € par point de plus). ` : 'Une prime de 100 € par point n’est versée que si tu bats ton record. '}Ton record sur ce chapitre : <b>{Math.max(bonnes, jeu.defis?.[tid]?.meilleur || 0)} sur {questions.length}</b>.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="jm-bouton" onClick={onFin}>◂ Retour au bilan</button>
            {retour && <Link to={retour} className="jm-bouton-secondaire">Mon entreprise</Link>}
          </div>
        </div>
      </div>
    )
  }
  return (
    <div data-no-translate lang="fr" className="jm" data-jeu-defi>
      <Entete jeu={jeu} titre="Défi 3 minutes" progression={(duree - reste) / duree} />
      <p className="jm-chrono" role="timer" aria-label={`Temps restant : ${chrono}`}>⏱ {chrono} · question {k + 1} sur {questions.length}</p>
      <Scene key={k} scene={questions[k]} nom={jeu.nom} sobre onFini={suite} onGain={gain} onAide={(id) => setAide(id || '')} />
      {aide !== null && <FicheAide fiche={mission.fiche} mis={aide} onFermer={() => setAide(null)} />}
    </div>
  )
}

// Série d'entraînement : questions à chiffres tirés au hasard sur les notions choisies. Pas d'argent en jeu : on s'entraîne.
function Serie({ questions, mission, jeu, tid, partie, store, onEncore, onAutres, onBilan, onBonne }) {
  const [k, setK] = useState(0)
  const [bons, setBons] = useState(0)
  const [aide, setAide] = useState(null)
  const fin = k >= questions.length
  if (!questions.length) {
    return (
      <div data-no-translate lang="fr" className="jm"><Entete jeu={jeu} titre="Entraînement" />
        <div className="jm-scene"><p>Pas de question pour ces notions pour l’instant.</p><button type="button" className="jm-bouton" onClick={onAutres}>◂ Choisir d’autres notions</button></div></div>
    )
  }
  if (fin) {
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Entraînement" />
        <div className="jm-scene text-center">
          <p className="text-5xl" aria-hidden>{bons === questions.length ? '🌟' : bons >= questions.length / 2 ? '👍' : '💪'}</p>
          <h1 className="jm-question">Entraînement : {bons} sur {questions.length} du premier coup</h1>
          <p className="text-sm">{bons === questions.length ? 'Sans faute ! Tu maîtrises ces notions.' : 'Encore une série avec d’autres chiffres, ou choisis d’autres notions.'}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="jm-bouton" onClick={onEncore} data-encore>🔁 Encore des questions</button>
            <button type="button" className="jm-bouton-secondaire" onClick={onAutres}>Choisir d’autres notions</button>
            <Link to={`/jeu-maths/${tid}/${partie}/fiche`} className="jm-bouton-secondaire">📄 Fiche d’exercices (PDF)</Link>
            <button type="button" className="jm-bouton-secondaire" onClick={onBilan}>◂ Retour au bilan</button>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div data-no-translate lang="fr" className="jm" data-jeu-serie>
      <Entete jeu={jeu} titre="Entraînement" progression={k / questions.length} onAide={() => setAide(questions[k].aide || '')} />
      <p className="jm-chrono">Entraînement · question {k + 1} sur {questions.length}</p>
      <Scene key={k} scene={questions[k]} nom={jeu.nom} sobre compteNotion onGain={() => {}} onFini={(sc) => { if (sc >= 1) { setBons((b) => b + 1); store?.addXp?.(1); onBonne?.(questions[k].aide) } setK(k + 1) }} onAide={(id) => setAide(id || '')} />
      {aide !== null && <FicheAide fiche={mission.fiche} mis={aide} onFermer={() => setAide(null)} />}
    </div>
  )
}

// Validation des notions d'un chapitre : tant qu'une notion n'a pas OBJECTIF_NOTION bonnes réponses, de nouvelles questions à chiffres tirés au hasard.
function Validation({ jeu, mission, tranche, tid, partie, store, compter, flash, suivant, onBilan }) {
  const comptes = jeu.notions?.[cleNotion(tid, partie)] || {}
  const restantes = tranche.notions.filter((n) => (comptes[n.id] || 0) < OBJECTIF_NOTION)
  const [tour, setTour] = useState(0)
  const [aide, setAide] = useState(null)
  const perso = mission.metier?.perso || 'lea'
  const notion = restantes.length ? restantes[tour % restantes.length] : null
  const question = useMemo(() => (notion ? questionNotion(notion, perso) : null), [tour, notion?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  if (notion && !question) return <div data-no-translate lang="fr" className="jm"><Entete jeu={jeu} titre="Valider mes notions" /><div className="jm-scene"><p>Pas de question disponible pour « {notion.titre} » pour l’instant.</p><button type="button" className="jm-bouton" onClick={onBilan}>◂ Retour au bilan</button></div></div>
  const puces = (
    <ul data-no-translate lang="fr" className="jm-puces" aria-label="Progression des notions">
      {tranche.notions.map((n) => {
        const c = Math.min(comptes[n.id] || 0, OBJECTIF_NOTION)
        return <li key={n.id} className={c >= OBJECTIF_NOTION ? 'jm-puce jm-puce-ok' : 'jm-puce'}>{c >= OBJECTIF_NOTION ? '✔ ' : ''}{n.titre} <b>{c}/{OBJECTIF_NOTION}</b></li>
      })}
    </ul>
  )
  if (!notion) {
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Chapitre validé" />
        <div className="jm-scene text-center">
          <p className="text-5xl" aria-hidden>✅</p>
          <h1 className="jm-question">Chapitre validé !</h1>
          <p className="text-sm">Tu as validé toutes les notions de ce chapitre : {tranche.titre}.</p>
          {puces}
          <div className="flex flex-wrap justify-center gap-2">
            {suivant && <Link to={`/jeu-maths/${tid}/${partie + 1}`} className="jm-bouton" data-prochain-chapitre>Chapitre suivant ▸</Link>}
            <Link to={`/jeu-maths/${tid}/${partie}/fiche`} className="jm-bouton-secondaire">📄 Fiche d’exercices (PDF)</Link>
            <button type="button" className="jm-bouton-secondaire" onClick={onBilan}>◂ Retour au bilan</button>
          </div>
        </div>
      </div>
    )
  }
  return (
    <div data-no-translate lang="fr" className="jm" data-jeu-validation>
      <Entete jeu={jeu} titre="Valider mes notions" onAide={() => setAide(notion.id)} />
      {flash && <p key={flash.k} role="status" className="jm-montee">✔ Notion validée : {flash.titre}{flash.prime ? ` · +${euros(flash.prime)}` : ''}</p>}
      <div className="jm-scene">
        <p className="jm-chrono">Pour valider une notion : {OBJECTIF_NOTION} bonnes réponses. L’argent arrive à la validation.</p>
        {puces}
      </div>
      <Scene key={tour} scene={question} nom={jeu.nom} sansArgent sobre compteNotion onGain={() => {}} onFini={(sc) => { if (sc >= 1) { compter(notion.id); store?.addXp?.(1) } setTour((t) => t + 1) }} onAide={(id) => setAide(id || '')} />
      <div className="jm-scene !mt-3"><button type="button" className="jm-bouton-secondaire" onClick={onBilan}>Continuer plus tard ◂</button></div>
      {aide !== null && <FicheAide fiche={mission.fiche} mis={aide} onFermer={() => setAide(null)} />}
    </div>
  )
}

// Les écrans qui ont leur propre entrée dans l'historique : le bouton « retour » du navigateur revient à l'écran précédent du chapitre, pas à la carte.
const ECRANS_HISTORIQUE = ['bilan', 'revoir', 'serie', 'validation', 'revision', 'defi', 'echec', 'jeu']
// Sous ce seuil de points (30 % : le niveau d'un tirage au sort sur des cartes, ou de réponses presque toutes fausses), le chapitre n'est pas marqué terminé.
export const SEUIL_REUSSITE = 0.3

export default function JeuMaths({ tid, retour, partie }) {
  const mission = JEUX[tid]
  // Un chapitre = une tranche de scènes de la mission du thème (voir data/jeuChapitres.js)
  const tranche = partie !== undefined && partie !== null ? partieDe(tid, partie) : null
  const scenes = useMemo(() => (tranche ? (tranche.scenes || (mission?.scenes || []).slice(tranche.debut, tranche.fin)) : mission?.scenes || []), [mission, tranche])
  const store = useStoreOptional()
  const compte = store?.state?.account?.id || null
  const loc = useLocation()
  const nav = useNavigate()
  // Reprise : la scène courante d'un chapitre en cours est mémorisée (par compte, thème et chapitre) et retrouvée après un rechargement.
  const cleReprise = `stmg_jeu_maths_reprise:${compte || 'anon'}:${tid}:${partie ?? 't'}`
  const lireReprise = () => { try { const r = JSON.parse(localStorage.getItem(cleReprise) || 'null'); return r && Number.isInteger(r.i) && r.i >= 0 ? r : null } catch { return null } }
  const ecrireReprise = (r) => { try { if (r) localStorage.setItem(cleReprise, JSON.stringify(r)); else localStorage.removeItem(cleReprise) } catch { /* stockage indisponible */ } }
  const [reprise0] = useState(lireReprise)
  const [jeu, setJeu] = useState(() => chargerJeu(compte))
  const [i, setI] = useState(reprise0?.i ?? 0)
  const ptsRef = useRef(reprise0?.pts || 0) // points obtenus (1 du premier coup, 0,5 au second essai, 0 sinon) : sert au seuil de réussite
  // Déjà joué (ce chapitre, ou ce thème en entier) : pas de nouvelle conversation, juste les exercices.
  const [dejaVu, setDejaVu] = useState(() => {
    const j = chargerJeu(compte)
    return tranche ? !!j.chapitres?.[cleNotion(tid, partie)]?.fini : !!j.missions?.[tid]?.fini
  })
  const themeVu = useMemo(() => {
    const j = chargerJeu(compte)
    return !!j.missions?.[tid]?.fini || (tranche ? (CHAPITRES[tid] || []).some((_, k) => j.chapitres?.[cleNotion(tid, k)]?.fini) : false)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const chapitreFini = (j) => (tranche ? !!j.chapitres?.[cleNotion(tid, partie)]?.fini : !!j.missions?.[tid]?.fini)
  // Écran sans historique : chapitre en cours → la scène mémorisée ; chapitre déjà joué → le bilan (valider, revoir, rejouer, fiche) ; sinon l'ouverture habituelle.
  const ecranParDefaut = () => {
    const j = chargerJeu(compte)
    if (!j.nom) return 'nom'
    if (chapitreFini(j)) return 'bilan'
    if (lireReprise()) return 'jeu'
    return dejaVu || themeVu ? 'jeu' : tranche ? 'metier' : 'episode'
  }
  const [ecran, setEcran] = useState(() => {
    const e = loc.state?.jmEcran === 'serie' ? 'revoir' : loc.state?.jmEcran // les questions d'une série ne survivent pas à un rechargement
    if (chargerJeu(compte).nom && ECRANS_HISTORIQUE.includes(e)) return e
    return ecranParDefaut()
  })
  const [aide, setAide] = useState(null) // null = fermée ; '' ou id = ouverte
  const [nomSaisi, setNomSaisi] = useState('')
  const [gains, setGains] = useState({ gagne: 0, max: 0, flash: null })
  const [montee, setMontee] = useState(null)
  const [perf, setPerf] = useState(0) // gains « théoriques » de cette partie (pour les étoiles), même si l'argent a déjà été encaissé
  const [ratees, setRatees] = useState([]) // notions (ids de fiche.aide) des questions manquées
  const [choixNotions, setChoixNotions] = useState([])
  const [questionsSerie, setQuestionsSerie] = useState([])
  const [flashNotion, setFlashNotion] = useState(null)
  const [courante, setCourante] = useState(null) // question de validation en cours
  const premierRendu = useRef(true)
  const mesMatieres = subjectsForTrack(store?.state?.track).map((x) => x.id)
  const liste = (() => { const l = episodesPour(mesMatieres, getChapter); return l.some((e) => e.tid === tid) ? l : EPISODES })()
  const numero = liste.findIndex((e) => e.tid === tid)
  const chapitreSuivant = tranche ? partieDe(tid, partie + 1) : null
  const suivant = liste.find((e) => e.tid !== tid && !jeu.missions[e.tid]?.fini) || null
  const jeuRef = useRef(jeu)
  jeuRef.current = jeu
  // Les scènes jouées : toutes la première fois, seulement les exercices ensuite (l'indice d'origine sert aux clés de gains)
  const scenesJeu = useMemo(() => scenes.map((s, k) => ({ ...s, _i: k })).filter((s) => !dejaVu || s.type !== 'dialogue'), [scenes, dejaVu])
  const total = scenesJeu.length
  const nbQuestions = scenesJeu.filter((x) => x.type !== 'dialogue').length
  const avecNotions = !!tranche?.notions?.length // chapitre complet : l'argent se gagne en validant les notions
  const cleN = tranche ? cleNotion(tid, partie) : ''
  const comptes = jeu.notions?.[cleN] || {}
  const maxGains = useMemo(() => scenes.reduce((a, sc) => a + (sc.gain || 0), 0), [scenes])
  // Chaque nouvel écran (scène, bilan, fiche…) s'ouvre en haut de page
  useEffect(() => { window.scrollTo(0, 0) }, [ecran, i])
  // Retour / avancer du navigateur : on retrouve l'écran de l'entrée d'historique (bilan, revoir, validation…), sinon l'écran par défaut.
  useEffect(() => {
    if (premierRendu.current) { premierRendu.current = false; return }
    const e = loc.state?.jmEcran
    setEcran(ECRANS_HISTORIQUE.includes(e) ? e : ecranParDefaut())
  }, [loc.key, loc.state]) // eslint-disable-line react-hooks/exhaustive-deps
  // Chapitre en cours (première partie, pas un rejeu) : on mémorise la scène pour la retrouver après un rechargement.
  useEffect(() => {
    if (ecran === 'jeu' && !chapitreFini(jeuRef.current)) ecrireReprise({ i, perf, pts: ptsRef.current, ratees })
  }, [ecran, i]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!flashNotion) return undefined
    const t = setTimeout(() => setFlashNotion(null), 5000)
    return () => clearTimeout(t)
  }, [flashNotion])
  if (!mission) return null

  const maj = (patch) => { const next = { ...jeuRef.current, ...patch }; jeuRef.current = next; setJeu(next); sauverJeu(compte, next); return next }
  const cleScene = (k) => `${tid}|${partie ?? 't'}|${k}`
  const gain = (n, cle) => {
    if (!n) return
    setPerf((q) => q + n)
    if (avecNotions) return // chapitre à notions : l'argent est versé quand la notion est validée
    if (cle && jeuRef.current.payes?.[cle]) return // l'argent d'une question ne se gagne qu'une fois
    const avant = niveauDe(jeuRef.current.gagne)
    if (niveauDe(jeuRef.current.gagne + n) > avant) { setMontee(niveauDe(jeuRef.current.gagne + n)); setTimeout(() => setMontee(null), 4500) }
    maj({ caisse: jeuRef.current.caisse + n, gagne: jeuRef.current.gagne + n, ...(cle ? { payes: { ...(jeuRef.current.payes || {}), [cle]: true } } : {}) })
    setGains((g) => ({ ...g, gagne: g.gagne + n, flash: { n, k: Date.now() } }))
    store?.addXp?.(2)
  }
  // Une bonne réponse sur une notion : à OBJECTIF_NOTION bonnes réponses, la notion est validée et sa prime est versée (une seule fois).
  const validerChapitre = (notionsMaj) => {
    const cle = cleN
    const chapitres = { ...jeuRef.current.chapitres, [cle]: { ...(jeuRef.current.chapitres?.[cle] || {}), valide: true } }
    const ok = (_, k) => { const r = chapitres[`${tid}::${k}`]; return r?.fini && (!CHAPITRES[tid][k].notions?.length || r.valide) }
    const tous = CHAPITRES[tid].every(ok)
    const m = jeuRef.current.missions[tid]
    const moy = tous ? Math.max(1, Math.round(CHAPITRES[tid].reduce((acc, _, k) => acc + (chapitres[`${tid}::${k}`].etoiles || 1), 0) / CHAPITRES[tid].length)) : 0
    maj({ notions: notionsMaj, chapitres, ...(tous ? { missions: { ...jeuRef.current.missions, [tid]: { fini: true, etoiles: Math.max(moy, m?.etoiles || 0) } }, badges: mission.metier?.badge ? { ...jeuRef.current.badges, [tid]: mission.metier.badge } : jeuRef.current.badges } : {}) })
  }
  const compter = (aideId) => {
    if (!tranche?.notions?.length) return
    const notion = tranche.notions.find((n) => n.id === aideId)
    if (!notion) return
    const cle = cleN
    const avant = jeuRef.current.notions?.[cle]?.[aideId] || 0
    if (avant >= OBJECTIF_NOTION) return
    const notionsMaj = { ...(jeuRef.current.notions || {}), [cle]: { ...(jeuRef.current.notions?.[cle] || {}), [aideId]: avant + 1 } }
    if (avant + 1 < OBJECTIF_NOTION) { maj({ notions: notionsMaj }); return }
    // notion validée : prime versée une seule fois
    const clePaie = `${tid}|${partie}|n:${aideId}`
    const prime = jeuRef.current.payes?.[clePaie] ? 0 : primeNotion(tranche, notion)
    if (prime) {
      const avantNiv = niveauDe(jeuRef.current.gagne)
      if (niveauDe(jeuRef.current.gagne + prime) > avantNiv) { setMontee(niveauDe(jeuRef.current.gagne + prime)); setTimeout(() => setMontee(null), 4500) }
      maj({ caisse: jeuRef.current.caisse + prime, gagne: jeuRef.current.gagne + prime, payes: { ...(jeuRef.current.payes || {}), [clePaie]: true } })
      setGains((g) => ({ ...g, gagne: g.gagne + prime }))
    }
    setFlashNotion({ titre: notion.titre, prime, k: Date.now() })
    const toutes = tranche.notions.every((n) => (n.id === aideId ? true : (notionsMaj[cle]?.[n.id] || 0) >= OBJECTIF_NOTION))
    if (toutes && jeuRef.current.chapitres?.[cle]?.fini) validerChapitre(notionsMaj)
    else maj({ notions: notionsMaj })
  }
  // Changer d'écran : les écrans de travail ont leur entrée d'historique (retour du navigateur = écran précédent du chapitre).
  const aller = (e, { remplace = false } = {}) => {
    setEcran(e)
    if (ECRANS_HISTORIQUE.includes(e)) nav(`${loc.pathname}${loc.search}`, { state: { jmEcran: e }, replace: remplace })
  }
  const ecranRetour = () => (chapitreFini(jeuRef.current) ? 'bilan' : 'echec')
  const etoilesDe = (p) => (p >= 0.85 ? 3 : p >= 0.6 ? 2 : 1)
  const fini = (score = 1) => {
    const sc = scenesJeu[i]
    const estQuestion = !!sc && sc.type !== 'dialogue'
    if (estQuestion) ptsRef.current += score
    // une notion ne compte que pour une réponse juste du premier coup (score 1), partout : scènes guidées, séries « revoir », validation
    if (estQuestion && score < 1 && sc.aide) setRatees((r) => (r.includes(sc.aide) ? r : [...r, sc.aide]))
    if (estQuestion && score >= 1 && sc.aide) compter(sc.aide)
    if (i + 1 >= total) {
      if (nbQuestions && ptsRef.current / nbQuestions < SEUIL_REUSSITE) { // presque tout faux : pas de chapitre terminé, pas d'étoile
        ecrireReprise(null)
        aller('echec', { remplace: true })
        return
      }
      const part = maxGains ? perf / maxGains : 0
      const etoiles = etoilesDe(part)
      const m = jeuRef.current.missions[tid]
      const hist = (cle) => [...jeuRef.current.historique.filter((h) => h.tid !== cle), { tid: cle, caisse: jeuRef.current.caisse }]
      if (tranche) {
        const cle = `${tid}::${partie}`
        const dejaValide = !!tranche.notions?.length && tranche.notions.every((n) => (jeuRef.current.notions?.[cle]?.[n.id] || 0) >= OBJECTIF_NOTION)
        const chapitres = { ...jeuRef.current.chapitres, [cle]: { ...(jeuRef.current.chapitres?.[cle] || {}), ...(dejaValide ? { valide: true } : {}), fini: true, etoiles: Math.max(etoiles, jeuRef.current.chapitres?.[cle]?.etoiles || 0) } }
        const ok = (_, k) => { const r = chapitres[`${tid}::${k}`]; return r?.fini && (!CHAPITRES[tid][k].notions?.length || r.valide) }
        const tous = CHAPITRES[tid].every(ok)
        const moy = tous ? Math.max(1, Math.round(CHAPITRES[tid].reduce((acc, _, k) => acc + (chapitres[`${tid}::${k}`].etoiles || 1), 0) / CHAPITRES[tid].length)) : 0
        maj({
          chapitres,
          historique: hist(cle),
          ...(tous ? { missions: { ...jeuRef.current.missions, [tid]: { fini: true, etoiles: Math.max(moy, m?.etoiles || 0) } }, badges: mission.metier?.badge ? { ...jeuRef.current.badges, [tid]: mission.metier.badge } : jeuRef.current.badges } : {}),
        })
      } else {
        maj({ missions: { ...jeuRef.current.missions, [tid]: { fini: true, etoiles: Math.max(etoiles, m?.etoiles || 0) } }, badges: mission.metier?.badge ? { ...jeuRef.current.badges, [tid]: mission.metier.badge } : jeuRef.current.badges, historique: hist(tid) })
      }
      setDejaVu(true) // la situation est faite : en rejouant, on ne refait que les exercices
      ecrireReprise(null)
      aller('bilan', { remplace: true })
    } else setI(i + 1)
  }
  const recommencer = () => { ptsRef.current = 0; setI(0); setPerf(0); setRatees([]); setGains({ gagne: 0, flash: null }); aller('jeu') }
  const lancerSerie = (ids) => { setQuestionsSerie(serie(tranche, ids, mission.metier?.perso || 'lea')); aller('serie') }

  if (ecran === 'nom') {
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Création" />
        <form className="jm-scene" onSubmit={(e) => { e.preventDefault(); maj({ nom: nomSaisi.trim() || 'Ma Boutique' }); setEcran(tranche ? 'metier' : 'episode') }}>
          <p className="text-5xl" aria-hidden>🏪</p>
          <h1 className="jm-question">Tu lances ton entreprise !</h1>
          <p className="text-sm">Chaque réponse juste remplit ta caisse. À toi de la faire grossir, chapitre après chapitre. Comment s’appelle ta boutique ?</p>
          <input value={nomSaisi} onChange={(e) => setNomSaisi(e.target.value)} maxLength={24} placeholder="Ex. : MiamBox" aria-label="Nom de ta boutique" className="jm-saisie" autoFocus />
          <button type="submit" className="jm-bouton">C’est parti ▸</button>
        </form>
      </div>
    )
  }

  if (ecran === 'episode' && indexEpisode(tid) >= 0) {
    const ep = EPISODES[indexEpisode(tid)]
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Épisode" />
        <div className="jm-scene text-center">
          <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">{getChapter(tid)?.name || `Chapitre ${numero + 1}`}</p>
          <BoutiqueSvg niveau={niveauDe(jeu.gagne)} emoji="🍱" />
          <h1 className="jm-question">Problème : {ep.probleme}</h1>
          <p className="rounded-2xl border-2 border-amber-500 p-3 text-sm leading-relaxed"><Gras texte={ep.evenement} /></p>
          <button type="button" className="jm-bouton" onClick={() => setEcran('metier')} autoFocus>Continuer ▸</button>
        </div>
      </div>
    )
  }

  if (ecran === 'defi') {
    return <Defi mission={mission} scenes={scenes} jeu={jeu} maj={maj} jeuRef={jeuRef} tid={tid} store={store} retour={retour} onFin={() => aller('bilan')} />
  }

  if ((ecran === 'metier' || ecran === 'episode') && mission.metier) {
    const m = mission.metier
    const p = PERSOS[m.perso]
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Nouveau poste" />
        <div className="jm-scene text-center">
          {tranche && (
            <div className="rounded-2xl border-2 border-amber-500 p-3 text-left text-sm">
              <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">{getChapter(tid)?.name}</p>
              <p className="mt-1 font-bold">{tranche.titre}</p>
              <p className="mt-1">Problème : {tranche.probleme}</p>
            </div>
          )}
          <p className="text-xs font-extrabold uppercase tracking-wide opacity-80">Nouveau poste dans ton entreprise</p>
          <span className="jm-avatar mx-auto !h-24 !w-24" style={{ background: `${p?.couleur}22` }} aria-hidden><AvatarSvg id={m.perso} taille={88} /></span>
          <h1 className="jm-question">{m.poste} · {p?.nom}</h1>
          <p className="text-sm leading-relaxed"><Gras texte={m.mission} /></p>
          <p className="rounded-2xl border-2 border-teal-600 p-3 text-sm"><b>Son outil de maths :</b> {m.outil}</p>
          <p className="rounded-2xl border-2 border-amber-500 p-3 text-sm"><b>Pourquoi c’est crucial :</b> {m.enjeu}</p>
          <p className="text-sm font-semibold">{m.badge.emoji} Badge à gagner : « {m.badge.nom} »</p>
          <button type="button" className="jm-bouton" onClick={() => setEcran('jeu')} autoFocus>Rencontrer {p?.nom} ▸</button>
        </div>
      </div>
    )
  }

  if (ecran === 'revoir' && tranche?.notions?.length) {
    const bascule = (id) => setChoixNotions((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Revoir" />
        <div className="jm-scene">
          <h1 className="jm-question">Qu’est-ce que tu veux revoir ?</h1>
          <p className="text-sm">{ratees.length ? 'Coche ce que tu veux retravailler : j’ai déjà coché les notions où tu t’es trompé. ' : 'Coche ce que tu veux retravailler. '}Tu auras de nouvelles questions, avec d’autres chiffres, autant de fois que tu veux.</p>
          <ul className="space-y-2">
            {tranche.notions.map((n) => (
              <li key={n.id}>
                <label className="jm-notion">
                  <input type="checkbox" checked={choixNotions.includes(n.id)} onChange={() => bascule(n.id)} />
                  <span className="min-w-0 flex-1"><b>{n.titre}</b>{ratees.includes(n.id) && <span className="jm-a-revoir"> · à revoir</span>}</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="jm-bouton" disabled={!choixNotions.length} onClick={() => lancerSerie(choixNotions)} data-lancer-serie>Lancer les questions ▸</button>
            <button type="button" className="jm-bouton-secondaire" onClick={() => aller('bilan')}>◂ Retour au bilan</button>
          </div>
        </div>
      </div>
    )
  }

  if (ecran === 'validation' && avecNotions) {
    return <Validation jeu={jeu} mission={mission} tranche={tranche} tid={tid} partie={partie} store={store} compter={compter} flash={flashNotion} suivant={chapitreSuivant} onBilan={() => aller('bilan')} />
  }

  if (ecran === 'serie' && tranche) {
    return <Serie key={questionsSerie.map((q) => q.question).join('|')} questions={questionsSerie} mission={mission} jeu={jeu} tid={tid} partie={partie} store={store}
      onEncore={() => lancerSerie(choixNotions)} onAutres={() => aller('revoir')} onBilan={() => aller('bilan')} onBonne={compter} />
  }

  if (ecran === 'revision') {
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Fiche de révision" />
        <div className="jm-scene">
          <h1 className="jm-question">📝 Ta fiche de révision</h1>
          {mission.fiche.metier && (
            <section className="rounded-2xl border-2 border-teal-600 p-3">
              <p className="font-bold">💼 Le métier du chapitre</p>
              {mission.fiche.metier.map((l, k) => <p key={k} className="mt-1 text-sm"><Gras texte={l} /></p>)}
            </section>
          )}
          <ul className="space-y-2">{mission.fiche.revision.map((l, k) => <li key={k} className="rounded-2xl border-2 border-slate-300 p-3 text-sm font-medium dark:border-slate-600">{l}</li>)}</ul>
          {mission.fiche.aide.map((a) => (
            <section key={a.id} className="rounded-2xl bg-white p-3 dark:bg-slate-800">
              <p className="font-bold">{a.titre}</p>
              {a.lignes.map((l, k) => <p key={k} className="mt-1 text-sm"><Gras texte={l} /></p>)}
            </section>
          ))}
          <div className="flex flex-wrap gap-2"><button type="button" className="jm-bouton" onClick={() => aller(ecranRetour())}>◂ Retour</button>{retour && <Link to={retour} className="jm-bouton-secondaire">Mon entreprise</Link>}</div>
        </div>
      </div>
    )
  }

  if (ecran === 'echec') {
    return (
      <div data-no-translate lang="fr" className="jm" data-echec>
        <Entete jeu={jeu} titre="Pas encore" />
        <div className="jm-scene text-center">
          <p className="text-5xl" aria-hidden>💪</p>
          <h1 className="jm-question">Pas encore</h1>
          <p className="text-sm font-semibold">Pas encore : relis la fiche et réessaie.</p>
          <p className="text-sm">Il faut au moins 30 % des points ({nbQuestions} questions, 1 point du premier coup, un demi-point au second essai) pour terminer le chapitre : celui-ci n’est pas marqué terminé et ne rapporte pas d’étoile.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="jm-bouton" onClick={recommencer} data-recommencer>Recommencer</button>
            <button type="button" className="jm-bouton-secondaire" onClick={() => aller('revision')}>📝 Ma fiche de révision</button>
            {chapitreFini(jeuRef.current) && <button type="button" className="jm-bouton-secondaire" onClick={() => aller('bilan')}>◂ Retour au bilan</button>}
            {retour && <Link to={retour} className="jm-bouton-secondaire">Mon entreprise</Link>}
          </div>
        </div>
      </div>
    )
  }

  if (ecran === 'bilan') {
    // Ouvert directement (chapitre déjà joué) : on affiche les étoiles gagnées, pas celles d'une partie qui n'a pas eu lieu
    const enregistrees = tranche ? jeu.chapitres?.[cleN]?.etoiles : jeu.missions?.[tid]?.etoiles
    const etoiles = perf > 0 || !enregistrees ? etoilesDe(maxGains ? perf / maxGains : 0) : enregistrees
    return (
      <div data-no-translate lang="fr" className="jm" data-bilan>
        <Entete jeu={jeu} titre="Bilan" />
        <div className="jm-scene text-center">
          <p className="text-5xl" aria-hidden>{'⭐'.repeat(etoiles)}</p>
          <h1 className="jm-question">{tranche ? 'Chapitre terminé !' : 'Mission réussie !'}</h1>
          {tranche && <p className="text-sm font-semibold">{tranche.titre}</p>}
          {mission.metier && (!tranche || jeu.badges[tid]) && (
            <div className="rounded-2xl border-2 border-teal-600 p-3 text-sm">
              <p className="text-4xl" aria-hidden>{mission.metier.badge.emoji}</p>
              <p className="mt-1 font-bold">Badge obtenu : « {mission.metier.badge.nom} »</p>
              <p className="mt-1"><Gras texte={mission.metier.bilan} /></p>
            </div>
          )}
          {avecNotions && (
            <div className="rounded-2xl border-2 border-teal-600 p-3 text-left text-sm" data-notions-bilan>
              <p className="font-bold">Valide tes notions pour gagner l’argent</p>
              <p className="mt-1">Une notion est validée après {OBJECTIF_NOTION} bonnes réponses. La prime est versée à la validation.</p>
              <ul className="jm-puces mt-2">
                {tranche.notions.map((n) => { const c = Math.min(comptes[n.id] || 0, OBJECTIF_NOTION); return <li key={n.id} className={c >= OBJECTIF_NOTION ? 'jm-puce jm-puce-ok' : 'jm-puce'}>{c >= OBJECTIF_NOTION ? '✔ ' : ''}{n.titre} <b>{c}/{OBJECTIF_NOTION}</b> · {euros(primeNotion(tranche, n))}</li> })}
              </ul>
            </div>
          )}
          {flashNotion && <p role="status" className="jm-montee">✔ Notion validée : {flashNotion.titre}{flashNotion.prime ? ` · +${euros(flashNotion.prime)}` : ''}</p>}
          <p className="text-sm">{avecNotions ? (gains.gagne > 0 ? <>Tu as gagné <b>{euros(gains.gagne)}</b> avec tes notions validées. </> : null) : (perf > 0 ? <>Tu as gagné <b>{euros(gains.gagne)}</b> sur {euros(maxGains)} possibles. </> : null)}Ta caisse : <b>{euros(jeu.caisse)}</b> · niveau « {NIVEAUX[niveauDe(jeu.gagne)]} ».</p>
          <BoutiqueSvg niveau={niveauDe(jeu.gagne)} emoji="🍱" />
          <CourbeCaisse points={[CAISSE_DEPART, ...jeu.historique.map((h) => h.caisse)]} />
          {chapitreSuivant && (
            <p className="rounded-2xl border-2 border-amber-500 p-3 text-sm"><b>Chapitre suivant : {chapitreSuivant.titre}</b> — {chapitreSuivant.probleme}</p>
          )}
          {!chapitreSuivant && suivant && (
            <p className="rounded-2xl border-2 border-amber-500 p-3 text-sm"><b>Autre problème à résoudre : {suivant.probleme}</b> ({getChapter(suivant.tid)?.name})</p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            {chapitreSuivant && <Link to={`/jeu-maths/${tid}/${partie + 1}`} className="jm-bouton" data-prochain-chapitre>Chapitre suivant ▸</Link>}
            {!chapitreSuivant && suivant && JEUX[suivant.tid] && <Link to={`/jeu-maths/${suivant.tid}`} className="jm-bouton" data-prochain>Autre problème ▸</Link>}
            {avecNotions && tranche.notions.some((n) => (comptes[n.id] || 0) < OBJECTIF_NOTION) && <button type="button" className="jm-bouton" onClick={() => aller('validation')} data-valider>✅ Valider mes notions</button>}
            {avecNotions && <button type="button" className="jm-bouton-secondaire" onClick={() => { setChoixNotions(ratees); aller('revoir') }} data-revoir>🔁 Revoir certaines notions</button>}
            {tranche && <Link to={`/jeu-maths/${tid}/${partie}/fiche`} className="jm-bouton-secondaire" data-fiche>📄 Fiche d’exercices (PDF)</Link>}
            <button type="button" className="jm-bouton-secondaire" onClick={() => aller('defi')}>⚡ Défi 3 minutes</button>
            <button type="button" className="jm-bouton-secondaire" onClick={() => aller('revision')}>📝 Ma fiche de révision</button>
            <button type="button" className="jm-bouton-secondaire" onClick={recommencer}>Rejouer</button>
            {retour && <Link to={retour} className="jm-bouton-secondaire">Mon entreprise</Link>}
          </div>
        </div>
      </div>
    )
  }

  const scene = scenesJeu[i]
  return (
    <div data-no-translate lang="fr" className="jm" data-jeu-maths>
      <Entete jeu={jeu} titre={mission.titre} progression={i / total} onAide={() => setAide(scene.aide || '')} />
      {tranche && <p className="jm-bandeau"><b>{tranche.titre}</b> · Problème : {tranche.probleme}</p>}
      {montee !== null && <p role="status" className="jm-montee">🎉 Niveau {montee + 1} : {NIVEAUX[montee]} !</p>}
      {gains.flash && <p key={gains.flash.k} className="jm-flash" aria-hidden>+{euros(gains.flash.n)}</p>}
      <Scene key={i} scene={scene} nom={jeu.nom} sobre={dejaVu} compteNotion={avecNotions} onFini={fini} onGain={(n) => gain(n, cleScene(scene._i))} deja={!!jeu.payes?.[cleScene(scene._i)]} sansArgent={avecNotions} onAide={(id) => setAide(id || '')} />
      {aide !== null && <FicheAide fiche={mission.fiche} mis={aide} onFermer={() => setAide(null)} />}
    </div>
  )
}
