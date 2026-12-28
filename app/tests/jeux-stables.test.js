import { test, expect } from 'vitest'
import { ALL_CHAPTERS, themeChapters, jeuxAffiches, chargerTout } from '../src/data/index.js'

// Les questions changent à chaque ouverture, pas la liste des jeux : un jeu tiré au sort qui apparaît puis disparaît
// laisse un chapitre impossible à terminer.
test('un chapitre propose toujours les mêmes jeux', async () => {
  await chargerTout()
  const liste = () => Object.fromEntries(Object.keys(ALL_CHAPTERS).filter((id) => !id.startsWith('lng')).flatMap((id) => themeChapters(ALL_CHAPTERS[id]).map((c) => [`${id}#${c.idx}`, jeuxAffiches(c, ALL_CHAPTERS[id]).map((g) => g.id).join(' ')])))
  const premiere = liste()
  for (let i = 0; i < 2; i++) expect(liste()).toEqual(premiere)
}, 60000)
