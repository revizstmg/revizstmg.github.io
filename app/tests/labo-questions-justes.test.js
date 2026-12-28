import { describe, it, expect, beforeAll } from 'vitest'
import { chargerTout, ALL_CHAPTERS, themeChapters, sensProches } from '../src/data/index.js'
import { calculsDuChapitre, laboAuto } from '../src/labo/auto.js'

beforeAll(async () => { await chargerTout() }, 60000)

describe('Labo automatique : une seule bonne réponse', () => {
  it('deux notions dont les définitions se confondent ne sont jamais opposées', () => {
    expect(sensProches({ term: 'Suite géométrique', def: 'Suite où l’on multiplie toujours par le même nombre.' }, { term: 'Raison', def: 'Nombre par lequel on multiplie dans une suite géométrique.' })).toBe(true)
    expect(sensProches({ term: 'Échéance', def: 'Date limite d’un paiement.' }, { term: 'Stock', def: 'Marchandises gardées en réserve par l’entreprise.' })).toBe(false)
  })
})

describe('Labo de maths : de vrais calculs', () => {
  it('chaque chapitre a au moins 15 calculs, sans doublon, toujours les mêmes', async () => {
    for (const theme of Object.values(ALL_CHAPTERS).filter((t) => ['maths', 'p1-maths'].includes(t.subjectId))) {
      for (const ch of themeChapters(theme)) {
        const nom = `${theme.id}::${ch.idx}`
        const l = await calculsDuChapitre(theme.id, ch.title, ch.idx)
        expect(l.length, nom).toBeGreaterThanOrEqual(15)
        expect(new Set(l.map((x) => x.question)).size, nom).toBe(l.length)
        expect(new Set(l.map((x) => x.id)).size, nom).toBe(l.length)
        for (const x of l) { expect(Number.isFinite(x.reponse), nom).toBe(true); expect(x.question + x.indice + x.explication, nom).not.toMatch(/\{\w+\}|undefined|NaN|\*\*/) }
        expect(await calculsDuChapitre(theme.id, ch.title, ch.idx), nom).toEqual(l)
        expect((await laboAuto(theme.id, ch.idx).donnees()).saisie.length, nom).toBe(l.length)
      }
    }
  }, 60000)
})
