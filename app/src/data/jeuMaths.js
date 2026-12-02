// Jeu de maths : UNE entreprise que l'élève fait grandir tout au long du programme.
// Chaque thème est une « mission » écrite comme une suite de scènes (dialogue, choix, calcul) : un seul geste par scène,
// de l'argent virtuel et des niveaux pour donner envie, et le cours qui n'apparaît que comme fiche d'aide (pendant le jeu)
// puis fiche de révision (à la fin). Pour ajouter un thème : ajouter une entrée dans JEUX.

// Chaque personnage = un MÉTIER crucial de l'entreprise. Un chapitre de maths = un poste : l'élève comprend à quoi servent les maths du chapitre.
export const PERSOS = {
  lea: { nom: 'Léa', emoji: '👩‍🚀', role: 'ta cofondatrice', couleur: '#0f766e' },
  karim: { nom: 'Karim', emoji: '🧮', role: 'le comptable', couleur: '#1d4ed8' },
  mehdi: { nom: 'Mehdi', emoji: '🚚', role: 'le responsable logistique', couleur: '#b45309' },
  ines: { nom: 'Inès', emoji: '🏭', role: 'la directrice de production', couleur: '#be123c' },
  samir: { nom: 'Samir', emoji: '📊', role: 'l’analyste marketing', couleur: '#0369a1' },
  nadia: { nom: 'Nadia', emoji: '🛡️', role: 'la gestionnaire des risques', couleur: '#6d28d9' },
  paul: { nom: 'Paul', emoji: '🔍', role: 'le responsable qualité', couleur: '#047857' },
  roux: { nom: 'Mme Roux', emoji: '🏦', role: 'la banquière', couleur: '#7c3aed' },
  zoe: { nom: 'Zoé', emoji: '📐', role: 'l’architecte d’intérieur', couleur: '#c2410c' },
  yanis: { nom: 'Yanis', emoji: '💻', role: 'le développeur', couleur: '#334155' },
}

export const NIVEAUX = ['Stand de marché', 'Petite boutique', 'Boutique en ville', 'Enseigne régionale', 'Chaîne nationale']
export const PALIER = 1500 // € gagnés pour passer au niveau suivant
export const CAISSE_DEPART = 2000

export const niveauDe = (gagne) => Math.min(NIVEAUX.length - 1, Math.floor(Math.max(0, gagne) / PALIER))

/* ───────── Calculatrice intégrée : une expression tapée (« 92000/80000-1 ») est évaluée en direct ───────── */
export function evalExpr(source) {
  const s = String(source ?? '')
    .replace(/[€%\s  ]/g, '')
    .replace(/,/g, '.')
    .replace(/[×x·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–]/g, '-')
  if (!s) return null
  let i = 0
  const peek = () => s[i]
  function nombre() {
    const m = s.slice(i).match(/^\d+(?:\.\d+)?|^\.\d+/)
    if (!m) throw new Error('nombre attendu')
    i += m[0].length
    return parseFloat(m[0])
  }
  function atome() {
    if (peek() === '(') { i++; const v = somme(); if (peek() !== ')') throw new Error('parenthèse'); i++; return v }
    return nombre()
  }
  function puissance() {
    const base = atome()
    if (peek() === '^') { i++; return base ** facteur() }
    return base
  }
  function facteur() {
    if (peek() === '-') { i++; return -facteur() }
    if (peek() === '+') { i++; return facteur() }
    return puissance()
  }
  function produit() {
    let v = facteur()
    while (peek() === '*' || peek() === '/') { const op = s[i++]; const w = facteur(); v = op === '*' ? v * w : v / w }
    return v
  }
  function somme() {
    let v = produit()
    while (peek() === '+' || peek() === '-') { const op = s[i++]; const w = produit(); v = op === '+' ? v + w : v - w }
    return v
  }
  try {
    const v = somme()
    return i === s.length && Number.isFinite(v) ? v : null
  } catch { return null }
}

