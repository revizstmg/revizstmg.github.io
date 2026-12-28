// Phrases d'interface écrites hors du JSX (listes, messages, étiquettes composées) : `T('… {v0} …', valeur)`.
// Une phrase absente du livre (ou un livre pas encore chargé) reste en français : le contenu des exercices, lui, n'est jamais traduit.
import { useLang, usePublicText } from '../i18n.js'
import { formatPublicText, knownPublicText } from './catalogue.js'

let langue = 'fr'
export const langueCourante = () => langue
export const T = (texte, ...valeurs) => {
  if (langue === 'fr') return formatPublicText(texte, Object.fromEntries(valeurs.map((v, i) => [`v${i}`, v])))
  return formatPublicText(knownPublicText(texte, langue) ?? texte, Object.fromEntries(valeurs.map((v, i) => [`v${i}`, v])))
}
// À appeler dans l'écran principal : suit la langue choisie et réaffiche l'écran quand le livre est chargé.
export function usePhrases() {
  langue = useLang()
  usePublicText()
}
