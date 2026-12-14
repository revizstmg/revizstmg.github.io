// Décor du Labo (purement visuel, caché des lecteurs d'écran) : la paillasse du bandeau, et les confettis des grands moments.
// Les animations ne tournent que si l'élève n'a pas demandé de mouvement réduit (voir labo.css).
// Décor marin des bandeaux : vagues qui glissent et rose des vents (la carte d'exploration du Labo).
export function Paillasse({ couleur }) {
  return (
    <span className="labo-deco" aria-hidden style={couleur ? { '--labo-teinte': couleur } : undefined}>
      <svg className="labo-rose" viewBox="0 0 80 80" width="84" height="84" focusable="false">
        <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="40" cy="40" r="26" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 3" />
        <path d="M40 2l6 34 -6 6 -6 -6z M40 78l-6 -34 6 -6 6 6z M2 40l34 -6 6 6 -6 6z M78 40l-34 6 -6 -6 6 -6z" fill="currentColor" opacity=".8" />
        <path d="M40 2l6 34h-12z" fill="#ffd75e" />
      </svg>
      <svg className="labo-vagues" viewBox="0 0 400 24" preserveAspectRatio="none" focusable="false">
        <path d="M0 12c25 0 25-8 50-8s25 8 50 8 25-8 50-8 25 8 50 8 25-8 50-8 25 8 50 8 25-8 50-8 25 8 50 8V24H0z" fill="currentColor" />
      </svg>
    </span>
  )
}

// Île d'une matière sur la carte : terre, arbres qui poussent avec la maîtrise, phare et drapeau quand tout est maîtrisé,
// brume qui se lève (la brume est un calque CSS, voir .labo-brume). Pur décor : l'état est écrit dans le texte de la carte.
const FORMES = [
  'M14 52C6 40 12 22 30 16c14-5 24 2 40 0 16-2 30 8 32 24 2 16-10 30-30 32-18 2-26-6-44-4-12 1-20-4-14-16z',
  'M10 46c-2-16 10-30 28-32 16-2 22 6 40 4 18-2 32 10 30 26-2 18-16 28-36 28-16 0-24-8-36-8-12 0-24-6-26-18z',
  'M16 56C4 44 8 24 26 18c16-6 30 4 46-2 16-6 34 6 32 24-2 18-14 30-34 30-16 0-20-6-36-4-10 1-14-6-18-10z',
]
const ARBRES = [[34, 40], [58, 34], [76, 46], [46, 54], [88, 38], [66, 58], [28, 52]]
export function Ile({ pct, forme = 0, maitrise }) {
  const arbres = pct >= 85 ? 7 : pct >= 60 ? 5 : pct >= 35 ? 3 : pct >= 12 ? 1 : 0
  return (
    <svg className="labo-ile-art" viewBox="0 0 120 90" width="120" height="90" aria-hidden focusable="false" style={{ '--niveau': Math.max(0, Math.min(100, pct)) / 100 }}>
      <path className="labo-ile-ecume" d={FORMES[forme % 3]} transform="translate(-2 -1) scale(1.03)" />
      <path className="labo-ile-sable" d={FORMES[forme % 3]} />
      <path className="labo-ile-herbe" d={FORMES[forme % 3]} transform="translate(12 9) scale(.86)" />
      {ARBRES.slice(0, arbres).map(([x, y], i) => (
        <g key={i} className="labo-arbre"><rect x={x - 1} y={y} width="2.4" height="6" fill="#6b4a2b" /><circle cx={x} cy={y - 2} r="6" fill="#2f7d4a" /><circle cx={x - 2} cy={y - 4} r="3" fill="#4aa163" /></g>
      ))}
      {maitrise && (
        <g className="labo-phare">
          <path d="M82 20l4-14h6l4 14z" fill="#f4efe6" stroke="#8a5a14" strokeWidth="1" /><rect x="84" y="10" width="10" height="3" fill="#c0392b" /><circle cx="89" cy="4" r="3.2" fill="#ffd75e" />
          <path d="M24 30V12" stroke="#6b4a2b" strokeWidth="1.6" /><path d="M24 12l14 4-14 5z" fill="#c0392b" />
        </g>
      )}
    </svg>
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

// Horizon en bas des pages de chapitre : mer, îlots et bateau (décor, rien à lire).
export function Horizon() {
  return (
    <div className="labo-horizon" aria-hidden>
      <svg viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice" focusable="false">
        <g className="labo-horizon-iles"><path d="M20 70q20-26 46-8t30 8z" /><path d="M250 70q22-34 52-10t42 10z" /><path d="M330 70q10-14 30-6t24 6z" /></g>
        <g className="labo-horizon-bateau"><path d="M150 62h34l-6 8h-22z" /><path d="M167 62V36l16 22z" /><path d="M165 60V40l-14 20z" /></g>
        <path className="labo-horizon-mer1" d="M0 70c25 0 25-6 50-6s25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6V90H0z" />
        <path className="labo-horizon-mer2" d="M0 78c25 0 25-6 50-6s25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6V90H0z" />
      </svg>
    </div>
  )
}
