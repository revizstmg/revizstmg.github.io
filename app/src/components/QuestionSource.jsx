// Une seule fois par compte : « Comment as-tu entendu parler de nous ? » pour les comptes créés avant la question
// d'inscription. La réponse (ou « Non merci », gardé comme « non ») reste dans les métadonnées du compte.
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store.jsx'
import { useT } from '../i18n.js'
import { getSession, majMetadonnees } from '../auth.js'
import { useFenetreAutomatique } from '../fenetres.js'
import { useFenetreClavier } from './clavier.js'
import { SOURCES } from '../sources.js'

const cle = (id) => `stmg_source_${id}`
const dejaPosee = (id) => { try { return !!localStorage.getItem(cle(id)) } catch { return false } }

export default function QuestionSource() {
  const { state } = useStore()
  const t = useT()
  const id = state.account?.id
  const user = getSession()?.user
  const concerne = !!id && !!state.track && user?.id === id && !user.user_metadata?.source && !dejaPosee(id)
  const [ferme, setFerme] = useState(false)
  const [choix, setChoix] = useState('')
  const montree = useFenetreAutomatique('source', concerne && !ferme)
  const fenetre = useRef(null)
  const repondre = (valeur) => {
    setFerme(true)
    try { localStorage.setItem(cle(id), valeur) } catch { /* stockage indisponible */ }
    // Au mieux : hors ligne, la réponse reste seulement sur l'appareil et on ne redemande pas.
    majMetadonnees({ source: valeur }).catch(() => {})
  }
  useFenetreClavier(fenetre, () => repondre('non'), concerne && !ferme && montree)
  if (!concerne || ferme || !montree) return null
  return createPortal(
    <div className="no-print fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="q-source-titre">
      <div ref={fenetre} className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        <h2 id="q-source-titre" className="font-display text-xl font-bold">{t('heardTitle')}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t('heardWhy')}</p>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-labelledby="q-source-titre">
          {SOURCES.map(([s, ico]) => (
            <button key={s} type="button" aria-pressed={choix === s} onClick={() => setChoix(s)} className={`welcome-pill ${choix === s ? 'is-active' : ''}`}>{ico} {t('heard_' + s)}</button>
          ))}
        </div>
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn-ghost flex-1" onClick={() => repondre('non')}>{t('heardSkip')}</button>
          <button type="button" className="btn-primary flex-1" style={{ backgroundColor: 'var(--c-accent-fort)' }} disabled={!choix} onClick={() => repondre(choix)}>{t('heardSend')}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
