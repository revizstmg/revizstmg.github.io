// Jeu de maths : UNE entreprise que l'élève fait grandir tout au long du programme.
// Chaque thème est une « mission » écrite comme une suite de scènes (dialogue, choix, calcul) : un seul geste par scène,
// de l'argent virtuel et des niveaux pour donner envie, et le cours qui n'apparaît que comme fiche d'aide (pendant le jeu)
// puis fiche de révision (à la fin). Pour ajouter un thème : ajouter une entrée dans JEUX.

export const PERSOS = {
  lea: { nom: 'Léa', emoji: '👩‍🚀', role: 'ton associée', couleur: '#0f766e' },
  karim: { nom: 'Karim', emoji: '🧮', role: 'le comptable', couleur: '#1d4ed8' },
  mehdi: { nom: 'Mehdi', emoji: '🚚', role: 'le fournisseur', couleur: '#b45309' },
  roux: { nom: 'Mme Roux', emoji: '🏦', role: 'la banquière', couleur: '#7c3aed' },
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
    if (j && typeof j === 'object') return { nom: j.nom || '', caisse: j.caisse ?? CAISSE_DEPART, gagne: j.gagne ?? 0, missions: j.missions || {} }
  } catch { /* stockage indisponible */ }
  return { nom: '', caisse: CAISSE_DEPART, gagne: 0, missions: {} }
}
export function sauverJeu(compte, jeu) {
  try { localStorage.setItem(cle(compte), JSON.stringify(jeu)) } catch { /* stockage indisponible */ }
}

