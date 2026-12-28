// AbortSignal.any manque avant iOS 17.4, AbortSignal.timeout avant iOS 16 : on les refait avec un contrôleur.
export function unSignal(signaux, delai = 0) {
  const liste = signaux.filter(Boolean)
  const c = new AbortController()
  const arreter = (raison) => { if (!c.signal.aborted) c.abort(raison) }
  for (const s of liste) {
    if (s.aborted) { arreter(s.reason); break }
    s.addEventListener('abort', () => arreter(s.reason), { once: true })
  }
  if (delai) setTimeout(() => arreter(new DOMException('Délai dépassé', 'TimeoutError')), delai)
  return c.signal
}
