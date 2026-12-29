// Moteur de la scène : lumière, caméra, entrée en scène, défilement, souris, et réglage automatique de la qualité.
// Chargé seulement si l'appareil suit (capacites.js) et après l'affichage de la page.
import { ACESFilmicToneMapping, AmbientLight, BackSide, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShadowMaterial, BoxGeometry, SphereGeometry, Raycaster, Vector2, Vector3, WebGLRenderer } from 'three'
import { creerLivre } from './livre.js'
import { creerCarte, creerConfettis, creerMatieres, creerParticules, creerProgres, creerSymbole } from './objets.js'
import { CADRES, OBJETS, PLACES, arrivee, borner, doux, placeCarte, poseA, rebond } from './partition.js'
import { policesPretes, textureFond, textureHalo } from './textures.js'

const souffler = () => new Promise((ok) => setTimeout(ok))

// Un petit studio photo, dessiné ici, pour donner de vrais reflets à l'or et au vernis.
export function studio(renderer) {
  const s = new Scene()
  s.add(new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: '#1b3134', side: BackSide })))
  const panneau = (c, f, p, t) => { const m = new Mesh(new BoxGeometry(...t), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(f) })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m) }
  panneau('#fff3d8', 9, [0, 11, 3], [9, 5, 0.1])
  panneau('#ffe2ab', 6, [-11, 3, 5], [3, 9, 0.1])
  panneau('#cfe6dd', 3.5, [11, 1, 3], [2, 10, 0.1])
  panneau('#fff4dd', 2.6, [2, 5, 13], [9, 5, 0.1])
  panneau('#ffeccb', 2.2, [-3, -4, 13], [7, 2.5, 0.1])
  const g = new PMREMGenerator(renderer), rendu = g.fromScene(s, 0.035)
  g.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
  return rendu.texture
}

