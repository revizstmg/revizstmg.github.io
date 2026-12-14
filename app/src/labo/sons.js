// Sons et vibrations du Labo : synthétisés (aucun fichier), désactivés par défaut, réglage propre à chaque compte.
// Un son n'est jamais joué sans geste de l'élève, et jamais si l'élève a coupé le réglage.
const CLE = 'stmg_labo_sons_v1'
let ctx = null

export function lireSons(compte) {
  try { const v = JSON.parse(localStorage.getItem(CLE) || 'null'); return !!(v && typeof v === 'object' && v[compte]) } catch { return false }
}
export function ecrireSons(compte, actif) {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) || 'null')
    localStorage.setItem(CLE, JSON.stringify({ ...(v && typeof v === 'object' ? v : {}), [compte]: !!actif }))
  } catch { /* stockage indisponible : le réglage vaut pour cette visite */ }
}

// Notes : [fréquence Hz, début s, durée s, type]
const SONS = {
  juste: { notes: [[660, 0, .09, 'sine'], [880, .08, .16, 'sine']], vibre: [18] },
  faux: { notes: [[220, 0, .14, 'triangle'], [165, .1, .2, 'triangle']], vibre: [40] },
  xp: { notes: [[988, 0, .07, 'sine']], vibre: null },
  fete: { notes: [[523, 0, .12, 'triangle'], [659, .1, .12, 'triangle'], [784, .2, .12, 'triangle'], [1046, .3, .3, 'triangle']], vibre: [30, 40, 60] },
}

export function jouerSon(nom, actif) {
  if (!actif) return
  const s = SONS[nom]
  if (!s) return
  try { if (s.vibre && navigator.vibrate) navigator.vibrate(s.vibre) } catch { /* pas de vibreur */ }
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    ctx = ctx || new AC()
    if (ctx.state === 'suspended') ctx.resume()
    const t0 = ctx.currentTime
    for (const [f, d, l, type] of s.notes) {
      const o = ctx.createOscillator(); const g = ctx.createGain()
      o.type = type; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t0 + d); g.gain.exponentialRampToValueAtTime(0.12, t0 + d + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + l)
      o.connect(g); g.connect(ctx.destination); o.start(t0 + d); o.stop(t0 + d + l + 0.02)
    }
  } catch { /* son indisponible : sans conséquence */ }
}
