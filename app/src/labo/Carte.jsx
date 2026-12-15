// La carte d'exploration : une île par matière sur un parchemin, reliées par une route en pointillés. La maîtrise lève la brume,
// fait pousser les arbres, plante le drapeau et allume le phare. Le bateau marque la dernière matière travaillée :
// il navigue jusqu'à l'île choisie, puis la carte zoome dessus avant d'ouvrir la matière.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Dossier, Flacon, Ile, Niveau, Planete } from './Ambiance.jsx'
import { MOTS } from './univers.js'

const CLE_BATEAU = 'stmg_labo_bateau_v1'
const moins = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } }
const etoiles = (pct) => (pct >= 100 ? 3 : pct >= 67 ? 2 : pct >= 34 ? 1 : 0)

export default function CarteMatieres({ matieres, bilans, dernierMatiere, compte, Barre, univers = 'carte' }) {
  const zigzag = univers === 'carte' || univers === 'observatoire' || univers === 'quete'
  const mots = MOTS[univers] || MOTS.carte
  const navigate = useNavigate()
  const liste = useRef(null)
  const lis = useRef({})
  const bateau = useRef(null)
  const [zoom, setZoom] = useState(null)
  const filet = useRef(null)
  useEffect(() => () => clearTimeout(filet.current), []) // quitter la carte annule toute navigation en attente
  const [ou, setOu] = useState(() => { try { return sessionStorage.getItem(CLE_BATEAU) } catch { return null } })
  const position = (id) => {
    const li = lis.current[id]; const ile = li?.querySelector('.labo-ile-art'); const ul = liste.current
    if (!li || !ile || !ul) return null
    const a = ile.getBoundingClientRect(); const u = ul.getBoundingClientRect()
    return { x: a.left - u.left + a.width * 0.5 - 12, y: a.top - u.top + a.height * 0.82 }
  }
  const poser = (id) => { const p = position(id); if (p && bateau.current) bateau.current.style.transform = `translate(${p.x}px, ${p.y}px)` }
  const courant = matieres.some((m) => m.id === ou) ? ou : matieres.some((m) => m.id === dernierMatiere) ? dernierMatiere : matieres[0]?.id
  useLayoutEffect(() => {
    poser(courant)
    const r = () => poser(courant)
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
  })

  const ouvrir = (e, m) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const adresse = `/labo/m/${m.id}`
    const ile = lis.current[m.id]?.querySelector('.labo-ile-art')
    try { sessionStorage.setItem(CLE_BATEAU, m.id) } catch { /* mémoire du bateau facultative */ }
    const zoomer = () => {
      const r = ile.getBoundingClientRect()
      setZoom({ x: r.left + r.width / 2, y: r.top + r.height / 2, couleur: m.color || '#2f7d4a', adresse })
      filet.current = setTimeout(() => navigate(adresse), 1000) // filet de sécurité : la fin de l'animation navigue normalement
    }
    const de = position(courant); const vers = position(m.id)
    if (moins() || univers === 'sobre' || !ile) { navigate(adresse); return }
    if (!zigzag || !bateau.current || typeof bateau.current.animate !== 'function') { zoomer(); return }
    if (!de || !vers || m.id === courant) { zoomer(); return }
    const d = Math.hypot(vers.x - de.x, vers.y - de.y)
    const a = bateau.current.animate([{ transform: `translate(${de.x}px, ${de.y}px)` }, { transform: `translate(${vers.x}px, ${vers.y}px)` }], { duration: Math.min(1200, 900 + d * 0.1), easing: 'ease-in-out', fill: 'forwards' })
    setOu(m.id)
    a.finished.then(zoomer, zoomer)
  }

  return (
    <div ref={liste} className="labo-carte-monde" data-labo-carte data-univers={univers}>
      <svg className="labo-carte-rose" viewBox="0 0 80 80" width="72" height="72" aria-hidden focusable="false">
        <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M40 4l6 34 -6 6 -6 -6z M40 76l-6 -34 6 -6 6 6z M4 40l34 -6 6 6 -6 6z M76 40l-34 6 -6 -6 6 -6z" fill="currentColor" opacity=".75" />
        <path d="M40 4l6 34h-12z" fill="#c0392b" />
      </svg>
      <ul className="labo-carte-liste" data-labo-matieres>
        {matieres.map((m, i) => {
          const b = bilans[m.id]
          const pct = b ? b.pct : 0
          const maitrise = !!b && b.total > 0 && b.maitrises === b.total
          const n = etoiles(pct)
          return (
            <li key={m.id} ref={(el) => { lis.current[m.id] = el }} className={`labo-ile ${zigzag && i % 2 ? 'labo-ile-droite' : ''} ${m.id === dernierMatiere ? 'labo-ile-dernier' : ''}`} style={{ '--labo-matiere': m.color }}>
              <Link to={`/labo/m/${m.id}`} onClick={(e) => ouvrir(e, m)} data-labo-matiere={m.id} data-labo-ile-etat={maitrise ? 'liberee' : pct > 0 ? 'degagee' : 'brume'} className="labo-ile-lien">
                <span className="labo-ile-visuel" aria-hidden>
                  {univers === 'chimie' ? <Flacon pct={pct} couleur={m.color} maitrise={maitrise} />
                    : univers === 'examen' ? <Dossier pct={pct} couleur={m.color} maitrise={maitrise} />
                    : univers === 'observatoire' ? <Planete pct={pct} couleur={m.color} maitrise={maitrise} />
                    : univers === 'quete' ? <Niveau rang={i + 1} pct={pct} couleur={m.color} maitrise={maitrise} />
                    : univers === 'sobre' ? null
                    : <Ile pct={pct} forme={i} maitrise={maitrise} />}
                  {(univers === 'carte' || univers === 'observatoire') && <span className="labo-brume" style={{ opacity: Math.max(0, Math.min(0.75, 0.75 - pct / 80)) }} />}
                  <span className="labo-ile-icone">{m.icon || '📘'}</span>
                </span>
                <span className="labo-ile-texte">
                  <span className="font-display text-base font-semibold leading-tight">{m.short || m.name}</span>
                  <span className="labo-etoiles" aria-hidden>{[0, 1, 2].map((k) => <span key={k} className={k < n ? 'labo-etoile-pleine' : ''}>★</span>)}</span>
                  <span className="text-xs labo-doux" data-labo-compte>{compte(m, b)}</span>
                  {b && b.total > 0 && <Barre valeur={pct} nom={`Maîtrise en ${m.short || m.name}`} />}
                </span>
              </Link>
              {zigzag && i < matieres.length - 1 && (
                <svg className="labo-route" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden focusable="false">
                  <path d={i % 2 ? 'M78 0C78 34 22 24 22 60' : 'M22 0C22 34 78 24 78 60'} fill="none" vectorEffect="non-scaling-stroke" />
                </svg>
              )}
            </li>
          )
        })}
      </ul>
      {zigzag && <span ref={bateau} className="labo-bateau" aria-hidden>{mots.repere}</span>}
      {zoom && <div className="labo-zoom" aria-hidden style={{ '--zx': `${zoom.x}px`, '--zy': `${zoom.y}px`, '--zc': zoom.couleur }} onAnimationEnd={() => { clearTimeout(filet.current); navigate(zoom.adresse) }} />}
    </div>
  )
}
