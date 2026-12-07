// Relecture de précision des Labos gf-compta-regles, gf-tva, gf-facture-paie, gf-immos-inventaire et gf-si.
// Non-régression : les erreurs corrigées lors de la relecture ne doivent pas revenir, et les champs
// optionnels `retours` (explication par choix) et `niveau` (1 reconnaître, 2 appliquer, 3 piège) restent bien formés.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dossier = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/labo/data')
const IDS = ['gf-compta-regles', 'gf-tva', 'gf-facture-paie', 'gf-immos-inventaire', 'gf-si']
const labo = Object.fromEntries(IDS.map((id) => [id, JSON.parse(fs.readFileSync(path.join(dossier, `${id}.json`), 'utf8'))]))
const norm = (s) => String(s).toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim()

describe.each(IDS)('relecture %s', (id) => {
  const d = labo[id]

  it('au moins 10 QCM portent des retours alignés sur les choix (vide pour la bonne réponse)', () => {
    const avecRetours = d.qcm.filter((q) => q.retours)
    expect(avecRetours.length).toBeGreaterThanOrEqual(10)
    for (const q of avecRetours) {
      expect(q.retours, q.id).toHaveLength(q.choix.length)
      q.retours.forEach((r, i) => {
        expect(typeof r, `${q.id}[${i}]`).toBe('string')
        if (i === q.bonne) expect(r, `${q.id} : la bonne réponse n’a pas de retour`).toBe('')
        else expect(r.length, `${q.id}[${i}] : retour vide`).toBeGreaterThan(10)
        expect(r, 'aucun tiret long').not.toMatch(/[—–]/)
      })
    }
  })

  it('chaque flashcard, QCM, vrai/faux, classer et cas porte un niveau 1, 2 ou 3, avec les trois niveaux présents dans les QCM', () => {
    for (const liste of [d.flashcards, d.qcm, d.vraiFaux, d.classer, d.cas]) {
      for (const x of liste) expect([1, 2, 3], x.id).toContain(x.niveau)
    }
    expect(new Set(d.qcm.map((q) => q.niveau)).size).toBe(3)
  })

  it('aucune question de QCM ne dépend d’une autre question (« ce même », « cette annuité », « leur montant »)', () => {
    for (const q of d.qcm) expect(q.question, q.id).not.toMatch(/\bce même\b|\bcette annuité\b|\bcette facture de\b|^Quel est leur\b/i)
    for (const k of d.cas) for (const s of k.etapes) expect(s.question, `${k.id}/${s.id}`).not.toMatch(/\bleur montant\b/i)
  })

  it('aucun élément de « classer » n’est répété dans un même exercice', () => {
    for (const c of d.classer) {
      const textes = c.elements.map((e) => norm(e.texte))
      expect(new Set(textes).size, `${c.id}`).toBe(textes.length)
    }
  })
})

describe('erreurs corrigées à la relecture', () => {
  const q = (id, n) => labo[id].qcm.find((x) => x.id === n)
  const c = (id, n) => labo[id].classer.find((x) => x.id === n)

  it('compta-regles q4 : la perte probable d’un client douteux relève de la seule prudence (pas de distracteur défendable)', () => {
    const x = q('gf-compta-regles', 'q4')
    expect(x.choix[x.bonne]).toBe('La prudence')
    expect(x.choix.map(norm)).not.toContain(norm('L’indépendance des exercices'))
  })

  it('compta-regles : le QCM q7 ne reprend plus les chiffres du cas Bonnétable et le salaire est une charge débitée', () => {
    const x = q('gf-compta-regles', 'q7')
    expect(x.question).not.toContain('480 000')
    expect(x.choix[x.bonne]).toBe('Un bénéfice de 70 000 €')
    expect(q('gf-compta-regles', 'q17').question).not.toMatch(/512/)
  })

  it('compta-regles : « bilan ou compte de résultat » ne range plus le résultat (présent dans les deux documents)', () => {
    const textes = c('gf-compta-regles', 'c5').elements.map((e) => e.texte).join(' | ')
    expect(textes).not.toMatch(/résultat de l’exercice/)
  })

  it('tva : un seul classement des taux (le second doublonnait le premier) et le QCM q28 doublon est retiré', () => {
    expect(labo['gf-tva'].classer.map((x) => x.id)).toEqual(['c1', 'c2', 'c3'])
    expect(labo['gf-tva'].qcm.find((x) => x.id === 'q28')).toBeUndefined()
  })

  it('tva : les indices ne donnent plus la réponse (÷ 6, 1,055)', () => {
    expect(q('gf-tva', 'q23').indice).not.toMatch(/÷\s*6|20\s*÷\s*120/)
    expect(q('gf-tva', 'q24').indice).not.toMatch(/0,055|1,055/)
  })

  it('facture-paie : le cas de la paie de Zoé nomme ce que l’on calcule', () => {
    const k = labo['gf-facture-paie'].cas.find((x) => x.id === 'k4')
    expect(k.etapes.find((s) => s.id === 's1').question).toMatch(/cotisations salariales/)
    expect(k.etapes.find((s) => s.id === 's3').question).toMatch(/cotisations patronales/)
  })

  it('facture-paie : le QCM sur l’escompte de Novéa donne ses données et q9 ne dépend plus de q8', () => {
    expect(q('gf-facture-paie', 'q11').question).toMatch(/19 €/)
    expect(q('gf-facture-paie', 'q9').question).toMatch(/2 000 €/)
  })

  it('immos : le QCM q3 redonne l’annuité et la valeur d’origine', () => {
    expect(q('gf-immos-inventaire', 'q3').question).toMatch(/4 400 €.*22 000 €/)
  })

  it('si : les fonctions du SIC ne sont pas mélangées à celles du SI dans les distracteurs, et « archiver » ne fait plus doute', () => {
    expect(q('gf-si', 'q3').choix).not.toContain('Diffuser')
    expect(q('gf-si', 'q1').question).not.toMatch(/archiv/)
    const textes = labo['gf-si'].classer.flatMap((x) => x.elements.map((e) => e.texte)).join(' | ')
    expect(textes).not.toMatch(/Archiver/)
  })
})
