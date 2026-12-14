// Thèmes visuels du Labo (apparence seulement, aucun effet sur la progression). Le choix est propre à chaque compte.
// « auto » : la carte d’exploration partout, sauf l’épreuve (le sobre « sujet de bac », comme un vrai sujet) ; le jeu télé, le journal comptable et les autres restent au choix de l'élève.
export const THEMES = [
  { id: 'auto', nom: 'Automatique', info: 'Le thème s’adapte à l’exercice.' },
  { id: 'carte', nom: 'Carte d’exploration', info: 'Parchemin de cartographe, nuit étoilée en thème sombre.' },
  { id: 'tele', nom: 'Jeu télé', info: 'Bleu nuit et or, comme un jeu télévisé.' },
  { id: 'compta', nom: 'Journal comptable', info: 'Papier vert pâle et colonne de montants.' },
  { id: 'sujet', nom: 'Sujet de bac', info: 'Page blanche, bordure noire, police à empattements.' },
  { id: 'epure', nom: 'Épure', info: 'Papier crème, rien qui distrait.' },
  { id: 'nuit', nom: 'Nuit calme', info: 'Bleu-gris profond, contrastes doux.' },
  { id: 'classique', nom: 'Classique', info: 'L’apparence habituelle du site.' },
]
export const IDS_THEMES = THEMES.map((t) => t.id)
const CLE = 'stmg_labo_theme_v1'

const RAPIDES_SERIEUX = ['cas', 'calcul', 'escalier', 'plusMoins']

// Thème effectivement appliqué : le choix de l'élève, sinon le sujet de bac pour l'épreuve et la carte d'exploration pour le reste.
export function themeEffectif(choix, onglet) {
  if (choix && choix !== 'auto' && IDS_THEMES.includes(choix)) return choix
  return onglet === 'epreuve' ? 'sujet' : 'carte'
}

export function lireTheme(compte) {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || 'null')
    const t = v && typeof v === 'object' ? v[compte] : null
    return IDS_THEMES.includes(t) ? t : 'auto'
  } catch { return 'auto' }
}

export function ecrireTheme(compte, id) {
  if (!IDS_THEMES.includes(id)) return
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || 'null')
    localStorage.setItem(CLE, JSON.stringify({ ...(v && typeof v === 'object' ? v : {}), [compte]: id }))
  } catch { /* stockage indisponible : le choix vaut pour cette visite */ }
}
