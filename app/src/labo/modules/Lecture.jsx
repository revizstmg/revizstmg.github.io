// Compréhension écrite (langues) : choix du niveau (A2, B1, B2), liste des textes du niveau, puis lecture avec questions une par une.
// Le texte reste toujours accessible : côte à côte sur grand écran, onglets « Texte » / « Question » sur mobile (les deux restent
// montés, le texte ne se recharge jamais). Types de questions : qcm, vf (vrai/faux puis phrase qui le prouve), vocab, inference, ordre.
// La partie en cours survit au rechargement (reprise) ; chaque erreur entre dans la banque « À revoir » ; un texte réussi à 80 %
// compte pour la maîtrise du niveau (4 textes par niveau : progression.js).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLabo } from '../contexte.js'
import { LANGUES, MIN_TEXTES_MAITRISE, NIVEAUX, NIVEAU_OK, PHRASE_NIVEAU, aChoix, decouper, evaluer, idQuestion, nbMots, niveauSuperieur, passageDe, phrasesJustes, planDuTexte, reprendreLecture, texteSuivant, textesDuNiveau } from '../lecture.js'
import { niveauLecture, resultatTexte as resultatDuTexte, reussisDuNiveau } from '../progression.js'
import { Astuce, BarreAction, Touche, texteRetour, useRaccourcis } from './commun.jsx'

const XP_BONNE_REPONSE = 10
const TAILLES = [0.95, 1.05, 1.2, 1.4, 1.65]
const CLE_TAILLE = 'stmg_labo_lecture_taille'
const lireTaille = () => { try { const brut = localStorage.getItem(CLE_TAILLE); const v = brut === null ? NaN : Number(brut); return Number.isInteger(v) && v >= 0 && v < TAILLES.length ? v : 1 } catch { return 1 } }
const garderTaille = (v) => { try { localStorage.setItem(CLE_TAILLE, String(v)) } catch { /* convenance : sans stockage, la taille revient au défaut */ } }

const pluriel = (n, un, plus) => `${n} ${n > 1 ? plus : un}`
const aucunMouvement = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Langue et sens d'écriture du Labo.
function useLangue() {
  const { labo, donnees } = useLabo()
  const code = donnees.langue || labo.langue || 'en'
  return { code, dir: donnees.dir || LANGUES[code]?.dir || 'ltr' }
}

export default function Lecture() {
  const { donnees, labo, progression, choisirNiveau, reprise } = useLabo()
  const choisi = niveauLecture(progression, labo.id)
  const [ecran, setEcran] = useState(() => (choisi && textesDuNiveau(donnees, choisi).length ? { type: 'liste' } : { type: 'niveau' }))
  const lireEnCours = () => reprise.toutes('lecture').map((r) => reprendreLecture(donnees, r)).filter(Boolean)
  const [enCours, setEnCours] = useState(lireEnCours)

  const choisir = (n) => { choisirNiveau(n); setEcran({ type: 'liste' }) }
  const lire = (niveau, texte, depart = null) => {
    const p = depart || { niveau, texteId: texte.id, plan: planDuTexte(texte), i: 0, rep: null, score: 0, ratees: [] }
    if (!depart) reprise.effacer('lecture', texte.id)
    setEcran({ type: 'partie', p })
  }
  const versListe = () => { setEnCours(lireEnCours()); setEcran({ type: 'liste' }) }

  if (ecran.type === 'partie') return <Partie key={`${ecran.p.niveau}-${ecran.p.texteId}`} depart={ecran.p} versListe={versListe} lire={lire} choisir={choisir} />
  if (ecran.type === 'niveau' || !choisi) return <ChoixNiveau choisi={choisi} onChoix={choisir} />
  return <Liste niveau={choisi} enCours={enCours} lire={lire} changer={() => setEcran({ type: 'niveau' })} />
}

// ---------- Choix du niveau ----------

