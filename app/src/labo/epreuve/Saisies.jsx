// Les zones de réponse d'une épreuve, une par type de question. Tout est accessible au clavier et au doigt (cibles de 44 px, champs à 16 px).
// `res` (résultat de correction) : quand il est donné, la saisie est en lecture seule et se colore (juste, faux) en plus du texte.
import { useId, useMemo, useRef } from 'react'
import { melanger, creerRng } from '../saisie.js'
import { arrondi, valeurCourbe } from './courbe.js'
import { nbCasesSignes, signeLisible } from './corriger.js'
import Courbe from './Courbe.jsx'

const NOMS_CLAVIER = { '[': 'crochet ouvrant', ']': 'crochet fermant', ';': 'point-virgule', '−∞': 'moins l’infini', '+∞': 'plus l’infini', '∪': 'réunion', '−': 'signe moins', ',': 'virgule' }
const EXEMPLE_INTERVALLE = ['ex : ]−∞ ; 2]', '∪ [5 ; +∞['].join(' ')
export const CLAVIERS = {
  nombre: ['−', ','],
  intervalle: ['[', ']', ' ; ', '−∞', '+∞', '∪', '−'],
  texte: [],
}

// Champ de saisie avec mini-clavier (les touches insèrent à l'endroit du curseur).
export function Champ({ label, valeur, onChange, clavier = [], placeholder, inputMode, disabled, unite, classe = '', dataChamp }) {
  const ref = useRef(null)
  const id = useId()
  const v = valeur ?? ''
  const inserer = (t) => {
    const el = ref.current
    const a = el?.selectionStart ?? v.length
    const b = el?.selectionEnd ?? a
    onChange(v.slice(0, a) + t + v.slice(b))
    requestAnimationFrame(() => { if (el) { el.focus(); el.setSelectionRange(a + t.length, a + t.length) } })
  }
  return (
    <div className={`ep-champ ${classe}`} data-no-translate lang="fr">
      <label htmlFor={id} className="ep-etiquette">{label}</label>
      <div className="ep-champ-ligne">
        <input ref={ref} id={id} type="text" inputMode={inputMode} autoComplete="off" autoCapitalize="off" spellCheck={false} className="labo-champ" value={v} placeholder={placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value)} data-champ={dataChamp} />
        {unite && <span className="ep-unite">{unite}</span>}
      </div>
      {clavier.length > 0 && !disabled && (
        <div className="ep-clavier" role="group" aria-label="Touches d’aide à la saisie">
          {clavier.map((t) => <button key={t} type="button" className="ep-touche" aria-label={NOMS_CLAVIER[t.trim()] || t} onClick={() => inserer(t)}>{t.trim()}</button>)}
        </div>
      )}
    </div>
  )
}

const classeRes = (res) => (res ? (res.statut === 'juste' ? 'labo-juste' : res.statut === 'partiel' ? 'ep-partiel' : 'labo-faux') : '')

function SaisieNombre({ q, valeur, onChange, disabled }) {
  return <Champ label={q.label || 'Réponse :'} valeur={valeur} onChange={onChange} clavier={CLAVIERS.nombre} inputMode="text" placeholder={q.placeholder || 'ex : 12,5'} disabled={disabled} unite={q.unite} />
}
function SaisieTexte({ q, valeur, onChange, disabled }) {
  return <Champ label={q.label || 'Réponse :'} valeur={valeur} onChange={onChange} placeholder={q.placeholder || 'ta réponse'} disabled={disabled} />
}
function SaisieIntervalle({ q, valeur, onChange, disabled }) {
  return <Champ label={q.label || 'S ='} valeur={valeur} onChange={onChange} clavier={CLAVIERS.intervalle} placeholder={EXEMPLE_INTERVALLE} disabled={disabled} />
}

