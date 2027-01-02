// Encyclopédie de Scroll : on cherche un sujet (« suite arithmétique »), on reçoit un mini-cours de quelques cartes.
// Tout vient des cours et des glossaires du site, rien n'est inventé : définition, idée, formule, exemple, piège, mini-quiz.
import { COUCHES, MATIERES } from '../content/contenu.js'
import { ALL_CHAPTERS, chargerMatiere, matiereChargee } from './index.js'
import { cleTerme } from './termes.js'
import { definitionEnMots, estMaths, methodePour, tropDeSymboles } from './methodesMaths.js'
import { exerciceDeReference, exercicesDuChapitre, exercicesLisibles, pointsDuCours, refDeCarte, titreDeCarte } from './scroll.js'

const sansMd = (t) => String(t || '').replace(/\*+/g, '')
const norm = (s) => sansMd(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/’/g, "'")
const melange = (a) => { const t = [...a]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]] } return t }
const slug = (s) => norm(s).replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
// Racines des mots qui comptent : « suites arithmétiques » et « suite arithmétique » se valent.
const VIDES = new Set(['les', 'des', 'une', 'dans', 'par', 'pour', 'sur', 'est', 'que', 'qui', 'quoi', 'avec', 'aux', 'son', 'ses', 'cest', 'definition', 'cours'])
const racine = (m) => m.replace(/(?:aux|[sxe]+)$/, (f) => (f === 'aux' ? 'al' : ''))
const racines = (s) => norm(s).split(/[^a-z0-9]+/).filter((m) => m && !VIDES.has(m) && (m.length > 2 || /\d/.test(m))).map((m) => (m.length > 4 ? racine(m) : m))
const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// Morceaux de cours qui ne sont pas des sujets qu'on chercherait.
const HORS_SUJET = new Set(['relier au cours', 'mouvement par mouvement', 'trois tva', 'dette publics'])
// Ce que les élèves tapent → ce que le cours écrit.
const SYNONYMES = { ue: 'union europeenne', cdd: 'contrat a duree determinee', cdi: 'contrat a duree indeterminee', rh: 'ressources humaines', pib: 'produit interieur brut', onu: 'organisation des nations unies', ca: 'chiffre d\'affaires', fr: 'fonds de roulement' }
// Sujets d'une matière chargée : les définitions clés de chaque thème, puis les mots-vedettes du glossaire.
const INDEX = new Map()
export function sujetsDe(sid) {
  if (INDEX.has(sid)) return INDEX.get(sid)
  const matiere = MATIERES.find((m) => m.id === sid)
  if (!matiere || !matiereChargee(sid)) return []
  const par = new Map()
  const ajouter = (nom, def, formes = [], tid = null) => {
    const titre = majuscule(sansMd(nom).trim())
    const cle = cleTerme(titre)
    if (HORS_SUJET.has(norm(titre)) || !cle || cle.length < 2 || titre.length > 70 || typeof def !== 'string' || def.trim().length < 12) return
    if (estMaths(sid)) def = definitionEnMots(titre, def)
    const deja = par.get(cle)
    if (deja) { deja.formes.push(...formes); deja.tid ||= tid; if (def.length > deja.def.length) deja.def = def.trim(); return }
    par.set(cle, { ref: `mot:${sid}:${slug(titre)}`, sid, tid, titre, def: def.trim(), formes: [...formes] })
  }
  for (const th of matiere.chapters || []) for (const d of COUCHES.definitions?.[th.id] || []) if (Array.isArray(d)) ajouter(d[0], d[1], [], th.id)
  for (const [cles, def] of Object.entries(COUCHES.termes?.[sid] || {})) {
    const [nom, ...formes] = cles.split('|')
    // Une vedette qui commence par une minuscule et un verbe, ou un chiffre isolé, est un morceau de phrase, pas un sujet.
    if (nom.split(/\s+/).length <= 6) ajouter(nom, def, formes)
  }
  const liste = [...par.values()].map((s) => ({ ...s, n: norm(s.titre), r: racines(s.titre), rf: s.formes.map((f) => norm(f)) }))
  INDEX.set(sid, liste)
  return liste
}

