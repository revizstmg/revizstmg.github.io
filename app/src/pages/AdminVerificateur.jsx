import { useEffect, useMemo, useState } from 'react'
import { chargerMatieres, chargerTout, ALL_CHAPTERS, SUBJECTS } from '../data/index.js'
import { analyserTheme, comparer, GRAVITES, signature, texteRapport } from '../data/verificateur.js'

// Onglet « Vérificateur » : analyse interne (règles, sans IA externe) des cours. Rien n'est modifié automatiquement :
// les corrections sont proposées, l'administrateur décide et les applique lui-même dans le contenu.
const CLE = 'revizstmg_verif_historique_v1'
const COULEUR = { critique: '#b91c1c', important: '#b45309', mineur: '#475569' }
const lireHistorique = () => { try { const h = JSON.parse(localStorage.getItem(CLE) || '[]'); return Array.isArray(h) ? h : [] } catch { return [] } }
const sauverHistorique = (h) => { try { localStorage.setItem(CLE, JSON.stringify(h.slice(0, 40))) } catch { /* stockage indisponible */ } }
// Version légère d'un rapport pour l'historique (sans les textes longs).
const allege = (r) => ({ id: r.id, theme: r.theme, matiere: r.matiere, niveau: r.niveau, note: r.note, nbCritiques: r.nbCritiques, nbImportants: r.nbImportants, nbMineurs: r.nbMineurs, empreinte: r.empreinte, problemes: r.problemes.map((p) => ({ gravite: p.gravite, regle: p.regle, lieu: p.lieu, extrait: p.extrait, explication: p.explication, correction: p.correction })) })
const dateHeure = (t) => new Date(t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })

function Probleme({ p }) {
  const [copie, setCopie] = useState(false)
  const copier = async () => { try { await navigator.clipboard.writeText(`${p.lieu}\n${p.explication}\nCorrection proposée : ${p.correction}`); setCopie(true); setTimeout(() => setCopie(false), 1800) } catch { /* presse-papiers indisponible */ } }
  return (
    <li data-no-translate lang="fr" style={{ borderLeft: `4px solid ${COULEUR[p.gravite]}`, padding: '6px 10px', margin: '8px 0', background: 'rgb(0 0 0 / .03)', listStyle: 'none' }} data-probleme={p.gravite}>
      <p style={{ fontWeight: 700, color: COULEUR[p.gravite] }}>{GRAVITES[p.gravite]} · {p.regle} <span className="adm-doux" style={{ fontWeight: 400 }}>— {p.lieu}</span></p>
      <p>{p.explication}</p>
      {p.extrait && <p className="adm-doux">Extrait : « {p.extrait} »</p>}
      <p><b>Correction proposée :</b> {p.correction}</p>
      <button type="button" className="adm-onglet" onClick={copier}>{copie ? 'Copié ✔' : 'Copier la proposition'}</button>
    </li>
  )
}

function Detail({ rapport, precedent }) {
  const [filtre, setFiltre] = useState('')
  const cmp = useMemo(() => (precedent ? comparer(precedent, rapport) : null), [precedent, rapport])
  const liste = rapport.problemes.filter((p) => !filtre || p.gravite === filtre)
  return (
    <div data-no-translate lang="fr" style={{ marginTop: 12 }}>
    <section aria-label={`Rapport : ${rapport.theme}`}>
      <h3>{rapport.theme}</h3>
      <p className="adm-doux">{rapport.matiere} · {rapport.niveau} · chapitres : {(rapport.chapitres || []).length || '—'}</p>
      <p><b>Note : {rapport.note}/100</b> · {rapport.nbCritiques} critique{rapport.nbCritiques > 1 ? 's' : ''} · {rapport.nbImportants} important{rapport.nbImportants > 1 ? 's' : ''} · {rapport.nbMineurs} mineur{rapport.nbMineurs > 1 ? 's' : ''} ({rapport.erreurs ?? rapport.nbCritiques + rapport.nbImportants} erreur{(rapport.erreurs ?? 0) > 1 ? 's' : ''}, {rapport.ameliorations ?? rapport.nbImportants + rapport.nbMineurs} amélioration{(rapport.ameliorations ?? 0) > 1 ? 's' : ''} recommandée{(rapport.ameliorations ?? 0) > 1 ? 's' : ''})</p>
      {cmp && (
        <p role="status" data-comparaison>
          Depuis la dernière analyse ({dateHeure(precedent.date)}) : {cmp.coursModifie ? 'le cours a changé' : 'cours inchangé'} · {cmp.corriges.length} problème{cmp.corriges.length > 1 ? 's' : ''} corrigé{cmp.corriges.length > 1 ? 's' : ''} · {cmp.nouveaux.length} nouveau{cmp.nouveaux.length > 1 ? 'x' : ''} · note {cmp.ecartNote >= 0 ? '+' : ''}{cmp.ecartNote}.
        </p>
      )}
      <div role="group" aria-label="Filtrer par gravité" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {[['', 'Tous'], ...Object.entries(GRAVITES)].map(([k, nom]) => <button key={k} type="button" className="adm-onglet" aria-pressed={filtre === k} onClick={() => setFiltre(k)}>{nom}</button>)}
      </div>
      {!liste.length ? <p style={{ marginTop: 8 }}>Aucun problème détecté dans cette catégorie.</p> : <ul style={{ padding: 0 }}>{liste.map((p, i) => <Probleme key={`${signature(p)}${i}`} p={p} />)}</ul>}
      {cmp?.corriges.length > 0 && <details><summary>Corrigés depuis la dernière analyse ({cmp.corriges.length})</summary><ul>{cmp.corriges.map((p, i) => <li key={i}>{p.explication}</li>)}</ul></details>}
    </section>
    </div>
  )
}

