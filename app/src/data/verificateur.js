import { phrasesDe } from './phrases.js'
// Vérificateur pédagogique interne : un moteur de règles déterministes, sans IA externe ni coût.
// Il lit un thème (cours assemblé par data/index.js) et produit un rapport : note sur 100, problèmes classés
// critique / important / mineur, avec explication et correction PROPOSÉE. Il ne modifie jamais un cours.
// Limites assumées : il recalcule les chiffres, contrôle la structure, le niveau, l'orthographe courante et la
// rédaction ; il ne juge pas le sens d'une explication ni ne remplace une relecture par un professeur.

export const GRAVITES = { critique: 'Critique', important: 'Important', mineur: 'Mineur' }

/* ───────── Calcul : petit évaluateur (+ − × ÷ ^ et parenthèses), sans eval ───────── */
function calculer(src) {
  const s = String(src).replace(/[×x*]/g, '*').replace(/[÷]/g, '/').replace(/[−–]/g, '-').replace(/\s+/g, '')
  let i = 0
  const nombre = () => {
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i))
    if (!m) throw new Error('nombre')
    i += m[0].length
    return Number(m[0])
  }
  const facteur = () => {
    if (s[i] === '-') { i++; return -facteur() }
    if (s[i] === '(') { i++; const v = somme(); if (s[i] !== ')') throw new Error('parenthèse'); i++; return v }
    return nombre()
  }
  const puissance = () => { const b = facteur(); if (s[i] === '^') { i++; return Math.pow(b, puissance()) } return b }
  const produit = () => { let v = puissance(); while (s[i] === '*' || s[i] === '/') { const o = s[i++]; const w = puissance(); v = o === '*' ? v * w : v / w } return v }
  const somme = () => { let v = produit(); while (s[i] === '+' || s[i] === '-') { const o = s[i++]; const w = produit(); v = o === '+' ? v + w : v - w } return v }
  const v = somme()
  if (i !== s.length) throw new Error('reste')
  return v
}
// « 1 234,5 » → 1234.5 ; renvoie aussi le nombre de décimales écrites.
const lireNombre = (t) => {
  const n = String(t).replace(/[\s  ](?=\d{3}\b)/g, '').replace(/,/g, '.').replace(/−/g, '-')
  const dec = (n.split('.')[1] || '').length
  return { v: Number(n), dec }
}

const nettoyer = (t) => String(t ?? '').replace(/\*\*/g, '').replace(/[  ]/g, ' ')
const sansAccent = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const extrait = (t, i = 0, n = 90) => { const d = Math.max(0, i - 25); return `${d ? '…' : ''}${t.slice(d, d + n).trim()}${d + n < t.length ? '…' : ''}` }

/* ───────── Les textes d'un thème, avec leur emplacement ───────── */
function unites(theme) {
  const out = []
  ;(theme.cours || []).forEach((sec, si) => {
    ;(sec.blocks || []).forEach((b, bi) => {
      const lieu = `section ${si + 1} « ${sec.h} »`
      const base = { section: si, lieu, bloc: b.t }
      const ajoute = (c, extra = {}) => { if (typeof c === 'string' && c.trim()) out.push({ ...base, ...extra, texte: c }) }
      if (b.t === 'list' && Array.isArray(b.c)) b.c.forEach((x) => ajoute(x))
      else if (b.t === 'table') { (b.rows || []).forEach((r) => r.forEach((x) => ajoute(x, { cellule: true }))) }
      else if (b.t === 'defi') { ajoute(b.q, { defi: b }); ajoute(b.a); ajoute(b.explain) }
      else ajoute(b.c)
    })
  })
  return out
}

/* ───────── Règles ───────── */
const P1 = (id) => /^p1-/.test(id)
// Notions réservées à la Terminale : leur présence dans un cours de Première est à vérifier.
const TERMINALE_SEULEMENT = ['loi binomiale', 'logarithme', 'fonction exponentielle', 'loi normale'].map((k) => [k, new RegExp(`\\b${k}s?\\b`)])