export async function lancerScene(toile, { leger, forcee = false, sansEntree = false, surPret, surArret }) {
  await policesPretes()
  const renderer = new WebGLRenderer({ canvas: toile, alpha: false, preserveDrawingBuffer: forcee, antialias: !leger || window.devicePixelRatio < 2, powerPreference: leger ? 'low-power' : 'default', failIfMajorPerformanceCaveat: !forcee })
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12
  const ombres = !leger
  renderer.shadowMap.enabled = ombres; renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, 1, 60)
  scene.environment = studio(renderer); scene.environmentIntensity = 0.88
  scene.add(new AmbientLight('#eaf5ee', 0.5))
  const soleil = new DirectionalLight('#fff0d2', 2.5); soleil.position.set(-3.5, 6.5, 7)
  if (ombres) { soleil.castShadow = true; soleil.shadow.mapSize.set(1536, 1536); soleil.shadow.radius = 10; soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.03; Object.assign(soleil.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 22 }) }
  const contre = new DirectionalLight('#9fd0bd', 1.1); contre.position.set(6, 2, -5)
  const lueur = new PointLight('#ffd98f', 16, 12, 2) // la lumière qui se promène
  scene.add(soleil, soleil.target, contre, lueur)

  const matieres = creerMatieres(leger), anisotropie = Math.min(leger ? 4 : 8, renderer.capabilities.getMaxAnisotropy())
  const options = { leger, anisotropie, matieres }
  const cadre = new Group(); scene.add(cadre)
  // Un objet à la fois, en rendant la main entre deux : la page reste réactive pendant la préparation.
  const acteurs = []
  for (const [id, o] of Object.entries(OBJETS)) {
    if (leger && o.mobile === false) continue
    const f = id === 'livre' ? creerLivre(options) : id.startsWith('carte') ? creerCarte(+id.slice(5), options) : id === 'progres' ? creerProgres(matieres, leger) : creerSymbole(id, matieres)
    const socle = new Group(); socle.add(f.objet); cadre.add(socle)
    acteurs.push({ id, ...o, ...f, socle, rang: acteurs.length, survol: 0, elan: 0, f, place: PLACES[placeCarte(+id.slice(5) || 0, 0)] })
    await souffler()
  }
  // Sol : ombre portée réelle sur ordinateur, simple halo sombre sur téléphone.
  const sol = ombres ? new Mesh(new PlaneGeometry(26, 14), new ShadowMaterial({ color: '#04100f', opacity: 0.32 })) : new Mesh(new PlaneGeometry(6.4, 2.6), new MeshBasicMaterial({ map: textureHalo('rgba(3,12,11,.62)'), transparent: true, depthWrite: false }))
  sol.rotation.x = -Math.PI / 2 + 0.12; sol.position.set(0, -2.72, 0); sol.receiveShadow = ombres; cadre.add(sol)
  const confettis = creerConfettis(leger ? 48 : 90); cadre.add(confettis.objet)
  const poussiere = creerParticules(leger ? 34 : 90); scene.add(poussiere)

  let etroit = false, dpr = Math.min(window.devicePixelRatio || 1, leger ? 1.6 : 1.75)
  const taille = () => {
    const l = toile.clientWidth || 1, h = toile.clientHeight || 1
    const avantEtroit = etroit
    etroit = l / h < 0.95
    if (!scene.background || avantEtroit !== etroit) { scene.background?.dispose(); scene.background = textureFond(etroit) }
    camera.aspect = l / h
    // Recule assez pour que la composition tienne en largeur, quel que soit l'écran.
    const demi = Math.tan((camera.fov * Math.PI) / 360)
    const base = etroit ? Math.max(17.4, 2.15 / (demi * camera.aspect)) : Math.max(11.4, 5.05 / (demi * camera.aspect))
    camera.userData.z = borner(base, 11.4, 26)
    camera.userData.haut = etroit ? (camera.userData.z * demi) * 0.47 : 0
    camera.updateProjectionMatrix(); renderer.setPixelRatio(dpr); renderer.setSize(l, h, false)
  }

  const vise = { etape: 0, x: 0, y: 0 }, cur = { etape: 0, x: 0, y: 0 }
  const pose = { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, poseCadre = { p: [0, 0, 0], r: [0, 0, 0], s: 1 }, regard = new Vector3()
  let t = sansEntree ? 5 : 0

  // L'objet pointé s'avance un peu. Test sur des sphères englobantes : quelques calculs, aucun parcours de triangles.
  const rayon = new Raycaster(), ici = new Vector3(), coin = new Vector2()
  let pointeur = false
  function sousLaSouris() {
    rayon.setFromCamera(coin.set(vise.x, -vise.y), camera)
    let choix = null, pres = Infinity
    for (const a of acteurs) {
      if (a.id === 'livre' || a.id === 'progres' || !a.socle.visible) continue
      a.socle.getWorldPosition(ici)
      if (rayon.ray.distanceSqToPoint(ici) < (0.66 * a.socle.scale.x) ** 2) { const d = ici.distanceToSquared(camera.position); if (d < pres) { pres = d; choix = a } }
    }
    return choix
  }

  function dessiner(dt) {
    t += dt
    const suivi = 1 - Math.exp(-dt * 5.5), souris = 1 - Math.exp(-dt * 3)
    cur.etape += (vise.etape - cur.etape) * suivi; cur.x += (vise.x - cur.x) * souris; cur.y += (vise.y - cur.y) * souris
    const intro = arrivee(t / 2.8), e = cur.etape
    poseA(CADRES[etroit ? 'etroit' : 'large'], e, poseCadre)
    cadre.position.set(poseCadre.p[0], etroit ? camera.userData.haut : poseCadre.p[1], poseCadre.p[2])
    cadre.scale.setScalar(poseCadre.s)
    cadre.rotation.set(cur.y * 0.07, cur.x * 0.13 - (1 - intro) * 0.55, 0)
    // La caméra s'avance à l'entrée, puis respire à peine entre deux étapes.
    camera.position.set(cur.x * 0.32, 0.5 - cur.y * 0.22, camera.userData.z + (1 - intro) * 3.2 + Math.sin(Math.PI * (e % 1)) * 0.55)
    camera.lookAt(regard.set(0, 0, 0))

    const vu = pointeur ? sousLaSouris() : null
    for (const a of acteurs) {
      a.survol += ((vu === a ? 1 : 0) - a.survol) * souris
      poseA(a.poses, e, pose)
      if (a.id.startsWith('carte')) {
        // La carte glisse vers sa place du quiz à mesure qu'on approche de l'étape 2.
        const w = doux(1 - Math.abs(e - 2)), g = (a.glisse ||= { p: [...a.place.p], r: [...a.place.r], s: a.place.s }), v = dt ? 1 - Math.exp(-dt * 5) : 1
        for (let n = 0; n < 3; n++) { g.p[n] += (a.place.p[n] - g.p[n]) * v; g.r[n] += (a.place.r[n] - g.r[n]) * v; pose.p[n] += (g.p[n] - pose.p[n]) * w; pose.r[n] += (g.r[n] - pose.r[n]) * w }
        g.s += (a.place.s - g.s) * v; pose.s += (g.s - pose.s) * w
      }
      a.elan = Math.max(0, a.elan - dt / 0.95)
      const saut = Math.sin(Math.PI * a.elan) * 0.42, tourne = doux(1 - a.elan) * (a.elan > 0 ? Math.PI * 2 : 0)
      const k = arrivee((t - a.ordre) / 1.5), taille1 = rebond((t - a.ordre) / 1.1), o = a.socle, ph = a.rang * 1.7
      const flotte = a.id === 'livre' ? 0.035 : 0.075
      const prof = 1 + (pose.p[2] + 1) * 0.12 // plus l'objet est proche, plus il suit la souris
      o.position.set(pose.p[0] + cur.x * 0.12 * prof, pose.p[1] + Math.sin(t * 0.62 + ph) * flotte - (1 - k) * 2.2 - cur.y * 0.07 * prof + saut, pose.p[2] - (1 - k) * 2.4 + a.survol * 0.28)
      o.rotation.set(pose.r[0] + Math.sin(t * 0.43 + ph) * 0.035, pose.r[1] + Math.sin(t * 0.37 + ph * 1.3) * (a.id === 'livre' ? 0.03 : 0.11) + (1 - k) * 1.6 + (a.id === 'livre' ? 0 : tourne), pose.r[2] + Math.sin(t * 0.51 + ph) * 0.025)
      o.scale.setScalar(Math.max(0.0001, pose.s * (a.id === 'progres' ? 1 : Math.max(0, t > a.ordre ? taille1 : 0)) * (1 + a.survol * 0.06)))
      o.visible = o.scale.x > 0.01
      if (o.visible) a.f.animer?.(t, e, dt)
    }
    confettis.animer(dt)
    lueur.position.set(Math.sin(t * 0.31) * 4 + cadre.position.x, 1.4 + Math.cos(t * 0.23) * 1.6, 3.2)
    poussiere.material.opacity = 0.55 * doux((t - 0.6) / 2)
    poussiere.rotation.y = t * 0.012 + cur.x * 0.03; poussiere.position.y = Math.sin(t * 0.17) * 0.25 + e * 0.45
    renderer.render(scene, camera)
  }

  // ---- Boucle : s'arrête dès que rien n'est à voir, baisse la qualité si l'appareil peine ----
  let image = 0, avant = 0, visible = true, pause = false, fini = false, lent = 0, compte = 0, somme = 0, fige = false
  const boucle = (now) => {
    image = 0
    if (fini) return
    const brut = now - avant; avant = now
    dessiner(Math.min(0.05, Math.max(0.001, brut / 1000)))
    if (!forcee && brut < 400) {
      somme += brut
      if (++compte === 45) {
        const moyenne = somme / compte; compte = somme = 0
        if (moyenne > 24) {
          lent++
          if (dpr > 1) { dpr = Math.max(1, dpr * 0.75); taille() }
          else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = soleil.castShadow = false; sol.visible = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true }) }
          else if (moyenne > 40 && lent > 3) { fige = true; surArret?.() }
        } else lent = 0
      }
    }
    relancer()
  }
  const relancer = () => { if (!fini && !image && visible && !pause && !fige && !document.hidden) image = requestAnimationFrame(boucle) }
  const reprendre = () => { avant = performance.now(); compte = somme = 0; relancer() }
  const stopper = () => { cancelAnimationFrame(image); image = 0 }
  // En pause, la scène suit encore le défilement, sans aucun mouvement d'elle-même.
  const unePose = () => { if (!fini && visible && (pause || fige)) { const garde = t; cur.etape = vise.etape; cur.x = cur.y = 0; dessiner(0); t = garde } }

  const surVisibilite = () => (document.hidden ? stopper() : reprendre())
  const perte = (ev) => { ev.preventDefault(); fige = true; stopper(); surArret?.(true) }
  document.addEventListener('visibilitychange', surVisibilite)
  toile.addEventListener('webglcontextlost', perte)
  const mesure = new ResizeObserver(() => { taille(); if (pause || fige) unePose() }); mesure.observe(toile)
  taille()
  // Prépare matériaux et textures avant la première image : pas d'à-coup à l'entrée.
  acteurs.forEach((a) => a.f.animer?.(0, 0, 0))
  confettis.objet.visible = true
  const images = new Set()
  scene.traverse((o) => { for (const m of [].concat(o.material || [])) if (m.map) images.add(m.map) })
  for (const x of images) { if (fini) break; renderer.initTexture(x); await souffler() }
  if (!fini) await renderer.compileAsync(scene, camera).catch(() => {})
  confettis.objet.visible = false
  if (!fini) { reprendre(); surPret?.() }

  return {
    defiler(etape) { vise.etape = borner(etape, 0, 3); unePose() },
    souris(x, y) { pointeur = true; vise.x = borner(x, -1, 1); vise.y = borner(y, -1, 1) },
    /** Un appui sur un objet le fait bondir. Renvoie vrai si quelque chose a été touché. */
    toucher(x, y) {
      if (pause || fige) return false
      const garde = [vise.x, vise.y]; vise.x = x; vise.y = y
      const a = sousLaSouris(); if (!pointeur) [vise.x, vise.y] = garde
      if (!a || a.elan > 0) return false
      a.elan = 1; return true
    },
    /** État du mini-quiz : question en cours, cartes déjà retournées ; fete = bonne réponse à l'instant. */
    quiz({ question, repondues, fete }) {
      for (const a of acteurs) {
        if (!a.id.startsWith('carte')) continue
        const i = +a.id.slice(5)
        a.place = PLACES[placeCarte(i, Math.min(2, question))]; a.f.retournee = repondues.includes(i)
        if (pause || fige) a.glisse = null
      }
      if (fete && !pause && !fige) { confettis.lancer(0, 0.6, 1); for (const a of acteurs) if (a.id === 'toque' || a.id === 'flamme') a.elan = 1 }
      unePose()
    },
    montrer(oui) { if (oui === visible) return; visible = oui; if (oui) { reprendre(); unePose() } else stopper() },
    pause(oui) { pause = oui; if (oui) { stopper(); if (t < 4) t = 4; unePose() } else reprendre() },
    // Tests et captures : une image précise, sans attendre.
    image(temps, etape) { stopper(); pause = true; t = temps; cur.etape = vise.etape = etape; cur.x = cur.y = 0; dessiner(0); return renderer.info.render },
    detruire() {
      if (fini) return
      fini = true; stopper(); mesure.disconnect(); document.removeEventListener('visibilitychange', surVisibilite); toile.removeEventListener('webglcontextlost', perte)
      scene.environment?.dispose(); scene.background?.dispose()
      scene.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose() } })
      renderer.dispose(); renderer.forceContextLoss()
    },
  }
}
