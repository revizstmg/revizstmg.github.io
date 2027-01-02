// Bouton « Retour » du téléphone pendant un exercice plein écran : il ferme l'exercice au lieu de quitter la page.
// On ajoute une étape à l'historique à l'ouverture ; si l'exercice se ferme autrement (« Quitter »), on la retire.
import { useEffect, useRef } from 'react'

let ouvert = null
const etape = () => !!window.history.state?.exercice

// `confirmer` : question posée avant de fermer (réponse non : l'exercice reste ouvert). `actif` : rien tant que faux.
export function useRetourFerme(fermer, { confirmer = null, actif = true } = {}) {
  const suite = useRef(fermer)
  suite.current = fermer
  const question = useRef(confirmer)
  question.current = confirmer
  useEffect(() => {
    if (!actif) return
    const moi = {}
    ouvert = moi
    // Deux exercices qui s'enchaînent partagent la même étape.
    if (!etape()) window.history.pushState({ ...window.history.state, exercice: true }, '')
    const retour = () => {
      if (ouvert !== moi || etape()) return
      if (question.current && !question.current()) window.history.pushState({ ...window.history.state, exercice: true }, '')
      else suite.current?.()
    }
    window.addEventListener('popstate', retour)
    return () => {
      window.removeEventListener('popstate', retour)
      setTimeout(() => {
        if (ouvert !== moi) return
        ouvert = null
        if (etape()) window.history.back()
      }, 0)
    }
  }, [actif])
}

// Un nouvel écran sur la même page (test, réglages, séance) commence en haut, comme une nouvelle page.
export function useHautDePage(ecran) {
  const avant = useRef(ecran)
  useEffect(() => {
    if (avant.current === ecran) return
    avant.current = ecran
    window.scrollTo(0, 0)
  }, [ecran])
}
