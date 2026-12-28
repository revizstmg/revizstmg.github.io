// Texte mixte français / langue écrite de droite à gauche (arabe) : chaque fragment arabe est enveloppé dans
// <span lang="ar" dir="rtl"> (isolé du reste de la phrase, bonne police et bon sens de lecture). Un texte sans arabe
// est rendu tel quel : les autres Labos ne changent pas.
import { Fragment } from 'react'
import { langueCourante } from '../../localisation/phrase.js'

const AR = '[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]'
const SEP = '[\\s\\u060C\\u061B\\u061F.!,:;()\\u00AB\\u00BB\\-\\u2026]'
const RE_AR = new RegExp(`${AR}+(?:${SEP}+${AR}+)*`, 'g')
const TEST_AR = new RegExp(AR)

export const aDeLArabe = (t) => typeof t === 'string' && TEST_AR.test(t)

// Interface dans une autre langue : le contenu des exercices reste en français, et le dit (bonne voix, bon sens de lecture).
export function Txt({ children }) {
  if (typeof children !== 'string' || !children) return children ?? null
  const contenu = TEST_AR.test(children) ? morceauxArabes(children) : children
  return langueCourante() === 'fr' ? contenu : <span lang="fr" dir="ltr">{contenu}</span>
}
function morceauxArabes(children) {
  const morceaux = []
  let dernier = 0
  for (const m of children.matchAll(RE_AR)) {
    if (m.index > dernier) morceaux.push(children.slice(dernier, m.index))
    morceaux.push(<span key={m.index} className="labo-ar" lang="ar" dir="rtl">{m[0]}</span>)
    dernier = m.index + m[0].length
  }
  if (dernier < children.length) morceaux.push(children.slice(dernier))
  return morceaux.map((x, i) => <Fragment key={i}>{x}</Fragment>)
}
