// Les objets autour du livre : cartes de révision, symboles des matières, anneau de progression, particules.
import { AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Points, PointsMaterial, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { texturesCarte, textureHalo } from './textures.js'
import { QUIZ } from './quiz.js'
import { doux } from './partition.js'

export function creerMatieres(leger) {
  // Le vernis (clearcoat) coûte un reflet de plus par pixel : ordinateur seulement.
  const Laque = leger ? MeshStandardMaterial : MeshPhysicalMaterial
  const vernis = leger ? {} : { clearcoat: 0.9, clearcoatRoughness: 0.18 }
  return {
    or: new MeshStandardMaterial({ color: '#e2bb69', roughness: 0.24, metalness: 1 }),
    laiton: new MeshStandardMaterial({ color: '#c99f4e', roughness: 0.38, metalness: 1 }),
    vert: new Laque({ color: '#159a74', roughness: 0.34, metalness: 0.05, ...vernis }),
    ivoire: new Laque({ color: '#f3ead6', roughness: 0.42, metalness: 0, ...vernis }),
    // Couleurs des matières sur le site, un peu éclaircies pour la lumière de la scène.
    ambre: new Laque({ color: '#e07a1f', roughness: 0.32, ...vernis }),
    bleu: new Laque({ color: '#2f6bea', roughness: 0.3, ...vernis }),
    rouge: new Laque({ color: '#e5484d', roughness: 0.32, ...vernis }),
    nuit: new Laque({ color: '#27408f', roughness: 0.4, ...vernis }),
    feu: new MeshStandardMaterial({ color: '#ff7a1a', emissive: '#ff4d00', emissiveIntensity: 0.55, roughness: 0.35 }),
    coeurFeu: new MeshStandardMaterial({ color: '#ffd35c', emissive: '#ffb020', emissiveIntensity: 0.9, roughness: 0.4 }),
    verre: new Laque({ color: '#8fd3bb', roughness: 0.3, metalness: 0, transparent: true, opacity: 0.32, ...vernis }),
  }
}

// Fusionner les pièces d'une même matière : un seul appel de dessin par matière.
function piece(matiere, ...geos) {
  const m = new Mesh(mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g))), matiere)
  geos.forEach((g) => g.dispose())
  m.castShadow = m.receiveShadow = true
  return m
}
const place = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z)
const tige = (a, b, r) => new TubeGeometry(new CatmullRomCurve3([new Vector3(...a), new Vector3(...b)]), 1, r, 8)
const groupe = (...e) => { const g = new Group(); g.add(...e); return g }
const tourner = (profil, seg = 40) => new LatheGeometry(profil.map(([x, y]) => new Vector2(x, y)), seg)

function rectangle(l, h, r) {
  const s = new Shape(), x = -l / 2, y = -h / 2
  s.moveTo(x + r, y); s.lineTo(x + l - r, y); s.quadraticCurveTo(x + l, y, x + l, y + r); s.lineTo(x + l, y + h - r); s.quadraticCurveTo(x + l, y + h, x + l - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}

export function creerCarte(i, { leger, anisotropie, matieres }) {
  const l = 1.05, h = 1.45, e = 0.03
  const corps = new ExtrudeGeometry(rectangle(l, h, 0.09), { depth: e, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 })
  place(corps, 0, 0, -e / 2)
  const face = new ShapeGeometry(rectangle(l, h, 0.09), 8)
  const p = face.attributes.position, uv = face.attributes.uv
  for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / l + 0.5, p.getY(k) / h + 0.5)
  const [r, v] = texturesCarte(QUIZ[i], leger ? 0.8 : 1.2, anisotropie).map((map) => new MeshStandardMaterial({ map, roughness: 0.5, envMapIntensity: 0.6 }))
  const tranche = new Mesh(corps, matieres.or), recto = new Mesh(face, r), verso = new Mesh(face, v)
  tranche.castShadow = true; recto.receiveShadow = verso.receiveShadow = true
  recto.position.z = e / 2 + 0.0135; verso.position.z = -e / 2 - 0.0135; verso.rotation.y = Math.PI
  const pivot = groupe(tranche, recto, verso)
  return {
    objet: groupe(pivot),
    // La carte se retourne quand l'élève a répondu à sa question.
    retournee: false, tour: 0,
    animer(_t, _etape, dt = 0) { this.tour += ((this.retournee ? 1 : 0) - this.tour) * (dt ? 1 - Math.exp(-dt * 6) : 1); pivot.rotation.y = Math.PI * this.tour },
  }
}

