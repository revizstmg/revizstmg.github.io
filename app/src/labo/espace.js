// L'espace Labo : quelles lignes (chapitres) une matière propose, et combien sont maîtrisées.
// Une ligne = un Labo : le Labo riche s'il existe (il couvre plusieurs sections), sinon le Labo léger automatique d'une section.
// Les sections se rangent par chapitre du programme quand la matière en déclare (chapitresProgramme), sinon par thème.
// Le contenu de la matière doit être chargé (chargerMatiere) avant l'appel.
import { ALL_CHAPTERS, getSubject, matiereChargee } from '../data/index.js'
import { CHAPITRES_PROGRAMME } from '../data/chapitresProgramme/index.js'
import { laboAuto, matiereAvecLaboAuto } from './auto.js'
import { laboDuChapitre } from './index.js'
import { etatLabo, jauge } from './progression.js'

export const matiereDuLabo = (subject) => !!subject && !subject.comingSoon && !subject.resourceOnly && matiereAvecLaboAuto(subject.id)

const titreRiche = (labo) => String(labo.titre).replace(/^Labo\s*:\s*/, '')

// [{ themeId, titre, groupes: [{ titre: string | null, lignes: [{ cle, labo, titre, riche }] }] }] ; [] si la matière n'est pas chargée.
export function plan(subjectId) {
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

