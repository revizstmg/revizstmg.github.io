import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useT, usePublicText } from '../i18n.js'
import { useStore } from '../store.jsx'
import { normalizeStudyLanguages } from '../data/studyLanguages.js'
import catalogue from '../../resources/langues/catalogue.json'
import dePdf from '../../resources/langues/guide-de.pdf?url'
import enPdf from '../../resources/langues/guide-en.pdf?url'
import esPdf from '../../resources/langues/guide-es.pdf?url'
import itPdf from '../../resources/langues/guide-it.pdf?url'
import arPdf from '../../resources/langues/guide-ar.pdf?url'
import { OutilReserve } from '../components/PastillePremium.jsx'
import { labosLecture, adresseLabo } from '../labo/index.js'
import ExercicesManuel from '../components/ExercicesManuel.jsx'
import LanguesModes from '../components/LanguesModes.jsx'
import { lireCode } from '../data/languesModes.js'
import './Languages.css'
const TITRE_LABO_LECTURE = '🧪 Labo : compréhension écrite' // texte du Labo (français, hors traduction)
const pdfs = {de:dePdf,en:enPdf,es:esPdf,it:itPdf,ar:arPdf}
const guides = catalogue.map(g => ({...g,pdf:pdfs[g.id]}))

// La dernière langue choisie sur la page est retenue sur cet appareil (sinon on repartait toujours de l'anglais).
const CLE_LANGUE='stmg_langue_hub'
function derniereLangue(guides){try{const v=localStorage.getItem(CLE_LANGUE);return guides.some(g=>g.id===v)?v:null}catch{return null}}
function retenirLangue(id){try{localStorage.setItem(CLE_LANGUE,id)}catch{/* stockage indisponible */}}
export default function Languages({ langueInitiale = null }) {
 const { state } = useStore()
 const t = useT()
 const publicText = usePublicText()
 const names = {de:t('studyGerman'),en:t('studyEnglish'),es:t('studySpanish'),it:t('studyItalian'),ar:t('studyArabic')}
 const selected = normalizeStudyLanguages(state.studyLanguages)
 // Un défi reçu par lien (?defi=en-1abc.4) ouvre directement la bonne langue.
 const [params] = useSearchParams()
 const defi = lireCode(params.get('defi'))
 const [language,setLanguage] = useState(defi && guides.some(g=>g.id===defi.langue) ? defi.langue : (guides.some(g=>g.id===langueInitiale) ? langueInitiale : (derniereLangue(selected.length ? guides.filter(g=>selected.includes(g.id)) : guides) || selected[0] || 'en')))
 // Les langues choisies d'abord ; les autres restent à portée d'un bouton.
 const [toutes,setToutes] = useState(false)
 const siennes = guides.filter(g=>selected.includes(g.id)||g.id===language)
 const visibles = toutes || !selected.length ? guides : siennes
 const [videoLevel,setVideoLevel] = useState('all')
 const guide = guides.find(g=>g.id===language) || guides[0]
 const levels = [...new Set(guide.videos.map(v=>v.level))]
 const videos = guide.videos.filter(v=>videoLevel==='all'||v.level===videoLevel)
 return <div className="language-hub animate-lux space-y-6">
  <header className="page-hero language-hero"><p className="kicker">L’atelier des langues</p><h1 className="font-display text-3xl sm:text-4xl">Ose prendre la parole.</h1><p lang="fr" data-no-translate className="mt-2 max-w-xl text-sm">Des modes pour jouer, des guides à garder et des voix à écouter.</p></header>
  <nav aria-label="Choisir une langue" className="language-choices">{visibles.map(g=><button key={g.id} type="button" aria-pressed={language===g.id} onClick={()=>{setLanguage(g.id);setVideoLevel('all');retenirLangue(g.id)}}>{names[g.id]}<span dir="auto">{g.label}</span></button>)}{visibles.length<guides.length && <button type="button" aria-pressed={false} onClick={()=>setToutes(true)}>{t('autresLangues')}<span aria-hidden>+</span></button>}</nav>
  <LanguesModes langue={language} nomLangue={names[guide.id]} defiTexte={params.get('defi') || ''} />
  {(()=>{const labo=labosLecture().find(l=>l.langue===language);return labo?<OutilReserve icone="🧪" titre={TITRE_LABO_LECTURE}><Link to={adresseLabo(labo)} data-labo-lecture-lien={labo.id} data-no-translate lang="fr" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4" style={{color:'var(--c-accent-texte)'}}><span aria-hidden>🧪</span>Labo : compréhension écrite</Link></OutilReserve>:null})()}
  <details className="language-guide-details"><summary lang="fr" data-no-translate className="card cursor-pointer p-4 font-semibold">Le guide PDF de {names[guide.id]} · {guide.stats.lessons} leçons, {guide.stats.exercises} exercices corrigés</summary>
  <section className="language-feature mt-3" aria-labelledby="language-guide-title">
   <div className="language-cover" aria-hidden="true"><span>RÉVIZSTMG · LES GUIDES</span><strong>{names[guide.id]}</strong><span dir="auto">{guide.label}</span><i>Écouter.<br/>Parler.<br/>Recommencer.</i><span>Cours · exercices · corrigés</span></div>
   <div className="language-guide-copy"><p className="kicker">Ton compagnon de conversation</p><h2 id="language-guide-title" className="font-display text-3xl">Un guide complet, à ton rythme.</h2><p>{publicText(guide.intro)}</p><p>Des cours détaillés, des exemples et du vocabulaire, suivis de mini-exercices avec leurs corrigés expliqués. Un sommaire cliquable permet de retrouver les leçons et les réponses.</p><p>PDF interactif : champs de réponse, choix de QCM et cases « À retravailler ». Télécharge le fichier et enregistre une copie dans un lecteur compatible pour conserver tes réponses.</p><p className="font-semibold">{guide.stats.lessons} leçons · {guide.stats.exercises} exercices corrigés · {guide.stats.videos} vidéos</p><div className="language-pdf-actions"><a className="btn-primary" href={guide.pdf} target="_blank" rel="noopener noreferrer">Ouvrir le guide PDF ↗</a><a className="btn-secondary" href={guide.pdf} download={`RevizSTMG-guide-${guide.id}.pdf`}>Télécharger le PDF ↓</a></div><p className="text-sm">Guide en français avec exemples dans la langue étudiée. À lire sur écran ou à imprimer ; conserve-le sur ton appareil pour le consulter hors connexion.</p><p className="text-sm">ETLV signifie enseignement technologique en langue vivante. Les premières leçons du guide posent les bases ; les exercices suivent les numéros des leçons du PDF.</p></div>
  </section></details>
  <details className="card p-5 language-manual-exercises"><summary lang="fr" data-no-translate className="cursor-pointer font-semibold">Les exercices du manuel · {guide.stats.exercises} exercices à faire en ligne</summary><div className="mt-4"><ExercicesManuel langue={language} nomLangue={names[guide.id]} /></div></details>
  <section aria-labelledby="language-listen"><p className="kicker">Écouter pour mieux parler</p><h2 id="language-listen" className="font-display text-2xl">Des voix pour t’accompagner.</h2><div className="language-resources">{guide.resources.map((r,i)=><a key={r.url} className="card" href={r.url} target="_blank" rel="noopener noreferrer"><span className="kicker">{i===0?'Vidéos & écoute':'Pour aller plus loin'}</span><h3 className="font-display text-xl">{publicText(r.title)}</h3><p>{i===0?'Choisis une courte vidéo, écoute puis reprends une phrase à voix haute.':'Un complément pour vérifier, comprendre et pratiquer.'}</p><span className="font-semibold">Explorer la ressource ↗</span></a>)}</div><p className="mt-3 text-sm">Liens vers des sites externes : leurs conditions s’appliquent. Certaines activités peuvent demander un compte ou être payantes.</p></section>
  <details className="card p-5 language-video-library"><summary className="cursor-pointer font-semibold">Toute la bibliothèque vidéo · {guide.stats.videos} ressources</summary><p className="mt-3 text-sm">Des pages sélectionnées avec lecteur vidéo. Choisis un niveau, écoute un extrait puis résume-le avec tes propres mots. Les vidéos nécessitent une connexion Internet.</p><label className="mt-4 block font-semibold" htmlFor="language-video-level">Niveau des vidéos</label><select id="language-video-level" className="mt-2 w-full rounded-xl border p-3" style={{background:'var(--c-card)',color:'var(--c-ink)'}} value={videoLevel} onChange={e=>setVideoLevel(e.target.value)}><option value="all">Tous les niveaux</option>{levels.map(l=><option key={l} value={l}>{l}</option>)}</select><ul className="language-video-list">{videos.map(v=><li key={v.url}><a href={v.url} target="_blank" rel="noopener noreferrer"><span className="font-semibold" dir="auto">{v.title} ↗</span><span className="block text-sm">{v.provider} · {v.level}</span></a></li>)}</ul></details>
  <section className="card p-5" aria-labelledby="language-routine"><p className="kicker">20 minutes, un petit pas</p><h2 id="language-routine" className="font-display text-2xl">Ta routine pour aujourd’hui.</h2><ol className="language-routine">{[['5 min','Retrouve cinq expressions sans regarder.'],['5 min','Écoute un extrait et repère trois informations.'],['5 min','Répète, puis enregistre ta propre réponse.'],['5 min','Note un progrès et une priorité pour demain.']].map(([time,text],i)=><li key={text}><strong>{String(i+1).padStart(2,'0')}</strong><div><b>{time}</b><p>{publicText(text)}</p></div></li>)}</ol></section>
  <section aria-labelledby="language-advice"><h2 id="language-advice" className="font-display text-2xl">De petits déclics pour progresser.</h2><div className="language-advice">{guide.advice.map(s=><article className="card p-5" key={s.title}><h3 className="font-display text-xl">{publicText(s.title)}</h3><p className="mt-3">{publicText(s.task)}</p></article>)}</div></section>
  {language==='ar' && <p className="card p-5">Le guide présente l’arabe standard moderne. Pour les échanges du quotidien dans une région précise, complète-le avec la variété dialectale correspondante et un modèle audio adapté.</p>}
 </div>
}
