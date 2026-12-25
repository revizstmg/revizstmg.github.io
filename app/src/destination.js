// Un nouveau visiteur qui ouvre un lien direct (un jeu, une page de révision) est d'abord envoyé au choix de la filière :
// l'adresse demandée est gardée pour l'y ramener ensuite.
const lire = () => {
  const h = typeof window === 'undefined' ? '' : (window.location.hash || '').replace(/^#/, '')
  return /^\/[a-z][\w/-]*(\?[\w=&%.-]*)?$/.test(h) && !/^\/(changer|parent|accueil|offres|exemple-bilan|vacances|faq|cgu|confidentialite|guide)\b/.test(h) ? h : null
}
let demandee = lire()
export const destination = () => demandee || '/accueil'
export const destinationAtteinte = (chemin) => { if (demandee && demandee.split('?')[0] === chemin) demandee = null }
