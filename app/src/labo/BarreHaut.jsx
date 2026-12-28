// La ligne du haut de toutes les pages du Labo : où l'on est (ou le retour), et la roue des réglages (ambiance, sons).
import { useEffect, useRef, useState } from 'react'
import { T } from '../localisation/phrase.js'
import { THEMES } from './themes.js'

export default function BarreHaut({ children, univers, choisir, sons, onSons }) {
  const [ouvert, setOuvert] = useState(false)
  const boite = useRef(null)
  const bouton = useRef(null)
  useEffect(() => {
    if (!ouvert) return undefined
    const dehors = (e) => { if (!boite.current?.contains(e.target)) setOuvert(false) }
    const touche = (e) => { if (e.key === 'Escape') { setOuvert(false); bouton.current?.focus() } }
    document.addEventListener('pointerdown', dehors)
    document.addEventListener('keydown', touche)
    return () => { document.removeEventListener('pointerdown', dehors); document.removeEventListener('keydown', touche) }
  }, [ouvert])
  return (
    <div className="labo-haut" ref={boite}>
      <div className="min-w-0 flex-1">{children}</div>
      <button ref={bouton} type="button" className="labo-roue" data-labo-reglages aria-label={T('Réglages du Labo : ambiance et sons')} aria-expanded={ouvert} aria-controls="labo-ambiance" onClick={() => setOuvert(!ouvert)}><span aria-hidden>⚙</span></button>
      {ouvert && (
        <div id="labo-ambiance" className="card labo-reglages" data-labo-ambiance role="group" aria-label={T('Réglages du Labo')}>
          <p className="font-semibold">Ambiance</p>
          <ul className="labo-vignettes mt-2" role="list">
            {THEMES.map((t) => (
              <li key={t.id}>
                <button type="button" className="labo-vignette" data-univers-vignette={t.id} aria-pressed={t.id === univers} onClick={() => choisir(t.id)}>
                  <span className="labo-vignette-apercu" data-apercu={t.id} aria-hidden>{t.emoji}</span>
                  <span className="labo-vignette-nom">{T(t.nom)}</span>
                </button>
              </li>
            ))}
          </ul>
          <label className="labo-sons mt-2 flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={!!sons} onChange={(e) => onSons(e.target.checked)} data-labo-sons />
            <span>Sons et vibrations</span>
          </label>
        </div>
      )}
    </div>
  )
}

export function Etoiles({ pct }) {
  return <span className="labo-etoiles" aria-hidden>{[34, 67, 100].map((s) => <span key={s} className={pct >= s ? 'labo-etoile-pleine' : ''}>★</span>)}</span>
}