function regles(theme) {
  const pb = []
  const langue = /^lng-|^p1-lng-/.test(theme.id) // fiches de langues : vocabulaire bilingue, gabarits répétés par axe
  const ajout = (gravite, regle, u, explication, correction, ext) => pb.push({ gravite, regle, lieu: u?.lieu || 'ensemble du thème', extrait: ext ?? (u ? extrait(nettoyer(u.texte)) : ''), explication, correction })
  const us = unites(theme)

  const vus = new Map()
  for (const u of us) {
    const t = nettoyer(u.texte)
    // A. Exactitude : opérations « a op b = c » recalculées
    const NB = String.raw`\d+(?: \d{3})*(?:,\d+)?`
    const re = new RegExp(String.raw`([−-]?\s?(?:${NB}|\([^()=]*\))(?:\s*[+\-−×÷*/]\s*(?:${NB}|\([^()=]*\)))+)\s*=\s*([−-]?${NB})(?![\d,])`, 'g')
    for (const m of t.matchAll(re)) {
      const apres = t.slice(m.index + m[0].length, m.index + m[0].length + 8)
      if (/^[a-zA-Z²³^]/.test(apres) || /^\s*[%/]/.test(apres)) continue // « = 6x », « = 12 % » : ce n'est pas un résultat chiffré
      if (/^\s*[×x*/÷^+−-]\s*[\d(]/.test(apres)) continue // « = 96 + 25 = … » : l'égalité continue
      if (/[+−\-×÷*/^²³)\d]\s*$/.test(t.slice(0, m.index).replace(/\s+$/, '')) && !/[=:(]\s*$/.test(t.slice(0, m.index))) continue // début d'expression incomplet
      if (/[≈~]/.test(t.slice(Math.max(0, m.index - 2), m.index))) continue
      const gauche = m[1].replace(/[\s](?=\d{3}\b)/g, '').replace(/(\d),(\d)/g, '$1.$2')
      let calc
      try { calc = calculer(gauche) } catch { continue }
      if (!Number.isFinite(calc)) continue
      const { v, dec } = lireNombre(m[2])
      const tol = 0.5 * 10 ** -dec + 1e-9
      if (Math.abs(calc - v) > tol && Math.abs(calc - v) > Math.abs(v) * 0.005 + 1e-9) {
        const c = Number(calc.toFixed(Math.max(dec, 2))).toLocaleString('fr-FR', { maximumFractionDigits: 6 })
        ajout('critique', 'calcul', u, `Le calcul « ${m[0].trim()} » est faux : le résultat est ${c}.`, `Remplacer ${m[2].trim()} par ${c}, ou corriger les nombres de départ.`, extrait(t, m.index))
      }
    }
    // A. Cohérence interne d'un QCM
    if (u.defi?.kind === 'qcm' && u.texte === u.defi.q) {
      const choix = [...u.defi.q.matchAll(/^\s*([A-F])\)\s*(.+)$/gm)].map((x) => x[0].trim())
      if (choix.length < 2) ajout('important', 'qcm', u, 'Ce QCM présente moins de deux propositions lisibles.', 'Écrire au moins deux propositions « A) … », « B) … ».')
      else {
        const lettre = /^\s*([A-F])\b/.exec(String(u.defi.a || ''))?.[1]
        if (!lettre || !choix.some((c) => c.startsWith(`${lettre})`))) ajout('critique', 'qcm', u, 'La bonne réponse annoncée ne correspond à aucune proposition du QCM.', 'Aligner la réponse sur une des propositions.', extrait(`${u.defi.q} → ${u.defi.a}`))
      }
    }
    // D. Rédaction : gras non fermé, répétitions, espaces, apostrophes
    if ((u.texte.match(/\*\*/g) || []).length % 2) ajout('important', 'gras', u, 'Un passage en gras n’est pas refermé (nombre impair de « ** ») : le texte s’affichera mal.', 'Ajouter ou retirer le « ** » manquant.')
    // Seule une parenthèse ouverte jamais fermée est signalée : les « 1) … 2) … » et « A) » ajoutent des « ) » légitimes.
    const sansNum = t
    if ((sansNum.match(/\(/g) || []).length > (sansNum.match(/\)/g) || []).length) ajout('mineur', 'parenthèses', u, 'Les parenthèses ne sont pas toutes fermées.', 'Fermer ou retirer la parenthèse.')
    const rep = /\b([a-zàâçéèêëîïôûùüÿœ]{3,})\s+\1\b/i.exec(t)
    if (rep && !/^(nous|vous|faire|tout|peu|bien|plus)$/i.test(rep[1])) ajout('mineur', 'répétition', u, `Le mot « ${rep[1]} » est répété deux fois de suite.`, `Supprimer un des deux « ${rep[1]} ».`, extrait(t, rep.index))
    if (u.bloc !== 'formula' && / {2,}/.test(u.texte.replace(/\*\*/g, ''))) ajout('mineur', 'espaces', u, 'Espaces doublées.', 'Garder une seule espace.')
    const virg = /[=<>≤≥]/.test(t) ? null : /[a-zéèêàù],[A-Za-zÀ-ÿ]/.exec(t)
    if (virg) ajout('mineur', 'ponctuation', u, 'Il manque une espace après une virgule.', 'Insérer une espace après la virgule.', extrait(t, virg.index))
    const pt = /[a-zéèêàù]{3}\.[A-ZÉÈ][a-zéèêà]{2}/.exec(t)
    if (pt && !/\.(com|fr|org|net)/.test(t)) ajout('mineur', 'ponctuation', u, 'Il manque une espace après un point.', 'Insérer une espace après le point.', extrait(t, pt.index))
    const ap = /[A-Za-zÀ-ÿ]'[A-Za-zÀ-ÿ]/.exec(t)
    if (ap && !langue) ajout('mineur', 'apostrophe', u, 'Apostrophe droite (\') alors que le site écrit avec l’apostrophe typographique (’).', 'Remplacer \' par ’.', extrait(t, ap.index))
    // C. Pédagogie : phrases trop longues
    if (!u.cellule && !langue) {
      for (const ph of phrasesDe(t)) {
        const mots = ph.split(/\s+/).filter(Boolean).length
        if (mots > 50 && !/[•\n]/.test(ph)) { ajout('mineur', 'longueur', u, `Phrase très longue (${mots} mots) : difficile à suivre pour un élève.`, 'La couper en deux ou trois phrases courtes.', extrait(ph)); break }
      }
      // doublons dans le thème
      const cle = sansAccent(t).replace(/[^a-z0-9]+/g, ' ').trim()
      if (cle.length > 120) { if (vus.has(cle)) ajout('mineur', 'doublon', u, `Ce passage est déjà écrit à l’identique (${vus.get(cle)}).`, 'Supprimer le doublon ou le reformuler.'); else vus.set(cle, u.lieu) }
    }
    // B. Niveau : notions de Terminale dans un cours de Première
    if (P1(theme.id)) {
      const n = sansAccent(t)
      const k = TERMINALE_SEULEMENT.find(([, re]) => re.test(n))?.[0]
      if (k) ajout('important', 'niveau', u, `« ${k} » est une notion de Terminale, dans un cours de Première.`, 'Vérifier avec le programme : retirer le passage ou le déplacer vers le cours de Terminale.')
    }
  }

  // Glossaire : termes en double ou définitions vides
  for (const [si, sec] of (theme.cours || []).entries()) {
    for (const b of sec.blocks || []) {
      if (b.t !== 'table') continue
      const termes = new Map()
      for (const r of b.rows || []) {
        const terme = sansAccent(nettoyer(r[0])).trim()
        if (!nettoyer(r[1]).trim()) ajout('important', 'glossaire', { lieu: `section ${si + 1} « ${sec.h} »` }, `La notion « ${nettoyer(r[0])} » n’a pas de définition.`, 'Rédiger la définition.', nettoyer(r[0]))
        if (termes.has(terme) && terme.length > 2) ajout('mineur', 'glossaire', { lieu: `section ${si + 1} « ${sec.h} »` }, `La notion « ${nettoyer(r[0])} » apparaît deux fois dans le tableau.`, 'Garder une seule ligne.', nettoyer(r[0]))
        termes.set(terme, true)
      }
    }
  }

  // C. Sections incomplètes
  ;(theme.cours || []).forEach((sec, si) => {
    if (langue || (sec.blocks || []).some((b) => b.t === 'frise')) return // fiches de niveau et frises : brèves par conception
    const mots = (sec.blocks || []).filter((b) => b.t !== 'defi' && b.t !== 'lab').map((b) => nettoyer(Array.isArray(b.c) ? b.c.join(' ') : b.c || '')).join(' ').split(/\s+/).filter(Boolean).length
    if (mots < 40) ajout('important', 'incomplet', { lieu: `section ${si + 1} « ${sec.h} »` }, `Section très courte (${mots} mots) : l’explication est probablement incomplète.`, 'Développer : définition, exemple chiffré, cas d’application.', sec.h)
  })

  // B. Programme : notions annoncées (mots-clés) absentes du texte du cours
  const corps = sansAccent(us.map((u) => nettoyer(u.texte)).join(' '))
  for (const k of (langue ? [] : theme.keywords || [])) {
    const mot = sansAccent(k).trim()
    if (mot.length >= 4 && !corps.includes(mot) && !corps.includes(mot.replace(/s$/, ''))) ajout('important', 'notion absente', null, `La notion « ${k} » est annoncée pour ce thème mais n’apparaît pas dans le cours.`, `Ajouter une section ou une définition sur « ${k} », ou retirer ce mot-clé du thème.`, k)
  }
  if (!(theme.essentiel && (Array.isArray(theme.essentiel) ? theme.essentiel.length : String(theme.essentiel).trim()))) ajout('mineur', 'essentiel', null, 'Le thème n’a pas de résumé « L’essentiel ».', 'Ajouter 4 à 6 points à retenir.')
  return pb
}

