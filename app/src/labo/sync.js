// Le Labo suit l'élève d'un appareil à l'autre : un résumé (XP, badges, meilleurs scores, exercices réussis, série)
// part avec la progression du compte. Les parties en cours et la banque d'erreurs restent sur l'appareil.
import { lireLabo, ecrireLabo } from './xp.js'
import { lireProgression, ecrireProgression } from './progression.js'

const objet = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
const max = (x, y) => Math.max(Number(x) || 0, Number(y) || 0)
const tard = (x, y) => ((y || '') > (x || '') ? y : x) || null
function parCle(x, y, fusion) {
  const a = objet(x), b = objet(y), out = {}
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = a[k] === undefined ? b[k] : b[k] === undefined ? a[k] : fusion(a[k], b[k])
  return out
}
const liste = (x, y) => [...new Set([...(Array.isArray(x) ? x : []), ...(Array.isArray(y) ? y : [])])]
const score = (x, y) => ({ ...x, meilleur: max(x.meilleur, y.meilleur), parties: max(x.parties, y.parties) })

function fusionLaboUn(x, y) {
  const out = { modules: parCle(x.modules, y.modules, score), derniere: tard(x.derniere, y.derniere) }
  if (x.lecture || y.lecture) out.lecture = { niveau: y.lecture?.niveau || x.lecture?.niveau || null, textes: parCle(x.lecture?.textes, y.lecture?.textes, score) }
  if (x.exos || y.exos) {
    const ok = liste(x.exos?.ok, y.exos?.ok)
    out.exos = { total: max(x.exos?.total, y.exos?.total), ok, rate: liste(x.exos?.rate, y.exos?.rate).filter((k) => !ok.includes(k)), niveau: y.exos?.niveau || x.exos?.niveau || null }
  }
  return out
}

// Fusion de deux résumés : rien ne se perd, le meilleur gagne ; pour les choix (niveau, taille), `b` l'emporte.
export function fusionLabo(a, b) {
  if (!a || !b) return a || b || null
  const da = a.dernier, db = b.dernier
  return {
    xp: max(a.xp, b.xp),
    badges: { ...objet(a.badges), ...objet(b.badges) },
    meilleurs: parCle(a.meilleurs, b.meilleurs, max),
    labos: parCle(a.labos, b.labos, fusionLaboUn),
    jours: liste(a.jours, b.jours).sort().slice(-400),
    dernier: (da?.jour || '') > (db?.jour || '') ? da : db || da || null,
    taille: b.taille || a.taille || 10,
  }
}

export function resumeLabo(compte) {
  const { xp, badges, meilleurs } = lireLabo(compte)
  const { labos, jours, dernier, taille } = lireProgression(compte)
  if (!xp && !jours.length && !dernier && !Object.keys(labos).length) return null
  return { xp, badges, meilleurs, labos, jours, dernier, taille }
}

// Écrit le résumé du compte sur l'appareil, seulement s'il apporte quelque chose.
export function installerLabo(compte, resume) {
  if (!resume || JSON.stringify(fusionLabo(resume, resumeLabo(compte))) === JSON.stringify(resumeLabo(compte))) return
  const f = fusionLabo(resume, resumeLabo(compte))
  ecrireLabo(compte, f, true)
  ecrireProgression(compte, f, true)
}

export function viderLabo(compte) {
  ecrireLabo(compte, null, true)
  ecrireProgression(compte, null, true)
  // Banque d'erreurs, parties en cours, copies d'épreuve et XP du jour : restés sur l'appareil, effacés avec le reste.
  for (const cle of ['stmg_labo_suivi_v1', 'stmg_labo_copies_v1', 'stmg_labo_xpjour_v1']) {
    try {
      const tout = JSON.parse(localStorage.getItem(cle) || 'null')
      if (tout?.[compte]) localStorage.setItem(cle, JSON.stringify({ ...tout, [compte]: {} }))
    } catch { /* stockage indisponible */ }
  }
}
