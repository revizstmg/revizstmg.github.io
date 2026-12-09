// Sélecteur d'apparence du Labo (liste native : accessible au clavier et au lecteur d'écran).
import { THEMES } from './themes.js'

export default function ChoixTheme({ valeur, onChange }) {
  const courant = THEMES.find((t) => t.id === valeur) || THEMES[0]
  return (
    <div className="labo-theme" data-labo-choix-theme data-no-translate lang="fr">
      <label htmlFor="labo-theme-select" className="sr-only">Apparence</label>
      <select id="labo-theme-select" className="labo-theme-select" value={valeur} onChange={(e) => onChange(e.target.value)}>
        {THEMES.map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
      </select>
      <p className="text-xs labo-doux" data-labo-theme-info>{courant.info}</p>
    </div>
  )
}
