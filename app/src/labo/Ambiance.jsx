import { useId } from 'react'
// Décor du Labo (purement visuel, caché des lecteurs d'écran) : la paillasse du bandeau, et les confettis des grands moments.
// Les animations ne tournent que si l'élève n'a pas demandé de mouvement réduit (voir labo.css).
// Décor des bandeaux, propre à l'univers : vagues et rose des vents, bulles et fiole, lignes de copie, étoiles et planète, trophée.
export function Paillasse({ couleur, univers = 'carte' }) {
  if (univers === 'sobre') return null
  const style = couleur ? { '--labo-teinte': couleur } : undefined
  return (
    <span className="labo-deco" aria-hidden style={style}>
      {univers === 'carte' && (
        <>
          <svg className="labo-rose" viewBox="0 0 80 80" width="84" height="84" focusable="false">
            <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="40" cy="40" r="26" fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="2 3" />
            <path d="M40 2l6 34 -6 6 -6 -6z M40 78l-6 -34 6 -6 6 6z M2 40l34 -6 6 6 -6 6z M78 40l-34 6 -6 -6 6 -6z" fill="currentColor" opacity=".8" />
            <path d="M40 2l6 34h-12z" fill="#ffd75e" />
          </svg>
          <svg className="labo-vagues" viewBox="0 0 400 24" preserveAspectRatio="none" focusable="false"><path d="M0 12c25 0 25-8 50-8s25 8 50 8 25-8 50-8 25 8 50 8 25-8 50-8 25 8 50 8 25-8 50-8 25 8 50 8V24H0z" fill="currentColor" /></svg>
        </>
      )}
      {univers === 'chimie' && (
        <>
          {[[12, 7, 0, 7], [28, 11, 2.2, 9], [47, 6, 4.1, 6.5], [63, 9, 1.3, 8], [78, 5, 3.4, 7.5], [90, 10, 5.2, 9.5]].map(([x, g, d, t], i) => <i key={i} className="labo-bulle" style={{ '--g': `${g}px`, left: `${x}%`, animationDelay: `${d}s`, animationDuration: `${t}s` }} />)}
          <svg className="labo-fiole" viewBox="0 0 64 80" width="64" height="80" focusable="false"><path d="M24 4h16v4h-3v18l17 36a8 8 0 0 1-7.2 11.5H17.2A8 8 0 0 1 10 62l17-36V8h-3z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /><path d="M18 54h28l7.5 16a5 5 0 0 1-4.5 7H15a5 5 0 0 1-4.5-7z" fill="currentColor" opacity=".35" /></svg>
        </>
      )}
      {univers === 'examen' && (
        <>
          <span className="labo-copie-marge" />
          <span className="labo-tampon">Sujet</span>
        </>
      )}
      {univers === 'observatoire' && (
        <>
          {[[8, 20, 3], [22, 62, 2], [40, 14, 3.4], [58, 70, 2.4], [70, 28, 2], [86, 56, 3], [94, 16, 2.4]].map(([x, y, d], i) => <i key={i} className="labo-etoile-deco" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d * 0.4}s` }} />)}
          <svg className="labo-lune" viewBox="0 0 64 64" width="70" height="70" focusable="false"><circle cx="32" cy="32" r="22" fill="#f5e9b8" opacity=".9" /><circle cx="40" cy="28" r="20" fill="var(--u-hero, #0b1030)" /></svg>
        </>
      )}
      {univers === 'quete' && (
        <>
          {[[10, 24], [30, 66], [52, 18], [72, 60], [90, 30]].map(([x, y], i) => <i key={i} className="labo-etincelle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.5}s` }}>✦</i>)}
          <span className="labo-trophee">🏆</span>
        </>
      )}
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


