import { describe, it, expect, beforeAll } from 'vitest'
import { ALL_CHAPTERS, chargerTout, themeChapters, SUBJECTS } from '../src/data/index.js'
import { laboAuto, contenuAuto, NB_MIN, oublierAuto, matiereAvecLaboAuto } from '../src/labo/auto.js'
import { adresseLabo, adresseCours, ongletsDisponibles, ongletParDefaut, premierOnglet, laboDuChapitre, getLabo } from '../src/labo/index.js'
import { valeursInvalides } from './labo-validation.js'

// Taux minimal de chapitres ayant un Labo léger (mesuré : voir le rapport de la tâche) ; ne doit jamais baisser.
const TAUX_MINIMAL = 0.9

const resultats = []
beforeAll(async () => {
  await chargerTout()
  oublierAuto()
  for (const theme of Object.values(ALL_CHAPTERS)) {
    if (!matiereAvecLaboAuto(theme.subjectId)) { expect(laboAuto(theme.id, 0)).toBeNull(); continue } // langues, EPS : pas de Labo léger
    for (const ch of themeChapters(theme)) resultats.push({ theme, ch, labo: laboAuto(theme.id, ch.idx) })
  }
}, 300000)

const cle = (t) => String(t).toLowerCase().replace(/\s+/g, ' ').trim()

describe('Labo léger : aucun appel à Math.random au rendu de la carte', () => {
  it('laboAuto (donc la carte du chapitre) ne consomme pas le hasard de la page et reste déterministe', async () => {
    await chargerTout()
    const reel = Math.random
    let appels = 0
    Math.random = () => { appels++; return reel() }
    try {
      oublierAuto()
      const a = laboAuto('gf-t1', 0)
      expect(a).toBeTruthy()
      expect(appels).toBe(0)
      const d1 = JSON.stringify(await a.donnees())
      oublierAuto()
      expect(JSON.stringify(await laboAuto('gf-t1', 0).donnees())).toBe(d1)
      expect(appels).toBe(0)
    } finally { Math.random = reel }
  }, 60000)
})

