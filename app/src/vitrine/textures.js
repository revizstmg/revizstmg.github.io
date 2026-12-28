// Toutes les images de la scène sont dessinées ici, sur des canevas : rien à télécharger.
// Les notions écrites sont de vraies notions du programme (vérifiées dans app/content).
import { CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three'

export const TEINTES = { vert: '#172d30', vertClair: '#2c5148', or: '#c8a24e', orClair: '#ead39b', papier: '#fbf6ea', encre: '#1c1813', doux: '#6f6557' }
const TITRE = "'Cormorant Garamond', Georgia, serif"
const TEXTE = "'Inter', system-ui, sans-serif"

export const policesPretes = () => Promise.race([
  Promise.all(['600 40px "Cormorant Garamond"', '500 20px Inter', '700 20px Inter'].map((f) => document.fonts?.load(f, 'éàœ'))).catch(() => {}),
  new Promise((ok) => setTimeout(ok, 1500)),
])

function toile(l, h, echelle, dessiner) {
  const c = document.createElement('canvas')
  c.width = Math.round(l * echelle); c.height = Math.round(h * echelle)
  const x = c.getContext('2d')
  x.scale(echelle, echelle)
  dessiner(x, l, h)
  return c
}
function texture(c, anisotropie) {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = anisotropie
  return t
}
function paragraphe(x, texte, gauche, haut, largeur, interligne) {
  let ligne = '', y = haut
  for (const mot of texte.split(' ')) {
    const essai = ligne ? `${ligne} ${mot}` : mot
    if (x.measureText(essai).width > largeur && ligne) { x.fillText(ligne, gauche, y); ligne = mot; y += interligne } else ligne = essai
  }
  if (ligne) x.fillText(ligne, gauche, y)
  return y + interligne
}

// ---- Les pages du livre (600 × 812) ----
const PAGES = [
  { matiere: 'Gestion-finance', titre: 'Le seuil de rentabilité', texte: 'Le chiffre d’affaires pour lequel l’entreprise ne réalise ni bénéfice ni perte.', formule: ['Seuil de rentabilité', 'Charges fixes', 'Taux de marge sur coût variable'], dessin: 'courbes' },
  { matiere: 'Droit', titre: 'Le contrat', texte: 'Un accord de volontés destiné à créer, modifier, transmettre ou éteindre des obligations.', liste: ['Consentement des parties', 'Capacité de contracter', 'Contenu licite et certain'], dessin: 'liste' },
  { matiere: 'Économie', titre: 'La valeur ajoutée', texte: 'La richesse réellement créée par une organisation au cours d’une période.', formule: ['Valeur ajoutée', 'Production − Consommations intermédiaires'], dessin: 'barres' },
  { matiere: 'Management', titre: 'Les décisions', texte: 'Trois niveaux, selon leur durée et leur portée pour l’organisation.', liste: ['Stratégique', 'Tactique', 'Opérationnelle'], dessin: 'pyramide' },
]

function page(x, l, h, d, numero, aDroite) {
  x.fillStyle = TEINTES.papier; x.fillRect(0, 0, l, h)
  // Ombre douce vers la reliure.
  const g = x.createLinearGradient(aDroite ? 0 : l, 0, aDroite ? 150 : l - 150, 0)
  g.addColorStop(0, 'rgba(84,62,24,.34)'); g.addColorStop(1, 'rgba(84,62,24,0)')
  x.fillStyle = g; x.fillRect(0, 0, l, h)
  const m = 62, w = l - m * 2
  x.fillStyle = '#84671b'; x.font = `700 17px ${TEXTE}`; x.letterSpacing = '3px'
  x.fillText(d.matiere.toUpperCase(), m, 88); x.letterSpacing = '0px'
  x.fillStyle = TEINTES.vert; x.font = `600 56px ${TITRE}`
  let y = paragraphe(x, d.titre, m, 150, w, 56)
  x.fillStyle = TEINTES.or; x.fillRect(m, y - 32, 84, 3)
  x.fillStyle = TEINTES.encre; x.font = `500 22px ${TEXTE}`
  y = paragraphe(x, d.texte, m, y + 14, w, 35) + 6
  if (d.formule) {
    x.fillStyle = '#efe6cf'; x.beginPath(); x.roundRect(m, y - 14, w, 124, 10); x.fill()
    x.fillStyle = TEINTES.or; x.fillRect(m, y - 14, 5, 124)
    x.textAlign = 'center'; x.fillStyle = TEINTES.vert; x.font = `600 27px ${TITRE}`
    x.fillText(`${d.formule[0]} =`, l / 2, y + 22)
    x.font = `600 19px ${TEXTE}`
    if (d.formule.length === 3) { x.fillText(d.formule[1], l / 2, y + 52); x.fillRect(l / 2 - 165, y + 61, 330, 2); x.fillText(d.formule[2], l / 2, y + 86) }
    else { x.font = `600 17px ${TEXTE}`; x.fillText(d.formule[1], l / 2, y + 66) }
    x.textAlign = 'left'; y += 146
  }
  if (d.dessin === 'liste') for (const t of d.liste) {
    x.fillStyle = TEINTES.vertClair; x.beginPath(); x.arc(m + 17, y + 12, 17, 0, 7); x.fill()
    x.strokeStyle = TEINTES.orClair; x.lineWidth = 3.5; x.beginPath(); x.moveTo(m + 9, y + 12); x.lineTo(m + 15, y + 18); x.lineTo(m + 25, y + 6); x.stroke()
    x.fillStyle = TEINTES.encre; x.font = `600 22px ${TEXTE}`; x.fillText(t, m + 52, y + 20); y += 62
  }
  const bas = h - 106
  if (d.dessin === 'courbes') {
    const haut = y + 8, dh = bas - haut
    x.strokeStyle = '#b9ab8c'; x.lineWidth = 2; x.beginPath(); x.moveTo(m, haut); x.lineTo(m, bas); x.lineTo(l - m, bas); x.stroke()
    x.lineWidth = 5; x.lineCap = 'round'
    x.strokeStyle = TEINTES.or; x.beginPath(); x.moveTo(m, bas); x.lineTo(l - m - 10, haut + 8); x.stroke()
    x.strokeStyle = TEINTES.vertClair; x.beginPath(); x.moveTo(m, bas - dh * 0.36); x.lineTo(l - m - 10, bas - dh * 0.62); x.stroke()
    // Croisement des deux droites : u = .36 dh + .26 dh u, avec u la part du chiffre d'affaires.
    const pente = (dh - 8) / dh, u = 0.36 / (pente - 0.26)
    x.fillStyle = TEINTES.vert; x.beginPath(); x.arc(m + u * (w - 10), bas - pente * u * dh, 10, 0, 7); x.fill()
    x.fillStyle = TEINTES.orClair; x.beginPath(); x.arc(m + u * (w - 10), bas - pente * u * dh, 4.5, 0, 7); x.fill()
  }
  if (d.dessin === 'barres') {
    const haut = y + 6, dh = bas - haut
    x.fillStyle = TEINTES.vertClair; x.beginPath(); x.roundRect(m + 20, haut, 150, dh, 8); x.fill()
    x.fillStyle = '#d8ccb0'; x.beginPath(); x.roundRect(l - m - 170, haut + dh * 0.46, 150, dh * 0.54, 8); x.fill()
    x.fillStyle = TEINTES.or; x.beginPath(); x.roundRect(l - m - 170, haut, 150, dh * 0.42, 8); x.fill()
  }
  if (d.dessin === 'pyramide') d.liste.forEach((t, i) => {
    const e = 200 + i * 128, hh = Math.min(66, (bas - y) / 3 - 10), yy = y + i * (hh + 10)
    x.fillStyle = [TEINTES.or, TEINTES.vertClair, TEINTES.vert][i]
    x.beginPath(); x.roundRect(l / 2 - e / 2, yy, e, hh, 8); x.fill()
    x.fillStyle = i ? TEINTES.papier : TEINTES.vert; x.font = `600 20px ${TEXTE}`; x.textAlign = 'center'; x.fillText(t, l / 2, yy + hh / 2 + 7); x.textAlign = 'left'
  })
  x.fillStyle = TEINTES.doux; x.font = `500 17px ${TITRE}`; x.textAlign = aDroite ? 'right' : 'left'
  x.fillText(String(numero), aDroite ? l - m : m, h - 48); x.textAlign = 'left'
}

/** Double pages : [{ gauche, droite, dos }]. « dos » est la page de gauche en miroir, pour le verso de la feuille qui tourne. */
export function texturesPages(echelle, anisotropie) {
  const faces = PAGES.map((d, i) => toile(600, 812, echelle, (x, l, h) => page(x, l, h, d, 12 + i, i % 2 === 1)))
  const feuilles = []
  for (let i = 0; i < PAGES.length; i += 2) {
    const dos = texture(faces[i], anisotropie); dos.wrapS = RepeatWrapping; dos.repeat.x = -1
    feuilles.push({ gauche: texture(faces[i], anisotropie), droite: texture(faces[i + 1], anisotropie), dos })
  }
  return feuilles
}

/** Tranche du livre : les feuilles serrées. */
export function textureTranche() {
  const c = toile(8, 128, 1, (x, l, h) => {
    x.fillStyle = '#f0e6d0'; x.fillRect(0, 0, l, h)
    for (let i = 0; i < h; i += 4) { x.fillStyle = i % 12 ? 'rgba(120,96,52,.22)' : 'rgba(120,96,52,.42)'; x.fillRect(0, i, l, 1.4) }
  })
  const t = texture(c, 4); t.wrapS = t.wrapT = RepeatWrapping
  return t
}

// ---- Les cartes de révision (420 × 580) ----
export const CARTES = [
  { matiere: 'Maths', question: 'Taux d’évolution\u00a0?', reponse: ['Valeur finale − valeur initiale', 'Valeur initiale'] },
  { matiere: 'Droit', question: 'Qu’est-ce qu’un contrat\u00a0?', reponse: ['Un accord de volontés'] },
  { matiere: 'Économie', question: 'Comment mesurer la croissance\u00a0?', reponse: ['Par la variation du PIB en volume'] },
]
export function texturesCarte(carte, echelle, anisotropie) {
  const recto = toile(420, 580, echelle, (x, l, h) => {
    x.fillStyle = '#fffdf8'; x.fillRect(0, 0, l, h)
    x.strokeStyle = '#dcc78e'; x.lineWidth = 2; x.beginPath(); x.roundRect(22, 22, l - 44, h - 44, 22); x.stroke()
    x.fillStyle = '#84671b'; x.font = `700 20px ${TEXTE}`; x.letterSpacing = '3px'; x.fillText(carte.matiere.toUpperCase(), 52, 82); x.letterSpacing = '0px'
    x.fillStyle = TEINTES.vert; x.font = `600 58px ${TITRE}`; paragraphe(x, carte.question, 52, 200, l - 104, 60)
    x.fillStyle = TEINTES.or; x.fillRect(52, h - 104, 70, 4)
    x.fillStyle = TEINTES.doux; x.font = `500 19px ${TEXTE}`; x.fillText('Retourne la carte', 52, h - 62)
  })
  const verso = toile(420, 580, echelle, (x, l, h) => {
    x.fillStyle = '#1f4038'; x.fillRect(0, 0, l, h)
    x.strokeStyle = '#8c7a49'; x.lineWidth = 2; x.beginPath(); x.roundRect(22, 22, l - 44, h - 44, 22); x.stroke()
    x.textAlign = 'center'; x.fillStyle = TEINTES.orClair; x.font = `600 42px ${TITRE}`
    if (carte.reponse.length === 2) {
      const fin = paragraphe(x, carte.reponse[0], l / 2, h / 2 - 78, l - 110, 46)
      x.fillRect(l / 2 - 110, fin - 26, 220, 3); paragraphe(x, carte.reponse[1], l / 2, fin + 26, l - 110, 46)
    } else paragraphe(x, carte.reponse[0], l / 2, h / 2 - 34, l - 110, 50)
  })
  return [texture(recto, anisotropie), texture(verso, anisotropie)]
}

/** Halo rond et doux : particules et ombres simplifiées du téléphone. */
export function textureHalo(couleur) {
  return texture(toile(64, 64, 1, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, couleur); g.addColorStop(0.35, couleur.replace(/[\d.]+\)$/, '.38)')); g.addColorStop(1, couleur.replace(/[\d.]+\)$/, '0)'))
    x.fillStyle = g; x.fillRect(0, 0, 64, 64)
  }), 1)
}

