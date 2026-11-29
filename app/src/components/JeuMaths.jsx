import './JeuMaths.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStoreOptional } from '../store.jsx'
import { JEUX, PERSOS, NIVEAUX, PALIER, niveauDe, chargerJeu, sauverJeu, evalExpr, reponseJuste } from '../data/jeuMaths.js'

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
      <p className="jm-caisse" aria-label={`Caisse : ${euros(jeu.caisse)}`}>💰 {euros(jeu.caisse)}</p>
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
      <span className="jm-avatar" style={{ background: p.couleur }} aria-hidden>{p.emoji}</span>
      <p className="text-sm font-bold leading-tight">{p.nom}<span className="block text-xs font-medium opacity-80">{p.role}</span></p>
    </div>
  )
}

function FicheAide({ fiche, mis, onFermer }) {
  return (
    <div data-no-translate lang="fr" className="jm-tiroir" role="dialog" aria-modal="true" aria-label="Fiche d’aide">
      <div className="jm-tiroir-fond" onClick={onFermer} />
      <div className="jm-tiroir-corps">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold">💡 Fiche d’aide</h2>
          <button type="button" onClick={onFermer} className="jm-bouton-secondaire" autoFocus>Fermer</button>
        </div>
        <ul className="mt-3 space-y-3">
          {fiche.aide.map((a) => (
            <li key={a.id} className={`rounded-2xl border-2 p-3 ${a.id === mis ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30' : 'border-slate-300 dark:border-slate-600'}`}>
              <p className="font-bold">{a.id === mis ? '👉 ' : ''}{a.titre}</p>
              {a.lignes.map((l, i) => <p key={i} className="mt-1 text-sm leading-relaxed"><Gras texte={l} /></p>)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Scene({ scene, nom, onFini, onGain, onAide }) {
  const [choisi, setChoisi] = useState(null)
  const [saisie, setSaisie] = useState('')
  const [essai, setEssai] = useState(0)
  const [resultat, setResultat] = useState(null) // 'bon' | 'faux' | 'revele'
  const titre = useRef(null)
  useEffect(() => { titre.current?.focus() }, [])
  const valeur = scene.type === 'saisie' ? evalExpr(saisie) : null

  if (scene.type === 'dialogue') {
    return (
      <button type="button" data-no-translate lang="fr" onClick={() => onFini(0)} className="jm-scene jm-dialogue" ref={titre}>
        <Perso id={scene.perso} />
        <span className="jm-bulle"><Gras texte={scene.texte} nom={nom} /></span>
        <span className="jm-suite">Touche pour continuer ▸</span>
      </button>
    )
  }

  if (scene.type === 'choix') {
    const fini = choisi !== null
    const bonne = scene.cartes.findIndex((c) => c.ok)
    return (
      <div data-no-translate lang="fr" className="jm-scene">
        <Perso id={scene.perso} />
        <p ref={titre} tabIndex={-1} className="jm-question">{scene.question}</p>
        <div className="jm-cartes" role="group" aria-label="Réponses">
          {scene.cartes.map((c, i) => (
            <button key={i} type="button" disabled={fini} onClick={() => { setChoisi(i); if (c.ok) onGain(scene.gain) }}
              className={`jm-carte ${fini ? (i === bonne ? 'jm-bon' : i === choisi ? 'jm-faux' : 'jm-fade') : ''}`}>{c.t}</button>
          ))}
        </div>
        {fini && (
          <div role="status" className="jm-retour">
            <p><b>{choisi === bonne ? `Bien joué ! +${euros(scene.gain)}` : 'Pas tout à fait.'}</b></p>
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
    if (resultat || valeur === null) return
    if (reponseJuste(scene, saisie)) { setResultat('bon'); onGain(essai === 0 ? scene.gain : Math.round(scene.gain / 2)) }
    else if (essai === 0) setEssai(1)
    else setResultat('revele')
  }
  return (
    <form data-no-translate lang="fr" className="jm-scene" onSubmit={valider}>
      <Perso id={scene.perso} />
      <p ref={titre} tabIndex={-1} className="jm-question">{scene.question}</p>
      <div className="flex items-stretch gap-2">
        <input value={saisie} onChange={(e) => setSaisie(e.target.value)} disabled={!!resultat} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
          inputMode="text" enterKeyHint="done" aria-label="Ta réponse (tu peux écrire un calcul)" placeholder="Ta réponse ou ton calcul" className="jm-saisie" data-etat={resultat === 'bon' ? 'bon' : resultat === 'revele' ? 'faux' : undefined} />
        {scene.unite && <span className="jm-unite" aria-hidden>{scene.unite}</span>}
      </div>
      <p className="jm-calcul" aria-live="polite">{valeur === null ? (saisie.trim() ? 'Calcul incomplet…' : 'Tu peux écrire un calcul, par ex. 92000/80000') : `= ${nb(valeur, 4)}`}</p>
      {!resultat && <button type="submit" className="jm-bouton" disabled={valeur === null}>Valider</button>}
      {essai === 1 && !resultat && (
        <div role="status" className="jm-retour">
          <p><b>Pas tout à fait… essaie encore !</b></p>
          <p className="mt-1">💡 {scene.indice}</p>
          <button type="button" className="jm-bouton-secondaire mt-2" onClick={() => onAide(scene.aide)}>Voir la fiche d’aide</button>
        </div>
      )}
      {resultat && (
        <div role="status" className="jm-retour">
          <p><b>{resultat === 'bon' ? `Bien joué ! +${euros(essai === 0 ? scene.gain : Math.round(scene.gain / 2))}` : `La réponse était ${nb(scene.reponse, 4)}${scene.unite ? ` ${scene.unite}` : ''}.`}</b></p>
          <p className="mt-1"><Gras texte={scene.explication} /></p>
          <button type="button" className="jm-bouton" onClick={() => onFini(resultat === 'bon' ? (essai === 0 ? 1 : 0.5) : 0)}>Suite ▸</button>
        </div>
      )}
    </form>
  )
}

export default function JeuMaths({ tid, retour }) {
  const mission = JEUX[tid]
  const store = useStoreOptional()
  const compte = store?.state?.account?.id || null
  const [jeu, setJeu] = useState(() => chargerJeu(compte))
  const [i, setI] = useState(0)
  const [ecran, setEcran] = useState(() => (chargerJeu(compte).nom ? 'jeu' : 'nom'))
  const [aide, setAide] = useState(null) // null = fermée ; '' ou id = ouverte
  const [nomSaisi, setNomSaisi] = useState('')
  const [gains, setGains] = useState({ gagne: 0, max: 0, flash: null })
  const jeuRef = useRef(jeu)
  jeuRef.current = jeu
  const total = mission?.scenes.length || 0
  const maxGains = useMemo(() => (mission ? mission.scenes.reduce((s, sc) => s + (sc.gain || 0), 0) : 0), [mission])
  if (!mission) return null

  const maj = (patch) => { const next = { ...jeuRef.current, ...patch }; jeuRef.current = next; setJeu(next); sauverJeu(compte, next); return next }
  const gain = (n) => {
    if (!n) return
    maj({ caisse: jeuRef.current.caisse + n, gagne: jeuRef.current.gagne + n })
    setGains((g) => ({ ...g, gagne: g.gagne + n, flash: { n, k: Date.now() } }))
    store?.addXp?.(2)
  }
  const fini = () => {
    if (i + 1 >= total) {
      const part = maxGains ? gains.gagne / maxGains : 0
      const etoiles = part >= 0.85 ? 3 : part >= 0.6 ? 2 : 1
      const m = jeuRef.current.missions[tid]
      maj({ missions: { ...jeuRef.current.missions, [tid]: { fini: true, etoiles: Math.max(etoiles, m?.etoiles || 0) } } })
      setEcran('bilan')
    } else setI(i + 1)
  }
  const recommencer = () => { setI(0); setGains({ gagne: 0, flash: null }); setEcran('jeu') }

  if (ecran === 'nom') {
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Création" />
        <form className="jm-scene" onSubmit={(e) => { e.preventDefault(); maj({ nom: nomSaisi.trim() || 'Ma Boutique' }); setEcran('jeu') }}>
          <p className="text-5xl" aria-hidden>🏪</p>
          <h1 className="jm-question">Tu lances ton entreprise !</h1>
          <p className="text-sm">Chaque réponse juste remplit ta caisse. À toi de la faire grossir, chapitre après chapitre. Comment s’appelle ta boutique ?</p>
          <input value={nomSaisi} onChange={(e) => setNomSaisi(e.target.value)} maxLength={24} placeholder="Ex. : MiamBox" aria-label="Nom de ta boutique" className="jm-saisie" autoFocus />
          <button type="submit" className="jm-bouton">C’est parti ▸</button>
        </form>
      </div>
    )
  }

  if (ecran === 'revision') {
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Fiche de révision" />
        <div className="jm-scene">
          <h1 className="jm-question">📝 Ta fiche de révision</h1>
          <ul className="space-y-2">{mission.fiche.revision.map((l, k) => <li key={k} className="rounded-2xl border-2 border-slate-300 p-3 text-sm font-medium dark:border-slate-600">{l}</li>)}</ul>
          {mission.fiche.aide.map((a) => (
            <section key={a.id} className="rounded-2xl bg-white p-3 dark:bg-slate-800">
              <p className="font-bold">{a.titre}</p>
              {a.lignes.map((l, k) => <p key={k} className="mt-1 text-sm"><Gras texte={l} /></p>)}
            </section>
          ))}
          <div className="flex flex-wrap gap-2"><button type="button" className="jm-bouton" onClick={() => setEcran('bilan')}>◂ Retour</button>{retour && <Link to={retour} className="jm-bouton-secondaire">Retour au thème</Link>}</div>
        </div>
      </div>
    )
  }

  if (ecran === 'bilan') {
    const part = maxGains ? gains.gagne / maxGains : 0
    const etoiles = part >= 0.85 ? 3 : part >= 0.6 ? 2 : 1
    return (
      <div data-no-translate lang="fr" className="jm">
        <Entete jeu={jeu} titre="Bilan" />
        <div className="jm-scene text-center">
          <p className="text-5xl" aria-hidden>{'⭐'.repeat(etoiles)}</p>
          <h1 className="jm-question">Mission réussie !</h1>
          <p className="text-sm">Tu as gagné <b>{euros(gains.gagne)}</b> sur {euros(maxGains)} possibles. Ta caisse : <b>{euros(jeu.caisse)}</b> · niveau « {NIVEAUX[niveauDe(jeu.gagne)]} ».</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="jm-bouton" onClick={() => setEcran('revision')}>📝 Ma fiche de révision</button>
            <button type="button" className="jm-bouton-secondaire" onClick={recommencer}>Rejouer</button>
            {retour && <Link to={retour} className="jm-bouton-secondaire">Retour au thème</Link>}
          </div>
        </div>
      </div>
    )
  }

  const scene = mission.scenes[i]
  return (
    <div data-no-translate lang="fr" className="jm" data-jeu-maths>
      <Entete jeu={jeu} titre={mission.titre} progression={i / total} onAide={() => setAide(scene.aide || '')} />
      {gains.flash && <p key={gains.flash.k} className="jm-flash" aria-hidden>+{euros(gains.flash.n)}</p>}
      <Scene key={i} scene={scene} nom={jeu.nom} onFini={fini} onGain={gain} onAide={(id) => setAide(id || '')} />
      {aide !== null && <FicheAide fiche={mission.fiche} mis={aide} onFermer={() => setAide(null)} />}
    </div>
  )
}
