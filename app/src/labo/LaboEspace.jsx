// L'espace Labo : /labo (accueil : niveau, reprise, choix de la matière) et /labo/m/:matiere (les chapitres de la matière).
// Réservé aux abonnés (préfixe /labo de PAGES_PAYANTES : l'écran « Réservé aux abonnés » est rendu par GardeAcces).
// Progression propre au Labo : progression.js ; XP et titres : xp.js. Le contenu d'une matière se charge à la demande.
import { Txt } from './modules/bidi.jsx'
import './labo.css'
import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { subjectsForProf, subjectsForTrack } from '../data/tracks.js'
import { chargerMatiere, getSubject, matiereChargee } from '../data/index.js'
import Contenu from '../content/Contenu.jsx'
import Introuvable from '../pages/Introuvable.jsx'
import { bilanMatiere, chercher, lignesDuPlan, matiereDuLabo, matiereLangues, plan } from './espace.js'
import { LIBELLES_ETAT, aRevoir, badgesEspace, etatLabo, jauge, lireProgression, niveauLecture, serie } from './progression.js'
import { labosAvecErreurs, lireSuivi, nbErreurs } from './suivi.js'
import { TITRES_GENERAUX, lireLabo, titreDe } from './xp.js'
import { adresseLabo } from './index.js'
import { Medaillon, Paillasse } from './Ambiance.jsx'
import { useUnivers } from './univers.js'
import BarreHaut, { Etoiles } from './BarreHaut.jsx'
import { ecrireSons, lireSons, jouerSon } from './sons.js'
import { T, usePhrases } from '../localisation/phrase.js'
import CarteMatieres from './Carte.jsx'

const pluriel = (n, un, plus) => `${n} ${T(n > 1 ? plus : un)}`

function useProgression() {
  const { state } = useStore()
  const compte = state.account?.id || 'invite'
  return useMemo(() => ({ compte, prog: lireProgression(compte), suivi: lireSuivi(compte), xp: lireLabo(compte).xp }), [compte])
}

// Les matières qui ont un Labo pour cet élève : celles de sa filière ; les langues seulement avec leurs Labos de compréhension écrite, jamais l'EPS.
function useMatieres() {
  const { state } = useStore()
  const prof = state.account?.role === 'prof'
  return useMemo(() => (state.track ? (prof ? subjectsForProf(state.track) : subjectsForTrack(state.track)) : []).filter(matiereDuLabo), [state.track, prof])
}

