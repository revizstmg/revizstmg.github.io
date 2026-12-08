// L'espace Labo : quelles lignes (chapitres) une matière propose, et combien sont maîtrisées.
// Une ligne = un Labo : le Labo riche s'il existe (il couvre plusieurs sections), sinon le Labo léger automatique d'une section.
// Les sections se rangent par chapitre du programme quand la matière en déclare (chapitresProgramme), sinon par thème.
// Le contenu de la matière doit être chargé (chargerMatiere) avant l'appel.
import { ALL_CHAPTERS, getSubject, matiereChargee } from '../data/index.js'
import { CHAPITRES_PROGRAMME } from '../data/chapitresProgramme/index.js'
import { laboAuto, matiereAvecLaboAuto } from './auto.js'
import { laboDuChapitre, labosLecture } from './index.js'
import { CODES_LANGUES, LANGUES } from './lecture.js'
import { etatLabo, jauge } from './progression.js'

// Langues : pas de Labo léger automatique, mais les Labos de compréhension écrite (un par langue) ; la carte « Langues » n'apparaît
// que s'il y en a au moins un. L'EPS reste exclue.
export const matiereLangues = (id) => id === 'langues' || id === 'p1-langues'
export const matiereDuLabo = (subject) => !!subject && !subject.comingSoon && (matiereLangues(subject.id) ? labosLecture().length > 0 : !subject.resourceOnly && matiereAvecLaboAuto(subject.id))

const titreRiche = (labo) => String(labo.titre).replace(/^Labo\s*:\s*/, '')

// [{ themeId, titre, groupes: [{ titre: string | null, lignes: [{ cle, labo, titre, riche }] }] }] ; [] si la matière n'est pas chargée.
// Langues : un seul thème « Compréhension écrite », une ligne par langue qui a son Labo (aucun contenu de matière à charger).
function planLangues() {
  const lignes = labosLecture()
    .filter((l) => LANGUES[l.langue])
    .sort((a, b) => CODES_LANGUES.indexOf(a.langue) - CODES_LANGUES.indexOf(b.langue))
    .map((labo) => ({ cle: labo.id, labo, titre: `${LANGUES[labo.langue].drapeau} ${LANGUES[labo.langue].nom}`, riche: false }))
  return lignes.length ? [{ themeId: 'comprehension-ecrite', titre: 'Compréhension écrite', groupes: [{ titre: null, lignes }] }] : []
}

export function plan(subjectId) {
  if (matiereLangues(subjectId)) return planLangues()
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

export function chercher(plans, requete, limite = 30) {
  const mots = normaliser(requete).split(' ').filter(Boolean)
  if (!mots.length) return []
  const trouves = []
  for (const { matiere, themes } of plans) {
    for (const t of themes) {
      for (const g of t.groupes) {
        for (const ligne of g.lignes) {
          const titre = normaliser(ligne.titre)
          const champs = `${titre} ${normaliser(t.titre)} ${normaliser(matiere.short || matiere.name)}`
          if (!mots.every((m) => champs.includes(m))) continue
          const rang = mots.every((m) => titre.includes(m)) ? 0 : 1
          trouves.push({ rang, matiere, theme: t.titre, ligne })
        }
      }
    }
  }
  return trouves.sort((a, b) => a.rang - b.rang).slice(0, limite)
}
