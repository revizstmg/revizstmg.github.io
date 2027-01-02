// Menus et fenêtres utilisables au clavier :
// - à l'ouverture, le focus entre dans la fenêtre (premier élément utilisable,
//   sauf si un champ a déjà pris le focus, par exemple avec autoFocus) ;
// - Tab et Maj+Tab tournent à l'intérieur, sans repartir dans la page derrière ;
// - Échap ferme (si la fenêtre a une fermeture) ;
// - à la fermeture, le focus revient sur l'élément qui l'a ouverte.
// Seule la fenêtre ouverte en dernier réagit au clavier (fenêtres empilées).
// `focusSurRacine` : le focus se pose sur la fenêtre elle-même (un exercice ne
// doit pas s'ouvrir avec le focus sur « Quitter »).
import { useEffect, useRef } from 'react'

const pile = []
const FOCALISABLES = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function focalisables(racine) {
  return [...racine.querySelectorAll(FOCALISABLES)].filter((el) => el.getClientRects().length > 0)
}

// Dernier et avant-dernier éléments ayant reçu le focus : un champ avec autoFocus prend le focus avant l'effet
// ci-dessous, il faut alors restituer le focus à l'élément qui avait ouvert la fenêtre.
let focusCourant = null, focusPrecedent = null
if (typeof document !== 'undefined') {
  document.addEventListener('focusin', (e) => { if (e.target !== focusCourant) { focusPrecedent = focusCourant; focusCourant = e.target } }, true)
}

// Bouton Retour du téléphone. Une fenêtre ouverte ajoute une étape `fenetre` à l'historique, que Retour consomme.
// Trois règles pour que cette étape ne gêne jamais la navigation :
// - un lien ouvert depuis une fenêtre remplace l'étape au lieu de s'empiler dessus (sinon Retour semble sans effet) ;
// - fermée autrement, l'étape est retirée par un retour fait par le code, que personne d'autre ne doit voir ;
// - si une page ou une fenêtre s'ouvre avant l'arrivée de ce retour, elle est rétablie juste après.
let retourDuCode = false, aRetablir = null, pousser = null
if (typeof window !== 'undefined' && window.history?.pushState) {
  pousser = window.history.pushState.bind(window.history)
  window.history.pushState = (etat, titre, url) => {
    if (!window.history.state?.fenetre || etat?.fenetre) return pousser(etat, titre, url)
    if (retourDuCode) aRetablir = [etat, titre, url]
    return window.history.replaceState(etat, titre, url)
  }
  window.addEventListener('popstate', (e) => {
    if (!retourDuCode) return
    retourDuCode = false
    e.stopImmediatePropagation()
    if (aRetablir) { const page = aRetablir; aRetablir = null; pousser(...page) }
    if (pile.some((f) => f.retour)) pousser({ ...window.history.state, fenetre: true }, '')
  })
}
const retirerEtape = () => {
  if (retourDuCode || pile.some((f) => f.retour) || !window.history.state?.fenetre) return
  retourDuCode = true
  window.history.back()
}

export function useFenetreClavier(ref, onClose, actif = true, { focusSurRacine = false, retour = false } = {}) {
  const fermer = useRef(onClose)
  fermer.current = onClose
  useEffect(() => {
    const racine = ref.current
    if (!actif || !racine) return
    const avant = racine.contains(document.activeElement) ? focusPrecedent : document.activeElement
    const entree = { retour }
    pile.push(entree)
    if (!racine.contains(document.activeElement)) {
      const [premier] = focusSurRacine ? [] : focalisables(racine)
      if (premier) premier.focus()
      else { racine.setAttribute('tabindex', '-1'); racine.focus({ preventScroll: true }) }
    }
    const surTouche = (e) => {
      if (pile[pile.length - 1] !== entree) return
      if (e.key === 'Escape' && fermer.current) {
        e.preventDefault()
        e.stopPropagation()
        fermer.current()
        return
      }
      if (e.key !== 'Tab') return
      const liste = focalisables(racine)
      if (!liste.length) { e.preventDefault(); return }
      const premier = liste[0], dernier = liste[liste.length - 1]
      if (!racine.contains(document.activeElement)) { e.preventDefault(); premier.focus() }
      else if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus() }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus() }
    }
    const surRetour = () => {
      if (window.history.state?.fenetre) return
      rendu = true
      fermer.current?.()
      // Retour a seulement fermé ce qui était au-dessus : la fenêtre, toujours ouverte, reprend une étape.
      setTimeout(() => { if (pile.includes(entree) && !window.history.state?.fenetre) { rendu = false; window.history.pushState({ ...window.history.state, fenetre: true }, '') } }, 60)
    }
    let rendu = !retour
    if (retour) {
      if (!window.history.state?.fenetre) window.history.pushState({ ...window.history.state, fenetre: true }, '')
      window.addEventListener('popstate', surRetour)
    }
    document.addEventListener('keydown', surTouche, true)
    return () => {
      document.removeEventListener('keydown', surTouche, true)
      window.removeEventListener('popstate', surRetour)
      // Fermée autrement que par Retour, sans changer de page : l'étape ajoutée est retirée.
      if (!rendu) setTimeout(retirerEtape, 0)
      const i = pile.indexOf(entree)
      if (i >= 0) pile.splice(i, 1)
      if (avant && typeof avant.focus === 'function' && document.contains(avant)) avant.focus()
    }
  }, [ref, actif, focusSurRacine, retour])
}