// Tableau de signes : on touche une case pour choisir +, −, 0 ou ‖ (barre double). Valeurs de x en tête.
const CYCLE = ['', '+', '-', '0', '|']
function SaisieSignes({ q, valeur, onChange, disabled, res }) {
  const n = nbCasesSignes(q)
  const get = (r, c) => valeur?.[r]?.[c] || ''
  const changer = (r, c) => {
    const lignes = (q.lignes || []).map((_, i) => Array.from({ length: n }, (__, j) => get(i, j)))
    lignes[r][c] = CYCLE[(CYCLE.indexOf(lignes[r][c]) + 1) % CYCLE.length]
    onChange(lignes)
  }
  const cols = `minmax(4.5rem,6rem) repeat(${n}, minmax(2.75rem, 1fr))`
  return (
    <div className="ep-signes-defil" tabIndex={0} role="group" aria-label="Tableau de signes (défile horizontalement si besoin)" data-no-translate lang="fr">
      <div className="ep-signes" role="table" aria-label="Tableau de signes" style={{ '--ep-cols': cols }}>
        <div role="row" className="ep-signes-ligne">
          <div role="columnheader" className="ep-signes-nom">x</div>
          {Array.from({ length: n }, (_, c) => <div role="columnheader" key={c} className="ep-signes-x">{c % 2 === 0 ? q.valeurs[c / 2] : <span className="sr-only">intervalle</span>}</div>)}
        </div>
        {(q.lignes || []).map((l, r) => (
          <div role="row" key={r} className="ep-signes-ligne">
            <div role="rowheader" className="ep-signes-nom">{l.nom}</div>
            {Array.from({ length: n }, (_, c) => {
              const fixe = (l.fixes || []).includes(c) || !l.signes[c]
              const cas = res?.cases?.[r]?.[c]
              const v = fixe ? l.signes[c] : get(r, c)
              const nature = c % 2 === 0 ? 'valeur' : 'intervalle'
              const etiquette = `${l.nom}, ${nature} ${c % 2 === 0 ? q.valeurs[c / 2] : `entre ${q.valeurs[(c - 1) / 2]} et ${q.valeurs[(c + 1) / 2]}`} : ${v ? signeLisible(v) : 'vide'}`
              return (
                <div role="cell" key={c} className="ep-signes-case-cellule">
                  <button
                    type="button"
                    className={`ep-signes-case ${fixe ? 'ep-signes-fixe' : ''} ${cas && !fixe ? (cas.bon ? 'labo-juste' : 'labo-faux') : ''} ${v === '' ? 'ep-signes-vide' : ''}`}
                    aria-label={etiquette}
                    disabled={disabled || fixe}
                    onClick={() => changer(r, c)}
                    data-case={`${r}.${c}`}
                  >
                    {v === '' ? '' : signeLisible(v)}
                  </button>
                  {cas && !fixe && !cas.bon && <span className="ep-signes-att" aria-label={`attendu : ${cas.attendu ? signeLisible(cas.attendu) : 'vide'}`}>{cas.attendu ? signeLisible(cas.attendu) : '∅'}</span>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      {!disabled && <p className="ep-aide">Touche une case pour choisir + , − , 0 ou ‖ (valeur interdite).</p>}
    </div>
  )
}

// Lecture graphique : courbe (on la touche), puis champs de réponse (valeur lue, interprétation).
function SaisieLecture({ q, valeur, onChange, disabled, res }) {
  const p = valeur?.p || null
  const champs = q.champs || []
  const poserX = (x) => {
    const y = valeurCourbe(q.courbe, x)
    if (Number.isFinite(y)) onChange({ ...valeur, p: [arrondi(x, 6), arrondi(y, 6)] })
  }
  const cible = res && q.point ? [q.point.x, q.point.y] : null
  return (
    <div className="space-y-3" data-no-translate lang="fr">
      <Courbe courbe={q.courbe} point={p} cible={cible} onX={disabled ? null : poserX} nom={q.courbe.nom || 'Courbe'} />
      {!disabled && <p className="ep-aide">{q.consigne || 'Touche la courbe pour placer un point et tracer les pointillés de lecture.'}</p>}
      {champs.map((ch, i) => (
        <Champ
          key={i}
          label={ch.label}
          valeur={valeur?.c?.[i]}
          onChange={(t) => onChange({ ...valeur, c: { ...(valeur?.c || {}), [i]: t } })}
          clavier={ch.groupes || ch.acceptees ? [] : CLAVIERS.nombre}
          placeholder={ch.groupes || ch.acceptees ? 'ta réponse' : 'ex : 12,5'}
          disabled={disabled}
          unite={ch.unite}
          classe={res?.details ? (res.details.find((d) => d.label === ch.label)?.bon ? 'labo-juste' : 'labo-faux') : ''}
        />
      ))}
    </div>
  )
}

function SaisieTableau({ q, valeur, onChange, disabled, res }) {
  const set = (r, c, t) => {
    const lignes = (q.lignes || []).map((l, i) => (l.cellules || []).map((_, j) => valeur?.[i]?.[j] ?? ''))
    lignes[r][c] = t
    onChange(lignes)
  }
  return (
    <div className="ep-tableau-defil" tabIndex={0} role="group" aria-label="Tableau à compléter (défile horizontalement si besoin)" data-no-translate lang="fr">
      <table className="ep-tableau">
        <thead>
          <tr>{(q.colonnes || []).map((c, i) => <th key={i} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {(q.lignes || []).map((l, r) => (
            <tr key={r}>
              {l.entete !== undefined && <th scope="row">{l.entete}</th>}
              {(l.cellules || []).map((cel, c) => {
                const saisie = cel && typeof cel === 'object' && 'reponse' in cel
                const cas = res?.cases?.[r]?.[c]
                return (
                  <td key={c} className={cas && saisie ? (cas.bon ? 'labo-juste' : 'labo-faux') : ''}>
                    {saisie ? (
                      <>
                        <input type="text" className="labo-champ ep-cellule" inputMode="text" autoComplete="off" spellCheck={false} aria-label={`${l.entete ?? ''} ${q.colonnes?.[c + (l.entete !== undefined ? 1 : 0)] ?? ''}`.trim() || `Case ${r + 1}.${c + 1}`} value={valeur?.[r]?.[c] ?? ''} disabled={disabled} onChange={(e) => set(r, c, e.target.value)} />
                        {cas && !cas.bon && <span className="ep-signes-att">{cas.attendu}</span>}
                      </>
                    ) : <span>{String(cel)}</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Écritures comptables : lignes « compte, débit, crédit » ; la liste des comptes est proposée.
function SaisieEcriture({ q, valeur, onChange, disabled, res }) {
  const depart = Math.max(2, (q.lignes || []).length)
  const lignes = Array.isArray(valeur) && valeur.length ? valeur : Array.from({ length: depart }, () => ({ c: '', d: '', k: '' }))
  const maj = (i, champ, t) => onChange(lignes.map((l, j) => (j === i ? { ...l, [champ]: t } : l)))
  return (
    <div className="space-y-2" data-no-translate lang="fr">
      {q.libelle && <p className="text-sm"><strong>{q.libelle}</strong></p>}
      <ol className="ep-ecriture" aria-label="Lignes de l’écriture">
        {lignes.map((l, i) => (
          <li key={i} className="ep-ecriture-ligne">
            <label className="ep-etiquette" htmlFor={`ec-${q.id}-${i}-c`}>Compte {i + 1}</label>
            <select id={`ec-${q.id}-${i}-c`} className="labo-champ" value={l.c} disabled={disabled} onChange={(e) => maj(i, 'c', e.target.value)}>
              <option value="">Choisir un compte</option>
              {q.comptes.map((c) => <option key={c.num} value={String(c.num)}>{c.num} {c.nom}</option>)}
            </select>
            <div className="ep-ecriture-montants">
              <div>
                <label className="ep-etiquette" htmlFor={`ec-${q.id}-${i}-d`}>Débit</label>
                <input id={`ec-${q.id}-${i}-d`} className="labo-champ" type="text" inputMode="decimal" autoComplete="off" value={l.d} disabled={disabled} onChange={(e) => maj(i, 'd', e.target.value)} />
              </div>
              <div>
                <label className="ep-etiquette" htmlFor={`ec-${q.id}-${i}-k`}>Crédit</label>
                <input id={`ec-${q.id}-${i}-k`} className="labo-champ" type="text" inputMode="decimal" autoComplete="off" value={l.k} disabled={disabled} onChange={(e) => maj(i, 'k', e.target.value)} />
              </div>
            </div>
            {!disabled && lignes.length > 1 && <button type="button" className="btn-ghost labo-petit" onClick={() => onChange(lignes.filter((_, j) => j !== i))} aria-label={`Supprimer la ligne ${i + 1}`}>Supprimer</button>}
          </li>
        ))}
      </ol>
      {!disabled && lignes.length < 8 && <button type="button" className="btn-ghost labo-petit" onClick={() => onChange([...lignes, { c: '', d: '', k: '' }])}>Ajouter une ligne</button>}
      {res?.lignesAttendues && <p className="text-sm labo-doux">{res.lignesAttendues.filter((l) => l.etat === 'juste').length} ligne(s) juste(s) sur {res.lignesAttendues.length}.</p>}
    </div>
  )
}

// Ordre : monter / descendre ; l'ordre de départ est mélangé (reproductible), jamais déjà juste.
export function ordreDepart(n, graine) {
  const base = Array.from({ length: n }, (_, i) => i)
  const m = melanger(base, creerRng(graine))
  return m.every((k, i) => k === i) ? [...m.slice(1), m[0]] : m
}
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
function SaisieOrdre({ q, valeur, onChange, disabled, res, graine }) {
  const ordre = useMemo(() => (Array.isArray(valeur) && valeur.length === q.elements.length ? valeur : ordreDepart(q.elements.length, hash(`${graine}${q.id}`))), [valeur, q, graine])
  const deplacer = (i, d) => { const o = [...ordre]; const j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; onChange(o) }
  return (
    <div data-no-translate lang="fr">
      <ol className="ep-ordre" aria-label="Éléments à ranger dans l’ordre">
        {ordre.map((k, i) => (
          <li key={k} className={`ep-ordre-ligne ${res ? (k === i ? 'labo-juste' : 'labo-faux') : ''}`}>
            <span className="ep-ordre-rang" aria-hidden>{i + 1}</span>
            <span className="min-w-0 flex-1">{q.elements[k]}</span>
            {!disabled && (
              <span className="ep-ordre-boutons">
                <button type="button" className="ep-touche" onClick={() => deplacer(i, -1)} disabled={i === 0} aria-label={`Monter : ${q.elements[k]}`}>▲</button>
                <button type="button" className="ep-touche" onClick={() => deplacer(i, 1)} disabled={i === ordre.length - 1} aria-label={`Descendre : ${q.elements[k]}`}>▼</button>
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

// QCM et vrai/faux : mode guidé seulement.
export function SaisieQcm({ q, valeur, onChange, disabled, res, choix = q.choix, bonne = q.bonne }) {
  const nom = useId()
  return (
    <fieldset className="ep-choix" data-no-translate lang="fr">
      <legend className="sr-only">Choisis une réponse</legend>
      {choix.map((c, i) => (
        <label key={i} className={`ep-choix-ligne ${res ? (i === bonne ? 'labo-juste' : valeur === i ? 'labo-faux' : '') : ''}`}>
          <input type="radio" name={nom} checked={valeur === i} disabled={disabled} onChange={() => onChange(i)} />
          <span>{c}</span>
        </label>
      ))}
    </fieldset>
  )
}
function SaisieVf({ q, valeur, onChange, disabled, res }) {
  const nom = useId()
  return (
    <fieldset className="ep-choix ep-choix-vf" data-no-translate lang="fr">
      <legend className="sr-only">Vrai ou faux</legend>
      {[[true, 'Vrai'], [false, 'Faux']].map(([b, t]) => (
        <label key={t} className={`ep-choix-ligne ${res ? (b === q.vrai ? 'labo-juste' : valeur === b ? 'labo-faux' : '') : ''}`}>
          <input type="radio" name={nom} checked={valeur === b} disabled={disabled} onChange={() => onChange(b)} />
          <span>{t}</span>
        </label>
      ))}
    </fieldset>
  )
}

// Aiguillage selon le type. `enQcm` : l'élève a choisi la variante QCM (mode guidé).
export default function Saisie({ q, valeur, onChange, disabled = false, res = null, graine = '' }) {
  const enQcm = valeur && typeof valeur === 'object' && !Array.isArray(valeur) && 'qcm' in valeur && !!q.qcm
  if (enQcm) return <SaisieQcm q={q.qcm} choix={q.qcm.choix} bonne={q.qcm.bonne} valeur={valeur.qcm} onChange={(i) => onChange({ qcm: i })} disabled={disabled} res={res} />
  const p = { q, valeur, onChange, disabled, res }
  switch (q.type) {
    case 'nombre': return <SaisieNombre {...p} />
    case 'texte': return <SaisieTexte {...p} />
    case 'intervalle': return <SaisieIntervalle {...p} />
    case 'tableauSignes': return <SaisieSignes {...p} />
    case 'point': case 'lectureGraphique': return <SaisieLecture {...p} />
    case 'tableau': return <SaisieTableau {...p} />
    case 'ecriture': return <SaisieEcriture {...p} />
    case 'ordre': return <SaisieOrdre {...p} graine={graine} />
    case 'qcm': return <SaisieQcm {...p} />
    case 'vf': return <SaisieVf {...p} />
    default: return null
  }
}
export { classeRes }