export default function LaboEspace() {
  usePhrases()
  const { state } = useStore()
  const matieres = useMatieres()
  const { compte, prog, suivi, xp } = useProgression()
  const { univers, choisir } = useUnivers(compte)
  const [sons, setSons] = useState(() => lireSons(compte))
  const changerSons = (actif) => { setSons(actif); ecrireSons(compte, actif); if (actif) jouerSon('juste', true) }
  const [lignes, setLignes] = useState({}) // id de matière → lignes (quand la matière est chargée)
  const [plans, setPlans] = useState({}) // id de matière → plan complet (pour la recherche)
  const [requete, setRequete] = useState('')
  // Raccourcis de la barre d'instruments (Erreurs, Badges) : on défile jusqu'à la section demandée.
  const ancre = useLocation().state?.ancre
  useEffect(() => {
    if (!ancre) return
    const t = setTimeout(() => {
      const el = document.getElementById(ancre)
      if (!el) return
      if (el.tagName === 'DETAILS') el.open = true
      el.scrollIntoView({ block: 'start', behavior: 'auto' })
      el.focus?.({ preventScroll: true })
    }, 80)
    return () => clearTimeout(t)
  }, [ancre])

  const langues = state.studyLanguages
  // Charge les matières l'une après l'autre : les cartes sont là tout de suite, les nombres arrivent ensuite.
  useEffect(() => {
    let vivant = true
    const calculer = (id) => { if (vivant && (matiereLangues(id) || matiereChargee(id))) { const p = plan(id, langues); setLignes((l) => (l[id] ? l : { ...l, [id]: lignesDuPlan(p) })); setPlans((l) => (l[id] ? l : { ...l, [id]: p })) } }
    ;(async () => {
      for (const m of matieres) {
        if (matiereLangues(m.id)) { calculer(m.id); continue } // pas de contenu de matière à charger
        try { await chargerMatiere(m.id) } catch { continue }
        await new Promise((r) => setTimeout(r, 0))
        calculer(m.id)
      }
    })()
    return () => { vivant = false }
  }, [matieres])

  if (!state.track) return <Navigate to="/" replace />
  const titre = titreDe(xp, TITRES_GENERAUX)
  const jours = serie(prog.jours)
  const bilans = Object.fromEntries(Object.entries(lignes).map(([id, l]) => [id, bilanMatiere(l, prog)]))
  const maitrises = Object.values(bilans).reduce((n, b) => n + b.maitrises, 0)
  const badges = badgesEspace({ maitrises, serieJours: jours })
  const dernier = prog.dernier
  const index = Object.fromEntries(Object.values(lignes).flat().map((l) => [l.labo.id, l]))
  const erreurs = labosAvecErreurs(suivi).map(({ laboId, n }) => ({ n, ligne: index[laboId] })).filter((x) => x.ligne).sort((a, b) => b.n - a.n)
  const resultats = chercher(matieres.filter((m) => plans[m.id]).map((m) => ({ matiere: m, themes: plans[m.id] })), requete)
  const enRecherche = requete.trim().length > 0
  const totalErreurs = erreurs.reduce((n, x) => n + x.n, 0)

  return (
    <div className="labo space-y-3" data-labo-espace data-univers={univers}>
      <BarreHaut univers={univers} choisir={choisir} sons={sons} onSons={changerSons}>
        <div className="labo-titre">
          <h1 className="font-display text-2xl font-medium">Labo</h1>
          <span data-labo-niveau>{`${T(titre.nom)} · ${titre.xp} XP`}</span>
        </div>
      </BarreHaut>

      {dernier && (
        <Link to={dernier.adresse} data-labo-reprendre className="btn-primary labo-reprendre">
          <span aria-hidden>▶</span><span className="min-w-0 truncate">{`Reprendre : ${dernier.titre}`}</span>
        </Link>
      )}

      <section aria-label={T('Choisis ta matière')}>
        <CarteMatieres univers={univers} matieres={matieres} bilans={bilans} dernierMatiere={dernier?.matiere} />
      </section>

      <section aria-label={T('Chercher un chapitre')} data-labo-recherche>
        <input type="search" value={requete} onChange={(e) => setRequete(e.target.value)} placeholder={T('Chercher un chapitre')} aria-label={T('Chercher un chapitre dans le Labo')} data-labo-recherche-champ autoComplete="off" className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:border-slate-600 dark:bg-slate-900" />
        {enRecherche && (
          <div className="mt-3" aria-live="polite" data-labo-recherche-resultats>
            {resultats.length === 0 ? (
              <p className="card p-4" data-labo-recherche-vide>Aucun chapitre trouvé. Essaie un autre mot.</p>
            ) : (
              <ul className="labo-chapitres card">
                {resultats.map((r) => <Ligne key={r.ligne.cle} ligne={r.ligne} prog={prog} suivi={suivi} sous={T(r.matiere.short || r.matiere.name)} />)}
              </ul>
            )}
          </div>
        )}
      </section>

      <div className="labo-liens">
        {erreurs.length > 0 && (
          <details id="labo-erreurs" data-labo-erreurs>
            <summary>{`Mes erreurs à revoir (${totalErreurs})`}</summary>
            <ul className="labo-chapitres">
              {erreurs.map(({ n, ligne }) => (
                <li key={ligne.labo.id}><Link to={adresseLabo(ligne.labo, 'erreurs')} data-labo-erreurs-ligne={ligne.labo.id}><span className="min-w-0 flex-1"><Txt>{ligne.titre}</Txt></span><b>{n}</b></Link></li>
              ))}
            </ul>
          </details>
        )}
        <details id="labo-badges" data-labo-badges-espace>
          <summary>Mes progrès</summary>
          <div className="space-y-3 pb-3 text-sm">
            <div className="flex items-center gap-3">
              <Medaillon pct={titre.pct} rang={Math.max(1, TITRES_GENERAUX.findIndex((t) => t.nom === titre.nom) + 1)} />
              <p>{titre.suivant ? `Encore ${titre.reste} XP pour devenir ${T(titre.suivant.nom)}.` : 'Tu as atteint le plus haut titre du Labo.'}</p>
            </div>
            <p><span data-labo-serie><strong>{jours}</strong> {jours > 1 ? 'jours' : 'jour'} d’affilée</span> · <span data-labo-maitrises><strong>{maitrises}</strong> {maitrises > 1 ? 'chapitres maîtrisés' : 'chapitre maîtrisé'}</span></p>
            <ul className="space-y-1.5">
              {badges.map((b) => <li key={b.id}><strong>{T(b.nom)}</strong> <span className={b.obtenu ? 'labo-ok' : 'labo-doux'}>{b.obtenu ? '(obtenu)' : '(à gagner)'}</span></li>)}
            </ul>
          </div>
        </details>
      </div>
    </div>
  )
}

