// Courbe d'une épreuve en SVG : grille, axes gradués, courbe ; l'élève touche la courbe pour poser un point, avec pointillés vers les axes.
// Clavier : flèches (pas fin), Maj + flèches (pas de graduation), Début/Fin. Boutons ◀ ▶ pour le doigt. Lecture seule en correction.
import { useRef } from 'react'
import { T } from '../../localisation/phrase.js'
import { arrondi, fenetre, graduations, valeurCourbe } from './courbe.js'

const L = 360
const H = 240
const M = { g: 40, d: 12, h: 12, b: 28 }
const fmt = (v) => String(arrondi(v, 2)).replace('-', '−').replace('.', ',')

export default function Courbe({ courbe, point = null, cible = null, onX = null, nom = T('Courbe') }) {
  const fen = fenetre(courbe)
  const { xmin, xmax, ymin, ymax, pasX, pasY } = fen
  const px = (x) => M.g + ((x - xmin) / (xmax - xmin)) * (L - M.g - M.d)
  const py = (y) => H - M.b - ((y - ymin) / (ymax - ymin)) * (H - M.b - M.h)
  const refSvg = useRef(null)
  const pas = pasX / 10
  const xs = graduations(xmin, xmax, pasX)
  const ys = graduations(ymin, ymax, pasY)
  const echant = []
  let segment = []
  for (let i = 0; i <= 160; i++) {
    const x = xmin + ((xmax - xmin) * i) / 160
    const y = valeurCourbe(courbe, x)
    if (Number.isFinite(y) && y >= ymin - (ymax - ymin) && y <= ymax + (ymax - ymin)) segment.push(`${px(x).toFixed(1)},${py(y).toFixed(1)}`)
    else if (segment.length) { echant.push(segment); segment = [] }
  }
  if (segment.length) echant.push(segment)

  const poser = (e) => {
    if (!onX || !refSvg.current) return
    const r = refSvg.current.getBoundingClientRect()
    const vx = ((e.clientX - r.left) / r.width) * L
    const x = xmin + ((vx - M.g) / (L - M.g - M.d)) * (xmax - xmin)
    onX(Math.max(xmin, Math.min(xmax, Math.round(x / pas) * pas)))
  }
  const bouger = (delta) => {
    const x0 = point ? point[0] : (xmin + xmax) / 2 - delta
    onX(Math.max(xmin, Math.min(xmax, Math.round((x0 + delta) / pas) * pas)))
  }
  const touche = (e) => {
    if (!onX) return
    const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (k) { e.preventDefault(); bouger(k * (e.shiftKey ? pasX : pas)) } else if (e.key === 'Home') { e.preventDefault(); onX(xmin) } else if (e.key === 'End') { e.preventDefault(); onX(xmax) }
  }
  const marque = (p, cls, nomP) => p && Number.isFinite(p[1]) && (
    <g className={cls} data-point={nomP}>
      <line className="ep-pointille" x1={px(p[0])} y1={py(p[1])} x2={px(p[0])} y2={H - M.b} />
      <line className="ep-pointille" x1={px(p[0])} y1={py(p[1])} x2={M.g} y2={py(p[1])} />
      <circle cx={px(p[0])} cy={py(p[1])} r="6" className="ep-point" />
    </g>
  )
  const zeroX = xmin <= 0 && xmax >= 0 ? px(0) : null
  const zeroY = ymin <= 0 && ymax >= 0 ? py(0) : null
  const texteLecture = point ? `x = ${fmt(point[0])} ; y = ${fmt(point[1])}` : T('Aucun point posé')

  return (
    <div className="ep-courbe" data-courbe>
      <div
        role={onX ? 'slider' : 'img'}
        tabIndex={onX ? 0 : undefined}
        aria-label={onX ? T('{v0} : déplace le point avec les flèches', nom) : `${nom}`}
        aria-valuemin={onX ? xmin : undefined}
        aria-valuemax={onX ? xmax : undefined}
        aria-valuenow={onX ? (point ? point[0] : xmin) : undefined}
        aria-valuetext={onX ? texteLecture : undefined}
        onKeyDown={touche}
        className="ep-courbe-zone"
      >
        <svg ref={refSvg} viewBox={`0 0 ${L} ${H}`} width="100%" role="presentation" focusable="false" onPointerUp={onX ? poser : undefined} style={{ touchAction: 'manipulation', display: 'block', cursor: onX ? 'crosshair' : 'default' }}>
          <rect x="0" y="0" width={L} height={H} className="ep-fond" />
          {xs.map((x) => <line key={`gx${x}`} className="ep-grille" x1={px(x)} y1={M.h} x2={px(x)} y2={H - M.b} />)}
          {ys.map((y) => <line key={`gy${y}`} className="ep-grille" x1={M.g} y1={py(y)} x2={L - M.d} y2={py(y)} />)}
          {zeroY !== null && <line className="ep-axe" x1={M.g} y1={zeroY} x2={L - M.d} y2={zeroY} />}
          {zeroX !== null && <line className="ep-axe" x1={zeroX} y1={M.h} x2={zeroX} y2={H - M.b} />}
          <rect x={M.g} y={M.h} width={L - M.g - M.d} height={H - M.b - M.h} className="ep-cadre" />
          {xs.map((x) => <text key={`tx${x}`} className="ep-grad" x={px(x)} y={H - M.b + 14} textAnchor="middle">{fmt(x)}</text>)}
          {ys.map((y) => <text key={`ty${y}`} className="ep-grad" x={M.g - 4} y={py(y) + 4} textAnchor="end">{fmt(y)}</text>)}
          {echant.map((s, i) => <polyline key={i} className="ep-trait" points={s.join(' ')} fill="none" />)}
          {marque(cible, 'ep-cible', 'attendu')}
          {marque(point, 'ep-eleve', 'eleve')}
        </svg>
      </div>
      {onX && (
        <div className="ep-courbe-barre">
          <button type="button" className="btn-ghost labo-petit" aria-label={T('Déplacer le point vers la gauche')} onClick={() => bouger(-pas)}>◀</button>
          <p className="ep-lecture" data-lecture>{texteLecture}</p>
          <button type="button" className="btn-ghost labo-petit" aria-label={T('Déplacer le point vers la droite')} onClick={() => bouger(pas)}>▶</button>
        </div>
      )}
    </div>
  )
}
