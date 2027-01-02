// La page d'un chapitre du Labo : un niveau, un nombre d'exercices, un bouton « Commencer ». Tout le reste (choisir un type
// d'exercice, revoir ses erreurs, relire le cours) tient en trois liens. Les Labos sans exercices mélangeables (compréhension
// écrite, épreuves seules) montrent directement la liste de leurs activités.
import { Link, useNavigate } from 'react-router-dom'
import { useLabo } from '../contexte.js'
import { ONGLETS, PHRASES, adresseCours, adresseLabo } from '../index.js'
import { NIVEAUX_EXO, TAILLES_SEANCE, avancement, niveauConseille, nomNiveau } from '../exercices.js'
import { MIN_TEXTES_MAITRISE } from '../lecture.js'
import { etapeARejouer, exosFaits, nomDuModule, prochaineEtape, niveauLecture, reussisDuNiveau } from '../progression.js'
import { badgesDuLabo } from '../xp.js'
import { T } from '../../localisation/phrase.js'
import { lireSeance, neuve } from './Seance.jsx'

const ICONE = Object.fromEntries(ONGLETS.map((o) => [o.module, o.icone]))
const ONGLET = Object.fromEntries(ONGLETS.map((o) => [o.module, o.id]))

// Où en est une partie enregistrée, en quelques mots.
function resume(module, r) {
  if (!r) return null
  if (module === 'qcm' && Array.isArray(r.questions)) return T('question {v0}/{v1}', Number(r.i) + 1, r.questions.length)
  if (module === 'flashcards' && Array.isArray(r.ids)) return T('carte {v0}/{v1}', Number(r.pos) + 1, r.ids.length)
  if (module === 'vraiFaux' && Array.isArray(r.ids)) return T('phrase {v0}/{v1}', Number(r.i) + 1, r.ids.length)
  if (module === 'classer') return T('exercice {v0}', Number(r.courant) + 1)
  if (module === 'cas') return T('cas {v0}', Number(r.courant) + 1)
  if (module === 'epreuve' && r.vid) return T('copie {v0}, {v1}/{v2} répondues', r.vid.split('~')[0], r.repondues ?? 0, r.total ?? '?')
  if (module === 'lecture' && Array.isArray(r.plan)) return T('question {v0}/{v1}', Number(r.i) + 1, r.plan.length)
  return null
}

const SANS_SCORE = ['flashcards', 'plusMoins', 'escalier']

export default function Parcours() {
  const { labo, exos, etapes, nbErreurs } = useLabo()
  const melange = exos.length > 0
  return (
    <section className="space-y-3" aria-label={T('Exercices du chapitre')} data-parcours>
      {melange ? <Depart /> : <Activites />}
      <div className="labo-liens">
        {nbErreurs > 0 && <Link to={adresseLabo(labo, 'erreurs')} data-parcours-erreurs>{`Revoir mes erreurs (${nbErreurs})`}<span aria-hidden> ›</span></Link>}
        {melange && etapes.length > 0 && (
          <details data-parcours-types>
            <summary>Choisir un type d’exercice</summary>
            <Liste />
          </details>
        )}
        {labo.cours?.[0] && <Link to={adresseCours(labo, labo.cours[0].idx)} data-labo-cours="principal">Relire la fiche de cours<span aria-hidden> ›</span></Link>}
      </div>
    </section>
  )
}