/* ───────── Les missions ───────── */
export const JEUX = {
  'math-c1': {
    titre: 'Les chiffres bougent',
    sousTitre: 'Taux d’évolution, coefficient multiplicateur, évolutions successives, indice',
    fiche: {
      aide: [
        { id: 'taux', titre: 'Taux d’évolution', lignes: ['**t = (valeur finale − valeur de départ) ÷ valeur de départ**', 'Exemple : de 80 000 à 92 000 → (92 000 − 80 000) ÷ 80 000 = 0,15 = **+15 %**.'] },
        { id: 'cm', titre: 'Coefficient multiplicateur', lignes: ['**CM = 1 + t**   (hausse de 10 % → 1,10 ; baisse de 20 % → 0,80)', 'Valeur finale = valeur de départ × CM.'] },
        { id: 'successives', titre: 'Évolutions successives', lignes: ['On **multiplie les coefficients**, on n’additionne pas les taux.', '+15 % puis +15 % : 1,15 × 1,15 = 1,3225 → **+32,25 %**.'] },
        { id: 'reciproque', titre: 'Taux réciproque', lignes: ['Pour revenir au départ : **CM réciproque = 1 ÷ CM**.', 'Après −20 % (CM 0,8) : 1 ÷ 0,8 = 1,25 → il faut **+25 %**.'] },
        { id: 'indice', titre: 'Indice base 100', lignes: ['**Indice = (valeur ÷ valeur de base) × 100**', 'Base 80 000 (indice 100) ; 104 000 → indice **130**, soit +30 %.'] },
        { id: 'points', titre: 'Points de pourcentage', lignes: ['De 12 % à 15 % : **+3 points de pourcentage**.', 'En relatif : 3 ÷ 12 = **+25 %** (ce n’est pas la même chose).'] },
      ],
      revision: [
        'Taux d’évolution : t = (VF − VD) ÷ VD',
        'Coefficient multiplicateur : CM = 1 + t',
        'Évolutions successives : CM global = CM₁ × CM₂',
        'Taux réciproque : CM réciproque = 1 ÷ CM',
        'Indice base 100 : (valeur ÷ base) × 100',
        'Attention : « points de pourcentage » ≠ « pourcentage d’évolution »',
      ],
    },
    scenes: [
      { type: 'dialogue', perso: 'lea', texte: 'Ça y est, **{nom}** est ouverte ! Moi, c’est Léa, ton associée. On vend des box-repas pour étudiants. Tout ce qu’on gagne tombe dans la caisse : tu vas la faire grossir.' },
      { type: 'dialogue', perso: 'karim', texte: 'Moi, je tiens les comptes. En janvier, on a encaissé **80 000 €**. En février, **92 000 €**. Les investisseurs veulent savoir : ça a augmenté de combien, en pourcentage ?' },
      { type: 'saisie', perso: 'karim', question: 'De combien de % le chiffre d’affaires a-t-il augmenté ?', reponse: 15, accepte: [0.15], tolerance: 0.1, unite: '%', aide: 'taux', indice: 'Taux = (valeur finale − valeur de départ) ÷ valeur de départ.', explication: '(92 000 − 80 000) ÷ 80 000 = 0,15, soit **+15 %**.', gain: 300 },
      { type: 'dialogue', perso: 'mehdi', texte: 'Salut ! Petite nouvelle de ma part : le carton d’ingrédients passe de **50 €** à… **+10 %**. Désolé, c’est la vie !' },
      { type: 'choix', perso: 'mehdi', question: 'Quel est le nouveau prix du carton ?', cartes: [{ t: '55 €', ok: true, retour: '50 × 1,10 = 55 €. Une hausse de 10 %, c’est × 1,10.' }, { t: '60 €', retour: 'Non : +10 % de 50 €, ce sont 5 €, pas 10 €.' }, { t: '51 €', retour: 'Non : 10 % de 50 €, ce sont 5 €. Il y a 5 € de plus, pas 1 €.' }], aide: 'cm', gain: 200 },
      { type: 'dialogue', perso: 'karim', texte: 'Astuce de pro : le **coefficient multiplicateur**. Une hausse de 10 %, c’est × 1,10. On l’obtient avec **CM = 1 + t**.' },
      { type: 'saisie', perso: 'karim', question: 'Les ventes de smoothies baissent de 20 %. Quel est le coefficient multiplicateur ?', reponse: 0.8, tolerance: 0.001, aide: 'cm', indice: 'Une baisse de 20 %, c’est t = −0,20. Donc CM = 1 + (−0,20).', explication: 'CM = 1 − 0,20 = **0,80**.', gain: 300 },
      { type: 'dialogue', perso: 'lea', texte: '**Soldes !** On fait −30 %. Et pour les clients fidèles, encore −10 % sur le prix déjà soldé.' },
      { type: 'choix', perso: 'lea', question: 'Au final, quelle est la remise totale ?', cartes: [{ t: '−40 %', retour: 'Non : les pourcentages ne s’additionnent pas, la 2e remise porte sur un prix déjà réduit.' }, { t: '−37 %', ok: true, retour: '0,70 × 0,90 = 0,63 : on paie 63 % du prix, soit −37 %.' }, { t: '−33 %', retour: 'Non : 0,70 × 0,90 = 0,63, donc −37 %.' }], aide: 'successives', gain: 300 },
      { type: 'saisie', perso: 'karim', question: 'Le chiffre d’affaires augmente de 15 % deux années de suite. Quelle est l’évolution globale, en % ?', reponse: 32.25, tolerance: 0.05, unite: '%', aide: 'successives', indice: 'On multiplie les coefficients : 1,15 × 1,15. Puis on repasse en % avec CM − 1.', explication: '1,15 × 1,15 = 1,3225 → **+32,25 %** (et pas +30 %).', gain: 400 },
      { type: 'dialogue', perso: 'roux', texte: 'Bonjour, Mme Roux, votre banquière. Je vois que votre activité a **monté de 50 %** en mars, puis **baissé de 50 %** en avril. Vous êtes donc revenus à votre point de départ ?' },
      { type: 'choix', perso: 'roux', question: 'Que répondez-vous à la banquière ?', cartes: [{ t: 'Oui : +50 − 50 = 0', retour: 'Piège classique ! Les deux taux ne portent pas sur la même valeur.' }, { t: 'Non : on est à −25 %', ok: true, retour: '1,5 × 0,5 = 0,75 : on est à **−25 %** du départ.' }, { t: 'Non : on est à −50 %', retour: '1,5 × 0,5 = 0,75, donc −25 %, pas −50 %.' }], aide: 'successives', gain: 400 },
      { type: 'saisie', perso: 'roux', question: 'Pour effacer une baisse de 20 %, de combien de % faut-il remonter ?', reponse: 25, tolerance: 0.05, unite: '%', aide: 'reciproque', indice: 'Taux réciproque : CM réciproque = 1 ÷ CM. Ici CM = 0,8.', explication: '1 ÷ 0,8 = 1,25 → il faut **+25 %**.', gain: 500 },
      { type: 'dialogue', perso: 'karim', texte: 'Pour comparer plusieurs années, on met la première à **100** : c’est l’**indice base 100**. 2023 = 80 000 € = indice 100.' },
      { type: 'saisie', perso: 'karim', question: 'En 2025, le chiffre d’affaires est de 104 000 €. Quel est l’indice (base 100 en 2023) ?', reponse: 130, tolerance: 0.1, aide: 'indice', indice: 'Indice = (104 000 ÷ 80 000) × 100.', explication: '(104 000 ÷ 80 000) × 100 = **130**, soit +30 % depuis 2023.', gain: 400 },
      { type: 'dialogue', perso: 'lea', texte: 'Dernier piège : notre **part de marché** passe de **12 %** à **15 %**.' },
      { type: 'choix', perso: 'lea', question: 'Comment décrit-on correctement cette différence ?', cartes: [{ t: '+3 points de pourcentage', ok: true, retour: '15 % − 12 % = 3 points. (En relatif, ce serait +25 % : 3 ÷ 12.)' }, { t: '+3 %', retour: 'On dit « points » pour une différence entre deux pourcentages.' }, { t: '+15 %', retour: 'Non : 15 % est la nouvelle part, pas l’évolution.' }], aide: 'points', gain: 300 },
      { type: 'dialogue', perso: 'roux', texte: 'Dernière épreuve. Je vous accorde le prêt si votre CA **grimpe de 40 % en deux mois**. Le premier mois, vous faites **+20 %**.' },
      { type: 'saisie', perso: 'roux', question: 'Quelle hausse (en %, arrondie à 0,1) faut-il le 2e mois ?', reponse: 16.7, tolerance: 0.06, unite: '%', aide: 'successives', indice: 'CM global = 1,40 = 1,20 × CM₂. Donc CM₂ = 1,40 ÷ 1,20.', explication: '1,40 ÷ 1,20 ≈ 1,1667 → **+16,7 %** le 2e mois.', gain: 600 },
    ],
  },
}
