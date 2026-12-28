// Texte riche d'un énoncé : **gras**, ==surligné==, paragraphes (saut de ligne). Rien d'autre : pas de HTML dans le contenu.
// Données d'un exercice (`donnees`) : un tableau { colonnes, lignes } et/ou une courbe, affichés sous le texte dans le cadre.
import { T } from '../../localisation/phrase.js'
import Courbe from './Courbe.jsx'

function enLigne(t, cle) {
  const morceaux = []
  const re = /\*\*(.+?)\*\*|==(.+?)==/g
  let dernier = 0
  let m
  let i = 0
  while ((m = re.exec(t))) {
    if (m.index > dernier) morceaux.push(t.slice(dernier, m.index))
    morceaux.push(m[1] !== undefined ? <strong key={`${cle}-${i++}`}>{m[1]}</strong> : <mark key={`${cle}-${i++}`} className="ep-surligne">{m[2]}</mark>)
    dernier = m.index + m[0].length
  }
  if (dernier < t.length) morceaux.push(t.slice(dernier))
  return morceaux
}

export function Riche({ texte, classe = '' }) {
  const paragraphes = String(texte ?? '').split(/\n+/).filter((p) => p.trim())
  return (
    <div className={`ep-riche ${classe}`} lang="fr">
      {paragraphes.map((p, i) => <p key={i}>{enLigne(p, i)}</p>)}
    </div>
  )
}

export function Donnees({ donnees }) {
  if (!donnees) return null
  const t = donnees.tableau
  return (
    <div className="space-y-2">
      {t && (
        <div className="ep-tableau-defil" tabIndex={0} role="group" aria-label={T('Tableau de données (défile horizontalement si besoin)')}>
          <table className="ep-tableau ep-tableau-donnees" lang="fr">
            {t.titre && <caption>{t.titre}</caption>}
            <thead><tr>{(t.colonnes || []).map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {(t.lignes || []).map((l, r) => <tr key={r}>{l.map((c, k) => (k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{c}</td>))}</tr>)}
            </tbody>
          </table>
        </div>
      )}
      {donnees.courbe && <Courbe courbe={donnees.courbe} nom={donnees.courbe.nom || T('Courbe')} />}
    </div>
  )
}
