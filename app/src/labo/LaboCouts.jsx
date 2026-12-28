// Feuille d'entraînement « coûts spécifiques et coûts complets » (Terminale STMG, management) : deux exercices à chiffres neufs,
// « Réinitialiser cet exercice » change la situation et tous les chiffres, « Correction » donne la note sur 20 (page autonome
// public/exercices/couts.html, affichée ici dans un cadre de la hauteur de son contenu). Réservé aux abonnés comme tout le Labo.
import './labo.css'
import { useEffect, useRef } from 'react'
import { T, usePhrases } from '../localisation/phrase.js'
import { Link } from 'react-router-dom'

export default function LaboCouts() {
  usePhrases()
  const cadre = useRef(null)
  useEffect(() => {
    const el = cadre.current
    if (!el) return undefined
    let obs = null
    const ajuster = () => {
      try {
        const doc = el.contentDocument
        if (!doc?.documentElement) return
        doc.documentElement.dataset.theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
        el.style.height = `${doc.documentElement.scrollHeight}px`
      } catch { /* cadre inaccessible : hauteur par défaut */ }
    }
    const surCharge = () => {
      ajuster()
      try { obs = new ResizeObserver(ajuster); obs.observe(el.contentDocument.body) } catch { /* sans observateur */ }
    }
    el.addEventListener('load', surCharge)
    if (el.contentDocument?.readyState === 'complete') surCharge()
    window.addEventListener('resize', ajuster)
    return () => { el.removeEventListener('load', surCharge); window.removeEventListener('resize', ajuster); obs?.disconnect() }
  }, [])
  return (
    <div className="labo space-y-4" data-labo-couts>
      <header className="card p-4">
        <nav aria-label={T('Fil d’ariane du Labo')}>
          <ol className="labo-fil">
            <li><Link to="/labo">🧪 Labo</Link></li>
            <li><Link to="/labo/m/management">Management</Link></li>
            <li aria-current="page">Feuille d’exercices : les coûts</li>
          </ol>
        </nav>
        <h1 className="font-display text-2xl font-medium leading-tight"><span aria-hidden>🧮 </span>Feuille d’exercices : les coûts</h1>
        <p className="mt-1 text-sm labo-doux">Coûts spécifiques (seuil de rentabilité) et coûts complets (coût de revient, prix de vente). Remplis les tableaux, appuie sur « Correction » pour ta note sur 20, puis sur « Réinitialiser cet exercice » pour une nouvelle situation avec d’autres chiffres.</p>
      </header>
      <iframe ref={cadre} title={T('Feuille d’exercices : coûts spécifiques et coûts complets')} src={`${import.meta.env.BASE_URL}exercices/couts.html`} className="w-full rounded-lg border-0" style={{ height: 1800 }} data-labo-couts-cadre />
    </div>
  )
}
