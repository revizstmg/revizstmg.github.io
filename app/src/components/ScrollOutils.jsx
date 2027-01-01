import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { T, usePhrases } from '../localisation/phrase.js'
import { useFenetreClavier } from './clavier.js'
import { chercherSujets, ideesDeSujets } from '../data/encyclopedie.js'
import { fetchFriends, FRIENDS_READY } from '../friends.js'
import { envoyerCarte, lienDeCarte } from '../partages.js'
import { getSession, isSignedIn } from '../auth.js'

const connecte = (state) => FRIENDS_READY && !!state.account?.id && isSignedIn() && getSession()?.user?.id === state.account.id

// Aimer et partager : toujours au même endroit, à droite, pour la carte qu'on est en train de lire.
export function ActionsScroll({ carte, onPartager }) {
  const { state, basculerLike } = useStore()
  if (!carte?.ref) return null
  const aimee = (state.likes || []).some((x) => x.ref === carte.ref)
  return (
    <div className="scroll-actions" role="group" aria-label={T('Actions sur la carte')}>
      <button type="button" aria-pressed={aimee} aria-label={T('J’aime')} onClick={() => basculerLike(carte)}>
        <svg viewBox="0 0 24 24" aria-hidden fill={aimee ? '#e11d48' : 'none'} stroke={aimee ? '#e11d48' : 'currentColor'} strokeWidth="2" strokeLinejoin="round"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.1-8.5 11.2-8.5 11.2Z" /></svg>
      </button>
      <button type="button" aria-label={T('Partager')} onClick={() => onPartager(carte)}>
        <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="rtl:-scale-x-100"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z" /></svg>
      </button>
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
        <div className="scroll-champ">
          <span aria-hidden>🔍</span>
          <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} enterKeyHint="search" autoComplete="off" aria-label={T('Chercher un sujet')} placeholder={T('suite arithmétique, TVA…')} />
        </div>
        <button type="button" onClick={onFermer} aria-label={T('Fermer la recherche')} className="scroll-rond">✕</button>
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

// « Mes likes » et les cartes reçues des amis.
export function CartesGardees({ recues, onOuvrir, onRetirer, onFermer }) {
  usePhrases()
  const { state, basculerLike } = useStore()
  const fenetre = useRef(null)
  useFenetreClavier(fenetre, onFermer, true, { retour: true, focusSurRacine: true })
  const likes = state.likes || []
  return (
    <div ref={fenetre} className="scroll-flux scroll-panneau" role="dialog" aria-modal="true" aria-label={T('Mes likes')}>
      <div className="scroll-haut"><h2 className="min-w-0 flex-1 font-display text-xl font-semibold">Mes likes</h2><button type="button" onClick={onFermer} aria-label={T('Fermer')} className="scroll-rond">✕</button></div>
      <div className="scroll-contenu grid content-start gap-6">
        {recues.length > 0 && (
          <section><h3 className="mb-2 font-semibold">📬 Reçues de tes amis</h3><ul className="grid gap-2">
            {recues.map((r) => <li key={r.id} className="scroll-ligne"><button type="button" className="scroll-resultat" onClick={() => onOuvrir(r)}><b>{r.titre || T('Une carte de Scroll')}</b><span className="text-sm">{r.nom}{!r.lu && <span className="scroll-neuf">Nouveau</span>}</span></button><button type="button" className="scroll-rond" aria-label={T('Retirer')} onClick={() => onRetirer(r)}>✕</button></li>)}
          </ul></section>
        )}
        {likes.length > 0
          ? <ul className="grid gap-2">{likes.map((x) => <li key={x.ref} className="scroll-ligne"><button type="button" className="scroll-resultat" onClick={() => onOuvrir({ carte: x.ref })}><b>{x.titre}</b></button><button type="button" className="scroll-rond" aria-label={T('Retirer')} onClick={() => basculerLike(x)}>✕</button></li>)}</ul>
          : <p>Touche le cœur d’une carte pour la retrouver ici. Scroll te montrera un peu plus souvent les matières que tu aimes.</p>}
      </div>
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
    try { await envoyerCarte(a.device_id, carte.ref); setEtats((e) => ({ ...e, [a.device_id]: 'envoye' })) }
    catch (e) { setEtats((x) => ({ ...x, [a.device_id]: null })); setInfo(/^Trop d/.test(e?.message || '') ? T('Tu as envoyé beaucoup de cartes : patiente un peu.') : T('L’envoi n’a pas marché. Réessaie dans un instant.')) }
  }
  const copier = async () => { try { await navigator.clipboard.writeText(lien); setInfo(T('Lien copié')) } catch { setInfo(lien) } }
  const ailleurs = async () => { try { await navigator.share({ title: 'RévizSTMG', text: texte, url: lien }) } catch { /* annulé */ } }
  const liste = Array.isArray(amis) ? amis.filter((a) => !bloques.has(a.device_id)) : []
  return (
    <div className="scroll-voile" onClick={(e) => { if (e.target === e.currentTarget) onFermer() }}>
      <div ref={fenetre} className="scroll-feuille" role="dialog" aria-modal="true" aria-label={T('Envoyer cette carte')}>
        <div className="flex items-center gap-2"><h2 className="min-w-0 flex-1 font-display text-xl font-semibold">Envoyer cette carte</h2><button type="button" onClick={onFermer} aria-label={T('Fermer')} className="scroll-rond">✕</button></div>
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
            : <a className="btn-ghost" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${texte}\n${lien}`)}`}>WhatsApp</a>}
          <button type="button" className="btn-ghost" onClick={copier}>Copier le lien</button>
        </div>
        <p role="status" className="min-h-5 break-all text-sm font-semibold">{info}</p>
      </div>
    </div>
  )
}
