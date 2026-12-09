// Thèmes visuels du Labo (apparence seulement, aucun effet sur la progression). Le choix est propre à chaque compte.
// « auto » : jeu télé pour les exercices rapides (pas la lecture : un texte long se lit sur fond calme), journal comptable pour les cas et les calculs, sujet de bac pour l'épreuve.
export const THEMES = [
  { id: 'auto', nom: 'Automatique', info: 'Le thème s’adapte à l’exercice.' },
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

// Thème effectivement appliqué : le choix de l'élève, sinon celui qui convient à l'onglet ouvert.
export function themeEffectif(choix, onglet) {
  if (choix && choix !== 'auto' && IDS_THEMES.includes(choix)) return choix
  if (onglet === 'epreuve') return 'sujet'
  if (RAPIDES_SERIEUX.includes(onglet)) return 'compta'
  if (['qcm', 'vraiFaux', 'flashcards', 'classer'].includes(onglet)) return 'tele'
  return 'classique' // parcours, erreurs…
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
