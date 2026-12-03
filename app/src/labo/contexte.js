// Ce que le moteur du Labo donne à chaque module (XP, badges, entreprise du moment, mémoire de la visite).
import { createContext, useContext } from 'react'

export const LaboCtx = createContext(null)
export const useLabo = () => useContext(LaboCtx)