export function LaboMatiere() {
  const { matiere } = useParams()
  const { state } = useStore()
  const m = getSubject(matiere)
  if (!state.track) return <Navigate to="/" replace />
  if (!m || !matiereDuLabo(m)) return <Introuvable />
  if (matiereLangues(m.id)) return <Chapitres matiere={m} />
  return <Contenu matieres={[m.id]}><Chapitres matiere={m} /></Contenu>
}

function Chapitres({ matiere }) {
  usePhrases()
  const { compte, prog, suivi } = useProgression()
  const { state } = useStore()
  const { univers, choisir } = useUnivers(compte)
  const [sons, setSons] = useState(() => lireSons(compte))
  const changerSons = (actif) => { setSons(actif); ecrireSons(compte, actif); if (actif) jouerSon('juste', true) }
  const themes = useMemo(() => plan(matiere.id, state.studyLanguages), [matiere.id, state.studyLanguages])
  const bilan = bilanMatiere(lignesDuPlan(themes), prog)
  const nom = T(matiere.short || matiere.name)
  // Épreuves de la matière, et thème à ouvrir : celui du premier chapitre pas encore maîtrisé.
  const tests = useMemo(() => themes.flatMap((t) => t.groupes.flatMap((g) => g.lignes)).filter((l) => l.riche && l.labo.modules.includes('epreuve')), [themes])
  const ouvert = useMemo(() => {
    const t = themes.find((th) => th.groupes.some((g) => g.lignes.some((l) => etatLabo(prog, l.labo.id, l.labo.modules).etat !== 'maitrise')))
    return (t || themes[0])?.themeId
  }, [themes, prog])
  return (
    <div className="labo space-y-3" data-labo-matiere-page data-univers={univers}>
      <BarreHaut univers={univers} choisir={choisir} sons={sons} onSons={changerSons}>
        <nav aria-label={T('Fil d’ariane du Labo')} data-labo-fil>
          <ol className="labo-fil"><li><Link to="/labo">Labo</Link></li><li aria-current="page" className="sr-only">{nom}</li></ol>
        </nav>
      </BarreHaut>
      <header className="card labo-hero p-4" style={{ '--labo-matiere': matiere.color }}>
        <Paillasse couleur={matiere.color} univers={univers} />
        <h1 className="font-display text-2xl font-medium leading-tight"><span aria-hidden>{matiere.icon || '📘'} </span>{nom}</h1>
        <p className="mt-1 text-sm labo-doux" data-labo-compte>{T('{v0} sur {v1}', pluriel(bilan.maitrises, 'maîtrisé', 'maîtrisés'), bilan.total)}</p>
      </header>
      {themes.length === 0 && <p className="card p-4">Pas encore de Labo pour cette matière.</p>}
      {themes.map((t) => {
        const lignes = t.groupes.flatMap((g) => g.lignes)
        // Un thème d'un seul chapitre : la ligne suffit, pas de tiroir pour rien.
        if (lignes.length === 1) return <ul key={t.themeId} className="card labo-chapitres"><Ligne ligne={lignes[0]} prog={prog} suivi={suivi} /></ul>
        const faits = lignes.filter((l) => etatLabo(prog, l.labo.id, l.labo.modules).etat === 'maitrise').length
        return (
          <details key={t.themeId} className="card labo-theme-bloc" open={t.themeId === ouvert} data-labo-theme-bloc={t.themeId}>
            <summary data-labo-theme-titre><span className="min-w-0 flex-1"><Txt>{t.titre}</Txt></span><small>{faits}/{lignes.length}<span className="sr-only"> maîtrisés</span></small></summary>
            {t.groupes.map((g, k) => (
              <div key={k}>
                {g.titre && g.lignes.length > 1 && <h2 className="labo-groupe"><Txt>{g.titre}</Txt></h2>}
                <ul className="labo-chapitres">{g.lignes.map((l) => <Ligne key={l.cle} ligne={l} prog={prog} suivi={suivi} />)}</ul>
              </div>
            ))}
          </details>
        )
      })}
      {(tests.length > 0 || matiere.id === 'management') && (
        <details className="card labo-theme-bloc" data-labo-se-tester>
          <summary><span className="min-w-0 flex-1">Épreuves sur 20</span></summary>
          <ul className="labo-chapitres">
            {tests.map((l) => <li key={l.cle}><Link to={adresseLabo(l.labo, 'epreuve')} data-labo-test={l.labo.id}><Txt>{l.titre}</Txt></Link></li>)}
            {matiere.id === 'management' && <li><Link to="/labo/outils/couts" data-labo-couts-lien>Feuille d’exercices : les coûts</Link></li>}
          </ul>
        </details>
      )}
    </div>
  )
}

