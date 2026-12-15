// Sélecteur d'apparence du Labo (liste native : accessible au clavier et au lecteur d'écran).
import { THEMES } from './themes.js'

export default function ChoixTheme({ valeur, onChange, sons, onSons }) {
  const choisi = valeur === 'auto' ? 'carte' : valeur
  const courant = THEMES.find((t) => t.id === choisi) || THEMES[0]
  return (
    <div className="labo-theme" data-labo-choix-theme data-no-translate lang="fr">
      <label htmlFor="labo-theme-select" className="sr-only">Apparence</label>
      <select id="labo-theme-select" className="labo-theme-select" value={choisi} onChange={(e) => onChange(e.target.value)}>
        {THEMES.map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
      </select>
      <p className="text-xs labo-doux" data-labo-theme-info>{courant.info}</p>
      {onSons && (
        <label className="labo-sons mt-2 flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={!!sons} onChange={(e) => onSons(e.target.checked)} data-labo-sons />
          <span>Sons et vibrations <span className="labo-doux">(bonne réponse, erreur, récompense)</span></span>
        </label>
      )}
    </div>
  )
}
