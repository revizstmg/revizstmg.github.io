// L'espace Labo : /labo (accueil : niveau, reprise, choix de la matière) et /labo/m/:matiere (les chapitres de la matière).
// Réservé aux abonnés (préfixe /labo de PAGES_PAYANTES : l'écran « Réservé aux abonnés » est rendu par GardeAcces).
// Progression propre au Labo : progression.js ; XP et titres : xp.js. Le contenu d'une matière se charge à la demande.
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
import { MOTS, useUnivers } from './univers.js'
import { THEMES } from './themes.js'
import { ecrireSons, lireSons, jouerSon } from './sons.js'
import CarteMatieres from './Carte.jsx'

const salut = () => { const h = new Date().getHours(); return h < 5 || h >= 19 ? 'Bonne soirée au Labo' : h < 12 ? 'Bonne matinée au Labo' : 'Bon après-midi au Labo' }
const pluriel = (n, un, plus) => `${n} ${n > 1 ? plus : un}`

function useProgression() {
  const { state } = useStore()
  const compte = state.account?.id || 'invite'
  return useMemo(() => ({ compte, prog: lireProgression(compte), suivi: lireSuivi(compte), xp: lireLabo(compte).xp }), [compte])
}

function Barre({ valeur, nom }) {
  return <div className="labo-xp" role="progressbar" aria-label={nom} aria-valuemin={0} aria-valuemax={100} aria-valuenow={valeur}><span style={{ width: `${valeur}%` }} /></div>
}

// Les matières qui ont un Labo pour cet élève : celles de sa filière ; les langues seulement avec leurs Labos de compréhension écrite, jamais l'EPS.
function useMatieres() {
  const { state } = useStore()
  const prof = state.account?.role === 'prof'
  return useMemo(() => (state.track ? (prof ? subjectsForProf(state.track) : subjectsForTrack(state.track)) : []).filter(matiereDuLabo), [state.track, prof])
}

