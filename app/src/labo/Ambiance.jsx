// Décor du Labo (purement visuel, caché des lecteurs d'écran) : la paillasse du bandeau, et les confettis des grands moments.
// Les animations ne tournent que si l'élève n'a pas demandé de mouvement réduit (voir labo.css).
const BULLES = [
  { g: 7, x: 12, d: 0, t: 7 }, { g: 11, x: 28, d: 2.2, t: 9 }, { g: 6, x: 47, d: 4.1, t: 6.5 },
  { g: 9, x: 63, d: 1.3, t: 8 }, { g: 5, x: 78, d: 3.4, t: 7.5 }, { g: 10, x: 90, d: 5.2, t: 9.5 },
]

export function Paillasse({ couleur }) {
  return (
    <span className="labo-deco" aria-hidden style={couleur ? { '--labo-teinte': couleur } : undefined}>
      {BULLES.map((b, i) => <i key={i} className="labo-bulle" style={{ '--g': `${b.g}px`, left: `${b.x}%`, animationDelay: `${b.d}s`, animationDuration: `${b.t}s` }} />)}
      <svg className="labo-fiole" viewBox="0 0 64 80" width="64" height="80" focusable="false">
        <path d="M24 4h16v4h-3v18l17 36a8 8 0 0 1-7.2 11.5H17.2A8 8 0 0 1 10 62l17-36V8h-3z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M18 54h28l7.5 16a5 5 0 0 1-4.5 7H15a5 5 0 0 1-4.5-7z" fill="currentColor" opacity=".35" />
        <circle cx="30" cy="62" r="2.5" fill="currentColor" /><circle cx="39" cy="67" r="1.8" fill="currentColor" />
      </svg>
    </span>
  )
}

const COULEURS = ['#ffd75e', '#7ff0b0', '#8ec5ff', '#ffb3b6', '#ffffff']
export function Confettis() {
  return (
    <span className="labo-confettis" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ '--a': `${(i / 18) * 360}deg`, '--r': `${40 + (i % 4) * 14}px`, background: COULEURS[i % COULEURS.length], animationDelay: `${(i % 3) * 30}ms` }} />
      ))}
    </span>
  )
}

// Médaillon de grade : anneau d'XP vers le prochain titre, numéro du grade au centre (décor : le texte du grade est juste à côté).
export function Medaillon({ pct, rang }) {
  const r = 26; const c = 2 * Math.PI * r
  return (
    <svg className="labo-medaillon" viewBox="0 0 64 64" width="64" height="64" aria-hidden focusable="false">
      <circle cx="32" cy="32" r={r} fill="#ffffff14" stroke="#ffffff30" strokeWidth="5" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="#ffd75e" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${(c * Math.max(2, Math.min(100, pct))) / 100} ${c}`} transform="rotate(-90 32 32)" />
      <text x="32" y="39" textAnchor="middle" fontSize="20" fontWeight="800" fill="#ffffff">{rang}</text>
    </svg>
  )
}
