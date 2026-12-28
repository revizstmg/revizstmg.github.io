// Labo et Scroll : toute phrase d'interface écrite avec T('…') ou rangée dans une liste (niveaux, badges, thèmes…) existe dans les cinq langues.
import { readFileSync, readdirSync } from 'node:fs'
import { parseSync, traverse } from '@babel/core'
import { describe, expect, it } from 'vitest'
import FR from '../src/i18n/fr.js'
import { NIVEAUX_EXO, TYPES_EXO } from '../src/labo/exercices.js'
import { ONGLETS, PHRASES } from '../src/labo/index.js'
import { PHRASE_NIVEAU } from '../src/labo/lecture.js'
import { LIBELLES_ETAT } from '../src/labo/progression.js'
import { THEMES } from '../src/labo/themes.js'
import { TITRES, TITRES_GENERAUX, TOUS_LES_BADGES } from '../src/labo/xp.js'

const racine = new URL('../src/', import.meta.url).pathname
const fichiers = ['pages/ModeScroll.jsx', ...['labo', 'labo/modules', 'labo/epreuve'].flatMap((d) => readdirSync(racine + d).filter((f) => /\.jsx?$/.test(f)).map((f) => `${d}/${f}`))]
const net = (t) => t.replace(/\s+/g, ' ').trim()

function phrases() {
  const cles = new Map()
  for (const f of fichiers) {
    const voir = (n) => {
      if (n?.type === 'StringLiteral' && net(n.value)) cles.set(net(n.value), f)
      if (n?.type === 'ConditionalExpression') { voir(n.consequent); voir(n.alternate) }
      if (n?.type === 'LogicalExpression') voir(n.right)
    }
    const source = readFileSync(racine + f, 'utf8')
    traverse(parseSync(source, { filename: f, parserOpts: { plugins: ['jsx'] }, configFile: false, babelrc: false }), {
      CallExpression(p) { if (p.node.callee.name === 'T') voir(p.node.arguments[0]) },
      // Listes traduites à l'affichage, privées à leur fichier.
      VariableDeclarator(p) {
        if (['PUCES', 'NOMS', 'NOMS_MODULES', 'STATUTS', 'NOMS_CLAVIER', 'DIT'].includes(p.node.id.name) && p.node.init?.type === 'ObjectExpression') p.node.init.properties.forEach((x) => voir(x.value))
      },
    })
  }
  const listes = [...NIVEAUX_EXO.flatMap((n) => [n.nom, n.quoi]), ...Object.values(TYPES_EXO).flatMap((t) => [t.consigne]), ...ONGLETS.map((o) => o.titre), ...Object.values(PHRASES), ...Object.values(PHRASE_NIVEAU), ...Object.values(LIBELLES_ETAT), ...THEMES.map((t) => t.nom), ...[...TITRES, ...TITRES_GENERAUX].map((t) => t.nom), ...TOUS_LES_BADGES.flatMap((b) => [b.nom, b.quoi])]
  listes.forEach((t) => cles.set(net(t), 'liste'))
  return cles
}

describe('traductions du Labo et du Scroll', () => {
  const cles = phrases()
  const deBase = new Set(Object.values(FR).filter((v) => typeof v === 'string').map(net))
  it('trouve les phrases', () => expect(cles.size).toBeGreaterThan(200))
  for (const l of ['en', 'es', 'it', 'de', 'ar']) {
    const livre = JSON.parse(readFileSync(`${racine}localisation/public.${l}.json`, 'utf8'))
    it(`aucune phrase manquante (${l})`, () => {
      expect([...cles].filter(([k]) => !(k in livre) && !deBase.has(k)).map(([k, f]) => `${f} : ${k}`)).toEqual([])
    })
    it(`pas de repère {v…} inconnu (${l})`, () => {
      const reperes = (t) => new Set(String(t).match(/\{v\d+\}/g) || [])
      expect([...cles.keys()].filter((k) => k in livre && [...reperes(livre[k])].some((r) => !reperes(k).has(r)))).toEqual([])
    })
  }
})
