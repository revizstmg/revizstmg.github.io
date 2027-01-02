// Ajoute des exercices à un Labo à partir d'un texte court. Usage : node scripts/labo-ajouter.mjs <id> <fichier.txt> [--essai]
// Une ligne par exercice, champs séparés par « | », lignes vides et lignes « # » ignorées :
//   F1 s17 | question de la flashcard | réponse (hors du compte des exercices)
//   Q4 s17 | question | bonne réponse | fausse | fausse | fausse | indice | explication
//   V3 s5 F | phrase | explication
//   S2 s21 | question | 1200 € (ou 33,3 % ~0,05, ou =took/taken) | indice | explication
//   C2 s5 | titre | consigne | catégorie : élément ; élément | catégorie : élément ; élément
//   K4 s17 | titre | contexte      puis une ligne par question :      - question | bonne | fausse | fausse | explication
// La lettre donne le type, le chiffre le niveau (1 à 4), « s17 » la section du thème. La place de la bonne réponse est tirée au sort (toujours la même pour un même exercice).
import fs from 'node:fs'
import { creerRng, melanger } from '../src/labo/saisie.js'

const [id, source, essai] = process.argv.slice(2)
const chemin = new URL(`../src/labo/data/${id}.json`, import.meta.url)
const d = fs.existsSync(chemin) ? JSON.parse(fs.readFileSync(chemin, 'utf8')) : { id } // nouveau Labo : fichier créé
const erreur = (n, t) => { console.error(`${source}:${n} ${t}`); process.exitCode = 1 }
const nouveaux = Object.fromEntries(['flashcards', 'qcm', 'vraiFaux', 'saisie', 'classer', 'cas'].map((k) => [k, []]))
const norm = (t) => String(t).toLowerCase().replace(/\s+/g, ' ').trim()
const prises = { flashcards: 'recto', qcm: 'question', vraiFaux: 'texte', saisie: 'question', classer: 'titre', cas: 'contexte' }
const vus = Object.fromEntries(Object.entries(prises).map(([k, c]) => [k, new Set((d[k] || []).map((x) => norm(x[c])))]))
const suivant = (k, l) => { let n = (d[k] || []).length + nouveaux[k].length + 1; const pris = new Set([...(d[k] || []), ...nouveaux[k]].map((x) => x.id)); while (pris.has(l + n)) n++; return l + n }
const graine = (t) => [...t].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7)
const ranger = (bonne, fausses, cle) => { const choix = melanger([bonne, ...fausses], creerRng(graine(cle))); return { choix, bonne: choix.indexOf(bonne) } }
let cas = null

