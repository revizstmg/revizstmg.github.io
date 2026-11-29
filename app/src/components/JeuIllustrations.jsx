// Illustrations dessinées en SVG (aucune image à charger) : les personnages du jeu et la boutique qui grandit.
// Décoratives : aria-hidden, le texte à côté dit déjà tout.

const LOOKS = {
  lea: { peau: '#f2c9a5', cheveux: '#3b2314', coupe: 'long', haut: '#0f766e', accessoire: 'etoile' },
  karim: { peau: '#c68e5f', cheveux: '#1f1a17', coupe: 'court', haut: '#1d4ed8', accessoire: 'lunettes', cravate: '#facc15' },
  mehdi: { peau: '#b97b50', cheveux: '#2b1b12', coupe: 'court', haut: '#b45309', accessoire: 'casquette' },
  ines: { peau: '#8d5a3b', cheveux: '#14100e', coupe: 'chignon', haut: '#be123c', accessoire: 'casque' },
  samir: { peau: '#d9a06f', cheveux: '#2a1c14', coupe: 'court', haut: '#0369a1', accessoire: 'graphique' },
  nadia: { peau: '#e1b08a', cheveux: '#5b2a86', coupe: 'carre', haut: '#6d28d9', accessoire: 'bouclier' },
  paul: { peau: '#f0c4a0', cheveux: '#8a5a2b', coupe: 'court', haut: '#047857', accessoire: 'loupe' },
  roux: { peau: '#f3d2b4', cheveux: '#c2410c', coupe: 'carre', haut: '#7c3aed', accessoire: 'collier' },
  zoe: { peau: '#a56a45', cheveux: '#1c1410', coupe: 'long', haut: '#c2410c', accessoire: 'equerre' },
  yanis: { peau: '#e3b48e', cheveux: '#22262e', coupe: 'court', haut: '#334155', accessoire: 'casque-audio' },
}

function Cheveux({ coupe, c }) {
  if (coupe === 'long') return <><path d="M20 38 C18 14 62 14 60 38 L60 60 L54 60 L54 36 L26 36 L26 60 L20 60Z" fill={c} /></>
  if (coupe === 'carre') return <path d="M19 40 C16 12 64 12 61 40 L61 52 L54 52 L54 34 L26 34 L26 52 L19 52Z" fill={c} />
  if (coupe === 'chignon') return <><circle cx="40" cy="12" r="7" fill={c} /><path d="M22 36 C22 16 58 16 58 36 L52 32 L28 32Z" fill={c} /></>
  return <path d="M22 36 C20 14 60 14 58 36 L54 30 L26 30Z" fill={c} />
}

function Accessoire({ type, haut }) {
  switch (type) {
    case 'lunettes': return <g fill="none" stroke="#111827" strokeWidth="1.6"><circle cx="32" cy="38" r="5" /><circle cx="48" cy="38" r="5" /><path d="M37 38h6" /></g>
    case 'casquette': return <path d="M20 31 C22 14 58 14 60 31 L72 33 L60 35 L20 35Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
    case 'casque': return <path d="M20 32 C22 12 58 12 60 32Z M18 32h44" fill="#facc15" stroke="#854d0e" strokeWidth="1.4" />
    case 'casque-audio': return <g fill="none" stroke="#0f172a" strokeWidth="2.4"><path d="M20 40 C16 12 64 12 60 40" /><rect x="16" y="38" width="7" height="10" rx="3" fill="#0f172a" /><rect x="57" y="38" width="7" height="10" rx="3" fill="#0f172a" /></g>
    case 'etoile': return <path d="M40 66l2 4 4 .5-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.5z" fill="#fde047" />
    case 'graphique': return <g transform="translate(46 62)"><rect width="22" height="18" rx="3" fill="#fff" stroke="#0c4a6e" /><path d="M3 14l5-6 4 3 7-8" fill="none" stroke="#0284c7" strokeWidth="2" /></g>
    case 'bouclier': return <path transform="translate(50 60)" d="M9 0l9 3v8c0 6-4 9-9 11C4 20 0 17 0 11V3z" fill="#ddd6fe" stroke="#4c1d95" strokeWidth="1.4" />
    case 'loupe': return <g transform="translate(48 62)" fill="none" stroke="#065f46" strokeWidth="2.4"><circle cx="8" cy="8" r="6" fill="#d1fae5" /><path d="M13 13l8 8" /></g>
    case 'collier': return <g fill="#fde68a"><circle cx="34" cy="62" r="2" /><circle cx="40" cy="64" r="2" /><circle cx="46" cy="62" r="2" /></g>
    case 'equerre': return <path transform="translate(46 60)" d="M0 0h6v16h16v6H0z" fill="#fed7aa" stroke="#7c2d12" strokeWidth="1.2" />
    default: return <path d={`M32 ${haut ? 64 : 64}h16`} stroke="none" />
  }
}

