import { useState } from 'react'

// Une ambiance par matière : une couleur sombre, unie comme partout sur le site (le texte blanc reste lisible) et un dessin au trait.
const grille = <path d="M0 80h400M0 160h400M0 240h400M0 320h400M0 400h400M0 480h400M0 560h400M0 640h400M0 720h400M80 0v800M160 0v800M240 0v800M320 0v800" strokeWidth="1" opacity=".6" />
const DESSINS = {
  courbes: <>{grille}<path d="M-10 690C90 680 120 560 190 590S300 420 420 210" strokeWidth="6" /><path d="M-10 730C110 720 190 660 260 670S350 580 420 560" strokeWidth="3" /></>,
  barres: <><path d="M30 800V610h50v190M110 800V520h50v280M190 800V570h50v230M270 800V410h50v390M350 800V300h50v500" strokeWidth="4" /><path d="M55 570 135 480 215 530 295 370 375 260" strokeWidth="6" /></>,
  reseau: <><path d="M200 150 90 300M200 150 310 300M90 300 40 450M90 300 150 450M310 300 250 450M310 300 360 450M150 450 200 620M250 450 200 620" strokeWidth="3" /><g strokeWidth="5"><circle cx="200" cy="150" r="34" /><circle cx="90" cy="300" r="26" /><circle cx="310" cy="300" r="26" /><circle cx="40" cy="450" r="18" /><circle cx="150" cy="450" r="18" /><circle cx="250" cy="450" r="18" /><circle cx="360" cy="450" r="18" /><circle cx="200" cy="620" r="30" /></g></>,
  balance: <path d="M200 150v480M110 640h180M60 240h280M60 240 15 400h90ZM340 240l-45 160h90ZM15 400c10 50 80 50 90 0M295 400c10 50 80 50 90 0" strokeWidth="6" strokeLinejoin="round" />,
  geometrie: <>{grille}<path d="M-10 560C90 200 180 200 230 420S340 700 420 330" strokeWidth="6" /><path d="M40 690h320M90 110v610" strokeWidth="4" /><circle cx="290" cy="190" r="70" strokeWidth="4" /></>,
  cercles: <g strokeWidth="4"><circle cx="270" cy="300" r="50" /><circle cx="270" cy="300" r="110" /><circle cx="270" cy="300" r="180" /><circle cx="270" cy="300" r="260" /><circle cx="270" cy="300" r="350" /></g>,
  globe: <g strokeWidth="4"><circle cx="230" cy="330" r="230" /><ellipse cx="230" cy="330" rx="90" ry="230" /><ellipse cx="230" cy="330" rx="170" ry="230" /><path d="M0 330h460M30 210h400M30 450h400" /></g>,
  lignes: <path d="M40 180h300M40 240h260M40 300h310M40 360h190M40 480h300M40 540h280M40 600h310M40 660h140" strokeWidth="6" strokeLinecap="round" />,
  bulles: <g strokeWidth="5" strokeLinejoin="round"><path d="M50 170h220v130H150l-50 50v-50H50ZM150 430h210v130h-50v50l-50-50H150Z" /><path d="M85 215h150M85 255h90M185 475h140M185 515h80" /></g>,
  ecrans: <g strokeWidth="5" strokeLinejoin="round"><path d="M50 180h300v200H50ZM150 440h100M200 380v60M80 540h100v90H80ZM220 540h100v90H220ZM130 540v-40h140v40M200 440v60" /><path d="M85 235h120M85 275h190M85 315h80" /></g>,
}
const AMBIANCES = {
  economie: ['#0d5c46', 'courbes'], 'gestion-finance': ['#6b4a0c', 'barres'], management: ['#7a3410', 'reseau'],
  droit: ['#7a1f31', 'balance'], maths: ['#1d3f8f', 'geometrie'], philosophie: ['#55308f', 'cercles'],
  'histoire-geo': ['#0f5870', 'globe'], francais: ['#7d2552', 'lignes'], langues: ['#28497c', 'bulles'],
  mercatique: ['#8a2149', 'bulles'], 'rh-communication': ['#235e5a', 'bulles'], sig: ['#2f3f8c', 'ecrans'], sgn: ['#4a4f12', 'ecrans'],
}
const ambiance = (sid) => AMBIANCES[String(sid || '').replace(/^p1-/, '')] || ['#26344d', 'cercles']

// Le décor de la carte qu'on lit ; celui d'avant reste dessous le temps du fondu.
export default function ScrollDecor({ sid }) {
  const [couches, setCouches] = useState([sid])
  if (couches.at(-1) !== sid) setCouches((l) => [...l.filter((x) => x !== sid), sid].slice(-2))
  return <div className="scroll-decor" aria-hidden>{couches.map((s) => {
    const [fond, dessin] = ambiance(s)
    return <div key={s || 'vide'} style={{ background: fond }}><svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff">{DESSINS[dessin]}</svg></div>
  })}</div>
}
