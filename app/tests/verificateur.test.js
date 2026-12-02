import { describe, it, expect, beforeAll } from 'vitest'
import { chargerTout, ALL_CHAPTERS } from '../src/data/index.js'
import { analyserTheme, analyserThemes, comparer, empreinte, texteRapport } from '../src/data/verificateur.js'

const theme = (blocks, extra = {}) => ({ id: 'x-t1', name: 'Test', subjectId: 'x', subjectName: 'Matière', keywords: [], essentiel: ['a'], cours: [{ h: 'Section', blocks }], ...extra })
const para = (c) => ({ t: 'p', c: `${c} ${'Un texte de remplissage assez long pour dépasser le seuil de section. '.repeat(4)}` })
const regles = (r) => r.problemes.map((p) => `${p.gravite}:${p.regle}`)

describe('vérificateur interne', () => {
  it('détecte un calcul faux, pas un calcul juste ni une chaîne d’égalités', () => {
    expect(regles(analyserTheme(theme([para('On a 80 × 1,25 = 90.')])))).toContain('critique:calcul')
    expect(regles(analyserTheme(theme([para('On a 80 × 1,25 = 100.')])))).not.toContain('critique:calcul')
    expect(regles(analyserTheme(theme([para('P = 0,7 × 0,8 + 0,3 × 0,4 = 0,56 + 0,12 = 0,68.')])))).not.toContain('critique:calcul')
    expect(regles(analyserTheme(theme([para('Soit f ′(x) = 3x − 5 × 1 + 0 = 6x − 5.')])))).not.toContain('critique:calcul')
  })
  it('contrôle la bonne réponse d’un QCM', () => {
    const q = (a) => analyserTheme(theme([para('Intro.'), { t: 'defi', kind: 'qcm', q: 'Question ?\nA) un\nB) deux', a, explain: 'Parce que.' }]))
    expect(regles(q('B) deux : voilà'))).not.toContain('critique:qcm')
    expect(regles(q('D) autre'))).toContain('critique:qcm')
  })
  it('signale gras non fermé, doublon, niveau, section courte, notion absente', () => {
    expect(regles(analyserTheme(theme([para('Un **mot en gras non fermé.')])))).toContain('important:gras')
    expect(regles(analyserTheme(theme([para('Même passage répété ici.'), para('Même passage répété ici.')])))).toContain('mineur:doublon')
    expect(regles(analyserTheme(theme([para('La loi binomiale est utile.')], { id: 'p1-math-c9' })))).toContain('important:niveau')
    expect(regles(analyserTheme(theme([{ t: 'p', c: 'Trop court.' }])))).toContain('important:incomplet')
    expect(regles(analyserTheme(theme([para('Du texte.')], { keywords: ['amortissement'] })))).toContain('important:notion absente')
  })
  it('note sur 100 et classement par gravité', () => {
    const r = analyserTheme(theme([para('On a 2 + 2 = 5 et un **gras.'), para('Mot mot répété.')]))
    expect(r.note).toBeLessThan(80)
    expect(r.problemes[0].gravite).toBe('critique')
    expect(r.niveau).toBe('Terminale')
    expect(r.problemes.every((p) => p.explication && p.correction)).toBe(true)
  })
  it('compare deux versions : corrigés, nouveaux, restants', () => {
    const a = analyserTheme(theme([para('On a 80 × 1,25 = 90.')]))
    const b = analyserTheme(theme([para('On a 80 × 1,25 = 100.')]))
    const c = comparer(a, b)
    expect(c.corriges.map((p) => p.regle)).toContain('calcul')
    expect(c.nouveaux).toHaveLength(0)
    expect(c.coursModifie).toBe(true)
    expect(empreinte(theme([para('a')]))).toBe(empreinte(theme([para('a')])))
  })
  it('texte du rapport pour Claude : cours avec remarques, gravité, correction', () => {
    const t = texteRapport([analyserTheme(theme([para('On a 80 × 1,25 = 90.')])), analyserTheme(theme([para('Rien à signaler ici.')], { id: 'y-t2' }))])
    expect(t).toMatch(/2 cours analysés/)
    expect(t).toMatch(/\[Critique\] calcul/)
    expect(t).toMatch(/Correction|→/)
  })
  describe('sur tout le site', () => {
    let rapports
    beforeAll(async () => { await chargerTout(); rapports = analyserThemes(Object.values(ALL_CHAPTERS)) })
    it('ne trouve aucune erreur critique (calcul faux, QCM sans bonne réponse)', () => {
      const critiques = rapports.flatMap((r) => r.problemes.filter((p) => p.gravite === 'critique').map((p) => `${r.id} · ${p.lieu} · ${p.explication}`))
      expect(critiques).toEqual([])
    })
    it('produit un rapport complet pour chaque thème', () => {
      expect(rapports.length).toBeGreaterThan(100)
      for (const r of rapports) { expect(r.note).toBeGreaterThanOrEqual(0); expect(r.note).toBeLessThanOrEqual(100); expect(['Première', 'Terminale']).toContain(r.niveau); expect(r.matiere).toBeTruthy() }
    })
  })
})