// ---- Symboles des matières ----
const SYMBOLES = {
  // Droit : la balance, dont le fléau oscille.
  balance(m) {
    const fixe = piece(m.or, tourner([[0, -0.78], [0.4, -0.78], [0.4, -0.71], [0.3, -0.67], [0.1, -0.62], [0.05, -0.5], [0.045, 0.45], [0.08, 0.5], [0.045, 0.55], [0.03, 0.62], [0, 0.66]]))
    const f = piece(m.or, tige([-0.62, 0, 0], [0.62, 0, 0], 0.028), place(new SphereGeometry(0.05, 16, 12), -0.62), place(new SphereGeometry(0.05, 16, 12), 0.62))
    const plateau = (x) => { const g = groupe(piece(m.laiton, tige([0, 0, 0], [-0.24, -0.62, 0], 0.008), tige([0, 0, 0], [0.24, -0.62, 0], 0.008), tige([0, 0, 0], [0, -0.62, 0.24], 0.008)), piece(m.ambre, place(tourner([[0, -0.11], [0.12, -0.1], [0.22, -0.05], [0.27, 0], [0.25, 0], [0.2, -0.04], [0.1, -0.08], [0, -0.09]]), 0, -0.62))); g.position.x = x; return g }
    const a = plateau(-0.62), b = plateau(0.62), fleau = groupe(f, a, b); fleau.position.y = 0.5
    return { objet: groupe(fixe, fleau), animer(t) { const k = Math.sin(t * 0.9) * 0.1; fleau.rotation.z = k; a.rotation.z = b.rotation.z = -k } }
  },
  // Économie : la croissance.
  croissance(m) {
    const b = [0.42, 0.68, 1.02].map((h, i) => place(new RoundedBoxGeometry(0.28, h, 0.28, 3, 0.05), (i - 1) * 0.38, h / 2 - 0.68))
    const c = new CatmullRomCurve3([[-0.62, -0.02, 0.05], [-0.2, 0.2, 0.05], [0.12, 0.34, 0.05], [0.56, 0.78, 0.05]].map((v) => new Vector3(...v)))
    const pointe = new ConeGeometry(0.1, 0.22, 20); pointe.rotateZ(-0.8); place(pointe, 0.62, 0.84, 0.05)
    return { objet: groupe(piece(m.ivoire, b[0]), piece(m.ambre, b[1]), piece(m.rouge, b[2]), piece(m.or, new TubeGeometry(c, 32, 0.034, 10), pointe)) }
  },
  // Gestion-finance : des pièces.
  pieces(m) {
    const piece1 = () => tourner([[0, -0.05], [0.4, -0.05], [0.43, -0.03], [0.43, 0.03], [0.4, 0.05], [0.35, 0.05], [0.34, 0.03], [0, 0.03]], 48)
    const pile = piece(m.or, place(piece1(), 0, -0.5), place(piece1(), 0.04, -0.39, 0.02), place(piece1(), -0.02, -0.28, -0.02))
    const debout = piece1(); debout.rotateX(Math.PI / 2)
    const envers = new CylinderGeometry(0.34, 0.34, 0.01, 40); envers.rotateX(Math.PI / 2); place(envers, 0, 0, -0.052)
    const e = new TorusGeometry(0.15, 0.027, 10, 32, Math.PI * 1.45); e.rotateZ(Math.PI * 0.275); place(e, 0.03, 0, 0.045)
    const barres = [0.045, -0.045].map((y) => place(new RoundedBoxGeometry(0.2, 0.034, 0.04, 2, 0.012), -0.08, y, 0.05))
    const seule = groupe(piece(m.or, debout, envers), piece(m.vert, e, ...barres)); seule.position.y = 0.24
    return { objet: groupe(pile, seule), animer(t) { seule.rotation.y = Math.sin(t * 0.55) * 0.7 } }
  },
  // Histoire-géographie : le globe.
  globe(m) {
    const lignes = [0, Math.PI / 3, (2 * Math.PI) / 3].map((a) => { const g = new TorusGeometry(0.482, 0.007, 6, 56); g.rotateY(a); return g })
    for (const y of [-0.24, 0, 0.24]) { const g = new TorusGeometry(Math.sqrt(0.482 ** 2 - y * y), 0.007, 6, 56); g.rotateX(Math.PI / 2); lignes.push(place(g, 0, y)) }
    const boule = groupe(piece(m.bleu, new SphereGeometry(0.475, 40, 28)), piece(m.or, ...lignes))
    const arc = new TorusGeometry(0.58, 0.024, 10, 48, Math.PI * 1.1); arc.rotateZ(-Math.PI * 0.55)
    const pied = place(tourner([[0, -0.82], [0.27, -0.82], [0.27, -0.77], [0.09, -0.73], [0.035, -0.66], [0.035, -0.56], [0, -0.56]]), 0, 0)
    return { objet: groupe(boule, piece(m.or, arc, pied)), animer(t) { boule.rotation.y = t * 0.28 } }
  },
  // La série de jours : une flamme qui danse.
  flamme(m) {
    const forme = (e, haut) => { const g = tourner([[0, -0.6], [0.2, -0.57], [0.36, -0.42], [0.42, -0.2], [0.36, 0.06], [0.22, 0.34], [0.1, 0.58], [0, 0.8]].map(([x, y]) => [x * e, y * e + haut]), 36), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 2.6 + 0.6) * 0.1 * Math.max(0, y + 0.5)) } g.computeVertexNormals(); return g }
    const dehors = piece(m.feu, forme(1, 0)), dedans = piece(m.coeurFeu, forme(0.6, -0.2)); dedans.position.z = 0.24
    return { objet: groupe(dehors, dedans), animer(t) { dehors.scale.set(1 + Math.sin(t * 5.1) * 0.02, 1 + Math.sin(t * 6.3) * 0.04, 1); dedans.scale.set(1, 1 + Math.sin(t * 7.7 + 1) * 0.07, 1); dehors.rotation.z = Math.sin(t * 2.3) * 0.04 } }
  },
  // L'objectif : la toque du diplôme.
  toque(m) {
    const plateau = new RoundedBoxGeometry(1.5, 0.07, 1.5, 3, 0.03), lisere = new RoundedBoxGeometry(1.53, 0.022, 1.53, 2, 0.01)
    const calotte = tourner([[0, -0.03], [0.5, -0.03], [0.53, -0.3], [0.5, -0.36], [0.46, -0.34], [0.44, -0.1], [0, -0.1]])
    const cordon = new TubeGeometry(new CatmullRomCurve3([[0, 0.07, 0], [0.34, 0.08, 0.34], [0.68, 0.06, 0.68], [0.75, -0.1, 0.75], [0.75, -0.34, 0.75]].map((v) => new Vector3(...v))), 28, 0.018, 8)
    const bouton = place(new SphereGeometry(0.06, 16, 12), 0, 0.06), gland = new Mesh(place(new CylinderGeometry(0.035, 0.075, 0.3, 16), 0, -0.15), m.or); gland.position.set(0.75, -0.32, 0.75); gland.castShadow = true
    return { objet: groupe(piece(m.nuit, plateau, calotte), piece(m.or, lisere, cordon, bouton), gland), animer(t) { gland.rotation.set(Math.sin(t * 1.3) * 0.16, 0, Math.sin(t * 1.7) * 0.2) } }
  },
  // Mercatique : la cible.
  cible(m) {
    const disque = (r, z) => { const g = new CylinderGeometry(r, r, 0.07, 48); g.rotateX(Math.PI / 2); return place(g, 0, 0, z) }
    const f = tige([0, 0, 0.06], [0.42, 0.34, 0.62], 0.02), pointe = new SphereGeometry(0.045, 12, 10)
    return { objet: groupe(piece(m.ivoire, disque(0.56, 0), disque(0.28, 0.04)), piece(m.rouge, disque(0.42, 0.02)), piece(m.or, disque(0.12, 0.06), f, place(pointe, 0.42, 0.34, 0.62), new TorusGeometry(0.56, 0.03, 10, 56))) }
  },
}
export const creerSymbole = (nom, matieres) => SYMBOLES[nom](matieres)