// Une réponse est juste si l'une des valeurs acceptées est atteinte (à la tolérance près).
export function reponseJuste(scene, texte) {
  const v = evalExpr(texte)
  if (v === null) return false
  const tol = scene.tolerance ?? 0.01
  return [scene.reponse, ...(scene.accepte || [])].some((a) => Math.abs(v - a) <= tol)
}

/* ───────── Sauvegarde sur l'appareil (par compte) ───────── */
const cle = (compte) => `stmg_jeu_maths:${compte || 'local'}`
export function chargerJeu(compte) {
  try {
    const j = JSON.parse(localStorage.getItem(cle(compte)) || 'null')
    if (j && typeof j === 'object') return { nom: j.nom || '', caisse: j.caisse ?? CAISSE_DEPART, gagne: j.gagne ?? 0, missions: j.missions || {}, badges: j.badges || {}, chapitres: j.chapitres || {}, notions: j.notions || {}, payes: j.payes || {}, historique: Array.isArray(j.historique) ? j.historique : [], defis: j.defis || {} }
  } catch { /* stockage indisponible */ }
  return { nom: '', caisse: CAISSE_DEPART, gagne: 0, missions: {}, badges: {}, chapitres: {}, notions: {}, payes: {}, historique: [], defis: {} }
}
export function sauverJeu(compte, jeu) {
  try { localStorage.setItem(cle(compte), JSON.stringify(jeu)) } catch { /* stockage indisponible */ }
}

/* ───────── Mode de révision des maths : « reviser » (formules + exercices) ou « entreprise » (le jeu) ───────── */
const CLE_MODE = 'stmg_maths_mode'
export const modeMaths = () => { try { const m = localStorage.getItem(CLE_MODE); return m === 'reviser' || m === 'entreprise' ? m : null } catch { return null } }
export const choisirModeMaths = (m) => { try { localStorage.setItem(CLE_MODE, m) } catch { /* stockage indisponible */ } }
export const accueilMaths = () => ({ reviser: '/maths-reviser', entreprise: '/jeu-maths' })[modeMaths()] || '/maths-mode'

/* ───────── Les missions (une par chapitre, un fichier par mission dans ./jeux/) ─────────
   Format d'une mission :
   { titre, sousTitre,
     metier: { perso, poste, emoji, mission, outil, enjeu, bilan, badge: { nom, emoji } },
     fiche: { metier: [lignes], aide: [{ id, titre, lignes }], revision: [lignes] },
     scenes: [ dialogue | choix | saisie ] }  */
import mathC1 from './jeux/math-c1.js'
import mathC2 from './jeux/math-c2.js'
import mathC3 from './jeux/math-c3.js'
import mathC4 from './jeux/math-c4.js'
import mathC5 from './jeux/math-c5.js'
import mathC6 from './jeux/math-c6.js'
import mathC8 from './jeux/math-c8.js'
import p1C1 from './jeux/p1-math-c1.js'
import p1C2 from './jeux/p1-math-c2.js'
import p1C3 from './jeux/p1-math-c3.js'
import p1C4 from './jeux/p1-math-c4.js'
import p1C5 from './jeux/p1-math-c5.js'
import p1C6 from './jeux/p1-math-c6.js'
import p1C7 from './jeux/p1-math-c7.js'

const TOUS = { 'math-c1': mathC1, 'math-c2': mathC2, 'math-c3': mathC3, 'math-c4': mathC4, 'math-c5': mathC5, 'math-c6': mathC6, 'math-c8': mathC8, 'p1-math-c1': p1C1, 'p1-math-c2': p1C2, 'p1-math-c3': p1C3, 'p1-math-c4': p1C4, 'p1-math-c5': p1C5, 'p1-math-c6': p1C6, 'p1-math-c7': p1C7 }
export const JEUX = Object.fromEntries(Object.entries(TOUS).filter(([, m]) => m))