function ChoixNiveau({ choisi, onChoix }) {
  const { donnees, labo, progression } = useLabo()
  const lg = LANGUES[useLangue().code]
  return (
    <section className="card p-4 space-y-4" aria-labelledby="lec-niveau-titre" data-no-translate lang="fr" data-lecture-niveau>
      <div>
        <h2 id="lec-niveau-titre" className="font-display text-xl font-medium">{lg ? `${lg.drapeau} ` : ''}Quel est ton niveau ?</h2>
        <p className="mt-1 text-sm labo-doux">Tu peux en changer à tout moment.</p>
      </div>
      <ul className="grid gap-2">
        {NIVEAUX.map((n) => {
          const nb = textesDuNiveau(donnees, n).length
          const reussis = reussisDuNiveau(progression, labo.id, n)
          return (
            <li key={n}>
              <button type="button" className="labo-lec-niveau" data-niveau={n} aria-pressed={choisi === n} disabled={!nb} onClick={() => onChoix(n)}>
                <span className="labo-lec-niveau-nom">{n}</span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block font-semibold leading-snug">{PHRASE_NIVEAU[n]}</span>
                  <span className="block text-sm labo-doux">{nb ? `${pluriel(nb, 'texte', 'textes')}${reussis ? ` · ${reussis} réussi${reussis > 1 ? 's' : ''}` : ''}` : 'Bientôt'}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// ---------- Liste des textes du niveau ----------

function Liste({ niveau, enCours, lire, changer }) {
  const { donnees, labo, progression, reprise } = useLabo()
  const { code, dir } = useLangue()
  const textes = textesDuNiveau(donnees, niveau)
  const ids = textes.map((t) => t.id)
  const reussis = reussisDuNiveau(progression, labo.id, niveau, ids)
  const maitrise = reussis >= MIN_TEXTES_MAITRISE
  const reprendre = enCours[0] ? { ...enCours[0], texte: textesDuNiveau(donnees, enCours[0].niveau).find((t) => t.id === enCours[0].texteId) } : null
  return (
    <section className="space-y-3" aria-labelledby="lec-liste-titre" data-no-translate lang="fr" data-lecture-liste>
      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="lec-liste-titre" className="font-display text-xl font-medium">Niveau <span data-niveau-actuel>{niveau}</span></h2>
          <button type="button" className="btn-ghost labo-petit" data-changer-niveau onClick={changer}>Changer de niveau</button>
        </div>
        <div>
          <p className="flex justify-between gap-3 text-sm font-semibold"><span>{maitrise ? 'Niveau maîtrisé ✓' : `${reussis} sur ${MIN_TEXTES_MAITRISE} textes réussis pour maîtriser le niveau`}</span><span className="labo-doux font-normal" data-lec-reussis>{reussis}/{textes.length}</span></p>
          <div className="labo-xp mt-1" role="progressbar" aria-label="Textes réussis" aria-valuemin={0} aria-valuemax={MIN_TEXTES_MAITRISE} aria-valuenow={Math.min(reussis, MIN_TEXTES_MAITRISE)}><span style={{ width: `${Math.min(100, (reussis / MIN_TEXTES_MAITRISE) * 100)}%` }} /></div>
          <p className="mt-1 text-xs labo-doux">Un texte est réussi à {NIVEAU_OK} % de bonnes réponses.</p>
        </div>
        {reprendre?.texte && (
          <button type="button" className="btn-primary w-full" data-reprendre onClick={() => lire(reprendre.niveau, reprendre.texte, reprendre)}>
            Reprendre : <span lang={code} dir="auto">{reprendre.texte.titre}</span> · question {reprendre.i + 1}/{reprendre.texte.questions.length}
          </button>
        )}
      </div>
      <ul className="space-y-2" data-lec-textes>
        {textes.map((t) => {
          const r = resultatDuTexte(progression, labo.id, t.id)
          const encoursIci = enCours.find((c) => c.texteId === t.id && c.niveau === niveau)
          const etat = r && r.meilleur >= NIVEAU_OK ? 'reussi' : encoursIci || r ? 'en-cours' : 'a-lire'
          const libelle = { reussi: '✓ Réussi', 'en-cours': 'En cours', 'a-lire': 'À lire' }[etat]
          return (
            <li key={t.id}>
              <button type="button" className="labo-lec-ligne" data-texte={t.id} data-etat={etat} onClick={() => lire(niveau, t, encoursIci || null)}>
                <span className="min-w-0 flex-1 space-y-0.5 text-left">
                  <span className="block font-semibold leading-snug" lang={code} dir={dir}>{t.titre}</span>
                  <span className="block text-sm labo-doux">{t.axe} · {nbMots(t)} mots</span>
                </span>
                <span className="labo-lec-etat">
                  <span className={etat === 'reussi' ? 'labo-ok' : 'font-semibold'} data-lec-etat>{libelle}</span>
                  {(r || encoursIci) && <span className="block text-xs labo-doux" data-lec-score>{encoursIci ? `question ${encoursIci.i + 1}/${t.questions.length}` : `Meilleur : ${r.meilleur} %`}</span>}
                </span>
              </button>
              {encoursIci && <button type="button" className="labo-lec-recommencer" data-recommencer onClick={() => { lire(niveau, t) }}>Recommencer ce texte</button>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// ---------- Une partie : un texte et ses questions ----------

function Partie({ depart, versListe, lire, choisir }) {
  const { donnees, labo, reprise, gagner, badge, noter, resultatTexte, progression, nbErreurs, aller } = useLabo()
  const [p, setP] = useState(depart)
  const [avance, setAvance] = useState(false)
  const texte = useMemo(() => textesDuNiveau(donnees, p.niveau).find((t) => t.id === p.texteId), [donnees, p.niveau, p.texteId])
  const total = texte.questions.length
  const fini = p.i >= total
  const q = texte.questions[p.i]

  useEffect(() => { if (!fini && (p.i > 0 || p.rep)) reprise.ecrire('lecture', p) }, [p]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!fini) return
    reprise.effacer('lecture', texte.id)
    resultatTexte(p.niveau, texte.id, (p.score / total) * 100)
    if (p.ratees.length === 0) badge('lecture-parfaite')
  }, [fini]) // eslint-disable-line react-hooks/exhaustive-deps

  const surReponse = (rep) => {
    const avant = evaluer(texte, q, p.rep)
    const apres = evaluer(texte, q, rep)
    if (avant.fini || !apres.fini) { setP({ ...p, rep }); return }
    noter('lecture', idQuestion(texte, p.i), apres.juste)
    if (apres.juste) gagner(XP_BONNE_REPONSE, 'bonne réponse')
    setP({ ...p, rep, score: p.score + (apres.juste ? 1 : 0), ratees: apres.juste ? p.ratees : [...p.ratees, p.i] })
  }
  const suite = () => { setAvance(true); setP({ ...p, i: p.i + 1, rep: null }) }

  if (fini) return <Fin p={p} texte={texte} versListe={versListe} lire={lire} choisir={choisir} progression={progression} nbErreurs={nbErreurs} aller={aller} donnees={donnees} labo={labo} />

  return (
    <div className="space-y-3" data-lecture-partie data-no-translate lang="fr">
      <Astuce cle="lecture">Le texte reste à côté de tes réponses. Touches 1 à 4 pour répondre, Entrée pour continuer.</Astuce>
      <div className="card p-3 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="lien-retour" data-vers-liste onClick={versListe}>← Textes</button>
          <p className="text-sm font-semibold" data-lec-compteur>Question {p.i + 1} sur {total}</p>
        </div>
        <div className="labo-xp" role="progressbar" aria-label="Avancement du texte" aria-valuemin={0} aria-valuemax={total} aria-valuenow={p.i}><span style={{ width: `${(p.i / total) * 100}%` }} /></div>
      </div>
      <Lecteur
        texte={texte}
        q={q}
        qi={p.i}
        planQ={p.plan[p.i]}
        rep={p.rep}
        onRep={surReponse}
        onSuite={suite}
        libelleSuite={p.i + 1 < total ? 'Question suivante' : 'Voir mon résultat'}
        avance={avance}
      />
    </div>
  )
}

function Fin({ p, texte, versListe, lire, choisir, progression, nbErreurs, aller, donnees, labo }) {
  const total = texte.questions.length
  const pct = Math.round((p.score / total) * 100)
  const reussi = pct >= NIVEAU_OK
  const refPrincipal = useRef(null)
  useEffect(() => { refPrincipal.current?.focus({ preventScroll: true }) }, [])
  const suivant = texteSuivant(donnees, p.niveau, texte.id, (id) => (resultatDuTexte(progression, labo.id, id)?.meilleur || 0) >= NIVEAU_OK)
  const sup = niveauSuperieur(p.niveau)
  const message = pct === 100 ? 'Sans faute : bravo !' : reussi ? 'Très bien, tu as compris l’essentiel.' : pct >= 50 ? 'Pas mal : relis le texte et tente-le à nouveau.' : 'Pas de panique : relis le texte tranquillement, puis réessaie.'
  const refaire = () => lire(p.niveau, texte)
  return (
    <section className="card p-4 space-y-3" data-no-translate lang="fr" data-lecture-fin>
      <h2 className="font-display text-xl font-medium" tabIndex={-1}>Résultat</h2>
      <p className="text-lg font-semibold" role="status"><span data-lec-score-final>{p.score} sur {total}</span> <span className="labo-doux font-normal">· {pct} %</span></p>
      <p className="text-sm">{message}</p>
      {reussi && sup && textesDuNiveau(donnees, sup).length > 0 && (
        <div className="space-y-2 rounded-lg border p-3" style={{ borderColor: 'var(--labo-trait)' }} data-monter-niveau>
          <p className="font-semibold">Monter de niveau ?</p>
          <p className="text-sm labo-doux">Tu as réussi ce texte à {pct} %. Tu peux tenter le niveau {sup}, ou rester en {p.niveau}.</p>
          <button type="button" className="btn-ghost w-full" data-niveau-sup={sup} onClick={() => choisir(sup)}>Essayer le niveau {sup}</button>
        </div>
      )}
      <div className="space-y-2">
        {suivant
          ? <button type="button" className="btn-primary w-full" ref={refPrincipal} data-texte-suivant onClick={() => lire(p.niveau, suivant)}>Texte suivant : <span lang={donnees.langue} dir="auto">{suivant.titre}</span></button>
          : <button type="button" className="btn-primary w-full" ref={refPrincipal} data-vers-liste onClick={versListe}>Liste des textes</button>}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost" data-rejouer onClick={refaire}>Refaire ce texte</button>
          {suivant ? <button type="button" className="btn-ghost" data-vers-liste onClick={versListe}>Liste des textes</button> : <button type="button" className="btn-ghost" data-vers-parcours onClick={() => aller('parcours')}>Parcours</button>}
        </div>
        {nbErreurs > 0 && <button type="button" className="btn-ghost w-full" data-vers-erreurs onClick={() => aller('erreurs')}>🔁 Revoir mes erreurs ({nbErreurs})</button>}
      </div>
    </section>
  )
}

// ---------- Le texte et la question, côte à côte (grand écran) ou en deux onglets (mobile) ----------

// `entete` : bloc au-dessus (compteur, titre). `rep` : réponse en cours (voir evaluer, lecture.js). `onRep(rep)` : l'élève répond.
export function Lecteur({ texte, q, qi, planQ, rep, onRep, onSuite, libelleSuite, avance = false, entete = null }) {
  const { code, dir } = useLangue()
  const [vue, setVue] = useState('questions')
  const [taille, setTaille] = useState(lireTaille)
  const [manuel, setManuel] = useState(null) // { qi, phrases } : « Revoir dans le texte »
  const [glossaire, setGlossaire] = useState(false)
  const refs = useRef({})
  const { fini, juste } = evaluer(texte, q, rep)
  const refSuite = useRef(null)
  useEffect(() => { if (fini) refSuite.current?.focus({ preventScroll: true }) }, [fini])
  const auto = fini && q.type === 'vf' ? phrasesJustes(texte, q.justification) : []
  const surligne = manuel && manuel.qi === qi ? manuel.phrases : auto

  useEffect(() => { setVue('questions') }, [qi])
  const revoir = useCallback(() => {
    setManuel({ qi, phrases: passageDe(texte, q) })
    setVue('texte')
  }, [qi, texte, q])
  // Après un « Revoir dans le texte » : la première phrase surlignée vient au centre de la zone de lecture.
  useEffect(() => {
    if (!manuel || manuel.qi !== qi) return
    const el = refs.current[manuel.phrases[0]]
    if (el) el.scrollIntoView({ block: 'center', behavior: aucunMouvement() ? 'auto' : 'smooth' })
  }, [manuel, qi, vue])
  const changerTaille = (d) => setTaille((t) => { const v = Math.max(0, Math.min(TAILLES.length - 1, t + d)); garderTaille(v); return v })

  return (
    <section className="labo-lec" data-vue={vue} data-lecteur data-no-translate lang="fr">
      {entete}
      <div className="labo-lec-onglets" data-lec-onglets>
        <button type="button" className="labo-lec-onglet" aria-pressed={vue === 'texte'} data-lec-vue="texte" onClick={() => setVue('texte')}>📄 Texte</button>
        <button type="button" className="labo-lec-onglet" aria-pressed={vue === 'questions'} data-lec-vue="questions" onClick={() => setVue('questions')}>❓ Question</button>
      </div>
      <div className="labo-lec-grille">
        <article className="labo-lec-texte card" data-lec-texte aria-labelledby={`lec-titre-${texte.id}`}>
          <div className="labo-lec-outils">
            <h2 id={`lec-titre-${texte.id}`} className="font-display text-lg font-medium leading-snug" lang={code} dir={dir}>{texte.titre}</h2>
            <div className="labo-lec-boutons">
              <button type="button" className="btn-ghost labo-lec-bouton" data-taille="moins" aria-label="Réduire la taille du texte" disabled={taille === 0} onClick={() => changerTaille(-1)}>A−</button>
              <button type="button" className="btn-ghost labo-lec-bouton" data-taille="plus" aria-label="Agrandir le texte" disabled={taille === TAILLES.length - 1} onClick={() => changerTaille(1)}>A+</button>
              {texte.glossaire?.length > 0 && <button type="button" className="btn-ghost labo-lec-bouton labo-lec-glossaire-bouton" data-glossaire-bouton aria-expanded={glossaire} aria-controls={`lec-gloss-${texte.id}`} onClick={() => setGlossaire(!glossaire)}>Glossaire</button>}
            </div>
          </div>
          {glossaire && texte.glossaire?.length > 0 && (
            <dl className="labo-lec-glossaire" id={`lec-gloss-${texte.id}`} data-glossaire>
              {texte.glossaire.map((g) => (
                <div key={g.mot}><dt lang={code} dir={dir}>{g.mot}</dt><dd>{g.sens}</dd></div>
              ))}
            </dl>
          )}
          <Paragraphes texte={texte} code={code} dir={dir} taille={TAILLES[taille]} surligne={surligne} refs={refs} />
        </article>
        <div className="labo-lec-questions" data-lec-questions>
          <QuestionLecture key={qi} q={q} qi={qi} planQ={planQ} rep={rep} onRep={onRep} avance={avance} fini={fini} juste={juste} revoir={revoir} code={code} dir={dir} texte={texte} />
        </div>
      </div>
      {/* La suite reste à portée de main, qu'on lise le texte ou la question (« Revoir dans le texte » ne bloque rien). */}
      {fini && (
        <BarreAction>
          <button type="button" className="btn-primary w-full" ref={refSuite} data-suite onClick={onSuite}>{libelleSuite} <Touche>Entrée</Touche></button>
        </BarreAction>
      )}
      <Raccourci actif={fini} onSuite={onSuite} />
    </section>
  )
}

function Paragraphes({ texte, code, dir, taille, surligne, refs }) {
  const phrases = useMemo(() => decouper(texte.texte), [texte])
  const parParagraphe = texte.texte.map((_, p) => phrases.filter((s) => s.p === p))
  return (
    <div className="labo-lec-corps" lang={code} dir={dir} data-no-translate style={{ '--lec-taille': `${taille}rem` }} data-lec-corps>
      {parParagraphe.map((liste, p) => (
        <p key={p}>
          {liste.map((s, k) => {
            const on = surligne.includes(s.i)
            const Balise = on ? 'mark' : 'span'
            return <span key={s.i}>{k > 0 ? ' ' : ''}<Balise ref={(el) => { refs.current[s.i] = el }} data-phrase={s.i} className={on ? 'labo-lec-surligne' : undefined}>{s.texte}</Balise></span>
          })}
        </p>
      ))}
    </div>
  )
}

// ---------- Une question ----------

function QuestionLecture({ texte, q, qi, planQ, rep, onRep, avance, fini, juste, revoir, code, dir }) {
  const refTitre = useRef(null)
  useEffect(() => { if (avance) refTitre.current?.focus({ preventScroll: true }) }, [avance])

  return (
    <div className="space-y-3" data-lec-question={q.type} data-lec-numero={qi + 1}>
      <div className="card p-4 space-y-3">
        {q.type === 'vf' && <VraiFaux texte={texte} q={q} planQ={planQ} rep={rep} onRep={onRep} fini={fini} code={code} dir={dir} refTitre={refTitre} />}
        {aChoix(q) && <Choix q={q} planQ={planQ} rep={rep} onRep={onRep} fini={fini} code={code} dir={dir} refTitre={refTitre} />}
        {q.type === 'ordre' && <Ordre q={q} planQ={planQ} rep={rep} onRep={onRep} fini={fini} code={code} dir={dir} refTitre={refTitre} />}
        <div role="status" aria-live="polite">
          {fini && <Retour q={q} rep={rep} juste={juste} revoir={revoir} />}
        </div>
      </div>
    </div>
  )
}

// Entrée ou Espace pour continuer, une fois la question répondue.
function Raccourci({ actif, onSuite }) {
  useRaccourcis({ Enter: () => { if (!actif) return false; onSuite() }, Espace: () => { if (!actif) return false; onSuite() } })
  return null
}

function Enonce({ children, refTitre, lang, dir }) {
  return <p className="font-semibold leading-snug" ref={refTitre} tabIndex={-1} lang={lang} dir={dir}>{children}</p>
}

// qcm, vocab, inference : choix numérotés (touches 1 à 4).
function Choix({ q, planQ, rep, onRep, fini, code, dir, refTitre }) {
  const choix = planQ.ordre.map((k) => ({ texte: q.choix[k], bonne: k === q.bonne, k }))
  const repondu = Number.isInteger(rep?.k)
  const raccourcis = {}
  choix.forEach((c, pos) => { raccourcis[String(pos + 1)] = () => { if (repondu) return false; onRep({ k: c.k }) } })
  useRaccourcis(raccourcis)
  return (
    <>
      {q.type === 'vocab' && q.mot && <p className="text-sm labo-doux" data-no-translate lang="fr">Mot : <strong lang={code} dir={dir}>{q.mot}</strong></p>}
      <Enonce refTitre={refTitre} lang={code} dir={dir}>{q.q}</Enonce>
      <ul className="space-y-2">
        {choix.map((c, pos) => {
          const choisi = rep?.k === c.k
          const classe = !repondu ? '' : c.bonne ? 'labo-juste' : choisi ? 'labo-faux' : ''
          return (
            <li key={c.k}>
              <button type="button" className={`labo-reponse ${classe}`} data-choix={c.bonne ? 'bonne' : 'mauvaise'} disabled={repondu} onClick={() => onRep({ k: c.k })}>
                <span className="labo-reponse-ligne"><Touche>{pos + 1}</Touche><span lang={code} dir={dir}>{c.texte}</span></span>
                {repondu && (c.bonne || choisi) && <span className="labo-pm-etat" data-no-translate lang="fr">{c.bonne ? '✓ Bonne réponse' : '✗ Ta réponse'}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}

// Vrai/faux, puis (si la valeur est juste) la phrase du texte qui le prouve, parmi quatre phrases du texte.
function VraiFaux({ texte, q, planQ, rep, onRep, fini, code, dir, refTitre }) {
  const phrases = useMemo(() => decouper(texte.texte), [texte])
  const justes = useMemo(() => phrasesJustes(texte, q.justification), [texte, q])
  const v = typeof rep?.v === 'boolean' ? rep.v : null
  const phase2 = v !== null && v === q.vrai
  const choisiJ = Number.isInteger(rep?.j) ? rep.j : null
  const raccourcis = {}
  if (v === null) { raccourcis.v = () => onRep({ v: true }); raccourcis.f = () => onRep({ v: false }) }
  else if (phase2 && choisiJ === null) planQ.cands.forEach((s, pos) => { raccourcis[String(pos + 1)] = () => onRep({ v, j: s }) })
  useRaccourcis(raccourcis)
  return (
    <>
      <Enonce refTitre={refTitre} lang={code} dir={dir}>{q.affirmation}</Enonce>
      <div className="grid grid-cols-2 gap-2" data-vf-valeur>
        {[true, false].map((val) => {
          const classe = v === null ? '' : val === q.vrai ? 'labo-juste' : v === val ? 'labo-faux' : ''
          return (
            <button key={String(val)} type="button" className={`labo-reponse labo-lec-vf ${classe}`} data-vf={val ? 'vrai' : 'faux'} disabled={v !== null} onClick={() => onRep({ v: val })}>
              <span className="labo-reponse-ligne"><Touche>{val ? 'V' : 'F'}</Touche><span>{val ? 'Vrai' : 'Faux'}</span></span>
            </button>
          )
        })}
      </div>
      {phase2 && (
        <div className="space-y-2" data-vf-justification>
          <p className="font-semibold" data-no-translate lang="fr">{choisiJ === null ? 'Bonne réponse. Quelle phrase du texte le prouve ?' : 'Phrase qui le prouve'}</p>
          <ul className="space-y-2">
            {planQ.cands.map((s, pos) => {
              const bonne = justes.includes(s)
              const choisie = choisiJ === s
              const classe = choisiJ === null ? '' : bonne ? 'labo-juste' : choisie ? 'labo-faux' : ''
              return (
                <li key={s}>
                  <button type="button" className={`labo-reponse ${classe}`} data-phrase-choix={bonne ? 'bonne' : 'mauvaise'} disabled={choisiJ !== null} onClick={() => onRep({ v, j: s })}>
                    <span className="labo-reponse-ligne"><Touche>{pos + 1}</Touche><span lang={code} dir={dir}>{phrases[s]?.texte}</span></span>
                    {choisiJ !== null && (bonne || choisie) && <span className="labo-pm-etat" data-no-translate lang="fr">{bonne ? '✓ La bonne phrase' : '✗ Ta réponse'}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </>
  )
}

// Remettre dans l'ordre : boutons monter / descendre (pas de glisser-déposer), « Vérifier ».
function Ordre({ q, planQ, rep, onRep, fini, code, dir, refTitre }) {
  const ordre = Array.isArray(rep?.ordre) ? rep.ordre : planQ.depart // ordre[position] = index d'origine de l'élément
  const verifie = !!rep?.verifie
  const focus = useRef(null)
  const bouger = (pos, d) => {
    const cible = pos + d
    if (cible < 0 || cible >= ordre.length) return
    const suivant = [...ordre]
    ;[suivant[pos], suivant[cible]] = [suivant[cible], suivant[pos]]
    focus.current = { el: ordre[pos], sens: d < 0 ? 'monter' : 'descendre' }
    onRep({ ordre: suivant, verifie: false })
  }
  useEffect(() => {
    const f = focus.current
    if (!f) return
    focus.current = null
    const racine = document.querySelector('[data-lec-ordre]')
    const cible = racine?.querySelector(`[data-${f.sens}="${f.el}"]:not(:disabled)`) || racine?.querySelector(`[data-${f.sens === 'monter' ? 'descendre' : 'monter'}="${f.el}"]:not(:disabled)`)
    cible?.focus({ preventScroll: true })
  }, [ordre])
  return (
    <>
      <Enonce refTitre={refTitre} lang={code} dir={dir}>{q.q}</Enonce>
      <p className="text-sm labo-doux" data-no-translate lang="fr">Utilise les flèches pour mettre les éléments dans l’ordre.</p>
      <ol className="space-y-2" data-lec-ordre>
        {ordre.map((el, pos) => {
          const classe = !verifie ? '' : el === pos ? 'labo-juste' : 'labo-faux'
          return (
            <li key={el} className={`labo-lec-ordre-ligne ${classe}`} data-ordre-element={el}>
              <span className="labo-lec-ordre-rang" aria-hidden>{pos + 1}</span>
              <span className="min-w-0 flex-1" lang={code} dir={dir}>{q.elements[el]}</span>
              {verifie
                ? <span className="labo-pm-etat" data-no-translate lang="fr">{el === pos ? '✓' : '✗'}</span>
                : (
                  <span className="labo-lec-fleches">
                    <button type="button" className="btn-ghost labo-lec-fleche" data-monter={el} disabled={pos === 0} aria-label={`Monter « ${q.elements[el]} »`} onClick={() => bouger(pos, -1)}>▲</button>
                    <button type="button" className="btn-ghost labo-lec-fleche" data-descendre={el} disabled={pos === ordre.length - 1} aria-label={`Descendre « ${q.elements[el]} »`} onClick={() => bouger(pos, 1)}>▼</button>
                  </span>
                )}
            </li>
          )
        })}
      </ol>
      {!verifie && <button type="button" className="btn-primary w-full" data-verifier onClick={() => onRep({ ordre, verifie: true })}>Vérifier l’ordre</button>}
      {verifie && ordre.some((el, pos) => el !== pos) && (
        <div className="text-sm" data-ordre-correct>
          <p className="font-semibold" data-no-translate lang="fr">Ordre correct</p>
          <ol className="list-decimal space-y-1 pl-5">{q.elements.map((e) => <li key={e} lang={code} dir={dir}>{e}</li>)}</ol>
        </div>
      )}
    </>
  )
}

// Retour immédiat : explication en français, « Revoir dans le texte ».
function Retour({ q, rep, juste, revoir }) {
  let titre = juste ? 'Bien joué. ' : 'Pas tout à fait. '
  if (q.type === 'vf' && rep?.v === q.vrai && !juste) titre = 'Bonne valeur, mais ce n’est pas la bonne phrase. '
  const detail = aChoix(q) ? texteRetour(q, juste, rep?.k) : q.explication || ''
  return (
    <div className="space-y-2" data-explication data-no-translate lang="fr">
      <p className="text-sm"><strong>{titre}</strong>{detail}</p>
      {q.type === 'vf' && rep?.v !== q.vrai && <p className="text-sm">La phrase qui le montre est surlignée dans le texte.</p>}
      <button type="button" className="btn-ghost labo-petit" data-revoir-texte onClick={revoir}>Revoir dans le texte</button>
    </div>
  )
}