// L'anneau de maîtrise se remplit, les barres montent, le badge se pose. Aucun chiffre : rien à inventer.
export function creerProgres(m, leger) {
  const R = 1.28, seg = leger ? 72 : 140, rad = 12
  const points = Array.from({ length: seg + 1 }, (_, i) => { const a = Math.PI / 2 - (i / seg) * Math.PI * 1.62; return new Vector3(Math.cos(a) * R, Math.sin(a) * R, 0.03) })
  const arcGeo = new TubeGeometry(new CatmullRomCurve3(points), seg, 0.085, rad)
  const arc = new Mesh(arcGeo, m.or), tete = new Mesh(new SphereGeometry(0.125, 24, 18), m.or), rail = new Mesh(new TorusGeometry(R, 0.05, 12, leger ? 72 : 120), m.verre)
  arc.castShadow = tete.castShadow = true
  const etoile = new Shape()
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.17 : 0.37; etoile[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) }
  const eg = new ExtrudeGeometry(etoile, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 3 })
  const disque = new CylinderGeometry(0.62, 0.62, 0.12, leger ? 40 : 64); disque.rotateX(Math.PI / 2)
  const badge = groupe(piece(m.vert, disque), piece(m.or, new TorusGeometry(0.62, 0.055, 12, leger ? 48 : 72), place(eg, 0, 0, 0.08)))
  badge.position.y = 0.16
  const barres = [0.34, 0.5, 0.44, 0.7, 0.92].map((h, i) => {
    const b = new Mesh(place(new RoundedBoxGeometry(0.17, 1, 0.17, 3, 0.05), 0, 0.5), [m.bleu, m.ambre, m.vert, m.rouge, m.or][i])
    b.position.set((i - 2) * 0.27, -1.02, 0.62); b.userData.h = h * 0.62; b.castShadow = true
    return b
  })
  const total = arcGeo.index.count
  return {
    objet: groupe(rail, arc, tete, badge, ...barres),
    animer(t, etape) {
      const k = doux((etape - 2.35) / 0.65)
      const i = Math.round(k * seg)
      arcGeo.setDrawRange(0, Math.min(total, i * rad * 6)); tete.position.copy(points[i])
      badge.rotation.y = (1 - k) * -3 + Math.sin(t * 0.6) * 0.28
      barres.forEach((b, n) => { b.scale.y = Math.max(0.02, b.userData.h * doux(k * 1.7 - n * 0.16) * (1 + Math.sin(t * 0.8 + n) * 0.025)) })
    },
  }
}