export default function LaboEspace() {
  const { state } = useStore()
  const matieres = useMatieres()
  const { compte, prog, suivi, xp } = useProgression()
  const { choix, univers, choisir } = useUnivers(compte)
  const mots = MOTS[univers]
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

  // Charge les matières l'une après l'autre : les cartes sont là tout de suite, les nombres arrivent ensuite.
  useEffect(() => {
    let vivant = true
    const calculer = (id) => { if (vivant && (matiereLangues(id) || matiereChargee(id))) { const p = plan(id); setLignes((l) => (l[id] ? l : { ...l, [id]: lignesDuPlan(p) })); setPlans((l) => (l[id] ? l : { ...l, [id]: p })) } }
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
    <div className="labo space-y-4" data-labo-espace data-univers={univers} data-no-translate lang="fr">
      <header className="card labo-hero p-4">
        <Paillasse univers={univers} />
        <p className="labo-kicker">{salut()}</p>
        <h1 className="font-display text-3xl font-medium leading-tight"><span aria-hidden>🧪 </span>Labo</h1>
        <p className="mt-1 text-sm labo-doux">Exercices à part, pour t’entraîner chapitre par chapitre.</p>
        <div className="mt-3 flex items-center gap-3" data-labo-niveau>
          <Medaillon pct={titre.pct} rang={Math.max(1, TITRES_GENERAUX.findIndex((t) => t.nom === titre.nom) + 1)} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{titre.nom} <span className="font-normal">· {titre.xp} XP</span></p>
            <Barre valeur={titre.pct} nom="Progression vers le prochain titre" />
            <p className="mt-1 text-xs labo-doux">{titre.suivant ? `Encore ${titre.reste} XP pour devenir ${titre.suivant.nom}.` : 'Tu as atteint le plus haut titre du Labo.'}</p>
          </div>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm" data-labo-stats>
          <li data-labo-serie className={jours > 0 ? 'labo-flamme' : undefined}><strong>{jours}</strong> {jours > 1 ? 'jours' : 'jour'} d’affilée</li>
          <li data-labo-maitrises><strong>{maitrises}</strong> {maitrises > 1 ? 'chapitres maîtrisés' : 'chapitre maîtrisé'}</li>
        </ul>
        <details className="mt-2" id="labo-badges" data-labo-badges-espace>
          <summary className="labo-resume">Mes badges ({badges.filter((b) => b.obtenu).length} sur {badges.length})</summary>
          <ul className="mt-2 space-y-1.5">
            {badges.map((b) => (
              <li key={b.id} className="text-sm">
                <strong>{b.nom}</strong> <span className={b.obtenu ? 'labo-ok' : 'labo-doux'}>{b.obtenu ? '(obtenu)' : '(à gagner)'}</span>
                <span className="block text-xs labo-doux">{b.quoi}</span>
              </li>
            ))}
          </ul>
        </details>
      </header>

      {dernier && (
        <Link to={dernier.adresse} data-labo-reprendre className="card flex min-h-[64px] items-center gap-3 p-4">
          <span className="min-w-0 flex-1">
            <span className="labo-kicker block">{mots.route}</span>
            <span className="block font-semibold leading-snug">{dernier.titre}</span>
          </span>
          <span className="text-lg" aria-hidden>›</span>
        </Link>
      )}

      {erreurs.length > 0 && (
        <section aria-labelledby="labo-erreurs" id="labo-erreurs-section" data-labo-erreurs>
          <h2 id="labo-erreurs" className="font-display text-xl font-medium">Mes erreurs à revoir ({totalErreurs})</h2>
          <ul className="mt-3 space-y-2">
            {erreurs.map(({ n, ligne }) => (
              <li key={ligne.labo.id}>
                <Link to={adresseLabo(ligne.labo, 'erreurs')} data-labo-erreurs-ligne={ligne.labo.id} className="card flex min-h-[56px] items-center gap-3 p-3">
                  <span className="min-w-0 flex-1 font-semibold leading-snug">{ligne.titre}</span>
                  <span className="shrink-0 text-sm font-semibold"><span aria-hidden>🔁 </span>{n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="labo-recherche" data-labo-recherche>
        <h2 id="labo-recherche" className="font-display text-xl font-medium">Cherche un chapitre</h2>
        <input type="search" value={requete} onChange={(e) => setRequete(e.target.value)} placeholder="Ex. : CAF, fonction, marché…" aria-label="Chercher un chapitre dans le Labo" data-labo-recherche-champ autoComplete="off" className="mt-3 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:border-slate-600 dark:bg-slate-900" />
        {enRecherche && (
          <div className="mt-3" aria-live="polite" data-labo-recherche-resultats>
            {resultats.length === 0 ? (
              <p className="card p-4" data-labo-recherche-vide>Aucun chapitre trouvé. Essaie un autre mot, ou choisis ta matière ci-dessous.</p>
            ) : (
              <ul className="space-y-2">
                {resultats.map((r) => (
                  <li key={r.ligne.cle} data-labo-recherche-ligne>
                    <p className="mb-1 text-xs labo-doux">{r.matiere.short || r.matiere.name} · {r.theme}</p>
                    <ul><Ligne ligne={r.ligne} prog={prog} suivi={suivi} /></ul>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section aria-labelledby="labo-matieres">
        <h2 id="labo-matieres" className="font-display text-xl font-medium">Choisis ta matière</h2>
        <CarteMatieres univers={univers} matieres={matieres} bilans={bilans} dernierMatiere={dernier?.matiere} Barre={Barre}
          compte={(m, b) => (b ? `${matiereLangues(m.id) ? pluriel(b.total, 'langue', 'langues') : pluriel(b.total, 'chapitre', 'chapitres')} · ${pluriel(b.maitrises, 'maîtrisé', 'maîtrisés')}` : 'Chargement…')} />
      </section>

      <AmbianceChoix compte={compte} choix={choix} univers={univers} choisir={choisir} />
    </div>
  )
}

// Bloc « Ambiance » : l'élève choisit l'univers de tout le Labo (vignettes d'aperçu), et règle les sons.
function AmbianceChoix({ compte, choix, univers, choisir }) {
  const [sons, setSons] = useState(() => lireSons(compte))
  const changerSons = (actif) => { setSons(actif); ecrireSons(compte, actif); if (actif) jouerSon('juste', true) }
  const courant = THEMES.find((t) => t.id === univers) || THEMES[0]
  return (
    <section aria-labelledby="labo-ambiance-titre" id="labo-ambiance" className="card p-4" data-labo-ambiance data-no-translate lang="fr">
      <h2 id="labo-ambiance-titre" className="font-display text-xl font-medium">Ambiance</h2>
      <p className="mt-1 text-sm labo-doux">Choisis l’univers de tout le Labo : la carte, les menus et les exercices changent. Ta progression reste la même.</p>
      <ul className="labo-vignettes mt-3" role="list">
        {THEMES.map((t) => (
          <li key={t.id}>
            <button type="button" className="labo-vignette" data-univers-vignette={t.id} aria-pressed={t.id === univers} onClick={() => choisir(t.id)}>
              <span className="labo-vignette-apercu" data-apercu={t.id} aria-hidden>{t.emoji}</span>
              <span className="labo-vignette-nom">{t.nom}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm labo-doux" data-labo-theme-info aria-live="polite">{choix === 'auto' ? 'Par défaut : ' : ''}{courant.info}</p>
      <label className="labo-sons mt-2 flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" checked={sons} onChange={(e) => changerSons(e.target.checked)} data-labo-sons-accueil />
        <span>Sons et vibrations <span className="labo-doux">(bonne réponse, erreur, récompense)</span></span>
      </label>
    </section>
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
  const { compte, prog, suivi } = useProgression()
  const { univers } = useUnivers(compte)
  const mots = MOTS[univers]
  const themes = useMemo(() => plan(matiere.id), [matiere.id])
  const bilan = bilanMatiere(lignesDuPlan(themes), prog)
  const nom = matiere.short || matiere.name
  const langues = matiereLangues(matiere.id)
  // Épreuves de la matière (carte « Se tester »), et thème à ouvrir : celui du premier chapitre pas encore maîtrisé.
  const tests = useMemo(() => themes.flatMap((t) => t.groupes.flatMap((g) => g.lignes)).filter((l) => l.riche && l.labo.modules.includes('epreuve')), [themes])
  const ouvert = useMemo(() => {
    const t = themes.find((th) => th.groupes.some((g) => g.lignes.some((l) => etatLabo(prog, l.labo.id, l.labo.modules).etat !== 'maitrise')))
    return (t || themes[0])?.themeId
  }, [themes, prog])
  return (
    <div className="labo space-y-4" data-labo-matiere-page data-univers={univers} data-no-translate lang="fr">
      <header className="card labo-hero p-4" style={{ '--labo-matiere': matiere.color }}>
        <Paillasse couleur={matiere.color} univers={univers} />
        <nav aria-label="Fil d’ariane du Labo" data-labo-fil>
          <ol className="labo-fil">
            <li><Link to="/labo">🧪 Labo</Link></li>
            <li aria-current="page">{nom}</li>
          </ol>
        </nav>
        <p className="labo-kicker">{mots.cap}</p>
        <h1 className="font-display text-2xl font-medium leading-tight"><span aria-hidden>{matiere.icon || '📘'} </span>{nom}</h1>
        <p className="mt-1 text-sm labo-doux" data-labo-compte>{pluriel(bilan.total, langues ? 'langue' : 'chapitre', langues ? 'langues' : 'chapitres')} · {pluriel(bilan.maitrises, 'maîtrisé', 'maîtrisés')}</p>
      </header>
      {(tests.length > 0 || matiere.id === 'management') && (
        <section className="card labo-tester p-4 space-y-2" aria-labelledby="labo-tester" data-labo-se-tester>
          <h2 id="labo-tester" className="font-display text-lg font-medium"><span aria-hidden>📝 </span>Se tester</h2>
          <p className="text-sm labo-doux">Des épreuves notées sur 20, en conditions réelles.</p>
          <ul className="space-y-2">
            {tests.map((l) => (
              <li key={l.cle}>
                <Link to={adresseLabo(l.labo, 'epreuve')} className="labo-etape-ligne" data-labo-test={l.labo.id}>
                  <span className="labo-etape-icone" aria-hidden>📝</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{l.titre}</span><span className="block text-sm labo-doux">Épreuve sur 20</span></span>
                </Link>
              </li>
            ))}
            {matiere.id === 'management' && (
              <li>
                <Link to="/labo/outils/couts" className="labo-etape-ligne" data-labo-couts-lien>
                  <span className="labo-etape-icone" aria-hidden>🧮</span>
                  <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">Feuille d’exercices : les coûts</span><span className="block text-sm labo-doux">Coûts spécifiques et coûts complets : nouvelle situation et nouveaux chiffres à chaque fois.</span></span>
                </Link>
              </li>
            )}
          </ul>
        </section>
      )}
      {themes.length === 0 && <p className="card p-4">Pas encore de Labo pour cette matière.</p>}
      {themes.map((t) => {
        const lignes = t.groupes.flatMap((g) => g.lignes)
        const faits = lignes.filter((l) => etatLabo(prog, l.labo.id, l.labo.modules).etat === 'maitrise').length
        const pct = lignes.length ? Math.round((faits / lignes.length) * 100) : 0
        return (
          <details key={t.themeId} className="card labo-baie p-0" open={t.themeId === ouvert} data-labo-theme-bloc={t.themeId}>
            <summary className="labo-baie-titre flex min-h-[64px] cursor-pointer items-center gap-3 p-3" data-labo-theme-titre>
              <span className="labo-ancre" aria-hidden>{mots.ancre}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-medium leading-snug">{t.titre}</span>
                <span className="block text-xs labo-doux">{faits} sur {lignes.length} maîtrisé{faits > 1 ? 's' : ''} <span className="labo-etoiles" aria-hidden>{[0, 1, 2].map((k) => <span key={k} className={pct >= (k === 0 ? 34 : k === 1 ? 67 : 100) ? 'labo-etoile-pleine' : ''}>★</span>)}</span></span>
              </span>
              <span className="w-20 shrink-0"><Barre valeur={pct} nom={`${t.titre} : ${pct} % maîtrisé`} /></span>
            </summary>
            <div className="space-y-2 p-3 pt-0">
              {t.groupes.map((g, k) => (
                <div key={k} className="space-y-2">
                  {g.titre && <h3 className="text-sm font-semibold labo-doux">{g.titre}</h3>}
                  <ul className="labo-sentier space-y-2">
                    {g.lignes.map((l) => <Ligne key={l.cle} ligne={l} prog={prog} suivi={suivi} />)}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        )
      })}
    </div>
  )
}

function Ligne({ ligne, prog, suivi }) {
  const { labo } = ligne
  const e = etatLabo(prog, labo.id, labo.modules)
  const { pct } = jauge(prog, labo.id, labo.modules)
  const revoir = aRevoir(prog, labo.id, labo.modules, nbErreurs(suivi, labo.id))
  const niveau = labo.modules.includes('lecture') ? niveauLecture(prog, labo.id) : null
  return (
    <li data-balise={e.etat}>
      <Link to={adresseLabo(labo)} data-labo-ligne={labo.id} data-labo-ligne-type={labo.auto ? 'auto' : 'riche'} data-etat={e.etat} data-no-translate lang="fr" className="labo-escale block min-h-[56px] space-y-1 px-3 py-2">
        <span className="block text-[.95rem] font-semibold leading-snug">{ligne.titre}</span>
        <span className="flex flex-wrap items-center gap-x-3 text-xs">
          {ligne.riche && <span className="font-semibold" data-labo-riche><span aria-hidden>⭐ </span>riche</span>}
          <span className={e.etat === 'maitrise' ? 'labo-ok' : 'labo-doux'}>{LIBELLES_ETAT[e.etat]}{e.etat === 'en-cours' ? ` · ${pct} %` : ''}</span>
          {niveau && <span className="font-semibold" data-labo-niveau-lecture>Niveau {niveau}</span>}
          {revoir && <span className="font-semibold" data-labo-a-revoir={revoir.raison}><span aria-hidden>🔁 </span>À revoir{revoir.raison === 'erreurs' ? ` : ${pluriel(revoir.n, 'erreur', 'erreurs')}` : ` : fait il y a ${Math.round(revoir.jours / 7)} sem.`}</span>}
        </span>
        <Barre valeur={pct} nom={`${ligne.titre} : ${LIBELLES_ETAT[e.etat]}`} />
      </Link>
    </li>
  )
}
