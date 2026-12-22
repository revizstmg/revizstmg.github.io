// Relecture du contenu (lot LABO-RELECTURE 2) : non-régression des erreurs corrigées dans six Labos de gestion-finance.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const IDS = ['gf-equilibre', 'gf-sig-caf', 'gf-financement-solvabilite', 'gf-seuil-rentabilite', 'gf-couts-decision', 'gf-budgets-investissement']
const lire = (id) => JSON.parse(readFileSync(new URL(`../src/labo/data/${id}.json`, import.meta.url), 'utf8'))
const labos = Object.fromEntries(IDS.map((id) => [id, lire(id)]))
const items = (d) => [...(d.flashcards || []), ...(d.qcm || []), ...(d.vraiFaux || []), ...(d.classer || []), ...(d.cas || []), ...(d.plusMoins || [])]

describe('relecture gf 2 : champs retours et niveau', () => {
  it.each(IDS)('%s : niveau valide partout, au moins 10 QCM avec retours alignés sur les choix', (id) => {
    const d = labos[id]
    for (const x of items(d)) expect([1, 2, 3, 4], `${id} ${x.id} : niveau`).toContain(x.niveau)
    const avec = d.qcm.filter((q) => q.retours)
    expect(avec.length, id).toBeGreaterThanOrEqual(10)
    for (const q of avec) {
      expect(q.retours.length, `${id} ${q.id}`).toBe(q.choix.length)
      q.retours.forEach((r, i) => {
        if (i === q.bonne) expect(r, `${id} ${q.id} : la bonne réponse n’a pas de retour`).toBe('')
        else expect(r.trim().length, `${id} ${q.id} choix ${i}`).toBeGreaterThan(10)
      })
    }
  })
  it.each(IDS)('%s : les quatre niveaux sont représentés parmi les QCM', (id) => {
    expect(new Set(labos[id].qcm.map((q) => q.niveau)).size, id).toBe(4)
  })
})

describe('relecture gf 2 : questions autonomes (l’ordre des QCM est mélangé)', () => {
  it.each(IDS)('%s : aucune question ne renvoie à une autre (« même », « ci-dessus »…)', (id) => {
    for (const q of labos[id].qcm) {
      expect(q.question, `${id} ${q.id}`).not.toMatch(/\b(même situation|mêmes données|ces mêmes|cette même|la même entreprise|ci-dessus|voir ci)\b/i)
      expect(q.question, `${id} ${q.id}`).not.toMatch(/^Pour (ce|cette|ces) /i)
    }
  })
})

describe('relecture gf 2 : erreurs corrigées', () => {
  it('equilibre : plus de QCM en double sur FRNG 60 / BFR 60', () => {
    const l = labos['gf-equilibre'].qcm.filter((q) => /60 k€/.test(q.question) && /BFR/.test(q.question) && /FRNG/.test(q.question) && /diagnostic|trésorerie/i.test(q.question))
    expect(l.length).toBe(1)
  })
  it('sig-caf : question sur l’EBE de Gamma complète, pas de QCM jumeau massue 4 % / 6 %, solde EBE non confondu avec la VA', () => {
    const d = labos['gf-sig-caf']
    expect(d.qcm.find((q) => q.id === 'q39').question).toMatch(/500 000.*200 000.*180 000.*20 000/)
    expect(d.qcm.some((q) => /4 %.*6 %/.test(q.question))).toBe(false)
    const c4 = d.classer.find((c) => c.id === 'c4')
    expect(c4.elements.some((e) => /indépendant de l’amortissement/.test(e.texte))).toBe(false)
    expect(c4.elements.find((e) => /Calculé avant les dotations/.test(e.texte)).categorie).toBe('ebe')
    const c6 = d.classer.find((c) => c.id === 'c6')
    expect(c6.elements.some((e) => e.texte === 'Autonomie financière')).toBe(false)
  })
  it('financement : grammaire du choix, pas de doublons de flashcards, catégories de c3 sans ambiguïté', () => {
    const d = labos['gf-financement-solvabilite']
    expect(JSON.stringify(d)).not.toMatch(/Elle est ni liquide/)
    expect(d.flashcards.some((f) => f.recto === 'Quel est le paradoxe « rentable mais sans un sou » ?')).toBe(false)
    const c3 = d.classer.find((c) => c.id === 'c3')
    expect(c3.elements.some((e) => e.texte === 'Aucun intérêt versé à un prêteur' || e.texte === 'Aucun apport initial')).toBe(false)
  })
  it('seuil : plus de v13 (contraire de v12) et classer c3 cohérent avec son énoncé (achat 60, vente 100)', () => {
    const d = labos['gf-seuil-rentabilite']
    expect(d.vraiFaux.some((v) => v.id === 'v13')).toBe(false)
    const c3 = d.classer.find((c) => c.id === 'c3')
    expect(c3.elements.some((e) => /80 €/.test(e.texte))).toBe(false)
  })
  it('couts : « produits expédiés » remplacé par le vocabulaire du cours (nombre de produits)', () => {
    expect(JSON.stringify(labos['gf-couts-decision'])).not.toMatch(/expédiés/)
  })
  it('budgets : les soldes cumulés de la brasserie Zéphyr se recalculent depuis l’énoncé', () => {
    const k = labos['gf-budgets-investissement'].cas.find((c) => /Zéphyr/.test(c.titre))
    const n = (re) => Number(re.exec(k.contexte)[1])
    const [t0] = [n(/1er janvier : (\d+)/)]
    const jan = t0 + n(/Janvier : encaissements (\d+)/) - n(/Janvier : encaissements \d+, décaissements (\d+)/)
    const fev = jan + n(/Février : encaissements (\d+)/) - n(/Février : encaissements \d+, décaissements (\d+)/)
    const mar = fev + n(/Mars : encaissements (\d+)/) - n(/Mars : encaissements \d+, décaissements (\d+)/)
    const bonne = (i) => Number(/(-?\d+)/.exec(k.etapes[i].choix[k.etapes[i].bonne].replace('−', '-'))[1])
    expect([bonne(0), bonne(1), bonne(4)]).toEqual([jan, fev, mar])
    expect([jan, fev, mar]).toEqual([-3, -7, 3])
  })
  it('budgets : classer c5 sans quasi-doublons', () => {
    const c5 = labos['gf-budgets-investissement'].classer.find((c) => c.id === 'c5')
    expect(c5.elements.map((e) => e.texte)).not.toContain('Gain annuel de 20 000 €')
  })
})