function Depart() {
  const { labo, exos, progression, reprise, changerNiveau, changerTaille } = useLabo()
  const navigate = useNavigate()
  const fait = exosFaits(progression, labo.id)
  const av = avancement(exos, fait)
  const conseil = niveauConseille(av)
  const niveau = av.niveaux.some((x) => x.n === fait.niveau) ? fait.niveau : conseil
  const bientot = NIVEAUX_EXO.filter((x) => x.n > Math.max(...av.niveaux.map((y) => y.n)) && !/^(p1-)?lng-/.test(labo.id))
  const infos = NIVEAUX_EXO.find((x) => x.n === niveau)
  const duNiveau = av.niveaux.find((x) => x.n === niveau).total
  const taille = progression.taille
  const gardee = lireSeance(reprise.lire('seance'), exos)
  const enCours = gardee && gardee.i < gardee.cles.length ? gardee : null // une séance finie ne se reprend pas
  const ouvrir = () => navigate(adresseLabo(labo, 'seance'))
  const commencer = () => { changerNiveau(niveau); reprise.ecrire('seance', neuve(exos, niveau, taille, fait)); ouvrir() }
  return (
    <div className="card labo-depart" data-depart>
      <fieldset>
        <legend className="sr-only">Niveau des exercices</legend>
        <div className="labo-segments" style={{ '--n': av.niveaux.length + bientot.length }}>
          {av.niveaux.map(({ n, total, reussis }) => (
            <label key={n} className="labo-segment" data-niveau={n}>
              <input type="radio" name="labo-niveau" value={n} checked={n === niveau} onChange={() => changerNiveau(n)} />
              <span><b>{nomNiveau(n)}</b><small>{reussis}/{total}<span className="sr-only"> réussis</span></small></span>
            </label>
          ))}
          {bientot.map(({ n }) => <span key={n} className="labo-segment labo-segment-bientot" data-niveau-bientot={n}><span><b>{nomNiveau(n)}</b><small>{T('bientôt')}</small></span></span>)}
        </div>
      </fieldset>
      <p className="text-sm" data-niveau-info aria-live="polite">{T(infos.quoi)}{niveau === conseil ? <strong> Conseillé pour toi.</strong> : ''}</p>
      <fieldset className="labo-nombre">
        <legend>Nombre d’exercices</legend>
        <div className="labo-segments" style={{ '--n': 3 }}>
          {TAILLES_SEANCE.map((t) => (
            <label key={t} className="labo-segment labo-segment-petit" data-taille={t}>
              <input type="radio" name="labo-taille" value={t} checked={t === taille} onChange={() => changerTaille(t)} />
              <span><b>{t}</b></span>
            </label>
          ))}
        </div>
      </fieldset>
      {enCours && <button type="button" className="btn-primary labo-gros w-full" data-seance-reprendre onClick={ouvrir}>{`Reprendre (${enCours.i + 1}/${enCours.cles.length})`}</button>}
      <button type="button" className={`${enCours ? 'btn-ghost' : 'btn-primary labo-gros'} w-full`} data-commencer onClick={commencer}>{enCours ? 'Nouvelle série' : 'Commencer'}</button>
      {duNiveau < taille && <p className="text-xs labo-doux text-center">{`Ce niveau compte ${duNiveau} exercice${duNiveau > 1 ? 's' : ''} pour l’instant.`}</p>}
    </div>
  )
}

// Labo sans séance mélangée : un bouton vers la prochaine activité, et la liste.
function Activites() {
  const { labo, etapes } = useLabo()
  const prochaine = prochaineEtape(etapes)
  const cible = prochaine || etapeARejouer(etapes)
  return (
    <div className="card labo-depart">
      {cible && <Link to={adresseLabo(labo, ONGLET[cible.module])} className="btn-primary labo-gros-lien" data-continuer={cible.module}>{prochaine ? 'Commencer' : 'Rejouer'}</Link>}
      <Liste />
    </div>
  )
}

function Liste() {
  const { labo, etapes, progression, reprise, etat } = useLabo()
  const badges = badgesDuLabo(etapes.map((e) => e.module))
  return (
    <>
      <ul className="labo-types" data-parcours-liste>
        {etapes.map((e) => {
          const enCours = resume(e.module, reprise.lire(e.module))
          const score = e.meilleur !== null && !SANS_SCORE.includes(e.module) ? (e.module === 'epreuve' ? `${String(Math.round((e.meilleur / 5) * 2) / 2).replace('.', ',')}/20` : `${e.meilleur} %`) : null
          const niveauLec = e.module === 'lecture' ? niveauLecture(progression, labo.id) : null
          return (
            <li key={e.module}>
              <Link to={adresseLabo(labo, ONGLET[e.module])} data-parcours-etape={e.module} data-etat={e.etat}>
                <span aria-hidden>{ICONE[e.module]}</span>
                <span className="min-w-0 flex-1">
                  <b>{nomDuModule(e.module)}</b>
                  <small data-parcours-phrase>{e.module === 'lecture' && niveauLec ? `Niveau ${niveauLec} · ${reussisDuNiveau(progression, labo.id, niveauLec)} sur ${MIN_TEXTES_MAITRISE} textes réussis` : enCours ? `Reprendre : ${enCours}` : T(PHRASES[e.module])}</small>
                </span>
                {(score || e.etat === 'maitrise') && <span className={e.etat === 'maitrise' ? 'labo-ok' : 'labo-doux'}>{e.etat === 'maitrise' && '✓ '}{score || <span className="sr-only">Fait</span>}</span>}
              </Link>
            </li>
          )
        })}
      </ul>
      {badges.length > 0 && (
        <details data-labo-badges>
          <summary>{`Mes badges (${badges.filter((b) => etat.badges[b.id]).length} sur ${badges.length})`}</summary>
          <ul className="space-y-1.5 pb-2">
            {badges.map((b) => (
              <li key={b.id} className="text-sm"><strong>{T(b.nom)}</strong> <span className={etat.badges[b.id] ? 'labo-ok' : 'labo-doux'}>{etat.badges[b.id] ? '(obtenu)' : '(à gagner)'}</span><span className="block text-xs labo-doux">{T(b.quoi)}</span></li>
            ))}
          </ul>
        </details>
      )}
    </>
  )
}