/* ───────── Rapport ───────── */
// Empreinte du texte du cours : change dès qu'un mot change (comparaison de versions).
export function empreinte(theme) {
  let h = 5381
  const t = unites(theme).map((u) => u.texte).join('\n')
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

export function analyserTheme(theme) {
  const problemes = regles(theme)
  const n = (g) => problemes.filter((p) => p.gravite === g).length
  const note = Math.max(0, Math.round(100 - 20 * n('critique') - 5 * n('important') - Math.min(25, n('mineur'))))
  const ordre = { critique: 0, important: 1, mineur: 2 }
  problemes.sort((a, b) => ordre[a.gravite] - ordre[b.gravite])
  return {
    id: theme.id, theme: theme.name, matiere: theme.subjectName || theme.subjectId, matiereId: theme.subjectId,
    niveau: P1(theme.id) ? 'Première' : 'Terminale',
    chapitres: (theme.cours || []).map((s) => s.h),
    note, erreurs: n('critique') + n('important'), ameliorations: n('mineur') + n('important'),
    nbCritiques: n('critique'), nbImportants: n('important'), nbMineurs: n('mineur'),
    empreinte: empreinte(theme), problemes,
  }
}

export const analyserThemes = (themes) => themes.map(analyserTheme)

// Une empreinte stable par problème : sert à voir ce qui est corrigé ou nouveau entre deux analyses.
export const signature = (p) => `${p.regle}|${p.lieu}|${p.extrait}`
export function comparer(ancien, nouveau) {
  const a = new Set((ancien?.problemes || []).map(signature)), b = new Set((nouveau?.problemes || []).map(signature))
  return {
    corriges: (ancien?.problemes || []).filter((p) => !b.has(signature(p))),
    nouveaux: (nouveau?.problemes || []).filter((p) => !a.has(signature(p))),
    restants: (nouveau?.problemes || []).filter((p) => a.has(signature(p))),
    coursModifie: !!ancien && ancien.empreinte !== nouveau.empreinte,
    ecartNote: ancien ? nouveau.note - ancien.note : 0,
  }
}

// Rapport en texte brut pour Claude : le propriétaire le colle dans la conversation (ou Claude le génère lui-même
// avec `npm run verifier`), puis Claude corrige le contenu après validation. Seuls les cours avec problèmes y figurent.
export function texteRapport(rapports, { maxParCours = 40 } = {}) {
  const avec = rapports.filter((r) => r.problemes.length)
  const moy = rapports.length ? Math.round(rapports.reduce((a, r) => a + r.note, 0) / rapports.length) : 0
  const lignes = [`Rapport du vérificateur RévizSTMG — ${rapports.length} cours analysés, note moyenne ${moy}/100, ${avec.length} cours avec remarques.`, '']
  if (!avec.length) lignes.push('Aucun problème détecté : tous les cours passent les contrôles (calculs, QCM, niveau, notions annoncées, rédaction).')
  for (const r of avec.sort((a, b) => a.note - b.note)) {
    lignes.push(`## ${r.theme} (${r.id}) — ${r.matiere}, ${r.niveau} — ${r.note}/100 (${r.nbCritiques} critiques, ${r.nbImportants} importants, ${r.nbMineurs} mineurs)`)
    for (const p of r.problemes.slice(0, maxParCours)) lignes.push(`- [${GRAVITES[p.gravite]}] ${p.regle} · ${p.lieu} : ${p.explication} Extrait : « ${p.extrait} » → ${p.correction}`)
    if (r.problemes.length > maxParCours) lignes.push(`- … et ${r.problemes.length - maxParCours} autres`)
    lignes.push('')
  }
  return lignes.join('\n')
}