// Ressemblance de deux mots par paires de lettres : pardonne une faute de frappe (« arithmérique »).
const paires = (s) => { const t = ` ${s} `; const o = []; for (let i = 0; i < t.length - 1; i++) o.push(t.slice(i, i + 2)); return o }
export function ressemblance(a, b) {
  const x = paires(a), y = paires(b)
  const reste = [...y]
  let n = 0
  for (const p of x) { const i = reste.indexOf(p); if (i >= 0) { reste.splice(i, 1); n++ } }
  return (2 * n) / (x.length + y.length || 1)
}

function note(s, q, rq) {
  if (s.n === q) return 100
  if (s.rf.includes(q)) return 76
  if (rq.length && rq.every((m) => s.r.includes(m))) return 78 - Math.min(18, (s.r.length - rq.length) * 6)
  if (q.length >= 2 && s.n.startsWith(q)) return 74 - Math.min(20, (s.n.length - q.length) / 2)
  // Chaque mot demandé ressemble à un mot du sujet : faute de frappe.
  if (rq.length && rq.every((m) => m.length < 4 ? s.r.includes(m) : s.r.some((x) => x[0] === m[0] && Math.abs(x.length - m.length) <= 2 && ressemblance(x, m) >= 0.6))) return 66 - Math.min(18, (s.r.length - rq.length) * 6)
  // Le sujet entier est dans la question (« c'est quoi une suite arithmétique croissante »).
  if (s.r.length && s.r.join('').length >= 4 && s.r.every((m) => rq.includes(m))) return 50 + Math.min(20, s.r.length * 6)
  if (rq.length && rq.every((m) => s.r.some((x) => x.startsWith(m)))) return 55 - Math.min(15, (s.r.length - rq.length) * 4)
  const proche = ressemblance(s.n, q)
  return s.n[0] === q[0] && proche >= 0.72 ? proche * 52 : 0
}

// Recherche dans les matières données (chargées) : sujets de l'encyclopédie, puis chapitres de cours.
export function chercherSujets(question, ids, max = 12) {
  const q = norm(question).replace(/\s+/g, ' ').trim()
  if (q.length < 2) return []
  if (SYNONYMES[q]) { const trouves = chercherSujets(SYNONYMES[q], ids, max); const exacts = chercher(q, ids, max).filter((r) => r.n === 100); return [...exacts, ...trouves.filter((r) => !exacts.some((e) => e.ref === r.ref))].slice(0, max) }
  return chercher(q, ids, max)
}
function chercher(q, ids, max) {
  const rq = racines(q)
  const res = []
  for (const sid of ids) {
    for (const s of sujetsDe(sid)) { const n = note(s, q, rq); if (n) res.push({ ref: s.ref, sid, titre: s.titre, def: sansMd(s.def), n }) }
    if (!rq.length) continue
    for (const th of MATIERES.find((m) => m.id === sid)?.chapters || []) {
      (ALL_CHAPTERS[th.id]?.cours || []).forEach((sec, idx) => {
        const rt = racines(sec.h || '')
        if (rq.every((m) => rt.some((x) => x.startsWith(m)))) res.push({ ref: `carte:${th.id}/${idx}/tout`, sid, titre: sansMd(sec.h), def: sansMd(th.short || th.name), chapitre: true, n: 48 - Math.min(12, rt.length - rq.length) })
        // Le mot n'est pas dans un titre, mais ce chapitre en parle vraiment.
        else if (q.length >= 4) {
          const fois = (sec.blocks || []).flatMap((b) => [b.h, b.c].flat()).filter((t) => typeof t === 'string' && norm(t).includes(q)).length
          if (fois) res.push({ ref: `carte:${th.id}/${idx}/tout`, sid, titre: sansMd(sec.h), def: sansMd(th.short || th.name), chapitre: true, n: 24 + Math.min(10, fois) })
        }
      })
    }
  }
  const vus = new Set()
  return res.sort((a, b) => b.n - a.n || a.titre.length - b.titre.length).filter((r) => { const k = `${r.sid}|${norm(r.titre)}`; if (vus.has(k)) return false; vus.add(k); return true }).slice(0, max)
}

