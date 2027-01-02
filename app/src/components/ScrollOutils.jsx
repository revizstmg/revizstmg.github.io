import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { langueCourante, T, usePhrases } from '../localisation/phrase.js'
import { CourseText } from './Course.jsx'
import { useFenetreClavier } from './clavier.js'
import { nomDeReference, chercherSujets, ideesDeSujets } from '../data/encyclopedie.js'
import { fetchFriends, FRIENDS_READY } from '../friends.js'
import { envoyerCarte, lienDeCarte } from '../partages.js'
import { reagir, useCompteurs } from '../reactions.js'
import { getSession, isSignedIn } from '../auth.js'

const connecte = (state) => FRIENDS_READY && !!state.account?.id && isSignedIn() && getSession()?.user?.id === state.account.id

const ICONES = {
  coeur: 'M12 21S2.6 15.3 2.6 8.8A5.3 5.3 0 0 1 12 5.5a5.3 5.3 0 0 1 9.4 3.3C21.4 15.3 12 21 12 21Z',
  note: 'M12 3c5.6 0 10 3.6 10 8.2 0 4.5-4.3 8-9.7 8.2L8 22.5v-3.7c-3.6-1.3-6-4.1-6-7.6C2 6.6 6.4 3 12 3Z',
  garde: 'M6 2.5h12A1.5 1.5 0 0 1 19.5 4v17.5L12 16.6l-7.5 4.9V4A1.5 1.5 0 0 1 6 2.5Z',
  partage: 'M13.5 3.5 22.5 11l-9 7.5v-4.6C7.8 13.7 4 15.7 1.8 20c.2-6.7 4.3-11.6 11.7-12.1V3.5Z',
}
const nombre = (n) => (n >= 10000 ? new Intl.NumberFormat(langueCourante(), { notation: 'compact', maximumFractionDigits: 1 }).format(n) : n.toLocaleString(langueCourante()))
function Action({ icone, nom, mot, n = 0, actif, couleur, onClick }) {
  return (
    <button type="button" aria-pressed={actif} aria-label={n ? `${nom} (${nombre(n)})` : nom} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden fill={actif ? couleur : '#fff'} className={icone === 'partage' ? 'rtl:-scale-x-100' : undefined}><path d={ICONES[icone]} />{icone === 'note' && <g fill="#334155"><circle cx="7.5" cy="11.2" r="1.3" /><circle cx="12" cy="11.2" r="1.3" /><circle cx="16.5" cy="11.2" r="1.3" /></g>}</svg>
      <span aria-hidden>{n ? nombre(n) : mot}</span>
    </button>
  )
}

const possede = (state) => (ref, genre) => (state[genre === 'like' ? 'likes' : 'gardes'] || []).some((x) => x.ref === ref)
// Aimer ou enregistrer : sur l'appareil tout de suite, puis dans les compteurs communs.
export function useReaction() {
  const { state, basculerCarte } = useStore()
  return (carte, genre) => { const oui = !possede(state)(carte.ref, genre); basculerCarte(genre === 'like' ? 'likes' : 'gardes', carte); reagir(carte.ref, genre, oui); return oui }
}

// La colonne de droite : la matière, j'aime, ma note, enregistrer, partager. Toujours au même endroit.
export function ActionsScroll({ carte, matiere, proches = [], onPartager, onNote }) {
  const { state } = useStore()
  const reaction = useReaction()
  const a = possede(state)
  const total = useCompteurs(carte?.ref ? [...new Set([carte.ref, ...proches])] : [], a)
  if (!carte?.ref) return null
  const note = (state.notesCartes || []).some((x) => x.ref === carte.ref)
  return (
    <div className="scroll-actions" role="group" aria-label={T('Actions sur la carte')}>
      {matiere && <Link to={`/subject/${matiere.id}`} className="scroll-avatar" aria-label={T('Ouvrir la matière {v0}', T(matiere.short || matiere.name))}><span aria-hidden>{matiere.icon || '📘'}</span><i aria-hidden>+</i></Link>}
      <Action icone="coeur" nom={T('J’aime')} mot={T('J’aime')} couleur="#fe2c55" actif={a(carte.ref, 'like')} n={total(carte.ref, 'like')} onClick={() => reaction(carte, 'like')} />
      <Action icone="note" nom={T('Ma note')} mot={T('Ma note')} couleur="#7dd3fc" actif={note} onClick={() => onNote(carte)} />
      <Action icone="garde" nom={T('Enregistrer')} mot={T('Garder')} couleur="#facc15" actif={a(carte.ref, 'garde')} n={total(carte.ref, 'garde')} onClick={() => reaction(carte, 'garde')} />
      <Action icone="partage" nom={T('Partager')} mot={T('Partager')} n={total(carte.ref, 'partage')} onClick={() => onPartager(carte)} />
    </div>
  )
}