fs.readFileSync(source, 'utf8').split('\n').forEach((ligne, i) => {
  const n = i + 1, l = ligne.trim()
  if (!l || l.startsWith('#')) return
  if (l.startsWith('- ')) {
    const c = l.slice(2).split('|').map((x) => x.trim())
    if (!cas) return erreur(n, 'question sans cas')
    if (c.length < 4) return erreur(n, 'question de cas : question | bonne | fausses… | explication')
    const [question, bonne, ...reste] = c, explication = reste.pop()
    cas.etapes.push({ id: `s${cas.etapes.length + 1}`, question, ...ranger(bonne, reste, question), explication, section: cas.section })
    return
  }
  const [tete, ...c] = l.split('|').map((x) => x.trim())
  const m = /^([FQVSCK])([1-4]) s(\d+)(?: ([VF]))?$/.exec(tete)
  if (!m) return erreur(n, `en-tête illisible « ${tete} »`)
  const niveau = Number(m[2]), section = Number(m[3])
  const poser = (k, lettre, x) => { const t = norm(x[prises[k]]); if (vus[k].has(t)) return erreur(n, 'doublon'); vus[k].add(t); const y = { id: suivant(k, lettre), ...x, section, niveau }; nouveaux[k].push(y); return y }
  if (m[1] === 'F') { if (c.length !== 2) return erreur(n, 'flashcard : question | réponse'); poser('flashcards', 'f', { recto: c[0], verso: c[1] }) }
  if (m[1] === 'Q') { if (c.length !== 7) return erreur(n, `7 champs attendus, ${c.length} lus`); poser('qcm', 'q', { question: c[0], ...ranger(c[1], c.slice(2, 5), c[0]), indice: c[5], explication: c[6] }) }
  if (m[1] === 'V') { if (c.length !== 2 || !m[4]) return erreur(n, 'V ou F, puis phrase | explication'); poser('vraiFaux', 'v', { texte: c[0], vrai: m[4] === 'V', explication: c[1] }) }
  if (m[1] === 'S') {
    if (c.length !== 4) return erreur(n, `4 champs attendus, ${c.length} lus`)
    const [question, rep, indice, explication] = c
    if (rep.startsWith('=')) return poser('saisie', 's', { question, accepte: rep.slice(1).split('/').map((x) => x.trim()), indice, explication })
    const r = /^([-−]?[\d  ]+(?:,\d+)?)\s*([^~\d]*?)\s*(?:~([\d,]+))?$/.exec(rep)
    if (!r) return erreur(n, `réponse illisible « ${rep} »`)
    const nb = (t) => Number(t.replace('−', '-').replace(/[  ]/g, '').replace(',', '.'))
    poser('saisie', 's', { question, reponse: nb(r[1]), ...(r[2] ? { unite: r[2] } : {}), ...(r[3] ? { tolerance: nb(r[3]) } : r[1].includes(',') ? { tolerance: 0.01 } : {}), indice, explication })
  }
  if (m[1] === 'C') {
    const [titre, consigne, ...cats] = c, categories = [], elements = []
    for (const [k, t] of cats.entries()) { const p = t.indexOf(' : '); categories.push({ id: `c${k + 1}`, libelle: t.slice(0, p) }); for (const e of t.slice(p + 3).split(' ; ')) elements.push({ texte: e.trim(), categorie: `c${k + 1}` }) }
    poser('classer', 'c', { titre, consigne, categories, elements: melanger(elements, creerRng(graine(titre))).map((e, k) => ({ id: `e${k + 1}`, ...e })) })
  }
  if (m[1] === 'K') { if (c.length !== 2) return erreur(n, 'cas : titre | contexte'); cas = poser('cas', 'k', { titre: c[0], contexte: c[1], etapes: [] }) }
})
for (const k of nouveaux.cas) if (k.etapes.length < 2 || k.etapes.length > 5) erreur(0, `${k.titre} : 2 à 5 questions`)
const longues = nouveaux.qcm.filter((q) => q.choix.every((x, k) => k === q.bonne || x.length < q.choix[q.bonne].length)).length
const bac = nouveaux.qcm.filter((q) => q.niveau === 4), trahies = bac.filter((q) => q.choix.every((x, k) => k === q.bonne || x.length < q.choix[q.bonne].length))
if (trahies.length > bac.length * 0.6) console.log(`Bac : bonne réponse trop souvent la plus longue (${trahies.length}/${bac.length})\n${trahies.map((q) => `  ${q.question.slice(0, 60)}… → ${q.choix[q.bonne]}`).join('\n')}`)
for (const q of [...nouveaux.qcm, ...nouveaux.saisie]) if (q.indice.length < 10) console.log(`indice trop court : ${q.question.slice(0, 50)} → ${q.indice}`)
console.log(`${id} : +${Object.values(nouveaux).reduce((s, x) => s + x.length, 0)} (${Object.entries(nouveaux).map(([k, x]) => `${k} ${x.length}`).join(', ')}) ; bonne réponse la plus longue : ${longues}/${nouveaux.qcm.length}`)
if (!process.exitCode && essai !== '--essai') {
  for (const [k, l] of Object.entries(nouveaux)) if (l.length) d[k] = [...(d[k] || []), ...l]
  fs.writeFileSync(chemin, `${JSON.stringify(d, null, 2)}\n`)
}