// Quelques sujets au hasard, pour donner envie avant d'avoir tapé quoi que ce soit.
export function ideesDeSujets(ids, n = 10) {
  const tous = ids.map((sid) => melange(sujetsDe(sid).filter((s) => s.tid && s.titre.length <= 32)))
  const out = []
  for (let i = 0; out.length < n && tous.some((l) => l[i]); i++) for (const l of melange(tous)) if (l[i] && out.length < n) out.push(l[i])
  return out.map(({ ref, sid, titre }) => ({ ref, sid, titre }))
}

// Où le cours parle-t-il de ce sujet ? Le titre du chapitre compte plus que le texte.
function chapitresSur(sujet) {
  const parle = (texte) => { const t = new Set(racines(texte)); return sujet.r.length > 0 && sujet.r.every((m) => t.has(m)) }
  const out = []
  for (const th of MATIERES.find((m) => m.id === sujet.sid)?.chapters || []) {
    (ALL_CHAPTERS[th.id]?.cours || []).forEach((sec, idx) => {
      const titre = parle(sec.h || '')
      const blocs = (sec.blocks || []).filter((b) => typeof b.c === 'string' && ['p', 'tip', 'warning', 'formula', 'example'].includes(b.t))
      const utiles = blocs.filter((b) => parle(`${b.h || ''} ${b.c}`))
      const n = (titre ? 12 : 0) + Math.min(6, utiles.length * 2) + (utiles.length && th.id === sujet.tid ? 3 : 0)
      if (n) out.push({ tid: th.id, idx, titre, blocs, utiles, n, nom: sec.h })
    })
  }
  return out.sort((a, b) => b.n - a.n).slice(0, 4)
}

