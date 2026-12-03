import { describe, it, expect } from 'vitest'
import { CHAPITRES } from '../src/data/jeuChapitres.js'
import { instancier, indiceSobre, exercicesFiche } from '../src/data/jeuModeles.js'

// Rapports des testeurs (03/12/2026) : un indice ne donne pas la réponse ; la fiche du mode Réviser est neutre.
const modeles = Object.entries(CHAPITRES).flatMap(([tid, parties]) => parties.flatMap((p, k) => (p.notions || []).flatMap((n) => (n.modeles || []).map((m) => ({ tid, k, m })))))
const nombres = (t) => (String(t).match(/\d+(?:[  ]\d{3})*(?:[.,]\d+)?/g) || []).map((x) => Number(x.replace(/[  ]/g, '').replace(',', '.')))

describe('indices des questions à chiffres tirés au hasard', () => {
  it('un indice construit à partir des valeurs du tirage ne contient jamais la réponse', () => {
    expect(modeles.length).toBeGreaterThan(100)
    const fautes = []
    for (const { tid, k, m } of modeles) {
      if (!/\{\w+\}/.test(m.indice || '')) continue // indice écrit à la main, sans valeurs du tirage
      for (let t = 0; t < 8; t++) {
        const q = instancier(m, 'lea')
        const ecrits = nombres(m.indice) // les nombres écrits dans le modèle lui-même (coefficient 4, « 2u₀ »…) ne viennent pas du tirage
        if (q && nombres(q.indice).some((x) => !ecrits.includes(x) && Math.abs(x - Math.abs(q.reponse)) < 1e-9)) fautes.push(`${tid}/${k} : ${q.indice} (réponse ${q.reponse})`)
      }
    }
    expect(fautes).toEqual([])
  })

  it('une racine isolée par l’indice est remplacée par la méthode, avec les lettres du modèle', () => {
    const m = { question: 'Plus petite racine de {a}(x − {p})(x − {q}) ?', indice: 'Annule chaque facteur : x − {p} = 0 ou x − {q} = 0.' }
    expect(indiceSobre(m, { p: 3, q: 8 }, 3)).toBe('Annule chaque facteur : x − p = 0 ou x − q = 0.')
    expect(indiceSobre(m, { p: 3, q: 8 }, 11)).toBe('Annule chaque facteur : x − 3 = 0 ou x − 8 = 0.')
    expect(indiceSobre({ indice: 'Taux = (final − départ) ÷ départ.' }, {}, 25)).toBe('Taux = (final − départ) ÷ départ.')
  })
})

describe('fiche d’exercices du mode Réviser', () => {
  it('ne reprend pas les exercices écrits pour l’entreprise, seulement des exercices de maths tirés des modèles', () => {
    const avecExos = Object.values(CHAPITRES).flat().filter((p) => p.exercices?.length && p.notions?.length)
    expect(avecExos.length).toBeGreaterThan(0)
    for (const p of avecExos) {
      const neutre = exercicesFiche(p, 'karim', Math.random, { neutre: true })
      expect(neutre.length).toBeGreaterThan(0)
      expect(neutre.every((e) => !p.exercices.includes(e))).toBe(true)
      expect(exercicesFiche(p, 'karim')).toBe(p.exercices)
    }
  })
})