// En bas, comme la légende d'une vidéo : la matière, le chapitre, et une recherche liée à la carte.
export function PiedScroll({ matiere, texte, lie, serie, ici, onOuvrir }) {
  return (
    <div className="scroll-pied">
      <div className="scroll-legende">
        <p className="flex items-center gap-2"><b className="truncate" data-scroll-matiere={ici ? '1' : undefined}>{matiere ? T(matiere.short || matiere.name) : ''}</b>{serie >= 2 && <span className="scroll-serie" aria-label={T('Série de {v0} bonnes réponses', serie)}>🔥 ×{serie}</span>}</p>
        <p className="line-clamp-2 text-sm"><CourseText text={texte || ''} /></p>
      </div>
      {onOuvrir && <button type="button" className="scroll-lie" disabled={!lie} onClick={() => onOuvrir(lie.ref)}><Loupe /><span className="min-w-0 flex-1 truncate">{lie ? T('Recherche · {v0}', lie.titre) : ''}</span><span aria-hidden className="rtl:-scale-x-100">›</span></button>}
    </div>
  )
}
export const Croix = () => <svg viewBox="3 3 18 18" aria-hidden className="scroll-loupe scroll-croix" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m4.2 4.2 15.6 15.6m0-15.6L4.2 19.8" /></svg>
export const Loupe = () => <svg viewBox="0 0 24 24" aria-hidden className="scroll-loupe" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5.5 5.5" /></svg>

// Ma note : elle reste privée, et la carte se retrouve dans « Enregistrés ».
export function NoteScroll({ carte, retour, onFermer }) {
  usePhrases()
  const { state, noterCarte } = useStore()
  const fenetre = useRef(null)
  const deja = (state.notesCartes || []).find((x) => x.ref === carte.ref)?.texte || ''
  const [texte, setTexte] = useState(deja)
  // Retour, la croix ou un appui à côté gardent ce qui est écrit : une note ne se perd pas.
  const aGarder = useRef(null)
  aGarder.current = texte.trim() !== deja ? () => noterCarte(carte, texte) : null
  useEffect(() => () => aGarder.current?.(), [])
  useFenetreClavier(fenetre, onFermer, true, { retour })
  return (
    <div className="scroll-voile" onClick={(e) => { if (e.target === e.currentTarget) onFermer() }}>
      <div ref={fenetre} className="scroll-feuille" role="dialog" aria-modal="true" aria-label={T('Ma note')}><form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); onFermer() }}>
        <div className="flex items-center gap-2"><h2 className="min-w-0 flex-1 font-display text-xl font-semibold">Ma note</h2><button type="button" onClick={onFermer} aria-label={T('Fermer')} className="scroll-rond"><Croix /></button></div>
        <p className="line-clamp-2 text-sm">{carte.titre}</p>
        <textarea autoFocus rows={4} maxLength={600} value={texte} onChange={(e) => setTexte(e.target.value)} aria-label={T('Ma note')} placeholder={T('À revoir avant le contrôle…')} className="scroll-note" />
        <p className="text-sm">Tes amis et tes profs ne la voient pas.</p>
        <div className="flex flex-wrap gap-2"><button type="submit" className="btn-primary" disabled={texte.trim() === deja}>Enregistrer la note</button>{deja && <button type="button" className="btn-ghost" onClick={() => { noterCarte(carte, ''); aGarder.current = null; onFermer() }}>Effacer</button>}</div>
      </form></div>
    </div>
  )
}