const ENONCE = /énoncé|étape\s*\d|^\s*\d\)|\n\s*\d\)|question\s*\d/iu
// Mini-cours d'un sujet : au plus six cartes, du plus simple au mini-quiz.
export function miniCours(ref) {
  const [, sid] = String(ref).split(':')
  const sujet = sujetsDe(sid).find((s) => s.ref === ref)
  if (!sujet) return null
  const maths = estMaths(sid)
  const lieux = chapitresSur(sujet)
  const ou = lieux[0] ? { tid: lieux[0].tid, idx: lieux[0].idx } : {}
  const carte = (c, l = lieux[0]) => ({ type: 'cours', propre: true, sid, chapitre: sujet.titre, ...(l ? { tid: l.tid, idx: l.idx } : {}), ref, ...c })
  const cartes = [carte({ puce: '📖 C’est quoi ?', titre: sujet.titre, texte: sujet.def })]
  // Le premier bloc de ce genre qui parle du sujet ; à défaut, celui du chapitre qui porte son nom.
  const bloc = (genres, max, ok = () => true) => {
    const convient = (b) => genres.includes(b.t) && !(maths && b.t !== 'formula' && tropDeSymboles(b.c)) && b.c.length <= max && ok(b)
    for (const l of lieux) { const b = l.utiles.find(convient); if (b) return [b, l] }
    for (const l of lieux.filter((x) => x.titre)) { const b = l.blocs.find(convient); if (b) return [b, l] }
    return null
  }
  const idee = (() => { for (const l of lieux) { const b = l.utiles.find((x) => x.t === 'p' && x.c.length >= 80 && x.c.length <= 520 && !/[:;]\s*$/.test(x.c) && !ENONCE.test(x.c) && !(maths && tropDeSymboles(x.c)) && /\*\*/.test(x.c)); if (b) return [b, l] } return null })()
  const ajouter = (trouve, puce, titre) => { if (trouve) cartes.push(carte({ puce, titre: trouve[0].h && trouve[0].t !== 'p' ? trouve[0].h : titre, propre: !!trouve[0].h && trouve[0].t !== 'p', texte: trouve[0].c }, trouve[1])) }
  ajouter(idee, '💡 L’idée', 'L’idée')
  // « Arithmétique : uₙ = u₀ + n × r » est bien la formule de la suite arithmétique.
  const etiquetee = (() => {
    for (const th of MATIERES.find((m) => m.id === sid)?.chapters || []) for (const [idx, sec] of (ALL_CHAPTERS[th.id]?.cours || []).entries()) for (const b of sec.blocks || []) {
      if (b.t !== 'formula' || typeof b.c !== 'string' || b.c.length > 240 || !/^[^:=]{3,40}\s:\s/.test(b.c)) continue
      const nom = racines(b.c.split(' : ')[0])
      if (nom.length && nom.every((m) => sujet.r.includes(m)) && nom.includes(sujet.r.at(-1))) return [b, { tid: th.id, idx }]
    }
    return null
  })()
  // La méthode qui porte le nom du sujet (« Trouver un taux moyen ») passe avant celle du chapitre.
  const nommee = (() => {
    if (!maths) return null
    for (const th of MATIERES.find((m) => m.id === sid).chapters) for (const [idx, sec] of (ALL_CHAPTERS[th.id]?.cours || []).entries()) for (const b of sec.blocks || []) {
      const titre = b.t === 'formula' && racines(methodePour(b.c)?.titre || '')
      if (titre && sujet.r.length && sujet.r.every((m) => titre.some((x) => x.startsWith(m)))) return [b, { tid: th.id, idx }]
    }
    return null
  })()
  const formule = etiquetee || nommee || bloc(['formula'], 240)
  const methode = maths && formule && methodePour(formule[0].c)
  // En maths, la marche à suivre avec des mots remplace la formule.
  if (methode) cartes.push(carte({ puce: '🪜 Comment faire', propre: true, ...methode }, formule[1]))
  else ajouter(formule, '📐 La formule', 'La formule')
  ajouter(bloc(['example'], 520, (b) => !ENONCE.test(`${b.h || ''}\n${b.c}`)), '🔎 Un exemple', 'Un exemple')
  ajouter(bloc(['warning'], 520) || bloc(['tip'], 520), '⚠️ À ne pas oublier', 'À retenir')
  cartes.push({ ...quiz(sujet, lieux), sid, ...ou, chapitre: sujet.titre, puce: '⚡ Mini-quiz', ref })
  const voisins = melange(sujetsDe(sid).filter((s) => s !== sujet && s.tid && s.tid === sujet.tid && s.titre.length <= 32)).slice(0, 4).map((s) => ({ ref: s.ref, titre: s.titre }))
  return { ref, sid, titre: sujet.titre, ...ou, voisins, cartes: cartes.map((c, i) => ({ ...c, cle: `${ref}#${i}`, id: `${ref}#${i}` })) }
}

// Un exercice du cours sur ce sujet ; sinon, retrouver le sujet derrière sa définition.
function quiz(sujet, lieux) {
  const l = lieux.find((x) => x.titre)
  if (l) {
    const jeux = exercicesLisibles(sujet.sid, l.tid, l.idx).filter((c) => (c.type === 'trou' || (c.type === 'qcm' && c.choix.length > 2)) && (() => { const t = new Set(racines(`${c.q || ''} ${c.texte || ''} ${c.choix[c.bonne]}`)); return sujet.r.every((m) => t.has(m)) })())
    if (jeux.length) return melange(jeux)[0]
  }
  const autres = sujetsDe(sujet.sid).filter((s) => s !== sujet && !s.r.some((m) => sujet.r.includes(m)) && s.titre.length <= 45)
  const memeTheme = autres.filter((s) => s.tid && s.tid === sujet.tid)
  const pieges = melange(memeTheme.length >= 3 ? memeTheme : autres).slice(0, 3)
  const choix = melange([sujet, ...pieges])
  // Le nom du sujet ne doit pas être lisible dans la question.
  const masque = sansMd(sujet.def).split(/(\s+)/).map((m) => (racines(m).some((r) => sujet.r.includes(r)) ? '…' : m)).join('')
  return { type: 'qcm', q: `De quoi parle-t-on ?\n« ${masque} »`, choix: choix.map((s) => s.titre), bonne: choix.indexOf(sujet), explication: `**${sujet.titre}** : ${sujet.def}` }
}

