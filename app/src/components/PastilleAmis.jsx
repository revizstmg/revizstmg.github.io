import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store.jsx'
import { useT } from '../i18n.js'
import { aTraiter } from '../friends.js'
import { getSession, isSignedIn } from '../auth.js'

// Nombre de demandes d'ami et de défis qui attendent une réponse. Lu au plus une fois par minute et par compte.
if (typeof window !== 'undefined') window.addEventListener('stmg-amis', () => { lu = { ...lu, quand: 0 } })
let lu = { compte: null, quand: 0, n: 0 }
export default function PastilleAmis({ carte = false }) {
  const { state } = useStore()
  const t = useT()
  const compte = state.account?.id
  const bloques = (state.amisBloques || []).map((x) => x.id).join(',')
  const [n, setN] = useState(lu.compte === compte ? lu.n : 0)
  useEffect(() => {
    if (!compte) { setN(0); return undefined }
    let vivant = true
    const lire = () => {
      if (document.visibilityState === 'hidden' || navigator.onLine === false || !isSignedIn() || getSession()?.user?.id !== compte) return
      if (lu.compte === compte && Date.now() - lu.quand < 60000) { setN(lu.n); return }
      aTraiter(bloques.split(',')).then((total) => { lu = { compte, quand: Date.now(), n: total }; if (vivant) setN(total) }).catch(() => {})
    }
    lire()
    document.addEventListener('visibilitychange', lire)
    window.addEventListener('stmg-amis', lire)
    return () => { vivant = false; window.removeEventListener('stmg-amis', lire); document.removeEventListener('visibilitychange', lire) }
  }, [compte, bloques])
  if (!n) return null
  if (carte) return <Link to="/amis" className="card flex items-center justify-between gap-3 p-4 font-semibold"><span><span aria-hidden>🤝 </span>{t('friends')} : {n} {t('amisATraiter')}</span><span aria-hidden className="rtl:-scale-x-100">→</span></Link>
  return <span className="ms-1.5 inline-grid min-w-5 place-items-center rounded-full bg-rose-700 px-1.5 text-[11px] font-bold leading-5 text-white">{n}<span className="sr-only"> {t('amisATraiter')}</span></span>
}
