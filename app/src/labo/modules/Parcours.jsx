// Parcours du chapitre : l'écran d'entrée d'un Labo. Une ligne par module, dans l'ordre pédagogique, avec son état et son meilleur
// score ; un gros bouton « Continuer » vers la prochaine étape non maîtrisée ; la jauge de maîtrise et ce qui manque.
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { ONGLETS, PHRASES, adresseLabo } from '../index.js'
import { MIN_TEXTES_MAITRISE } from '../lecture.js'
import { etapeARejouer, jauge, nomDuModule, prochaineEtape, niveauLecture, reussisDuNiveau } from '../progression.js'

const ICONE = Object.fromEntries(ONGLETS.map((o) => [o.module, o.icone]))
const ONGLET = Object.fromEntries(ONGLETS.map((o) => [o.module, o.id]))

// Où en est une partie enregistrée, en quelques mots.
function resume(module, r) {
  if (!r) return null
  if (module === 'qcm' && Array.isArray(r.questions)) return `question ${Number(r.i) + 1}/${r.questions.length}`
  if (module === 'flashcards' && Array.isArray(r.ids)) return `carte ${Number(r.pos) + 1}/${r.ids.length}`
  if (module === 'vraiFaux' && Array.isArray(r.ids)) return `phrase ${Number(r.i) + 1}/${r.ids.length}`
  if (module === 'classer') return `exercice ${Number(r.courant) + 1}`
  if (module === 'cas') return `cas ${Number(r.courant) + 1}`
  if (module === 'epreuve' && r.vid) return `copie ${r.vid.split('~')[0]}, ${r.repondues ?? 0}/${r.total ?? '?'} répondues`
  if (module === 'lecture' && Array.isArray(r.plan)) return `question ${Number(r.i) + 1}/${r.plan.length}`
  return null
}

const LIBELLE_ETAT = { 'a-faire': 'À faire', 'en-cours': 'En cours', maitrise: '✓ Maîtrisé' }
const SANS_SCORE = ['flashcards', 'plusMoins', 'escalier']

// Trois étapes : apprendre (cartes, escalier), s'entraîner (exercices rapides), se tester (cas, calcul, épreuve).
const GROUPE_ETAPE = { escalier: 'apprendre', flashcards: 'apprendre', plusMoins: 'entrainer', qcm: 'entrainer', vraiFaux: 'entrainer', classer: 'entrainer', lecture: 'entrainer', cas: 'tester', calcul: 'tester', epreuve: 'tester' }
const TITRES_GROUPE = { apprendre: 'Apprendre', entrainer: 'S’entraîner', tester: 'Se tester' }

export default function Parcours() {
  const { labo, etapes, progression, reprise, nbErreurs } = useLabo()
  const { pct, manque, maitrise } = jauge(progression, labo.id, etapes.map((e) => e.module))
  const prochaine = prochaineEtape(etapes)
  const cible = prochaine || etapeARejouer(etapes)
  return (
    <section className="space-y-3" aria-labelledby="parcours-titre" data-no-translate lang="fr" data-parcours>
      <div className="card p-4 space-y-3">
        <h2 id="parcours-titre" className="font-display text-xl font-medium">Ton parcours</h2>
        <div>
          <p className="flex justify-between gap-3 text-sm font-semibold"><span>Maîtrise du chapitre</span><span data-parcours-pct>{pct} %</span></p>
          <div className="labo-xp mt-1" role="progressbar" aria-label="Maîtrise du chapitre" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><span style={{ width: `${pct}%` }} /></div>
          <p className="mt-1 text-sm labo-doux" data-parcours-manque>{maitrise ? 'Chapitre maîtrisé ✓' : `Il te manque : ${manque.join(' ; ')}.`}</p>
        </div>
        {cible && (
          <Link to={adresseLabo(labo, ONGLET[cible.module])} className="btn-primary labo-gros-lien" data-continuer={cible.module}>
            {prochaine ? 'Continuer' : 'Rejouer'} <span className="font-normal">· {nomDuModule(cible.module)}</span>
          </Link>
        )}
      </div>

      <ol className="labo-parcours" data-parcours-liste>
        {etapes.map((e, k) => {
          const groupe = GROUPE_ETAPE[e.module] || 'entrainer'
          const titreGroupe = k === 0 || (GROUPE_ETAPE[etapes[k - 1].module] || 'entrainer') !== groupe ? TITRES_GROUPE[groupe] : null
          const enCours = resume(e.module, reprise.lire(e.module))
          const score = e.meilleur !== null && !SANS_SCORE.includes(e.module) ? (e.module === 'epreuve' ? `Meilleur : ${String(Math.round((e.meilleur / 5) * 2) / 2).replace('.', ',')}/20` : `Meilleur : ${e.meilleur} %`) : null
          const niveauLec = e.module === 'lecture' ? niveauLecture(progression, labo.id) : null
          const etat = e.etat === 'maitrise' && SANS_SCORE.includes(e.module) ? '✓ Fait' : LIBELLE_ETAT[e.etat]
          return (
            <Fragment key={e.module}>
            {titreGroupe && <li className="labo-etape-groupe" data-parcours-groupe={groupe}><h3>{titreGroupe}</h3></li>}
            <li>
              <Link to={adresseLabo(labo, ONGLET[e.module])} className="labo-etape-ligne" data-parcours-etape={e.module} data-etat={e.etat}>
                <span className="labo-etape-icone" aria-hidden>{ICONE[e.module]}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-snug">{nomDuModule(e.module)}</span>
                  <span className="block text-sm labo-doux" data-parcours-phrase>{e.module === 'lecture' && niveauLec ? `Niveau ${niveauLec} · ${reussisDuNiveau(progression, labo.id, niveauLec)} sur ${MIN_TEXTES_MAITRISE} textes réussis` : PHRASES[e.module]}</span>
                </span>
                <span className="labo-etape-etat">
                  <span className={e.etat === 'maitrise' ? 'labo-ok' : 'font-semibold'}>{etat}</span>
                  {(enCours || score) && <span className="block text-xs labo-doux">{enCours ? `Reprendre : ${enCours}` : score}</span>}
                </span>
              </Link>
            </li>
            </Fragment>
          )
        })}
        {nbErreurs > 0 && (
          <li>
            <Link to={adresseLabo(labo, 'erreurs')} className="labo-etape-ligne" data-parcours-erreurs>
              <span className="labo-etape-icone" aria-hidden>🔁</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">Revoir mes erreurs ({nbErreurs})</span>
                <span className="block text-sm labo-doux">Juste deux fois de suite : l’erreur disparaît.</span>
              </span>
            </Link>
          </li>
        )}
      </ol>
    </section>
  )
}