export function AvatarSvg({ id, taille = 56 }) {
  const l = LOOKS[id] || LOOKS.lea
  return (
    <svg viewBox="0 0 80 80" width={taille} height={taille} aria-hidden="true" focusable="false" className="jm-avatar-svg">
      <circle cx="40" cy="40" r="40" fill={l.haut} opacity=".18" />
      <path d="M12 80 C12 60 26 56 40 56 C54 56 68 60 68 80Z" fill={l.haut} />
      {l.cravate && <path d="M37 58h6l2 14-5 4-5-4z" fill={l.cravate} />}
      <rect x="35" y="48" width="10" height="9" rx="3" fill={l.peau} />
      <ellipse cx="40" cy="36" rx="17" ry="19" fill={l.peau} />
      <Cheveux coupe={l.coupe} c={l.cheveux} />
      <circle cx="33" cy="38" r="2" fill="#111827" /><circle cx="47" cy="38" r="2" fill="#111827" />
      <path d="M34 46 Q40 51 46 46" fill="none" stroke="#7f1d1d" strokeWidth="1.8" strokeLinecap="round" />
      <Accessoire type={l.accessoire} haut={l.haut} />
    </svg>
  )
}

// La boutique grandit avec les niveaux : stand, boutique, boutique en ville, enseigne, chaîne.
export function BoutiqueSvg({ niveau = 0, largeur = 140, emoji }) {
  const n = Math.max(0, Math.min(4, niveau))
  return (
    <svg viewBox="0 0 160 100" width={largeur} role="img" aria-label={`Illustration : ${['un stand de marché', 'une petite boutique', 'une boutique en ville', 'une enseigne régionale', 'une chaîne nationale'][n]}`} className="jm-boutique-svg">
      <rect x="0" y="86" width="160" height="14" fill="#94a3b8" />
      <rect x="0" y="92" width="160" height="8" fill="#64748b" />
      {n === 0 && (
        <g>
          <path d="M30 40 L130 40 L120 22 L40 22Z" fill="#ef4444" /><path d="M30 40h100" stroke="#fff" strokeWidth="3" strokeDasharray="10 10" />
          <rect x="38" y="40" width="4" height="46" fill="#78350f" /><rect x="118" y="40" width="4" height="46" fill="#78350f" />
          <rect x="34" y="62" width="92" height="24" rx="3" fill="#fde68a" stroke="#92400e" strokeWidth="2" />
          <text x="80" y="78" textAnchor="middle" fontSize="14">{emoji || '🍱'}</text>
        </g>
      )}
      {n === 1 && (
        <g>
          <rect x="35" y="36" width="90" height="50" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
          <path d="M30 36 L130 36 L124 22 L36 22Z" fill="#0f766e" />
          <rect x="46" y="50" width="30" height="24" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2" /><rect x="88" y="50" width="22" height="36" fill="#92400e" />
        </g>
      )}
      {n === 2 && (
        <g>
          <rect x="22" y="26" width="116" height="60" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
          <rect x="22" y="26" width="116" height="12" fill="#0f766e" />
          <rect x="32" y="48" width="30" height="24" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2" /><rect x="98" y="48" width="30" height="24" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="2" /><rect x="70" y="50" width="20" height="36" fill="#92400e" />
          <path d="M22 40l116 0" stroke="#fff" strokeWidth="2" strokeDasharray="6 4" />
        </g>
      )}
      {n === 3 && (
        <g>
          <rect x="12" y="30" width="70" height="56" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="2" /><rect x="86" y="18" width="62" height="68" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
          <rect x="86" y="18" width="62" height="12" fill="#0f766e" />
          {[0, 1, 2].map((k) => <rect key={k} x={20 + k * 20} y="42" width="14" height="14" fill="#7dd3fc" />)}
          {[0, 1].map((k) => <rect key={k} x={94 + k * 28} y="38" width="18" height="18" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="1.5" />)}
          <rect x="108" y="62" width="18" height="24" fill="#92400e" />
          <circle cx="116" cy="10" r="6" fill="#facc15" />
        </g>
      )}
      {n === 4 && (
        <g>
          <rect x="6" y="40" width="40" height="46" fill="#cbd5e1" stroke="#334155" strokeWidth="2" /><rect x="54" y="10" width="52" height="76" fill="#0f766e" stroke="#042f2e" strokeWidth="2" /><rect x="114" y="32" width="40" height="54" fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={60 + c * 15} y={18 + r * 13} width="9" height="8" fill="#fde68a" />))}
          {[0, 1, 2].map((r) => <rect key={`a${r}`} x="14" y={48 + r * 12} width="24" height="7" fill="#e2e8f0" />)}
          {[0, 1, 2].map((r) => <rect key={`b${r}`} x="122" y={40 + r * 14} width="24" height="8" fill="#e2e8f0" />)}
          <path d="M58 6l24-5 24 5" stroke="#facc15" strokeWidth="3" fill="none" />
        </g>
      )}
    </svg>
  )
}

// Courbe de la caisse au fil des missions.
export function CourbeCaisse({ points, largeur = 280, hauteur = 90 }) {
  if (!points || points.length < 2) return null
  const max = Math.max(...points), min = Math.min(...points)
  const dx = largeur / (points.length - 1)
  const y = (v) => hauteur - 8 - ((v - min) / Math.max(1, max - min)) * (hauteur - 20)
  const d = points.map((v, i) => `${i ? 'L' : 'M'}${(i * dx).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`-6 0 ${largeur + 12} ${hauteur}`} width="100%" role="img" aria-label={`Courbe de ta caisse : de ${min.toLocaleString('fr-FR')} € à ${max.toLocaleString('fr-FR')} €`} className="jm-courbe">
      <path d={`${d} L${largeur} ${hauteur} L0 ${hauteur}Z`} fill="currentColor" opacity=".12" />
      <path d={d} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((v, i) => <circle key={i} cx={i * dx} cy={y(v)} r="3.5" fill="currentColor" />)}
    </svg>
  )
}