describe('Labo léger automatique : tous les chapitres du site', () => {
  it('aucune exception, un Labo cohérent ou rien', () => {
    expect(resultats.length).toBeGreaterThan(700)
    for (const { theme, ch, labo } of resultats) {
      if (!labo) continue
      const nom = `${theme.id}::${ch.idx}`
      expect(labo.auto, nom).toBe(true)
      expect(labo.id, nom).toBe(`auto-${theme.id}-${ch.idx}`)
      expect(labo.theme, nom).toBe(theme.id)
      expect(labo.matiere, nom).toBe(theme.subjectId)
      expect(labo.sections, nom).toEqual([ch.idx])
      // Un chapitre de maths peut n'avoir que des calculs (voir labo-questions-justes.test.js).
      if (!['maths', 'p1-maths'].includes(theme.subjectId)) expect(labo.modules.length, nom).toBeGreaterThan(0)
      expect(labo.titre, nom).toContain(String(ch.title).replace(/^(?:(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})[\u200d\ufe0f\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*\s*)+/u, ''))
      expect(labo.cours[0].idx, nom).toBe(ch.idx)
      expect(adresseLabo(labo, 'qcm'), nom).toBe(`/labo/auto/${theme.id}/${ch.idx}/qcm`)
      expect(adresseCours(labo, ch.idx), nom).toBe(`/subject/${theme.subjectId}/theme/${theme.id}/chapter/${ch.idx}`)
    }
  })
  it('chaque module respecte les minimums, chaque item est valide et reste dans sa section (rien d’inventé)', async () => {
    for (const { theme, ch, labo } of resultats) {
      if (!labo) continue
      const nom = `${theme.id}::${ch.idx}`
      const d = await labo.donnees()
      expect(valeursInvalides(d), nom).toEqual([])
      for (const m of labo.modules) expect(['flashcards', 'qcm', 'vraiFaux', 'classer']).toContain(m)
      for (const m of ['flashcards', 'qcm', 'vraiFaux']) {
        expect(labo.modules.includes(m), `${nom} ${m}`).toBe(d[m].length > 0)
        if (d[m].length) expect(d[m].length, `${nom} ${m}`).toBeGreaterThanOrEqual(NB_MIN)
      }
      for (const m of ['flashcards', 'qcm', 'vraiFaux', 'classer']) {
        const ids = d[m].map((x) => x.id)
        expect(new Set(ids).size, `${nom} ${m} ids`).toBe(ids.length)
        for (const x of d[m]) expect(x.section, `${nom} ${m} ${x.id}`).toBe(ch.idx)
      }
      expect(new Set(d.flashcards.map((x) => cle(x.recto))).size, `${nom} flashcards`).toBe(d.flashcards.length)
      for (const x of d.flashcards) { expect(x.recto.length, nom).toBeGreaterThan(0); expect(x.verso.length, nom).toBeGreaterThan(0); expect(x.recto + x.verso, nom).not.toMatch(/\*\*|undefined|NaN|\[object/) }
      expect(new Set(d.qcm.map((x) => cle(x.question))).size, `${nom} qcm`).toBe(d.qcm.length)
      for (const q of d.qcm) {
        expect(q.choix.length, `${nom} ${q.id}`).toBeGreaterThanOrEqual(2)
        expect(new Set(q.choix.map(cle)).size, `${nom} ${q.id} : choix en double`).toBe(q.choix.length)
        const cc = q.choix.map(cle)
        expect(cc.some((x, i) => cc.some((y, j) => i !== j && (' ' + y + ' ').includes(' ' + x + ' '))), `${nom} ${q.id} : un choix contenu dans un autre (deux bonnes réponses possibles)`).toBe(false)
        expect(Number.isInteger(q.bonne) && q.bonne >= 0 && q.bonne < q.choix.length, `${nom} ${q.id}`).toBe(true)
        expect(q.question.length, nom).toBeGreaterThan(3)
        expect(q.explication.length, nom).toBeGreaterThan(3)
        expect(q.question + q.choix.join(' ') + q.explication, nom).not.toMatch(/\*\*|undefined|NaN|\[object/)
      }
      expect(new Set(d.vraiFaux.map((x) => cle(x.texte))).size, `${nom} vrai/faux`).toBe(d.vraiFaux.length)
      for (const v of d.vraiFaux) { expect(typeof v.vrai, nom).toBe('boolean'); expect(v.texte.length, nom).toBeGreaterThan(3); expect(v.explication.length, nom).toBeGreaterThan(3) }
      for (const c of d.classer) {
        expect(c.categories.length, nom).toBeGreaterThanOrEqual(2)
        expect(c.elements.length, nom).toBeGreaterThanOrEqual(NB_MIN)
        const cats = new Set(c.categories.map((x) => x.id))
        for (const el of c.elements) expect(cats.has(el.categorie), `${nom} ${c.id}`).toBe(true)
        expect(new Set(c.elements.map((el) => el.categorie)).size, `${nom} ${c.id} : une seule catégorie utilisée`).toBeGreaterThanOrEqual(2)
      }
      // les onglets affichés sont exactement les modules garnis
      expect(ongletsDisponibles(labo, d, null).map((o) => o.module), nom).toEqual(labo.modules)
      if (labo.modules.length) expect(premierOnglet(labo), nom).toBe(ongletsDisponibles(labo, d, null)[0].id)
      expect(ongletParDefaut(labo), nom).toBe('parcours')
    }
  })
  it('un chapitre qui a un Labo riche garde sa carte riche (le léger ne la remplace pas)', () => {
    expect(laboDuChapitre('gf-t2', 8)?.id).toBe('gf-sig-caf')
    expect(getLabo('gf-sig-caf').auto).toBeUndefined()
  })
  it('adresses invalides : pas de Labo', () => {
    expect(laboAuto('theme-inconnu', 0)).toBeNull()
    expect(laboAuto('gf-t1', 9999)).toBeNull()
    expect(laboAuto('gf-t1', -1)).toBeNull()
    expect(laboAuto('gf-t1', 'abc')).toBeNull()
    expect(laboAuto('gf-t1', 1.5)).toBeNull()
  })
  it('le contenu vient du chapitre : flashcards et définitions de la section, QCM des exercices du chapitre', () => {
    const { ch, theme } = resultats.find((r) => r.theme.id === 'gf-t1' && r.ch.idx === 0)
    const c = contenuAuto(ch, theme)
    expect(c.flashcards.map((f) => f.recto).join(' ')).toMatch(/TVA/)
    const jeux = ch.games.filter((g) => g.type === 'qcm').flatMap((g) => g.questions.map((q) => q.q.replace(/\s+/g, ' ').trim()))
    for (const q of c.qcm.filter((x) => jeux.length && jeux.includes(x.question.replace(/\s+/g, ' ').trim()))) expect(q.choix.length).toBeGreaterThanOrEqual(2)
  })
  it('aucun QCM automatique n’a d’explication à lettres orphelines ni d’énoncé qui renvoie à un contexte absent', () => {
    for (const { ch, theme } of resultats) {
      for (const q of contenuAuto(ch, theme).qcm) {
        expect(q.explication, `${theme.id} ${ch.idx} ${q.id}`).not.toMatch(/(?:^|\s)[A-F]\)\s/)
        expect(q.question, `${theme.id} ${ch.idx} ${q.id}`).not.toMatch(/^(?:ici|là|dans ce cas|dans cet exemple)\b/i)
      }
    }
  })
  it('taux de couverture', () => {
    const avec = resultats.filter((r) => r.labo).length
    const taux = avec / resultats.length
    const parMatiere = {}
    for (const { theme, labo } of resultats) { const s = (parMatiere[theme.subjectId] ||= { avec: 0, total: 0 }); s.total++; if (labo) s.avec++ }
    const detail = Object.entries(parMatiere).map(([m, s]) => `${m} ${s.avec}/${s.total}`).join(' · ')
    console.info(`LABO LÉGER : ${avec} chapitres sur ${resultats.length} (${(taux * 100).toFixed(1)} %) — ${detail}`)
    const modules = {}
    for (const { labo } of resultats) if (labo) for (const m of labo.modules) modules[m] = (modules[m] || 0) + 1
    console.info(`LABO LÉGER modules : ${JSON.stringify(modules)}`)
    const sans = resultats.filter((r) => !r.labo).map((r) => `${r.theme.id}::${r.ch.idx}`)
    console.info(`LABO LÉGER sans Labo (${sans.length}) : ${sans.slice(0, 60).join(' ')}`)
    expect(taux).toBeGreaterThanOrEqual(TAUX_MINIMAL)
    expect(SUBJECTS.length).toBeGreaterThan(10)
  })
})

