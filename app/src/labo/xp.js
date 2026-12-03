// XP, titres et badges du Labo. Tout est gardé sous UNE seule clé du stockage, par compte.
// Le stockage peut être indisponible (navigation privée, données bloquées) : tout est dans un try/catch,
// et une copie en mémoire garde la session cohérente.

export const CLE_LABO = 'stmg_labo_v1'

export const TITRES = [
  { seuil: 0, nom: 'Stagiaire' },
  { seuil: 80, nom: 'Comptable junior' },
  { seuil: 200, nom: 'Analyste financier' },
  { seuil: 380, nom: 'Contrôleur de gestion' },
  { seuil: 600, nom: 'DAF' },
]

export const BADGES = [
  { id: 'sans-faute-qcm', nom: 'Sans-faute QCM', quoi: 'Répondre juste à toutes les questions d’un QCM.' },
  { id: 'vf-15', nom: '15+ en Vrai/Faux', quoi: 'Donner au moins 15 bonnes réponses en 60 secondes.' },
  { id: 'entreprise-sans-indice', nom: 'Entreprise bouclée sans indice', quoi: 'Réussir tous les calculs d’une entreprise sans indice ni solution.' },
]

// Titre atteint avec un total d'XP, et ce qu'il reste à gagner pour le suivant.
export function titreDe(xp) {
  const v = Math.max(0, Math.round(Number(xp) || 0))
  let index = 0
  TITRES.forEach((t, i) => { if (v >= t.seuil) index = i })
  const actuel = TITRES[index]
  const suivant = TITRES[index + 1] || null
  return {
    index, nom: actuel.nom, xp: v, suivant,
    reste: suivant ? suivant.seuil - v : 0,
    pct: suivant ? Math.round(((v - actuel.seuil) / (suivant.seuil - actuel.seuil)) * 100) : 100,
  }
}

const vide = () => ({ xp: 0, badges: {}, meilleurs: {} })
let copie = {} // copie en mémoire (stockage indisponible)

function lireTout() {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_LABO) || 'null')
    if (v && typeof v === 'object' && !Array.isArray(v)) return v
  } catch { /* stockage indisponible ou contenu illisible */ }
  return null
}

const proprete = (e) => ({
  xp: Math.max(0, Math.round(Number(e?.xp) || 0)),
  badges: e?.badges && typeof e.badges === 'object' ? { ...e.badges } : {},
  meilleurs: e?.meilleurs && typeof e.meilleurs === 'object' ? { ...e.meilleurs } : {},
})

// État du Labo d'un compte (chaque compte repart de zéro sur un même appareil).
export function lireLabo(compte) {
  const tout = lireTout()
  const depuisStock = tout && tout[compte]
  return proprete(depuisStock || copie[compte] || vide())
}

export function ecrireLabo(compte, etat) {
  const propre = proprete(etat)
  copie = { ...copie, [compte]: propre }
  try {
    const tout = lireTout() || {}
    localStorage.setItem(CLE_LABO, JSON.stringify({ ...tout, [compte]: propre }))
  } catch { /* stockage indisponible : la copie en mémoire suffit pour cette session */ }
  return propre
}

// Ajoute de l'XP : renvoie le nouvel état et, si on vient de changer de titre, le nouveau titre.
export function gagnerXp(etat, n) {
  const gain = Math.max(0, Math.round(Number(n) || 0))
  const avant = titreDe(etat.xp)
  const suivant = proprete({ ...etat, xp: etat.xp + gain })
  const apres = titreDe(suivant.xp)
  return { etat: suivant, gain, nouveauTitre: apres.index > avant.index ? apres.nom : null }
}

// Débloque un badge (une seule fois) : renvoie le nouvel état et si c'est une nouveauté.
export function debloquerBadge(etat, id) {
  if (!BADGES.some((b) => b.id === id) || etat.badges[id]) return { etat, nouveau: false }
  return { etat: proprete({ ...etat, badges: { ...etat.badges, [id]: true } }), nouveau: true }
}

// Meilleur score d'un exercice : renvoie le nouvel état et si c'est un record.
export function noterMeilleur(etat, cle, valeur) {
  const v = Math.max(0, Math.round(Number(valeur) || 0))
  if (v <= (etat.meilleurs[cle] || 0)) return { etat, record: false }
  return { etat: proprete({ ...etat, meilleurs: { ...etat.meilleurs, [cle]: v } }), record: true }
}

// Pour les tests : oublie la copie en mémoire.
export function oublierCopie() { copie = {} }
