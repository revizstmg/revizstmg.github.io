// Le livre ouvert : reliure, deux blocs de pages bombés et une feuille qui tourne vraiment (courbée, recto et verso).
import { BufferAttribute, BufferGeometry, BackSide, FrontSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { texturesPages, textureTranche } from './textures.js'
import { borner, doux } from './partition.js'

const L = 1.7, H = 2.3, EPAIS = 0.2
// Bombé d'une page : elle plonge dans la reliure, puis redescend vers la tranche.
const relief = (u) => 0.03 + EPAIS * (1 - Math.exp(-13 * u)) + 0.13 * Math.sin(Math.PI * Math.pow(borner(u), 0.62))

function bloc(sens, n, papier, tranche) {
  const g = new Group()
  const dessus = new PlaneGeometry(L, H, n, 1)
  const p = dessus.attributes.position
  for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + L / 2) / L; const v = sens > 0 ? u : 1 - u; p.setXYZ(i, sens * v * L, p.getY(i), relief(v)) }
  dessus.computeVertexNormals()
  const page = new Mesh(dessus, papier); page.receiveShadow = true; page.castShadow = true
  // Les trois côtés visibles : tête, pied et gouttière.
  const pos = [], uv = [], idx = []
  const mur = (points) => {
    const base = pos.length / 3
    points.forEach(([x, y, z], i) => { pos.push(x, y, z, x, y, 0); uv.push(i, z / 0.3, i, 0); if (i) { const a = base + (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } })
  }
  const bord = Array.from({ length: n + 1 }, (_, i) => i / n)
  mur(bord.map((u) => [sens * u * L, H / 2, relief(u)])); mur(bord.map((u) => [sens * u * L, -H / 2, relief(u)])); mur([[sens * L, -H / 2, relief(1)], [sens * L, H / 2, relief(1)]])
  const cotes = new BufferGeometry()
  cotes.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); cotes.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); cotes.setIndex(idx); cotes.computeVertexNormals()
  g.add(page, new Mesh(cotes, tranche))
  return g
}

export function creerLivre({ leger, anisotropie }) {
  const n = leger ? 16 : 30
  const feuilles = texturesPages(leger ? 0.85 : 1.35, anisotropie)
  const papier = (map, side = FrontSide) => new MeshStandardMaterial({ map, side, roughness: 0.82, metalness: 0, envMapIntensity: 0.55 })
  const tranche = new MeshStandardMaterial({ map: textureTranche(), roughness: 0.9, side: 2, envMapIntensity: 0.5 })
  const mGauche = papier(feuilles[0].gauche), mDroite = papier(feuilles[0].droite), mRecto = papier(feuilles[0].droite), mVerso = papier(feuilles[0].dos, BackSide)

  const racine = new Group()
  const cuir = new MeshStandardMaterial({ color: '#1d4239', roughness: 0.46, metalness: 0.12 })
  const dore = new MeshStandardMaterial({ color: '#d2a955', roughness: 0.24, metalness: 1 })
  for (const s of [-1, 1]) {
    const plat = new Mesh(new RoundedBoxGeometry(L + 0.16, H + 0.2, 0.07, 3, 0.03), cuir)
    plat.position.set(s * (L + 0.16) / 2, 0, -0.035); plat.castShadow = plat.receiveShadow = true
    const filet = new Mesh(new RoundedBoxGeometry(L + 0.185, H + 0.225, 0.018, 2, 0.009), dore)
    filet.position.set(s * (L + 0.16) / 2, 0, -0.035)
    racine.add(plat, filet)
  }
  racine.add(bloc(-1, n, mGauche, tranche), bloc(1, n, mDroite, tranche))
  // Marque-page doré qui dépasse en pied de page.
  const ruban = new Mesh(new TubeGeometry(new CatmullRomCurve3([[0, 1.1, 0.06], [0.02, 0, 0.07], [0.05, -1.1, 0.08], [0.12, -1.35, 0.02], [0.17, -1.62, -0.12]].map((v) => new Vector3(...v))), 24, 0.02, 6), dore)
  racine.add(ruban)

  // La feuille qui tourne.
  const geo = new PlaneGeometry(L, H, n, 1)
  const recto = new Mesh(geo, mRecto), verso = new Mesh(geo, mVerso)
  recto.castShadow = true; verso.receiveShadow = true
  const feuille = new Group(); feuille.add(recto, verso); racine.add(feuille)
  const pos = geo.attributes.position, nor = geo.attributes.normal
  const X = new Float32Array(n + 1), Z = new Float32Array(n + 1)

  let rang = 0
  const habiller = () => {
    const a = feuilles[rang % feuilles.length], b = feuilles[(rang + 1) % feuilles.length]
    mGauche.map = a.gauche; mRecto.map = a.droite; mVerso.map = b.dos; mDroite.map = b.droite
  }

  function courber(p) {
    const angle = Math.PI * p, force = Math.sin(Math.PI * p)
    // Près du repos, la feuille épouse exactement le bombé des pages.
    const libre = doux(borner(p / 0.16)) * doux(borner((1 - p) / 0.16))
    let x = 0, z = relief(0) + 0.05, repos = p < 0.5 ? 1 : -1
    for (let i = 0; i <= n; i++) {
      const u = i / n
      const dir = angle + force * (0.75 - 1.5 * u) * (p < 0.5 ? 1 : 0.8)
      if (i) { x += Math.cos(dir) * L / n; z += Math.sin(dir) * L / n }
      X[i] = repos * u * L * (1 - libre) + x * libre
      Z[i] = (relief(u) + 0.006) * (1 - libre) + Math.max(z, relief(u) * 0.6) * libre
    }
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1
      for (const j of [i, i + n + 1]) { pos.setX(j, X[i]); pos.setZ(j, Z[i]); nor.setXYZ(j, -dz / l, 0, dx / l) }
    }
    pos.needsUpdate = nor.needsUpdate = true
  }
  geo.computeBoundingSphere(); geo.boundingSphere.radius = 4
  habiller(); courber(0)

  // Une page toutes les six secondes : 2,2 s de mouvement, puis un temps de repos.
  const CYCLE = 6, DUREE = 2.2
  return {
    objet: racine,
    animer(t) {
      const depart = Math.max(0, t - 2.6), tour = Math.floor(depart / CYCLE)
      if (tour !== rang) { rang = tour; habiller() }
      courber(doux((depart - tour * CYCLE) / DUREE))
    },
  }
}