// Visuels d'une matière sur l'accueil, un par univers (décor : l'état est écrit dans le texte de la carte). Tous portent .labo-ile-art.
const idc = (c, u) => `${String(c || 'x').replace(/[^a-z0-9]/gi, '')}${String(u).replace(/[^a-z0-9]/gi, '')}`
export function Flacon({ pct, couleur, maitrise }) {
  const u = useId()
  const h = 6 + (Math.max(0, Math.min(100, pct)) / 100) * 46
  return (
    <svg className="labo-ile-art labo-flacon" viewBox="0 0 70 96" width="70" height="96" aria-hidden focusable="false">
      <defs><clipPath id={`fl-${idc(couleur, u)}`}><path d="M26 6h18v14l16 44a10 10 0 0 1-9.4 13.4H19.4A10 10 0 0 1 10 64l16-44z" /></clipPath></defs>
      <g clipPath={`url(#fl-${idc(couleur, u)})`}>
        <rect x="0" y={78 - h} width="70" height={h + 20} fill={couleur || '#2f7d9a'} opacity=".85" className="labo-liquide" />
        {pct > 0 && [[26, 70, 2.4], [40, 62, 1.8], [34, 56, 1.4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".7" className="labo-bullef" style={{ animationDelay: `${i * 0.7}s` }} />)}
      </g>
      <path d="M26 6h18v14l16 44a10 10 0 0 1-9.4 13.4H19.4A10 10 0 0 1 10 64l16-44z" fill="#ffffff22" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="24" y="1" width="22" height="7" rx="2" fill={maitrise ? '#2f7d4a' : '#b08d57'} />
    </svg>
  )
}

export function Dossier({ pct, couleur, maitrise }) {
  const note = Math.round((Math.max(0, Math.min(100, pct)) / 100) * 20)
  return (
    <svg className="labo-ile-art labo-dossier" viewBox="0 0 120 90" width="120" height="90" aria-hidden focusable="false">
      <path d="M8 20h34l8 -10h20l6 10h36a4 4 0 0 1 4 4v58a4 4 0 0 1 -4 4H12a4 4 0 0 1 -4 -4z" fill={couleur || '#4f6b95'} opacity=".28" stroke="currentColor" strokeWidth="2" />
      <rect x="18" y="28" width="84" height="52" rx="2" fill="#fff" stroke="currentColor" strokeWidth="1.5" />
      {[38, 46, 54, 62].map((y) => <line key={y} x1="24" x2="96" y1={y} y2={y} stroke="currentColor" strokeOpacity=".25" />)}
      <text x="60" y="76" textAnchor="middle" fontSize="13" fontWeight="800" fill="currentColor">{note}/20</text>
      {maitrise && <g transform="rotate(-14 84 40)"><rect x="58" y="30" width="48" height="18" rx="3" fill="none" stroke="#b91c1c" strokeWidth="2" /><text x="82" y="43" textAnchor="middle" fontSize="10" fontWeight="900" fill="#b91c1c">REÇU</text></g>}
    </svg>
  )
}

export function Planete({ pct, couleur, maitrise }) {
  const u = useId()
  const c = couleur || '#6f8dff'
  return (
    <svg className="labo-ile-art labo-planete" viewBox="0 0 120 90" width="120" height="90" aria-hidden focusable="false" style={{ '--niveau': Math.max(0, Math.min(100, pct)) / 100 }}>
      <defs><radialGradient id={`pl-${idc(c, u)}`} cx="35%" cy="30%"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset=".35" stopColor={c} /><stop offset="1" stopColor="#0b1030" /></radialGradient></defs>
      <ellipse cx="60" cy="48" rx="52" ry="12" fill="none" stroke="#f5e9b8" strokeOpacity=".55" strokeWidth="2" transform="rotate(-14 60 48)" />
      <circle cx="60" cy="45" r="29" fill={`url(#pl-${idc(c, u)})`} className="labo-planete-corps" />
      <circle cx="50" cy="38" r="4" fill="#0b1030" opacity=".25" /><circle cx="70" cy="54" r="5.5" fill="#0b1030" opacity=".22" />
      <path d="M8 49c30 -10 74 -10 104 -2" fill="none" stroke="#f5e9b8" strokeOpacity=".7" strokeWidth="2" transform="rotate(-14 60 48)" clipPath="inset(0 0 50% 0)" />
      {maitrise && <text x="96" y="22" fontSize="18" fill="#ffd75e">★</text>}
    </svg>
  )
}

export function Niveau({ rang, pct, couleur, maitrise }) {
  return (
    <svg className="labo-ile-art labo-niveau-noeud" viewBox="0 0 90 90" width="90" height="90" aria-hidden focusable="false">
      <circle cx="45" cy="48" r="36" fill="#0006" />
      <circle cx="45" cy="44" r="36" fill={couleur || '#3b82f6'} stroke="#fff" strokeWidth="4" strokeOpacity={pct > 0 ? 1 : 0.5} />
      <circle cx="45" cy="44" r="29" fill="#fff" opacity=".18" />
      <text x="45" y="56" textAnchor="middle" fontSize="32" fontWeight="900" fill="#fff" stroke="#0006" strokeWidth="1">{rang}</text>
      {maitrise && <text x="45" y="12" textAnchor="middle" fontSize="20">👑</text>}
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

// Horizon en bas des pages de chapitre, propre à l'univers (décor, rien à lire).
export function Horizon({ univers = 'carte' }) {
  if (univers === 'sobre') return null
  return (
    <div className="labo-horizon" data-horizon={univers} aria-hidden>
      <svg viewBox="0 0 400 90" preserveAspectRatio="xMidYMax slice" focusable="false">
        {univers === 'carte' && (
          <>
            <g className="labo-horizon-iles"><path d="M20 70q20-26 46-8t30 8z" /><path d="M250 70q22-34 52-10t42 10z" /><path d="M330 70q10-14 30-6t24 6z" /></g>
            <g className="labo-horizon-bateau"><path d="M150 62h34l-6 8h-22z" /><path d="M167 62V36l16 22z" /><path d="M165 60V40l-14 20z" /></g>
            <path className="labo-horizon-mer1" d="M0 70c25 0 25-6 50-6s25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6V90H0z" />
            <path className="labo-horizon-mer2" d="M0 78c25 0 25-6 50-6s25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6 25-6 50-6 25 6 50 6V90H0z" />
          </>
        )}
        {univers === 'chimie' && (
          <>
            <rect className="labo-horizon-mer2" x="0" y="74" width="400" height="16" />
            {[[40, '#4fb3ff'], [100, '#7ff0b0'], [160, '#ffd75e'], [240, '#ff8fa3'], [300, '#b69cff'], [360, '#4fb3ff']].map(([x, c], i) => (
              <g key={i}><path d={`M${x - 6} 74V54l-10 -22h32l-10 22v20z`} fill="none" stroke="currentColor" strokeWidth="2" className="labo-horizon-iles" /><path d={`M${x - 14} 60h28v14h-28z`} fill={c} opacity=".7" /></g>
            ))}
          </>
        )}
        {univers === 'examen' && (
          <>
            {[24, 38, 52, 66, 80].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} className="labo-horizon-mer1" strokeWidth="1.2" stroke="currentColor" />)}
            <line x1="46" x2="46" y1="0" y2="90" stroke="#c0392b" strokeWidth="1.5" opacity=".6" />
            <g className="labo-horizon-bateau"><rect x="300" y="48" width="70" height="8" rx="2" /><path d="M370 48l14 4 -14 4z" /></g>
          </>
        )}
        {univers === 'observatoire' && (
          <>
            {[[30, 20], [90, 50], [150, 14], [220, 36], [290, 18], [350, 54], [380, 24]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 1.6 : 2.4} fill="currentColor" className="labo-horizon-iles" />)}
            <path className="labo-horizon-mer2" d="M0 90V70q60-24 130-6t140 -2 130 8V90z" />
            <g className="labo-horizon-bateau"><path d="M300 70l24 -26 4 4 -22 24z" /><circle cx="332" cy="42" r="4" /><path d="M296 70h22v6h-22z" /></g>
          </>
        )}
        {univers === 'quete' && (
          <>
            <path className="labo-horizon-mer1" d="M0 70q50-34 100-6t100 -4 100 4 100 -2V90H0z" />
            <path className="labo-horizon-mer2" d="M0 80q60-22 120 -4t120 0 160-4V90H0z" />
            <g className="labo-horizon-bateau"><path d="M300 74V44h8v6h8v-6h8v6h8v-6h8v30z" /><path d="M312 74v-10h12v10z" fill="var(--c-card, #fff)" /><path d="M318 44V30" stroke="currentColor" strokeWidth="2" /><path d="M318 30l12 4-12 5z" fill="#ffd75e" /></g>
          </>
        )}
      </svg>
    </div>
  )
}
