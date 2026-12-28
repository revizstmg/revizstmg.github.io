// Refait les images fixes de la scène 3D (repli sans WebGL ou en mouvement réduit, et livre de l'accueil).
// À relancer si la scène change : node scripts/images-scene.mjs
import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { chromium } from '@playwright/test'

const serveur = await createServer({ server: { port: 5199 }, logLevel: 'error' })
await serveur.listen()
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage()
  await p.route('**/*', (r) => (/^(https?:\/\/localhost|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort()))
  await p.goto('http://localhost:5199/')
  await p.waitForSelector('.vitrine')
  const images = await p.evaluate(async () => {
    const enWebp = (c, q) => c.toDataURL('image/webp', q).split(',')[1]
    const nouvelle = (l, h) => { const c = document.createElement('canvas'); Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: `${l}px`, height: `${h}px` }); document.body.append(c); return c }
    const { lancerScene } = await import('/src/vitrine/scene3d.js')
    const sortie = {}
    for (const [nom, l, h, leger] of [['src/vitrine/scene-large.webp', 1600, 950, false], ['src/vitrine/scene-moyenne.webp', 1200, 1330, true], ['src/vitrine/scene-etroite.webp', 780, 1688, true]]) {
      const c = nouvelle(l, h), s = await lancerScene(c, { leger, forcee: true })
      s.image(13.7, 0); sortie[nom] = enWebp(c, 0.8)
      s.detruire(); c.remove()
    }
    // Le livre seul, détouré.
    const T = await import('/node_modules/.vite/deps/three.js').catch(() => import('three'))
    const [{ creerLivre }, { creerMatieres, creerSymbole, creerCarte }, { studio }] = await Promise.all([import('/src/vitrine/livre.js'), import('/src/vitrine/objets.js'), import('/src/vitrine/scene3d.js')])
    const c = nouvelle(720, 440), r = new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true })
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.setPixelRatio(1); r.setSize(720, 440, false); r.shadowMap.enabled = true
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 720 / 440, 1, 40), m = creerMatieres(false), o = { leger: false, anisotropie: 8, matieres: m }
    scene.environment = studio(r); scene.environmentIntensity = 0.8
    const soleil = new T.DirectionalLight('#fff0d2', 2.6); soleil.position.set(-3, 6, 6); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.radius = 6; soleil.shadow.normalBias = 0.03; scene.add(soleil, new T.AmbientLight('#dfe9e2', 0.35))
    const poser = (f, p, rot, s) => { const g = new T.Group(); g.add(f.objet); g.position.set(...p); g.rotation.set(...rot); g.scale.setScalar(s); scene.add(g); f.animer?.(1, 0) }
    poser(creerLivre(o), [0, -0.45, 0], [-0.95, -0.22, 0.05], 1)
    poser(creerSymbole('balance', m), [-1.9, 0.15, 0.3], [0.08, 0.35, 0.03], 0.88)
    poser(creerSymbole('croissance', m), [1.95, -0.05, 0.2], [0.14, -0.45, 0], 0.88)
    poser(creerSymbole('pieces', m), [1.35, -0.9, 1.3], [0.36, -0.3, 0], 0.55)
    poser(creerCarte(1, o), [0.4, 0.86, -0.7], [0, -0.15, -0.08], 0.66)
    cam.position.set(0, 0.8, 9.2); cam.lookAt(0, 0.05, 0); r.render(scene, cam)
    sortie['src/pages/accueil-livre.webp'] = enWebp(c, 0.86)
    return sortie
  })
  for (const [nom, contenu] of Object.entries(images)) { const o = Buffer.from(contenu, 'base64'); writeFileSync(nom, o); console.log(nom, `${Math.round(o.length / 1024)} Ko`) }
} finally { await b.close(); await serveur.close() }