export function creerParticules(nombre) {
  const g = new BufferGeometry(), p = new Float32Array(nombre * 3)
  // Suite de nombre d'or : bien répartie, identique d'une visite à l'autre.
  for (let i = 0; i < nombre; i++) { p[i * 3] = (((i * 0.618) % 1) - 0.5) * 15; p[i * 3 + 1] = (((i * 0.7548) % 1) - 0.5) * 9; p[i * 3 + 2] = (((i * 0.5698) % 1) - 0.62) * 7 }
  g.setAttribute('position', new BufferAttribute(p, 3))
  const o = new Points(g, new PointsMaterial({ map: textureHalo('rgba(234,211,155,1)'), color: '#ead39b', size: 0.085, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }))
  o.frustumCulled = false
  return o
}

/** Confettis d'une bonne réponse : une gerbe de deux secondes, un seul appel de dessin, rien à calculer le reste du temps. */
export function creerConfettis(nombre) {
  const o = new InstancedMesh(new BoxGeometry(0.09, 0.055, 0.006), new MeshStandardMaterial({ roughness: 0.45, emissiveIntensity: 0.2 }), nombre)
  const teintes = ['#ffd35c', '#ff7a1a', '#4f8bff', '#35c79a', '#ff6b70', '#fffaf0'].map((c) => new Color(c)), d = new Object3D()
  const v = Array.from({ length: nombre }, (_, i) => { o.setColorAt(i, teintes[i % teintes.length]); const a = i * 2.39996, r = 0.35 + ((i * 0.618) % 1) * 1.15; return [Math.cos(a) * r * 2.3, 2.9 + ((i * 0.7548) % 1) * 2.6, Math.sin(a) * r * 1.4 + 0.5, 3 + ((i * 0.5698) % 1) * 8] })
  o.frustumCulled = false; o.visible = false
  let age = 9
  return {
    objet: o,
    lancer(x, y, z) { age = 0; o.position.set(x, y, z); o.visible = true },
    animer(dt) {
      if (!o.visible) return
      age += dt
      if (age > 2.3) { o.visible = false; return }
      const frein = (1 - Math.exp(-age * 1.5)) / 1.5, fin = 1 - doux((age - 1.6) / 0.7)
      v.forEach(([vx, vy, vz, w], i) => { d.position.set(vx * frein, vy * frein - 2.1 * age * age * 0.62, vz * frein); d.rotation.set(w * age, w * age * 0.7, i); d.scale.setScalar(Math.max(0.001, fin)); d.updateMatrix(); o.setMatrixAt(i, d.matrix) })
      o.instanceMatrix.needsUpdate = true
    },
  }
}