// En haut : fermer, les trois onglets, la loupe.
export function OngletsScroll({ onglet, nouvelles, onOnglet, onFermer, onChercher }) {
  const nav = useRef(null)
  // En grand texte, les onglets dépassent : l'onglet ouvert reste visible.
  useEffect(() => { const n = nav.current, b = n?.querySelector('[aria-current]'); if (b) n.scrollLeft += b.getBoundingClientRect().left + b.offsetWidth / 2 - n.getBoundingClientRect().left - n.clientWidth / 2 }, [onglet])
  return (
    <div className="scroll-haut">
      <button type="button" onClick={onFermer} aria-label={T('Fermer le mode scroll')} className="scroll-rond"><Croix /></button>
      <nav ref={nav} className="scroll-onglets" aria-label={T('Fils de Scroll')}>
        {[['amis', 'Amis'], ['garde', 'Enregistrés'], ['toi', 'Pour toi']].map(([k, nom]) => <button key={k} type="button" aria-current={onglet === k ? 'page' : undefined} onClick={() => onOnglet(k)}>{T(nom)}{k === 'amis' && nouvelles > 0 && <>{' '}<span className="scroll-neuf">{nouvelles}<span className="sr-only"> {nouvelles > 1 ? T('nouvelles cartes') : T('nouvelle carte')}</span></span></>}</button>)}
      </nav>
      <button type="button" onClick={onChercher} aria-label={T('Chercher un sujet')} className="scroll-rond"><Loupe /></button>
    </div>
  )
}

// Recherche plein écran : un mot, des sujets, un mini-cours.
export function RechercheScroll({ matieres, complet, depart = '', onOuvrir, onFermer }) {
  usePhrases()
  const fenetre = useRef(null)
  const [q, setQ] = useState(depart)
  useFenetreClavier(fenetre, onFermer, true, { retour: true })
  const ids = matieres.map((s) => s.id)
  const cle = ids.join()
  const resultats = useMemo(() => chercherSujets(q, cle.split(',')), [q, cle])
  const [idees, setIdees] = useState([])
  useEffect(() => { setIdees((i) => (i.length >= 10 ? i : ideesDeSujets(cle.split(',')))) }, [cle])
  const nom = (sid) => { const s = matieres.find((m) => m.id === sid); return s ? <><span aria-hidden>{s.icon || '📘'}</span> {T(s.short || s.name)}</> : null }
  const cherche = q.trim().length >= 2
  return (
    <div ref={fenetre} className="scroll-flux scroll-panneau" role="dialog" aria-modal="true" aria-label={T('Encyclopédie')}>
      <form className="scroll-haut" role="search" onSubmit={(e) => { e.preventDefault(); if (resultats[0]) onOuvrir(resultats[0].ref, q) }}>
        <button type="button" onClick={onFermer} aria-label={T('Fermer la recherche')} className="scroll-rond rtl:-scale-x-100">‹</button>
        <div className="scroll-champ">
          <Loupe />
          <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} enterKeyHint="search" autoComplete="off" aria-label={T('Chercher un sujet')} placeholder={T('suite arithmétique, TVA…')} />
        </div>
      </form>
      <div className="scroll-contenu">
        <p role="status" className="sr-only">{cherche ? T('Résultats : {v0}', resultats.length) : ''}</p>
        {cherche && resultats.length > 0 && (
          <ul className="grid gap-2">
            {resultats.map((r) => (
              <li key={r.ref}><button type="button" className="scroll-resultat" onClick={() => onOuvrir(r.ref, q)}>
                <b>{r.titre}</b><span className="text-xs">{nom(r.sid)}{r.chapitre && <> · <span>Chapitre</span></>}</span><span className="line-clamp-2 text-sm">{r.def}</span>
              </button></li>
            ))}
          </ul>
        )}
        {cherche && !resultats.length && <p className="py-4">{complet ? T('Rien sur « {v0} » dans tes matières. Essaie un autre mot, ou un sujet ci-dessous.', q.trim()) : T('Tes matières se chargent…')}</p>}
        {(!cherche || !resultats.length) && (
          <>
            <h2 className="mb-3 font-display text-xl font-semibold">Un sujet, un mini-cours</h2>
            <div className="scroll-mots">{idees.map((i) => <button key={i.ref} type="button" onClick={() => onOuvrir(i.ref, '')}>{i.titre}</button>)}</div>
          </>
        )}
      </div>
    </div>
  )
}

