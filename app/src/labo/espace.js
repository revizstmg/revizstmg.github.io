// L'espace Labo : quelles lignes (chapitres) une matière propose, et combien sont maîtrisées.
// Une ligne = un Labo : le Labo riche s'il existe (il couvre plusieurs sections), sinon le Labo léger automatique d'une section.
// Les sections se rangent par chapitre du programme quand la matière en déclare (chapitresProgramme), sinon par thème.
// Le contenu de la matière doit être chargé (chargerMatiere) avant l'appel.
import { ALL_CHAPTERS, getSubject, matiereChargee } from '../data/index.js'
import { CHAPITRES_PROGRAMME } from '../data/chapitresProgramme/index.js'
import { laboAuto, matiereAvecLaboAuto } from './auto.js'
import { laboDuChapitre, labosDuTheme, labosLecture, lesLabos, titreCourt } from './index.js'

import { CODES_LANGUES, LANGUES, estLecture } from './lecture.js'
import { etatLabo, jauge } from './progression.js'

// Langues : pas de Labo léger automatique, mais les Labos de compréhension écrite (un par langue) ; la carte « Langues » n'apparaît
// que s'il y en a au moins un. L'EPS reste exclue.
export const matiereLangues = (id) => id === 'langues' || id === 'p1-langues'
export const matiereDuLabo = (subject) => !!subject && !subject.comingSoon && (matiereLangues(subject.id) ? labosLecture().length > 0 : !subject.resourceOnly && matiereAvecLaboAuto(subject.id))

const titreRiche = titreCourt

// [{ themeId, titre, groupes: [{ titre: string | null, lignes: [{ cle, labo, titre, riche }] }] }] ; [] si la matière n'est pas chargée.
// Langues : un seul thème « Compréhension écrite », une ligne par langue qui a son Labo (aucun contenu de matière à charger).
// `choisies` : langues étudiées par l'élève ; sans choix (ou si aucune n'a de Labo), toutes sont affichées.
function planLangues(choisies) {
  const labos = lesLabos().filter((l) => l.matiere === 'langues' && LANGUES[l.langue])
  const themes = []
  for (const code of CODES_LANGUES) {
    const lg = LANGUES[code]
    const lignes = [...labosLecture().filter((l) => l.langue === code), ...labos.filter((l) => l.langue === code && !estLecture(l))]
      .map((labo) => ({ cle: labo.id, labo, titre: titreRiche(labo), riche: !estLecture(labo) }))
    if (lignes.length) themes.push({ themeId: `langue-${code}`, titre: `${lg.drapeau} ${lg.nom}`, groupes: [{ titre: null, lignes }] })
  }
  const siennes = themes.filter((t) => (choisies || []).includes(t.themeId.replace('langue-', '')))
  return siennes.length ? siennes : themes
}

export function plan(subjectId, languesChoisies = null) {
  if (matiereLangues(subjectId)) return planLangues(languesChoisies)
  const matiere = getSubject(subjectId)
  if (!matiere || !matiereDuLabo(matiere) || !matiereChargee(subjectId)) return []
  const themes = []
  for (const c of matiere.chapters) {
    const theme = ALL_CHAPTERS[c.id]
    const nb = theme?.cours?.length || 0
    if (!nb) continue
    const groupes = (CHAPITRES_PROGRAMME[theme.id] || [{ titre: null, sections: Array.from({ length: nb }, (_, i) => i) }]).map((g) => {
      const vus = new Set()
      const lignes = []
      for (const i of g.sections) {
        if (i < 0 || i >= nb) continue
        const riche = laboDuChapitre(theme.id, i)
        const labo = riche || laboAuto(theme.id, i)
        if (!labo || vus.has(labo.id)) continue
        vus.add(labo.id)
        lignes.push({ cle: labo.id, labo, titre: riche ? titreRiche(riche) : labo.chapitre, riche: !!riche })
        // Un second Labo sur la même section (ex. les épreuves de coûts) a sa propre ligne.
        for (const autre of labosDuTheme(theme.id)) {
          if (vus.has(autre.id) || !autre.sections.includes(i) || laboDuChapitre(theme.id, i) === autre) continue
          if (autre.sections.some((k) => laboDuChapitre(theme.id, k) === autre)) continue // déjà le premier ailleurs
          vus.add(autre.id)
          lignes.push({ cle: autre.id, labo: autre, titre: titreRiche(autre), riche: true })
        }
      }
      return { titre: g.titre, lignes }
    }).filter((g) => g.lignes.length)
    if (groupes.length) themes.push({ themeId: theme.id, titre: theme.short || theme.name, groupes })
  }
  return themes
}

export const lignesDuPlan = (themes) => themes.flatMap((t) => t.groupes.flatMap((g) => g.lignes))

// { total, maitrises, commences, pct } d'une matière pour une progression donnée (pct : maîtrise moyenne des chapitres, 0 à 100).
export function bilanMatiere(lignes, prog) {
  let maitrises = 0, commences = 0, somme = 0
  for (const l of lignes) {
    const e = etatLabo(prog, l.labo.id, l.labo.modules).etat
    if (e === 'maitrise') maitrises += 1
    if (e !== 'pas-commence') commences += 1
    somme += jauge(prog, l.labo.id, l.labo.modules).pct
  }
  return { total: lignes.length, maitrises, commences, pct: lignes.length ? Math.round(somme / lignes.length) : 0 }
}


// Recherche d'un chapitre : insensible aux accents et à la casse ; tous les mots saisis doivent se retrouver (titre, thème ou matière).
export const normaliser = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// Distance d'édition ≤ 1 (une lettre en trop, en moins, changée ou deux lettres échangées) : « sueil » retrouve « seuil ».
function procheDe(a, b) {
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i)
}

export function chercher(plans, requete, limite = 30) {
  const mots = normaliser(requete).split(' ').filter(Boolean)
  if (!mots.length) return []
  const exact = chercherAvec(plans, mots, limite, (champs, m) => champs.includes(m))
  if (exact.length) return exact
  // Rien de trouvé : on tolère une faute de frappe sur les mots d'au moins 4 lettres.
  return chercherAvec(plans, mots, limite, (champs, m) => champs.includes(m) || (m.length >= 4 && champs.split(' ').some((w) => procheDe(w, m))))
}

function chercherAvec(plans, mots, limite, ok) {
  const trouves = []
  for (const { matiere, themes } of plans) {
    for (const t of themes) {
      for (const g of t.groupes) {
        for (const ligne of g.lignes) {
          const titre = normaliser(ligne.titre)
          const champs = `${titre} ${normaliser(t.titre)} ${normaliser(matiere.short || matiere.name)}`
          if (!mots.every((m) => ok(champs, m))) continue
          const rang = mots.every((m) => titre.includes(m)) ? 0 : 1
          trouves.push({ rang, matiere, theme: t.titre, ligne })
        }
      }
    }
  }
  return trouves.sort((a, b) => a.rang - b.rang).slice(0, limite)
}