/** Fond de la scène : un halo de lumière derrière les objets, plus sombre là où se lit le texte. */
export function textureFond(etroit) {
  const l = etroit ? 400 : 1024, h = etroit ? 800 : 600
  const c = toile(l, h, 1, (x) => {
    x.fillStyle = '#152a2c'; x.fillRect(0, 0, l, h)
    const g = etroit ? x.createRadialGradient(l / 2, h * 0.27, 0, l / 2, h * 0.27, h * 0.44) : x.createRadialGradient(l / 2, h * 0.46, 0, l / 2, h * 0.46, l * 0.6)
    g.addColorStop(0, '#3a685c'); g.addColorStop(0.4, '#27494a'); g.addColorStop(1, '#152a2c')
    // Halo aplati sur grand écran : le bas de l'image rejoint la couleur de la page.
    x.save(); if (!etroit) { x.translate(0, h * 0.13); x.scale(1, 0.72) }
    x.fillStyle = g; x.fillRect(0, -h, l, h * 3); x.restore()
    // Un grain imperceptible évite les bandes visibles des dégradés sombres.
    const img = x.getImageData(0, 0, l, h), d = img.data
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 5; d[i] += n; d[i + 1] += n; d[i + 2] += n }
    x.putImageData(img, 0, 0)
  })
  return texture(c, 1)
}