// Onglet « Amis » : les cartes reçues.
export function CartesAmis({ recues, panne, onOuvrir, onRetirer }) {
  return (
    <div className="scroll-contenu">
      {recues.length > 0
        ? <ul className="grid gap-2">{recues.map((r) => <li key={r.id} className="scroll-ligne"><button type="button" className="scroll-resultat" onClick={() => onOuvrir(r)}><b>{r.nom}{!r.lu && <span className="scroll-neuf">{T('Nouveau')}</span>}</b><span className="text-sm">{nomDeReference(r.carte) || T('Une carte de Scroll')}</span></button><button type="button" className="scroll-rond" aria-label={T('Retirer')} onClick={() => onRetirer(r)}>✕</button></li>)}</ul>
        : panne ? <p className="scroll-vide">{T('Impossible de charger tes cartes. Vérifie ta connexion, puis rouvre Scroll.')}</p>
        : <div className="scroll-vide"><p className="text-5xl" aria-hidden>📬</p><h2 className="font-display text-xl font-semibold">Aucune carte reçue</h2><p>Quand un ami t’envoie une carte, elle arrive ici.</p><Link to="/amis" className="btn-primary">Ajouter un ami</Link></div>}
    </div>
  )
}

// Onglet « Enregistrés » : cartes gardées, aimées, et notes.
export function CartesGardees({ onOuvrir }) {
  const { state, basculerCarte, noterCarte } = useStore()
  const listes = [['gardes', 'Enregistrées', state.gardes || []], ['likes', 'Aimées', state.likes || []], ['notesCartes', 'Notes', state.notesCartes || []]]
  const [choix, setChoix] = useState(() => (listes.find((l) => l[2].length) || listes[0])[0])
  const liste = listes.find((l) => l[0] === choix)[2]
  const retirer = (x) => { if (choix === 'notesCartes') noterCarte(x, ''); else { basculerCarte(choix, x); reagir(x.ref, choix === 'likes' ? 'like' : 'garde', false) } }
  return (
    <div className="scroll-contenu">
      <div className="scroll-filtres" role="group" aria-label={T('Enregistrés')}>{listes.map(([k, nom, l]) => <button key={k} type="button" aria-pressed={choix === k} onClick={() => setChoix(k)}>{T(nom)} {l.length > 0 && l.length}</button>)}</div>
      {liste.length > 0
        ? <ul className="grid gap-2">{liste.map((x) => <li key={x.ref} className="scroll-ligne"><button type="button" className="scroll-resultat" onClick={() => onOuvrir({ carte: x.ref })}><b>{x.titre}</b>{x.texte && <span className="whitespace-pre-line text-sm">{x.texte}</span>}</button><button type="button" className="scroll-rond" aria-label={T('Retirer')} onClick={() => retirer(x)}>✕</button></li>)}</ul>
        : <p className="scroll-vide">{choix === 'likes' ? T('Touche deux fois une carte pour l’aimer. Scroll te montrera un peu plus souvent les matières que tu aimes.') : choix === 'gardes' ? T('Touche le marque-page d’une carte pour la retrouver ici.') : T('Touche la bulle d’une carte pour y écrire une note.')}</p>}
    </div>
  )
}

