// Une question d'épreuve en carte : numéro, points, énoncé, zone de réponse ; en mode guidé : Indice et Vérifier ; en correction : le détail.
import { Txt } from '../modules/bidi.jsx'
import { Link } from 'react-router-dom'
import { adresseCours } from '../index.js'
import { formatPoints } from './epreuve.js'
import { pointsDe } from './corriger.js'
import { Riche } from './Riche.jsx'
import { T } from '../../localisation/phrase.js'
import Saisie from './Saisies.jsx'

const STATUTS = { juste: 'Juste', partiel: 'Partiel', faux: 'Faux', vide: 'Sans réponse' }
const ICONES = { juste: '✓', partiel: '≈', faux: '✗', vide: '–' }

// Retour après correction : réponse de l'élève, réponse attendue, explication, lien vers le cours.
export function Detail({ q, res, labo, section }) {
  const lien = section
  return (
    <div className="ep-detail" data-ep-detail data-statut={res.statut}>
      <p className="ep-statut"><span aria-hidden>{ICONES[res.statut]} </span><strong data-ep-statut>{T(STATUTS[res.statut])}</strong> <span data-ep-points>· {String(res.points).replace('.', ',')} / {String(res.max).replace('.', ',')}</span></p>
      {res.statut !== 'juste' && (
        <dl className="ep-comparaison">
          <div><dt>Ta réponse</dt><dd>{res.eleve || 'aucune'}</dd></div>
          <div><dt>Réponse attendue</dt><dd data-ep-attendu><Txt>{res.attendu}</Txt></dd></div>
        </dl>
      )}
      {res.detail && <p className="text-sm"><Txt>{res.detail}</Txt></p>}
      {q.explication && <p className="text-sm" data-ep-explication><Txt>{q.explication}</Txt></p>}
      {lien !== undefined && lien !== null && labo && <Link className="lien-retour labo-lien" data-revoir-cours to={adresseCours(labo, lien)}>Revoir dans le cours</Link>}
    </div>
  )
}

export default function CarteQuestion({ q, numero, mode, valeur, onChange, labo, ex, graine, verifie = false, res = null, onVerifier, indice = false, onIndice, correction = false, idQ }) {
  const fige = verifie || correction
  const enQcm = valeur && typeof valeur === 'object' && !Array.isArray(valeur) && 'qcm' in valeur
  const aide = q.indice || (ex?.section !== undefined || q.section !== undefined ? T('Relis la partie du cours liée à cette question.') : '')
  return (
    <div role="group" className={`ep-question ${res && fige ? `ep-q-${res.statut}` : ''}`} aria-labelledby={`${idQ}-t`} data-question={idQ} data-type={q.type}>
      <header className="ep-question-tete">
        <h3 id={`${idQ}-t`} className="ep-question-titre">{`Question ${numero}`}{q.partie ? ` (partie ${q.partie})` : ''}</h3>
        <span className="ep-points">{formatPoints(pointsDe(q))}</span>
      </header>
      {q.enonce && <Riche texte={q.enonce} />}
      <Saisie q={q} valeur={valeur} onChange={onChange} disabled={fige} res={fige ? res : null} graine={graine} />
      {mode === 'guide' && !fige && (
        <div className="ep-actions-q">
          {q.qcm && !enQcm && <button type="button" className="btn-ghost labo-petit" onClick={() => onChange({ qcm: null })} data-ep-variante>Plus facile : propositions</button>}
          {enQcm && <button type="button" className="btn-ghost labo-petit" onClick={() => onChange(undefined)}>Revenir à la saisie</button>}
          {aide && <button type="button" className="btn-ghost labo-petit" onClick={onIndice} aria-expanded={indice} data-ep-indice>Indice</button>}
          <button type="button" className="btn-primary labo-petit" onClick={onVerifier} data-ep-verifier>Vérifier</button>
        </div>
      )}
      {mode === 'guide' && indice && !fige && aide && <p className="ep-indice" role="note" data-ep-indice-texte>{aide}</p>}
      {res && fige && <Detail q={q} res={res} labo={labo} section={q.section ?? ex?.section} />}
    </div>
  )
}