// Une référence (lien partagé, like, carte reçue) → les cartes à afficher, ou null si le contenu n'existe plus.
export async function ouvrirReference(ref) {
  const [genre, reste = '', fin] = String(ref || '').split(':')
  if (genre === 'mot' && fin && MATIERES.some((m) => m.id === reste)) { await chargerMatiere(reste); return miniCours(ref) }
  if (genre !== 'carte') return null
  const [tid, idx, marque] = reste.split('/')
  const sid = ALL_CHAPTERS[tid]?.subjectId
  if (!sid) return null
  await chargerMatiere(sid)
  const sec = ALL_CHAPTERS[tid]?.cours?.[Number(idx)]
  if (!sec) return null
  const ou = { sid, tid, idx: Number(idx), chapitre: sec.h }
  const points = pointsDuCours(tid, idx), jeux = exercicesDuChapitre(tid, idx)
  const finir = (liste, titre) => ({ ref, sid, tid, idx: Number(idx), titre: titre || sansMd(sec.h), voisins: [], cartes: liste.filter(Boolean).map((c, i) => ({ ...c, ...ou, cle: `${ref}#${i}`, id: `${ref}#${i}`, ref: refDeCarte({ ...c, ...ou }) })) })
  if (marque === 'tout') return finir([...points.slice(0, 5), ...melange(jeux).slice(0, 1)])
  const voulue = points.find((c) => refDeCarte({ ...c, ...ou }) === ref) || exerciceDeReference(ref, tid, Number(idx))
  // Le cours a été réécrit depuis : on montre le chapitre, en le disant.
  return voulue ? finir([voulue], titreDeCarte({ ...voulue, ...ou })) : { ...finir([melange(points)[0], melange(jeux)[0]]), change: true }
}

// Le sujet de l'encyclopédie le plus proche d'une carte du fil : « Recherche · bien commun », en bas de l'écran.
export function sujetLie(c) {
  if (!c?.tid) return null
  // Jamais la réponse : on ne lit que ce que l'élève voit déjà, et un sujet qui nomme la bonne réponse est écarté.
  const mots = new Set(racines([c.titre, c.texte, c.q, c.recto, c.prompt, c.chapitre].filter(Boolean).join(' ')))
  const solution = c.type === 'cours' ? [] : [c.choix?.[c.bonne], c.mot, c.verso].filter((x) => typeof x === 'string').map((x) => new Set(racines(x)))
  let mieux = null, score = 0
  for (const s of sujetsDe(c.sid)) {
    if (s.titre.length > 34 || !s.r.length) continue
    const dedans = s.r.every((m) => mots.has(m))
    if (solution.some((x) => s.r.every((m) => x.has(m)) || (x.size && [...x].every((m) => s.r.includes(m))))) continue
    const n = (dedans ? 2 + s.r.length : 0) + (s.tid === c.tid ? 1.5 : 0)
    if (n > score) { score = n; mieux = s }
  }
  return mieux && { ref: mieux.ref, titre: mieux.titre }
}

// Le nom d'une carte reçue : la base ne garde que sa référence, le nom vient du site.
export function nomDeReference(ref) {
  const [genre, reste = '', fin = ''] = String(ref || '').split(':')
  if (genre === 'mot') return sujetsDe(reste).find((s) => s.ref === ref)?.titre || majuscule(fin.replace(/-/g, ' '))
  const [tid, idx] = reste.split('/'), th = ALL_CHAPTERS[tid]
  return sansMd(th?.cours?.[Number(idx)]?.h || th?.short || th?.name || '')
}
