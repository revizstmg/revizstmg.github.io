// L'univers choisi (voir themes.js), partagé entre l'accueil, les matières, les chapitres et la barre du bas.
import { useCallback, useEffect, useState } from 'react'
import { ecrireTheme, lireTheme, universDe } from './themes.js'

export function useUnivers(compte) {
  const [choix, setChoix] = useState(() => lireTheme(compte))
  useEffect(() => {
    setChoix(lireTheme(compte))
    const maj = () => setChoix(lireTheme(compte))
    window.addEventListener('labo-univers', maj)
    window.addEventListener('storage', maj)
    return () => { window.removeEventListener('labo-univers', maj); window.removeEventListener('storage', maj) }
  }, [compte])
  const choisir = useCallback((id) => { ecrireTheme(compte, id); setChoix(lireTheme(compte)) }, [compte])
  return { choix, univers: universDe(choix), choisir }
}

// Mots de l'univers (vocabulaire léger : les libellés principaux restent identiques partout).
export const MOTS = {
  carte: { cap: 'Cap sur l’île', route: 'Reprendre la route', repere: '⛵', ancre: '⚓', fin: '⚑' },
  chimie: { cap: 'Sur la paillasse', route: 'Reprendre l’expérience', repere: '⚗️', ancre: '🧪', fin: '🧫' },
  examen: { cap: 'Ouvre le dossier', route: 'Reprendre la copie', repere: '✏️', ancre: '§', fin: '✔' },
  observatoire: { cap: 'En orbite autour de', route: 'Reprendre l’observation', repere: '🚀', ancre: '✦', fin: '☄' },
  quete: { cap: 'Niveau en cours', route: 'Reprendre la quête', repere: '🎮', ancre: '🏰', fin: '🏆' },
  sobre: { cap: 'Matière', route: 'Reprendre', repere: '', ancre: '', fin: '' },
}