// Un chapitre : son titre, et à droite où l'on en est (étoiles, « à revoir », niveau de lecture).
function Ligne({ ligne, prog, suivi, sous }) {
  const { labo } = ligne
  const e = etatLabo(prog, labo.id, labo.modules)
  const { pct } = jauge(prog, labo.id, labo.modules)
  const revoir = aRevoir(prog, labo.id, labo.modules, nbErreurs(suivi, labo.id))
  const niveau = labo.modules.includes('lecture') ? niveauLecture(prog, labo.id) : null
  return (
    <li data-labo-recherche-ligne={sous ? '' : undefined}>
      <Link to={adresseLabo(labo)} data-labo-ligne={labo.id} data-labo-ligne-type={labo.auto ? 'auto' : 'riche'} data-etat={e.etat} data-pct={pct}>
        <span className="min-w-0 flex-1"><Txt>{ligne.titre}</Txt>{sous && <small className="block labo-doux">{sous}</small>}</span>
        {niveau && <small data-labo-niveau-lecture>{niveau}</small>}
        {revoir && <small className="labo-revoir" data-labo-a-revoir={revoir.raison}>{revoir.raison === 'erreurs' ? pluriel(revoir.n, 'erreur', 'erreurs') : T('À revoir')}</small>}
        {e.etat !== 'pas-commence' && <><Etoiles pct={pct} /><span className="sr-only">{T(LIBELLES_ETAT[e.etat])}, {pct} %</span></>}
      </Link>
    </li>
  )
}
