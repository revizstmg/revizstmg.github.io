import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { listeExos } from '../src/labo/exercices.js'

// Les Labos complets : une centaine d'exercices (hors flashcards), les quatre niveaux, rien en double.
// Ajouter ici chaque Labo terminé.
const COMPLETS = ['gf-compta-regles', 'gf-tva', 'gf-facture-paie', 'gf-immos-inventaire', 'gf-si', 'gf-equilibre', 'gf-sig-caf', 'gf-financement-solvabilite', 'gf-seuil-rentabilite', 'gf-couts-decision', 'gf-budgets-investissement',
  'mgmt-valeur', 'mgmt-produire', 'mgmt-strategie', 'mgmt-decision', 'mgmt-rse', 'mgmt-mutations',
  'droit-contrat', 'droit-responsabilite', 'droit-travail', 'droit-entreprise', 'droit-creations',
  'eco-etat', 'eco-emploi', 'eco-monde', 'eco-croissance', 'eco-actualite',
  'mkg-consommateur', 'mkg-marche', 'mkg-mix', 'mkg-distribution', 'mkg-communication',
  'rh-mobiliser', 'rh-cohesion', 'rh-communiquer', 'rh-coordination',
  'sig-systeme', 'sig-sql', 'sig-collaboratif', 'sig-securite',
  'philo-art', 'philo-justice', 'philo-liberte', 'philo-nature', 'philo-religion', 'philo-technique', 'philo-verite', 'philo-methode',
  'hg-h1', 'hg-h2', 'hg-h3', 'hg-g1', 'hg-g2', 'hg-g3']
const lire = (id) => JSON.parse(readFileSync(new URL(`../src/labo/data/${id}.json`, import.meta.url), 'utf8'))
const enonce = (e) => e.item.question || e.item.texte || e.item.contexte || e.item.formule || `${e.item.titre} ${e.item.consigne}`
// Mots et nombres de l'énoncé : deux énoncés qui partagent tout (dans n'importe quel ordre) sont le même exercice.
const signature = (t) => [...new Set(t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g, '$1').match(/[a-z]{3,}|\d+(?:,\d+)?/g) || [])].sort().join(' ')

describe.each(COMPLETS)('Labo complet : %s', (id) => {
  const exos = listeExos(lire(id))
  it('au moins 100 exercices, au moins 10 par niveau', () => {
    expect(exos.length).toBeGreaterThanOrEqual(100)
    for (const n of [1, 2, 3, 4]) expect(exos.filter((e) => e.niveau === n).length, `niveau ${n}`).toBeGreaterThanOrEqual(10)
  })
  it('aucun exercice en double, dans un même type', () => {
    const vus = new Map()
    const doublons = []
    for (const e of exos) { const s = `${e.type} ${signature(enonce(e))}`; if (vus.has(s)) doublons.push(`${vus.get(s)} = ${e.cle}`); vus.set(s, e.cle) }
    expect(doublons).toEqual([])
  })
  it('la bonne réponse n’est pas trahie par sa longueur au niveau Bac', () => {
    const q = exos.filter((e) => e.type === 'qcm' && e.niveau === 4).map((e) => e.item)
    const longue = q.filter((x) => x.choix.every((c, i) => i === x.bonne || c.length < x.choix[x.bonne].length))
    expect(longue.length / q.length, longue.map((x) => x.id).join(', ')).toBeLessThanOrEqual(0.6)
  })
})
