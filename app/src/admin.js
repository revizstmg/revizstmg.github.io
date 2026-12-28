// Menu administrateur : la base décide qui y a droit (fonction revizstmg_est_admin, table privée des administrateurs).
// Ce fichier ne fait que montrer ou cacher le lien : un autre compte, même en tapant l'adresse /#/admin, reçoit
// « accès refusé » et ne voit aucune donnée.
import { useEffect, useState } from 'react'
import { authFetch, getSession } from './auth.js'
import { SUPA_URL } from './supabase.js'

// Réponse de la base gardée un jour sur l'appareil, pour ce compte seulement.
const CLE = 'stmg_admin_v1'
const UN_JOUR = 86400000
const memoire = (session) => {
  try {
    const m = JSON.parse(localStorage.getItem(CLE) || 'null')
    return m && session?.token && m.id === session.user?.id ? m : null
  } catch { return null }
}
export const estAdminProbable = (session = getSession()) => memoire(session)?.oui === true

// { oui, erreur } : interroge la base, sauf si la réponse du jour est connue (`relire` force la question).
export async function verifierAdmin({ relire = false } = {}) {
  const session = getSession()
  if (!session?.token || !session.user?.id) return { oui: false }
  const connu = memoire(session)
  if (!relire && connu && Date.now() - connu.le < UN_JOUR) return { oui: connu.oui }
  const r = await appelAdmin('revizstmg_est_admin')
  if (!r.ok && !r.refuse) return { oui: false, erreur: true }
  const oui = r.data === true
  try { localStorage.setItem(CLE, JSON.stringify({ id: session.user.id, oui, le: Date.now() })) } catch { /* stockage plein */ }
  return { oui }
}

// Pour les menus : vrai si ce compte est administrateur.
export function useAdmin() {
  const [oui, setOui] = useState(() => estAdminProbable())
  useEffect(() => {
    let vivant = true
    const verifier = () => { setOui(estAdminProbable()); verifierAdmin().then((r) => { if (vivant && !r.erreur) setOui(r.oui) }) }
    verifier()
    window.addEventListener('stmg-session-change', verifier)
    return () => { vivant = false; window.removeEventListener('stmg-session-change', verifier) }
  }, [])
  return oui
}

// Appelle une fonction de lecture. Renvoie { ok, data } ou { ok:false, refuse:true } si le compte n'est pas administrateur.
export async function appelAdmin(fonction, args = {}) {
  try {
    const res = await authFetch(`${SUPA_URL}/rest/v1/rpc/${fonction}`, { method: 'POST', body: JSON.stringify(args) })
    if (res.status === 401 || res.status === 403) return { ok: false, refuse: true }
    const texte = await res.text()
    let corps = null
    try { corps = texte ? JSON.parse(texte) : null } catch { /* réponse non JSON */ }
    if (!res.ok) return { ok: false, refuse: corps?.code === '42501' || /acces_refuse/.test(texte), erreur: corps?.message || `Erreur ${res.status}` }
    return { ok: true, data: corps }
  } catch (e) {
    return { ok: false, erreur: e?.message || 'Réseau indisponible' }
  }
}

// Les pages comptées « 3 min 20 s », « 1 h 05 ».
export function duree(secondes) {
  const s = Math.round(Number(secondes) || 0)
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`
}

export const dateFr = (iso) => {
  if (!iso) return '—'
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}