// Envoyer une carte : à un ami du site, ou ailleurs (WhatsApp, Snap…).
export function PartageScroll({ carte, retour, onFermer }) {
  usePhrases()
  const { state } = useStore()
  const fenetre = useRef(null)
  useFenetreClavier(fenetre, onFermer, true, { retour, focusSurRacine: true })
  const compte = connecte(state)
  const [amis, setAmis] = useState(compte ? null : [])
  const [etats, setEtats] = useState({})
  const [info, setInfo] = useState('')
  const bloques = new Set((state.amisBloques || []).map((x) => x.id))
  useEffect(() => {
    if (!compte) return undefined
    let vivant = true
    fetchFriends().then((l) => vivant && setAmis(l), () => vivant && setAmis('erreur'))
    return () => { vivant = false }
  }, [compte])
  const lien = lienDeCarte(carte.ref)
  const texte = `${carte.titre} · RévizSTMG`
  const envoyer = async (a) => {
    setInfo(''); setEtats((e) => ({ ...e, [a.device_id]: 'encours' }))
    try { await envoyerCarte(a.device_id, carte.ref); reagir(carte.ref, 'partage', true); setEtats((e) => ({ ...e, [a.device_id]: 'envoye' })) }
    catch (e) { setEtats((x) => ({ ...x, [a.device_id]: null })); setInfo(/^Trop d/.test(e?.message || '') ? T('Tu as envoyé beaucoup de cartes : patiente un peu.') : T('L’envoi n’a pas marché. Réessaie dans un instant.')) }
  }
  const copier = async () => { try { await navigator.clipboard.writeText(lien); reagir(carte.ref, 'partage', true); setInfo(T('Lien copié')) } catch { setInfo(lien) } }
  const ailleurs = async () => { try { await navigator.share({ title: 'RévizSTMG', text: texte, url: lien }); reagir(carte.ref, 'partage', true) } catch { /* annulé */ } }
  const liste = Array.isArray(amis) ? amis.filter((a) => !bloques.has(a.device_id)) : []
  return (
    <div className="scroll-voile" onClick={(e) => { if (e.target === e.currentTarget) onFermer() }}>
      <div ref={fenetre} className="scroll-feuille" role="dialog" aria-modal="true" aria-label={T('Envoyer cette carte')}>
        <div className="flex items-center gap-2"><h2 className="min-w-0 flex-1 font-display text-xl font-semibold">Envoyer cette carte</h2><button type="button" onClick={onFermer} aria-label={T('Fermer')} className="scroll-rond"><Croix /></button></div>
        <p className="line-clamp-2 text-sm">{carte.titre}</p>
        <h3 className="text-sm font-semibold">Mes amis</h3>
        {amis === null && <p className="text-sm">Chargement…</p>}
        {amis === 'erreur' && <p className="text-sm">Ta liste d’amis ne s’affiche pas. Vérifie ta connexion.</p>}
        {!compte && <p className="text-sm">Connecte-toi pour envoyer une carte à tes amis RévizSTMG.</p>}
        {compte && Array.isArray(amis) && !liste.length && <Link to="/amis" className="btn-ghost self-start">Ajouter un ami</Link>}
        {liste.length > 0 && <ul className="scroll-amis">{liste.map((a) => (
          <li key={a.device_id}><span className="min-w-0 flex-1 truncate font-semibold">{a.name || a.code}</span>
            <button type="button" className={etats[a.device_id] === 'envoye' ? 'btn-ghost' : 'btn-primary'} disabled={!!etats[a.device_id]} aria-label={`${etats[a.device_id] === 'envoye' ? T('Envoyé ✓') : T('Envoyer')} : ${a.name || a.code}`} onClick={() => envoyer(a)}>{etats[a.device_id] === 'envoye' ? T('Envoyé ✓') : T('Envoyer')}</button></li>
        ))}</ul>}
        <h3 className="text-sm font-semibold">Ailleurs</h3>
        <div className="flex flex-wrap gap-2">
          {typeof navigator.share === 'function'
            ? <button type="button" className="btn-ghost" onClick={ailleurs}>WhatsApp, Snap…</button>
            : <a className="btn-ghost" onClick={() => reagir(carte.ref, 'partage', true)} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${texte}\n${lien}`)}`}>WhatsApp</a>}
          <button type="button" className="btn-ghost" onClick={copier}>Copier le lien</button>
        </div>
        <p role="status" className="min-h-5 break-all text-sm font-semibold">{info}</p>
      </div>
    </div>
  )
}
