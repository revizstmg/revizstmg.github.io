// Univers du Labo : chacun change tout l'espace (accueil, matières, chapitres, barre du bas, décors), jamais la progression.
// Le choix est propre à chaque compte. Sans choix, l'univers est la carte d'exploration (et le sujet de bac pour l'épreuve).
export const THEMES = [
  { id: 'carte', nom: 'Carte d’exploration', emoji: '🧭', info: 'Îles, brume qui se lève, bateau : chaque matière est une île à libérer.' },
  { id: 'chimie', nom: 'Laboratoire de chimie', emoji: '🧪', info: 'Étagère de flacons qui se remplissent, paillasse et éprouvettes.' },
  { id: 'examen', nom: 'Salle d’examen', emoji: '📝', info: 'Copie à carreaux, dossiers à onglets, tampons : sobre comme un sujet de bac.' },
  { id: 'observatoire', nom: 'Observatoire', emoji: '🔭', info: 'Ciel étoilé : les matières sont des planètes, les chapitres des étoiles.' },
  { id: 'quete', nom: 'Quête', emoji: '🎮', info: 'Carte de niveaux colorée : étoiles, mondes à débloquer, boss de fin de chapitre.' },
  { id: 'sobre', nom: 'Sobre', emoji: '📘', info: 'Aucun décor, aucune animation ni confettis : seulement le contenu.' },
]
export const IDS_THEMES = THEMES.map((t) => t.id)
const CLE = 'stmg_labo_theme_v1'

// Univers de l'espace (accueil, matières, barre) : le choix de l'élève, sinon la carte d'exploration.
export const universDe = (choix) => (IDS_THEMES.includes(choix) ? choix : 'carte')

// Thème du panneau d'exercices : le choix de l'élève ; sans choix, la carte d'exploration, sauf l'épreuve (sujet de bac).
export function themeEffectif(choix, onglet) {
  if (IDS_THEMES.includes(choix)) return choix
  return onglet === 'epreuve' ? 'sujet' : 'carte'
}

// Stockage bloqué (navigation privée) : le choix vaut pour la visite.
const choixVisite = {}
export function lireTheme(compte) {
  if (choixVisite[compte]) return choixVisite[compte]
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || 'null')
    const t = v && typeof v === 'object' ? v[compte] : null
    return IDS_THEMES.includes(t) ? t : 'auto' // « auto » : pas de choix (anciens thèmes compris)
  } catch { return 'auto' }
}

export function ecrireTheme(compte, id) {
  if (!IDS_THEMES.includes(id)) return
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || 'null')
    localStorage.setItem(CLE, JSON.stringify({ ...(v && typeof v === 'object' ? v : {}), [compte]: id }))
    delete choixVisite[compte]
  } catch { choixVisite[compte] = id }
  try { window.dispatchEvent(new Event('labo-univers')) } catch { /* pas de fenêtre */ }
}
