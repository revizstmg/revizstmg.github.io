// Faut-il lancer la scène animée ? Sinon le visiteur garde l'image fixe, sans télécharger la 3D.
const CLE_PAUSE = 'stmg_scene_pause'

/** Décision pure, à partir de ce que l'appareil déclare. */
export function sceneAdaptee({ mouvementReduit, economieDonnees, reseau, memoire, coeurs, contraste }) {
  if (mouvementReduit || economieDonnees || contraste) return false
  if (/(^|-)2g$/.test(reseau || '')) return false
  if (memoire && memoire <= 1) return false
  if (coeurs && coeurs <= 2) return false
  return true
}

export function lireAppareil() {
  const c = navigator.connection
  return {
    mouvementReduit: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    economieDonnees: !!c?.saveData,
    reseau: c?.effectiveType,
    memoire: navigator.deviceMemory,
    coeurs: navigator.hardwareConcurrency,
    contraste: document.documentElement.classList.contains('a11y-contrast'),
  }
}

/** Une carte graphique est-elle vraiment disponible ? Un rendu logiciel (processeur) serait saccadé. */
export function webglRapide() {
  try {
    const toile = document.createElement('canvas')
    const gl = toile.getContext('webgl2', { failIfMajorPerformanceCaveat: true })
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const nom = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(nom)
  } catch { return false }
}

// Réservé aux tests et aux captures, sur l'ordinateur du développeur seulement.
export const sceneForcee = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !!window.__SCENE_TEST__

export const pauseDemandee = () => { try { return localStorage.getItem(CLE_PAUSE) === '1' } catch { return false } }
export const garderPause = (oui) => { try { if (oui) localStorage.setItem(CLE_PAUSE, '1'); else localStorage.removeItem(CLE_PAUSE) } catch { /* stockage refusé */ } }
