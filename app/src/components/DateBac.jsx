import { useEffect, useState } from 'react'

const annee = () => new Date().getFullYear()
export const bornesDateBac = () => ({ min: `${annee()}-01-01`, max: `${annee() + 4}-12-31` })
export const dateBacValide = (v) => { const { min, max } = bornesDateBac(); return /^\d{4}-\d{2}-\d{2}$/.test(v || '') && v >= min && v <= max }

// Date du bac : gardée seulement quand elle est plausible. En tapant l'année chiffre par chiffre, le champ passe par l'an 2.
export default function DateBac({ value, onChange, ...props }) {
  const [saisie, setSaisie] = useState(value || '')
  useEffect(() => { setSaisie(value || '') }, [value])
  return <input {...props} type="date" {...bornesDateBac()} value={saisie}
    onChange={(e) => { const v = e.target.value; setSaisie(v); if (!v || dateBacValide(v)) onChange(v) }}
    onBlur={() => { if (saisie && !dateBacValide(saisie)) setSaisie(value || '') }} />
}