export default function AdminVerificateur() {
  const [matiere, setMatiere] = useState('')
  const [themeId, setThemeId] = useState('')
  const [etat, setEtat] = useState('pret') // pret | charge | erreur
  const [rapports, setRapports] = useState([])
  const [portee, setPortee] = useState('')
  const [ouvert, setOuvert] = useState(null)
  const [historique, setHistorique] = useState(lireHistorique)
  const [tick, setTick] = useState(0)
  useEffect(() => { chargerTout().then(() => setTick((t) => t + 1)).catch(() => setEtat('erreur')) }, [])
  const themes = useMemo(() => Object.values(ALL_CHAPTERS).filter((t) => !matiere || t.subjectId === matiere), [matiere, tick]) // eslint-disable-line react-hooks/exhaustive-deps

  const lancer = async (liste, nomPortee) => {
    setEtat('charge')
    try {
      await chargerMatieres([...new Set(liste.map((t) => t.subjectId))])
      const r = liste.map((t) => analyserTheme(ALL_CHAPTERS[t.id] || t))
      setRapports(r.sort((a, b) => a.note - b.note))
      setPortee(nomPortee)
      setOuvert(r.length === 1 ? r[0].id : null)
      const entree = { date: Date.now(), portee: nomPortee, themes: r.map(allege) }
      const h = [entree, ...historique]
      setHistorique(h); sauverHistorique(h)
      setEtat('pret')
    } catch { setEtat('erreur') }
  }
  // Dernière analyse (avant celle-ci) d'un thème, pour la comparaison.
  const precedent = (id) => { for (const e of historique.slice(1)) { const t = e.themes.find((x) => x.id === id); if (t) return { ...t, date: e.date } } return null }
  const [seulementARevoir, setSeulementARevoir] = useState(true)
  const [copieRapport, setCopieRapport] = useState(false)
  const copierPourClaude = async () => { try { await navigator.clipboard.writeText(texteRapport(rapports)); setCopieRapport(true); setTimeout(() => setCopieRapport(false), 2500) } catch { setCopieRapport('manuel') } }
  const total = rapports.reduce((a, r) => ({ c: a.c + r.nbCritiques, i: a.i + r.nbImportants, m: a.m + r.nbMineurs }), { c: 0, i: 0, m: 0 })
  const aRevoir = rapports.filter((r) => r.problemes.length)
  const affiches = seulementARevoir ? aRevoir : rapports
  const moyenne = rapports.length ? Math.round(rapports.reduce((a, r) => a + r.note, 0) / rapports.length) : null

  return (
    <div data-verificateur data-no-translate lang="fr">
      <h2>Vérificateur pédagogique</h2>
      <p className="adm-doux">Analyse interne par règles (calculs recalculés, QCM, niveau, notions annoncées, rédaction), sans IA externe ni coût. Elle ne juge pas le sens d’une explication : une relecture humaine reste nécessaire. <b>Aucun cours n’est modifié automatiquement</b> : tu décides d’appliquer ou non chaque correction proposée.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '10px 0' }}>
        <label style={{ maxWidth: '100%' }}>Matière <select style={{ maxWidth: '100%' }} value={matiere} onChange={(e) => { setMatiere(e.target.value); setThemeId('') }}>
          <option value="">Toutes</option>
          {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select></label>
        <label style={{ maxWidth: '100%' }}>Cours <select style={{ maxWidth: '100%' }} value={themeId} onChange={(e) => setThemeId(e.target.value)}>
          <option value="">— choisir —</option>
          {themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select></label>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="adm-onglet" disabled={!themeId || etat === 'charge'} data-analyser="cours" onClick={() => lancer([ALL_CHAPTERS[themeId]], ALL_CHAPTERS[themeId]?.name || 'Cours')}>Analyser ce cours</button>
        <button type="button" className="adm-onglet" disabled={!matiere || etat === 'charge'} data-analyser="matiere" onClick={() => lancer(themes, `Matière : ${SUBJECTS.find((s) => s.id === matiere)?.name}`)}>Analyser la matière entière</button>
        <button type="button" className="adm-onglet" disabled={etat === 'charge'} data-analyser="site" onClick={() => lancer(Object.values(ALL_CHAPTERS), 'Tout le site')}>Analyser tout le site</button>
      </div>
      {etat === 'charge' && <p role="status">Analyse en cours…</p>}
      {etat === 'erreur' && <p role="alert" className="adm-erreur">Impossible de charger les cours. Réessaie.</p>}
      {rapports.length > 0 && (
        <section aria-label="Résultats" style={{ marginTop: 14 }}>
          <h3>{portee}</h3>
          <p data-bilan style={{ fontWeight: 700, fontSize: '1.05rem' }}>{aRevoir.length === 0 ? `✅ Tout est propre : aucun problème détecté dans ${rapports.length > 1 ? `les ${rapports.length} cours analysés` : 'ce cours'}.` : `⚠️ ${aRevoir.length} cours à revoir sur ${rapports.length} : voir la liste ci-dessous.`}</p>
          <p data-synthese><b>{rapports.length} cours analysé{rapports.length > 1 ? 's' : ''}</b> · note moyenne {moyenne}/100 · {total.c} critique{total.c > 1 ? 's' : ''} · {total.i} important{total.i > 1 ? 's' : ''} · {total.m} mineur{total.m > 1 ? 's' : ''}</p>
          <button type="button" className="adm-onglet" data-copier-claude onClick={copierPourClaude}>{copieRapport === true ? 'Copié ✔ : colle-le à Claude' : '📋 Copier le rapport pour Claude'}</button>
          {copieRapport === 'manuel' && <textarea readOnly rows={8} aria-label="Rapport à copier" style={{ width: '100%' }} value={texteRapport(rapports)} onFocus={(e) => e.target.select()} />}
          {rapports.length > 1 && aRevoir.length > 0 && <label style={{ display: 'block', margin: '8px 0' }}><input type="checkbox" checked={seulementARevoir} onChange={(e) => setSeulementARevoir(e.target.checked)} /> Afficher seulement les cours à revoir</label>}
          {rapports.length > 1 && (
            <ol style={{ paddingLeft: 18 }}>
              {affiches.map((r) => (
                <li key={r.id}>
                  <button type="button" className="adm-onglet" aria-expanded={ouvert === r.id} onClick={() => setOuvert(ouvert === r.id ? null : r.id)}>
                    {r.note}/100 · {r.theme} <span className="adm-doux">({r.niveau}, {r.nbCritiques}/{r.nbImportants}/{r.nbMineurs})</span>
                  </button>
                  {ouvert === r.id && <Detail rapport={r} precedent={precedent(r.id)} />}
                </li>
              ))}
            </ol>
          )}
          {rapports.length === 1 && <Detail rapport={rapports[0]} precedent={precedent(rapports[0].id)} />}
        </section>
      )}
      <section aria-label="Historique des analyses" style={{ marginTop: 18 }}>
        <h3>Historique des analyses</h3>
        {!historique.length ? <p className="adm-doux">Aucune analyse pour l’instant. L’historique est gardé sur cet appareil (40 analyses).</p> : (
          <ul>
            {historique.map((e, i) => (
              <li key={i}>{dateHeure(e.date)} · {e.portee} · {e.themes.length} cours · note moyenne {Math.round(e.themes.reduce((a, t) => a + t.note, 0) / e.themes.length)}/100</li>
            ))}
          </ul>
        )}
        {historique.length > 0 && <button type="button" className="adm-onglet" onClick={() => { setHistorique([]); sauverHistorique([]) }}>Vider l’historique</button>}
      </section>
    </div>
  )
}
