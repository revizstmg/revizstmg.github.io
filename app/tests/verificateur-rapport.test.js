import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { chargerTout, ALL_CHAPTERS } from '../src/data/index.js'
import { analyserThemes, texteRapport } from '../src/data/verificateur.js'

// Génère le rapport complet du vérificateur : `npm run verifier` (écrit RAPPORT_VERIF, par défaut verificateur-rapport.md).
it.skipIf(!process.env.VERIF_RAPPORT)('rapport du vérificateur', async () => {
  await chargerTout()
  writeFileSync(process.env.RAPPORT_VERIF || 'verificateur-rapport.md', texteRapport(analyserThemes(Object.values(ALL_CHAPTERS))))
})
