import { submitQuizResult } from './classroom.js'
import { getSession } from './auth.js'
const key = owner => `stmg_quiz_outbox_v1:${owner}`
const flights = new Map()
const notify = () => { if (typeof window !== 'undefined') window.dispatchEvent(new Event('stmg-quiz-outbox')) }
export function pendingQuizResults(owner) {
  if (!owner) return []
  try { const entries=JSON.parse(localStorage.getItem(key(owner)));return Array.isArray(entries)?entries.filter(e=>e && typeof e.id==='string' && typeof e.quizId==='string' && Number.isFinite(e.score) && Number.isFinite(e.total)):[] } catch { return [] }
}
export function queueQuizResult(owner, result) {
  if (!owner) throw new Error('Reconnecte-toi pour transmettre ton résultat.')
  const entry={finiLe:new Date().toISOString(),...result,id:globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`}
  const entries=pendingQuizResults(owner).filter(e=>e.quizId!==result.quizId)
  localStorage.setItem(key(owner),JSON.stringify([...entries,entry]));notify();return entry
}
// Refus définitif du serveur (QCM supprimé, élève sorti de la classe) : renvoyer ne changera rien.
const REFUS = new Set([403, 404, 409, 422])
// Vide la file, entrées ajoutées pendant l'envoi comprises. Un résultat refusé quitte la file sans bloquer les
// suivants ; un échec passager y reste. Renvoie les résultats refusés.
export function flushQuizResults(owner, send = submitQuizResult) {
  if (!owner) return Promise.resolve([])
  if (flights.has(owner)) return flights.get(owner)
  const flight=(async()=>{
    const essayes=new Set(),refuses=[];let echec=null
    const retirer=id=>{localStorage.setItem(key(owner),JSON.stringify(pendingQuizResults(owner).filter(e=>e.id!==id)));notify()}
    for(;;) {
      const entry=pendingQuizResults(owner).find(e=>!essayes.has(e.id))
      if(!entry) break
      essayes.add(entry.id)
      if (getSession()?.user?.id!==owner) throw new Error('La session a changé.')
      try { await send(entry) } catch(error) {
        if (getSession()?.user?.id!==owner) throw new Error('La session a changé.')
        if (REFUS.has(error?.status)) { refuses.push(entry); if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('stmg-quiz-refuse', { detail: entry })); retirer(entry.id) } else echec=error
        continue
      }
      if (getSession()?.user?.id!==owner) throw new Error('La session a changé.')
      retirer(entry.id)
    }
    if(echec) throw Object.assign(echec,{refuses})
    return refuses
  })().finally(()=>flights.delete(owner))
  flights.set(owner,flight);return flight
}
