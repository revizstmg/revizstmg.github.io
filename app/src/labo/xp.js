// XP, titres et badges du Labo. Tout est gardé sous UNE seule clé du stockage, par compte.
// Le stockage peut être indisponible (navigation privée, données bloquées) : tout est dans un try/catch,
// et une copie en mémoire garde la session cohérente.

import { todayKey } from '../data/srs.js'
export const CLE_LABO = 'stmg_labo_v1'

export const TITRES = [
  { seuil: 0, nom: 'Stagiaire' },
  { seuil: 80, nom: 'Comptable junior' },
  { seuil: 200, nom: 'Analyste financier' },
  { seuil: 380, nom: 'Contrôleur de gestion' },
  { seuil: 600, nom: 'DAF' },
]

// Titres des Labos des autres matières (mêmes seuils d'XP : l'XP du Labo est commune à tous les Labos d'un compte).
export const TITRES_GENERAUX = [
  { seuil: 0, nom: 'Débutant' },
  { seuil: 80, nom: 'Apprenti' },
  { seuil: 200, nom: 'Confirmé' },
  { seuil: 380, nom: 'Expert' },
  { seuil: 600, nom: 'Maître du Labo' },
]
// Les titres de métier (stagiaire, DAF…) ne vont qu'aux Labos de Gestion-Finance.
export const titresPour = (matiere) => (!matiere || matiere === 'gestion-finance' ? TITRES : TITRES_GENERAUX)

// `module` : le badge n'est proposé que par les Labos qui ont ce module (l'écran « Mes badges » ne liste que les siens).
export const BADGES = [
  { id: 'sans-faute-qcm', module: 'qcm', nom: 'Sans-faute QCM', quoi: 'Répondre juste à toutes les questions d’un QCM.' },
  { id: 'vf-15', module: 'vraiFaux', nom: '15+ en Vrai/Faux', quoi: 'Donner au moins 15 bonnes réponses en 60 secondes.' },
  { id: 'entreprise-sans-indice', module: 'calcul', nom: 'Entreprise bouclée sans indice', quoi: 'Réussir tous les calculs d’une entreprise sans indice ni solution.' },
]
// Badges des modules « classer » et « cas » (ajoutés après les trois premiers).
export const BADGES_PLUS = [
  { id: 'classer-parfait', module: 'classer', nom: 'Tout bien rangé', quoi: 'Ranger tous les éléments d’un exercice dans la bonne catégorie, du premier coup.' },
  { id: 'cas-parfait', module: 'cas', nom: 'Cas résolu', quoi: 'Réussir toutes les étapes d’un cas, du premier coup.' },
  { id: 'lecture-parfaite', module: 'lecture', nom: 'Texte sans faute', quoi: 'Répondre juste à toutes les questions d’un texte.' },
  { id: 'epreuve-reussie', module: 'epreuve', nom: 'Épreuve réussie', quoi: 'Obtenir 14 sur 20 ou plus à une épreuve en conditions réelles.' },
]
export const TOUS_LES_BADGES = [...BADGES, ...BADGES_PLUS]
// Badges proposés par un Labo : ceux de ses modules affichés.
export const badgesDuLabo = (modules) => TOUS_LES_BADGES.filter((b) => modules.includes(b.module))

// Titre atteint avec un total d'XP, et ce qu'il reste à gagner pour le suivant.
export function titreDe(xp, titres = TITRES) {
  const v = Math.max(0, Math.round(Number(xp) || 0))
  let index = 0
  titres.forEach((t, i) => { if (v >= t.seuil) index = i })
  const actuel = titres[index]
  const suivant = titres[index + 1] || null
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

// `silencieux` : écriture venue de la synchronisation (le magasin de données est déjà à jour).
export function ecrireLabo(compte, etat, silencieux = false) {
  const propre = proprete(etat)
  copie = { ...copie, [compte]: propre }
  try {
    const tout = lireTout() || {}
    localStorage.setItem(CLE_LABO, JSON.stringify({ ...tout, [compte]: propre }))
  } catch { /* stockage indisponible : la copie en mémoire suffit pour cette session */ }
  if (!silencieux && typeof window !== 'undefined') window.dispatchEvent?.(new Event('stmg-labo'))
  return propre
}

// Plafond d'XP du Labo par compte et par jour : rejouer le même QCM en boucle ne fait plus grimper l'XP du site ni les pièces.
export const PLAFOND_XP_JOUR = 200
export const CLE_XP_JOUR = 'stmg_labo_xpjour_v1'
let xpJourMemoire = {}
// Renvoie la part de `n` encore accordée aujourd'hui (0 si le plafond est atteint) et la compte. Stockage bloqué : copie en mémoire.
export function xpAutorise(compte, n, jour = todayKey()) {
  const veut = Math.max(0, Math.round(Number(n) || 0))
  let tout = xpJourMemoire
  try { const v = JSON.parse(localStorage.getItem(CLE_XP_JOUR) || 'null'); if (v && typeof v === 'object') tout = v } catch { /* mémoire seule */ }
  const ligne = tout[compte]?.jour === jour ? Number(tout[compte].xp) || 0 : 0
  const accorde = Math.min(veut, Math.max(0, PLAFOND_XP_JOUR - ligne))
  const suivant = { ...tout, [compte]: { jour, xp: ligne + accorde } }
  xpJourMemoire = suivant
  try { localStorage.setItem(CLE_XP_JOUR, JSON.stringify(suivant)) } catch { /* mémoire seule */ }
  return accorde
}

// Ajoute de l'XP : renvoie le nouvel état et, si on vient de changer de titre, le nouveau titre.
export function gagnerXp(etat, n, titres = TITRES) {
  const gain = Math.max(0, Math.round(Number(n) || 0))
  const avant = titreDe(etat.xp, titres)
  const suivant = proprete({ ...etat, xp: etat.xp + gain })
  const apres = titreDe(suivant.xp, titres)
  return { etat: suivant, gain, nouveauTitre: apres.index > avant.index ? apres.nom : null }
}

// Débloque un badge (une seule fois) : renvoie le nouvel état et si c'est une nouveauté.
export function debloquerBadge(etat, id) {
  if (!TOUS_LES_BADGES.some((b) => b.id === id) || etat.badges[id]) return { etat, nouveau: false }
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
