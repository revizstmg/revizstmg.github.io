import { useId, useMemo, useState } from 'react'

// « Labos » de maths : de petites maquettes à manipuler (curseurs, boutons) à la place d'un cours qu'on lit.
// Chaque labo est référencé dans un cours par un bloc { t: 'lab', name, params? } et se charge à la demande.
// Tout est calculé ici (aucune bibliothèque) ; le texte est en français (cours de maths) : lang="fr" data-no-translate.

const f = (n, d = 2) => (Number.isFinite(n) ? n.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 }).replace(/-/g, '−') : '—')
const pct = (n, d = 1) => `${n > 0 ? '+' : ''}${f(n, d)} %`

function Boite({ titre, children, consigne }) {
  return (
    <section lang="fr" data-no-translate data-lab className="lab no-print rounded-2xl border-2 border-sky-400 bg-sky-50 p-4 text-slate-800 dark:border-sky-500 dark:bg-slate-900 dark:text-slate-100">
      <p className="text-xs font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300">🎛️ {titre}</p>
      {consigne && <p className="mt-1 text-sm font-medium">{consigne}</p>}
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  )
}

function Curseur({ label, value, set, min, max, step = 1, unit = '', fmt = (v) => f(v, 2) }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm font-semibold">
        <span>{label}</span><output htmlFor={id} className="tabular-nums text-base">{fmt(value)}{unit}</output>
      </label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="mt-1 h-8 w-full accent-sky-700" />
    </div>
  )
}

function Bouton({ children, onClick, actif }) {
  return <button type="button" onClick={onClick} aria-pressed={actif} className={`rounded-xl border-2 px-3 py-2 text-sm font-semibold ${actif ? 'border-sky-700 bg-sky-700 text-white' : 'border-sky-300 bg-white text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100'}`}>{children}</button>
}

function Verdict({ ok, children }) {
  return <p role="status" className={`rounded-xl px-3 py-2 text-sm font-semibold ${ok ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-100' : 'bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-100'}`}>{children}</p>
}

const COUL = { a: '#0369a1', b: '#be123c', c: '#047857', grille: 'currentColor' }

// Échelle linéaire : valeurs → pixels.
const echelle = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0)

/* ───────── Évolution en pourcentage : taux, coefficient, retour ───────── */
function Evolution({ params = {} }) {
  const [v0, setV0] = useState(params.v0 ?? 100)
  const [t, setT] = useState(params.t ?? 20)
  const [defi, setDefi] = useState(false)
  const cible = params.cible ?? 130
  const base = defi ? 100 : v0
  const cm = 1 + t / 100
  const v1 = base * cm
  const recip = cm === 0 ? NaN : (1 / cm - 1) * 100
  const max = Math.max(base, v1, 1)
  return (
    <Boite data-no-translate titre="Labo : taux d’évolution" consigne={defi ? `Défi : pars de 100 et arrive à ${cible}. Quel taux faut-il ?` : 'Bouge les curseurs : regarde le coefficient multiplicateur et le taux pour revenir en arrière.'}>
      <div className="flex gap-2"><Bouton actif={!defi} onClick={() => setDefi(false)}>Libre</Bouton><Bouton actif={defi} onClick={() => { setDefi(true); setT(0) }}>Défi</Bouton></div>
      {!defi && <Curseur label="Valeur de départ" value={v0} set={setV0} min={10} max={500} step={10} />}
      <Curseur label="Taux d’évolution" value={t} set={setT} min={-90} max={200} step={1} unit=" %" fmt={(v) => (v > 0 ? `+${v}` : f(v, 0))} />
      <svg viewBox="0 0 300 90" role="img" aria-label={`Barre de départ ${f(base)} et barre d’arrivée ${f(v1)}`} className="w-full">
        <rect x="10" y="10" width={Math.max(2, (base / max) * 270)} height="28" rx="6" fill={COUL.a} />
        <rect x="10" y="50" width={Math.max(2, (v1 / max) * 270)} height="28" rx="6" fill={t >= 0 ? COUL.c : COUL.b} />
        <text x="14" y="29" fontSize="13" fill="#fff" fontWeight="700">départ {f(base)}</text>
        <text x="14" y="69" fontSize="13" fill="#fff" fontWeight="700">arrivée {f(v1)}</text>
      </svg>
      <Verdict>Coefficient multiplicateur : CM = 1 {t < 0 ? '−' : '+'} {f(Math.abs(t) / 100)} = <b>{f(cm, 3)}</b> · Pour revenir au départ : <b>{pct(recip)}</b></Verdict>
      {defi && <Verdict ok={Math.abs(v1 - cible) < 0.5}>{Math.abs(v1 - cible) < 0.5 ? `✅ Bravo : ${f(cible)} atteint avec ${pct(t, 0)}.` : `Tu es à ${f(v1)} : continue.`}</Verdict>}
    </Boite>
  )
}

/* ───────── Évolutions successives ───────── */
function Successives({ params = {} }) {
  const [t1, setT1] = useState(params.t1 ?? 50)
  const [t2, setT2] = useState(params.t2 ?? -50)
  const cm = (1 + t1 / 100) * (1 + t2 / 100)
  const global = (cm - 1) * 100
  const naif = t1 + t2
  const piege = Math.abs(global - naif) > 0.05
  return (
    <Boite data-no-translate titre="Labo : évolutions successives" consigne="Deux évolutions de suite : les taux ne s’additionnent pas, ce sont les coefficients qui se multiplient.">
      <Curseur label="1re évolution" value={t1} set={setT1} min={-90} max={200} unit=" %" fmt={(v) => (v > 0 ? `+${v}` : f(v, 0))} />
      <Curseur label="2e évolution" value={t2} set={setT2} min={-90} max={200} unit=" %" fmt={(v) => (v > 0 ? `+${v}` : f(v, 0))} />
      <div className="flex flex-wrap gap-2"><Bouton onClick={() => { setT1(50); setT2(-50) }}>+50 % puis −50 %</Bouton><Bouton onClick={() => { setT1(10); setT2(10) }}>+10 % puis +10 %</Bouton><Bouton onClick={() => { setT1(-20); setT2(-20) }}>−20 % puis −20 %</Bouton></div>
      <Verdict>CM global = {f(1 + t1 / 100, 3)} × {f(1 + t2 / 100, 3)} = <b>{f(cm, 4)}</b> → taux global <b>{pct(global, 2)}</b></Verdict>
      <Verdict ok={!piege}>{piege ? `⚠️ Piège : additionner donnerait ${pct(naif, 0)}, mais le vrai taux est ${pct(global, 2)}.` : 'Ici l’addition tombe juste par hasard : change un curseur pour voir le piège.'}</Verdict>
    </Boite>
  )
}

/* ───────── Suites arithmétiques et géométriques ───────── */
function Suites({ params = {} }) {
  const [mode, setMode] = useState(params.mode || 'arith')
  const [u0, setU0] = useState(params.u0 ?? 100)
  const [r, setR] = useState(params.r ?? 20)
  const [q, setQ] = useState(params.q ?? 1.1)
  const verrou = !!params.mode
  const N = 10
  const valeurs = useMemo(() => Array.from({ length: N + 1 }, (_, n) => (mode === 'arith' ? u0 + n * r : u0 * q ** n)), [mode, u0, r, q])
  const comparer = params.comparer
  // comparaison avec une suite géométrique (placement B) : premier rang où B dépasse A
  const geo = useMemo(() => Array.from({ length: 31 }, (_, n) => u0 * q ** n), [u0, q])
  const ari = useMemo(() => Array.from({ length: 31 }, (_, n) => u0 + n * r), [u0, r])
  const depasse = geo.findIndex((g, n) => g > ari[n])
  const max = Math.max(...(comparer ? [...ari.slice(0, N + 1), ...geo.slice(0, N + 1)] : valeurs), 1)
  const min = Math.min(0, ...valeurs)
  const y = echelle(min, max, 100, 8)
  const larg = 270 / (N + 1)
  const sens = mode === 'arith' ? (r > 0 ? 'croissante' : r < 0 ? 'décroissante' : 'constante') : q > 1 ? 'croissante' : q < 1 ? 'décroissante' : 'constante'
  return (
    <Boite data-no-translate titre="Labo : suites" consigne={comparer ? 'Placement A (on ajoute toujours pareil) contre placement B (on multiplie toujours pareil) : qui gagne à la fin ?' : 'Une suite = un nombre qui évolue de rang en rang. Joue avec la raison.'}>
      {!verrou && !comparer && <div className="flex gap-2"><Bouton actif={mode === 'arith'} onClick={() => setMode('arith')}>Arithmétique (+r)</Bouton><Bouton actif={mode === 'geo'} onClick={() => setMode('geo')}>Géométrique (×q)</Bouton></div>}
      <Curseur label="Premier terme u₀" value={u0} set={setU0} min={10} max={500} step={10} />
      {(comparer || mode === 'arith') && <Curseur label={comparer ? 'A : on ajoute r chaque année' : 'Raison r'} value={r} set={setR} min={-50} max={100} step={5} />}
      {(comparer || mode === 'geo') && <Curseur label={comparer ? 'B : on multiplie par q' : 'Raison q'} value={q} set={setQ} min={0.5} max={1.5} step={0.01} fmt={(v) => f(v, 2)} />}
      <svg viewBox="0 0 300 112" role="img" aria-label={comparer ? `Comparaison des suites A et B sur ${N} rangs` : `Termes de u0 à u${N} : ${valeurs.map((v) => f(v, 0)).join(', ')}`} className="w-full">
        <line x1="10" x2="290" y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".3" />
        {(comparer ? ari.slice(0, N + 1) : valeurs).map((v, n) => (
          <rect key={n} x={14 + n * larg} y={Math.min(y(v), y(0))} width={larg * (comparer ? 0.42 : 0.7)} height={Math.max(1, Math.abs(y(0) - y(v)))} rx="2" fill={comparer ? COUL.a : mode === 'arith' ? COUL.a : COUL.c} />
        ))}
        {comparer && geo.slice(0, N + 1).map((v, n) => <rect key={`g${n}`} x={14 + n * larg + larg * 0.44} y={Math.min(y(v), y(0))} width={larg * 0.42} height={Math.max(1, Math.abs(y(0) - y(v)))} rx="2" fill={COUL.c} />)}
      </svg>
      {comparer ? (
        <Verdict ok>{depasse > 0 ? `B dépasse A dès le rang ${depasse} (A : ${f(ari[depasse], 0)} · B : ${f(geo[depasse], 0)}).` : q <= 1 ? 'Avec q ≤ 1, B ne dépasse jamais A.' : 'B ne dépasse pas A avant le rang 30 : augmente q.'} À long terme, la croissance géométrique (q &gt; 1) finit toujours par gagner.</Verdict>
      ) : (
        <Verdict>{mode === 'arith' ? `u₁₀ = u₀ + 10 × r = ${f(valeurs[N], 0)}` : `u₁₀ = u₀ × q¹⁰ = ${f(valeurs[N], 1)}`} · suite <b>{sens}</b>{mode === 'geo' ? ` · taux ${pct((q - 1) * 100, 0)} par rang` : ''}</Verdict>
      )}
    </Boite>
  )
}

/* ───────── Dérivée : tangente et variations ───────── */
function Derivee({ params = {} }) {
  const { a = 1, b = -6, c = 10, x0 = 1 } = params
  const [x, setX] = useState(x0)
  const xmin = params.xmin ?? 0, xmax = params.xmax ?? 6
  const F = (u) => a * u * u + b * u + c
  const d = (u) => 2 * a * u + b
  const pts = useMemo(() => Array.from({ length: 61 }, (_, i) => xmin + ((xmax - xmin) * i) / 60), [xmin, xmax])
  const ys = pts.map(F)
  const ymin = Math.min(...ys) - 1, ymax = Math.max(...ys) + 1
  const X = echelle(xmin, xmax, 12, 288), Y = echelle(ymin, ymax, 118, 8)
  const pente = d(x)
  const t0 = F(x) - pente * x
  const sens = Math.abs(pente) < 0.05 ? 'plat (f′ = 0 : extremum possible)' : pente > 0 ? 'ça monte (f′ > 0 : f croissante)' : 'ça descend (f′ < 0 : f décroissante)'
  const sommet = -b / (2 * a)
  return (
    <Boite data-no-translate titre="Labo : dérivée et tangente" consigne="Déplace le point : la tangente se couche, la pente est le nombre dérivé. Trouve où la pente vaut zéro !">
      <Curseur label="Abscisse x" value={x} set={setX} min={xmin} max={xmax} step={0.1} fmt={(v) => f(v, 1)} />
      <svg viewBox="0 0 300 126" role="img" aria-label={`Courbe de f, point d’abscisse ${f(x, 1)}, pente de la tangente ${f(pente, 2)}`} className="w-full">
        <polyline fill="none" stroke={COUL.a} strokeWidth="3" points={pts.map((u, i) => `${X(u)},${Y(ys[i])}`).join(' ')} />
        <line x1={X(xmin)} x2={X(xmax)} y1={Y(t0 + pente * xmin)} y2={Y(t0 + pente * xmax)} stroke={pente > 0.05 ? COUL.c : pente < -0.05 ? COUL.b : '#b45309'} strokeWidth="2.5" strokeDasharray="6 3" />
        <circle cx={X(x)} cy={Y(F(x))} r="6" fill="#b45309" />
      </svg>
      <Verdict>f({f(x, 1)}) = {f(F(x), 2)} · f′({f(x, 1)}) = <b>{f(pente, 2)}</b> → {sens}</Verdict>
      {Math.abs(x - sommet) < 0.06 && <Verdict ok>✅ Tu y es : en x = {f(sommet, 1)}, la pente est nulle, c’est le {a > 0 ? 'minimum' : 'maximum'} de la courbe.</Verdict>}
    </Boite>
  )
}

/* ───────── Nuage de points et droite d’ajustement ───────── */
const NUAGE = [[1, 12], [2, 19], [3, 22], [4, 31], [5, 33], [6, 42]]
function Nuage() {
  const n = NUAGE.length
  const mx = NUAGE.reduce((s, p) => s + p[0], 0) / n, my = NUAGE.reduce((s, p) => s + p[1], 0) / n
  const aOpt = NUAGE.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / NUAGE.reduce((s, p) => s + (p[0] - mx) ** 2, 0)
  const bOpt = my - aOpt * mx
  const [a, setA] = useState(2)
  const [b, setB] = useState(15)
  const sse = (aa, bb) => NUAGE.reduce((s, p) => s + (p[1] - (aa * p[0] + bb)) ** 2, 0)
  const cur = sse(a, b), opt = sse(aOpt, bOpt)
  const score = Math.max(0, Math.min(100, Math.round(100 * (1 - (cur - opt) / (sse(0, my) - opt || 1)))))
  const X = echelle(0, 7, 14, 288), Y = echelle(0, 50, 118, 8)
  return (
    <Boite data-no-translate titre="Labo : la meilleure droite" consigne="Les points sont (budget pub en k€, chiffre d’affaires en k€). Règle la droite pour réduire les carrés des écarts.">
      <Curseur label="Pente a" value={a} set={setA} min={0} max={10} step={0.1} fmt={(v) => f(v, 1)} />
      <Curseur label="Ordonnée à l’origine b" value={b} set={setB} min={-10} max={30} step={0.5} fmt={(v) => f(v, 1)} />
      <svg viewBox="0 0 300 126" role="img" aria-label={`Nuage de points et droite y = ${f(a, 1)}x + ${f(b, 1)}`} className="w-full">
        <line x1={X(0)} x2={X(7)} y1={Y(b)} y2={Y(a * 7 + b)} stroke={COUL.b} strokeWidth="2.5" />
        {NUAGE.map(([x, y], i) => <g key={i}><line x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(a * x + b)} stroke="#b45309" strokeWidth="2" opacity=".7" /><circle cx={X(x)} cy={Y(y)} r="5" fill={COUL.a} /></g>)}
      </svg>
      <Verdict ok={score >= 98}>Somme des carrés des écarts : <b>{f(cur, 1)}</b> · score {score} / 100 {score >= 98 ? '✅ presque la meilleure droite !' : ''}</Verdict>
      <Bouton onClick={() => { setA(Math.round(aOpt * 10) / 10); setB(Math.round(bOpt * 2) / 2) }}>Voir la droite des moindres carrés</Bouton>
      <p className="text-xs">La droite optimale passe toujours par le <b>point moyen G({f(mx, 1)} ; {f(my, 1)})</b> : son équation est y ≈ {f(aOpt, 2)}x + {f(bOpt, 2)}.</p>
    </Boite>
  )
}

/* ───────── Arbre pondéré et probabilités conditionnelles ───────── */
function Arbre({ params = {} }) {
  const [pa, setPa] = useState(params.pa ?? 30)
  const [pbA, setPbA] = useState(params.pbA ?? 80)
  const [pbN, setPbN] = useState(params.pbN ?? 20)
  const A = pa / 100, bA = pbA / 100, bN = pbN / 100
  const iAB = A * bA, iAn = A * (1 - bA), iNB = (1 - A) * bN, iNn = (1 - A) * (1 - bN)
  const pB = iAB + iNB
  const aSachantB = pB ? iAB / pB : NaN
  const cases = [['AB', iAB, COUL.a], ['An', iAn, '#7dd3fc'], ['NB', iNB, COUL.b], ['Nn', iNn, '#fda4af']]
  const total = 200
  const compte = cases.map(([, p]) => Math.round(p * total))
  compte[3] += total - compte.reduce((s, v) => s + v, 0)
  const carres = cases.flatMap(([k, , c], i) => Array.from({ length: Math.max(0, compte[i]) }, () => ({ k, c })))
  return (
    <Boite data-no-translate titre="Labo : l’arbre pondéré" consigne="200 personnes, 4 couleurs. Règle les probabilités de l’arbre et regarde les groupes se former.">
      <Curseur label="P(A)" value={pa} set={setPa} min={5} max={95} step={5} unit=" %" fmt={(v) => f(v, 0)} />
      <Curseur label="P(B | A)" value={pbA} set={setPbA} min={5} max={95} step={5} unit=" %" fmt={(v) => f(v, 0)} />
      <Curseur label="P(B | non A)" value={pbN} set={setPbN} min={5} max={95} step={5} unit=" %" fmt={(v) => f(v, 0)} />
      <svg viewBox="0 0 300 120" role="img" aria-label={`Arbre pondéré : P(A) = ${f(A, 2)}, P(B sachant A) = ${f(bA, 2)}, P(B sachant non A) = ${f(bN, 2)}`} className="w-full">
        {[[40, 60, 130, 30, `A  ${f(A, 2)}`], [40, 60, 130, 90, `Ā  ${f(1 - A, 2)}`], [160, 30, 250, 14, `B  ${f(bA, 2)}`], [160, 30, 250, 46, `B̄  ${f(1 - bA, 2)}`], [160, 90, 250, 74, `B  ${f(bN, 2)}`], [160, 90, 250, 106, `B̄  ${f(1 - bN, 2)}`]].map(([x1, y1, x2, y2, label], i) => (
          <g key={i}><line x1={x1} y1={y1} x2={x2 > 200 ? x2 - 36 : x2 - 30} y2={y2} stroke="currentColor" opacity=".55" strokeWidth="2" /><text x={x2 > 200 ? x2 - 34 : x2 - 28} y={y2 + 4} fontSize="11" fontWeight="700" fill="currentColor">{label}</text></g>
        ))}
        <circle cx="40" cy="60" r="4" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 300 70" role="img" aria-label={`200 personnes : ${compte[0]} A et B, ${compte[1]} A sans B, ${compte[2]} non A et B, ${compte[3]} ni A ni B`} className="w-full">
        {carres.map((c, i) => <rect key={i} x={6 + (i % 40) * 7.2} y={6 + Math.floor(i / 40) * 12} width="6" height="10" rx="1.5" fill={c.c} />)}
      </svg>
      <ul className="grid grid-cols-2 gap-1 text-xs font-semibold">
        <li><span style={{ color: COUL.a }}>■</span> A ∩ B = {f(iAB, 3)}</li><li><span style={{ color: '#0369a1' }}>□</span> A ∩ B̄ = {f(iAn, 3)}</li>
        <li><span style={{ color: COUL.b }}>■</span> Ā ∩ B = {f(iNB, 3)}</li><li><span style={{ color: '#be123c' }}>□</span> Ā ∩ B̄ = {f(iNn, 3)}</li>
      </ul>
      <Verdict>Probabilités totales : P(B) = {f(iAB, 3)} + {f(iNB, 3)} = <b>{f(pB, 3)}</b> · Sachant B, la chance que ce soit A : P(A | B) = <b>{f(aSachantB, 3)}</b></Verdict>
    </Boite>
  )
}

/* ───────── Loi binomiale ───────── */
function Binomiale({ params = {} }) {
  const [n, setN] = useState(params.n ?? 10)
  const [p, setP] = useState(params.p ?? 0.3)
  const loi = useMemo(() => {
    const out = [Math.pow(1 - p, n)]
    for (let k = 0; k < n; k++) out.push((out[k] * (n - k) * p) / ((k + 1) * (1 - p)))
    return out
  }, [n, p])
  const maxP = Math.max(...loi)
  const mode = loi.indexOf(maxP)
  const Y = echelle(0, maxP * 1.1, 102, 6)
  const larg = 280 / (n + 1)
  const esp = n * p, sigma = Math.sqrt(n * p * (1 - p))
  return (
    <Boite data-no-translate titre="Labo : la loi binomiale B(n ; p)" consigne="n essais, une chance p de réussite à chaque fois. Combien de réussites vas-tu obtenir ?">
      <Curseur label="Nombre d’essais n" value={n} set={setN} min={1} max={30} fmt={(v) => f(v, 0)} />
      <Curseur label="Probabilité de réussite p" value={p} set={setP} min={0.05} max={0.95} step={0.05} fmt={(v) => f(v, 2)} />
      <svg viewBox="0 0 300 118" role="img" aria-label={`Loi binomiale : valeur la plus probable ${mode}, espérance ${f(esp, 2)}`} className="w-full">
        {loi.map((v, k) => <rect key={k} x={10 + k * larg} y={Y(v)} width={Math.max(1, larg - 1.5)} height={Math.max(0.5, 102 - Y(v))} rx="1.5" fill={k === mode ? '#b45309' : COUL.a} />)}
        <text x="10" y="116" fontSize="9" fill="currentColor">0</text><text x="276" y="116" fontSize="9" fill="currentColor">{n}</text>
      </svg>
      <Verdict>Espérance E(X) = n × p = <b>{f(esp, 2)}</b> · écart-type ≈ {f(sigma, 2)} · valeur la plus probable : {mode} · P(X ≥ 1) = <b>{f(1 - loi[0], 3)}</b></Verdict>
    </Boite>
  )
}

/* ───────── Fonctions exponentielles ───────── */
function Exponentielle({ params = {} }) {
  const [a, setA] = useState(params.a ?? 1.5)
  const [x, setX] = useState(params.x ?? 2)
  const pts = useMemo(() => Array.from({ length: 61 }, (_, i) => -3 + (6 * i) / 60), [])
  const ys = pts.map((u) => a ** u)
  const ymax = Math.min(12, Math.max(...ys, 2))
  const X = echelle(-3, 3, 10, 290), Y = echelle(0, ymax, 112, 8)
  const val = a ** x
  const dbl = a > 1 ? Math.log(2) / Math.log(a) : a < 1 ? Math.log(0.5) / Math.log(a) : NaN
  return (
    <Boite data-no-translate titre="Labo : f(x) = aˣ" consigne="Change la base a : la courbe grimpe quand a > 1 et s’écrase quand a < 1. Elle passe toujours par (0 ; 1).">
      <Curseur label="Base a" value={a} set={setA} min={0.3} max={3} step={0.05} fmt={(v) => f(v, 2)} />
      <Curseur label="Abscisse x" value={x} set={setX} min={-3} max={3} step={0.1} fmt={(v) => f(v, 1)} />
      <svg viewBox="0 0 300 120" role="img" aria-label={`Courbe de a puissance x, a = ${f(a, 2)}`} className="w-full">
        <line x1={X(-3)} x2={X(3)} y1={Y(1)} y2={Y(1)} stroke="currentColor" opacity=".25" strokeDasharray="3 3" />
        <polyline fill="none" stroke={a >= 1 ? COUL.c : COUL.b} strokeWidth="3" points={pts.map((u, i) => `${X(u)},${Y(Math.min(ys[i], ymax))}`).join(' ')} />
        <circle cx={X(x)} cy={Y(Math.min(val, ymax))} r="6" fill="#b45309" />
      </svg>
      <Verdict>{f(a, 2)}^{f(x, 1)} = <b>{f(val, 3)}</b> · {a > 1 ? 'fonction croissante' : a < 1 ? 'fonction décroissante' : 'fonction constante'}{Number.isFinite(dbl) ? ` · ${a > 1 ? 'doublement' : 'division par 2'} tous les ${f(Math.abs(dbl), 2)} rang(s)` : ''}</Verdict>
    </Boite>
  )
}

/* ───────── Parabole (Première) ───────── */
function Parabole({ params = {} }) {
  const [a, setA] = useState(params.a ?? -1)
  const [b, setB] = useState(params.b ?? 6)
  const [c, setC] = useState(params.c ?? -5)
  const F = (u) => a * u * u + b * u + c
  const pts = useMemo(() => Array.from({ length: 61 }, (_, i) => -6 + (12 * i) / 60), [])
  const ys = pts.map(F)
  const ymin = Math.max(-30, Math.min(...ys, -2)), ymax = Math.min(30, Math.max(...ys, 2))
  const X = echelle(-6, 6, 10, 290), Y = echelle(ymin, ymax, 118, 6)
  const sx = a ? -b / (2 * a) : 0, sy = F(sx)
  const delta = b * b - 4 * a * c
  const racines = a && delta >= 0 ? [(-b - Math.sqrt(delta)) / (2 * a), (-b + Math.sqrt(delta)) / (2 * a)] : []
  return (
    <Boite data-no-translate titre="Labo : la parabole f(x) = ax² + bx + c" consigne="Joue avec a, b et c : qui décide du sens ? du sommet ? de l’ordonnée à l’origine ?">
      <Curseur label="a" value={a} set={(v) => setA(v === 0 ? 0.5 : v)} min={-3} max={3} step={0.5} fmt={(v) => f(v, 1)} />
      <Curseur label="b" value={b} set={setB} min={-10} max={10} step={1} fmt={(v) => f(v, 0)} />
      <Curseur label="c" value={c} set={setC} min={-10} max={10} step={1} fmt={(v) => f(v, 0)} />
      <svg viewBox="0 0 300 126" role="img" aria-label={`Parabole tournée vers le ${a > 0 ? 'haut' : 'bas'}, sommet en ${f(sx, 2)} ; ${f(sy, 2)}`} className="w-full">
        <line x1={X(-6)} x2={X(6)} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity=".3" />
        <polyline fill="none" stroke={COUL.a} strokeWidth="3" points={pts.map((u, i) => `${X(u)},${Y(Math.max(ymin, Math.min(ymax, ys[i])))}`).join(' ')} />
        {a !== 0 && sx > -6 && sx < 6 && <circle cx={X(sx)} cy={Y(Math.max(ymin, Math.min(ymax, sy)))} r="6" fill="#b45309" />}
        {racines.map((r, i) => r > -6 && r < 6 && <circle key={i} cx={X(r)} cy={Y(0)} r="5" fill={COUL.b} />)}
      </svg>
      <Verdict>{a > 0 ? '😊 a > 0 : tournée vers le haut, le sommet est un minimum' : '🙁 a < 0 : tournée vers le bas, le sommet est un maximum'} · sommet S({f(sx, 2)} ; {f(sy, 2)}) · {racines.length ? `racines : ${racines.map((r) => f(r, 2)).join(' et ')}` : 'pas de racine réelle (Δ < 0)'}</Verdict>
    </Boite>
  )
}

/* ───────── Statistiques : moyenne, médiane, boîte à moustaches (Première) ───────── */
const quantile = (tri, q) => {
  const pos = (tri.length - 1) * q
  const i = Math.floor(pos)
  return tri[i] + (tri[Math.min(i + 1, tri.length - 1)] - tri[i]) * (pos - i)
}
function Stats() {
  const [notes, setNotes] = useState([8, 10, 11, 12, 12, 13, 14, 15, 17])
  const tri = [...notes].sort((a, b) => a - b)
  const moy = notes.reduce((s, v) => s + v, 0) / notes.length
  const med = quantile(tri, 0.5), q1 = quantile(tri, 0.25), q3 = quantile(tri, 0.75)
  const X = echelle(0, 20, 12, 288)
  const change = (i, d) => setNotes((l) => l.map((v, k) => (k === i ? Math.max(0, Math.min(20, v + d)) : v)))
  return (
    <Boite data-no-translate titre="Labo : moyenne, médiane et boîte à moustaches" consigne="Modifie une note avec + et − : la moyenne bouge… mais la médiane résiste mieux aux valeurs extrêmes. Teste avec un 20 puis un 0 !">
      <div className="flex flex-wrap gap-2">
        {notes.map((v, i) => (
          <div key={i} className="flex items-center gap-1 rounded-xl border-2 border-sky-300 bg-white px-1 dark:border-slate-600 dark:bg-slate-800">
            <button type="button" aria-label={`Baisser la note ${i + 1}`} onClick={() => change(i, -1)} className="h-9 w-9 text-lg font-bold">−</button>
            <b className="w-6 text-center tabular-nums">{v}</b>
            <button type="button" aria-label={`Monter la note ${i + 1}`} onClick={() => change(i, 1)} className="h-9 w-9 text-lg font-bold">+</button>
          </div>
        ))}
      </div>
      <svg viewBox="0 0 300 56" role="img" aria-label={`Boîte à moustaches : minimum ${tri[0]}, Q1 ${f(q1, 1)}, médiane ${f(med, 1)}, Q3 ${f(q3, 1)}, maximum ${tri[tri.length - 1]}`} className="w-full">
        <line x1={X(tri[0])} x2={X(tri[tri.length - 1])} y1="28" y2="28" stroke="currentColor" strokeWidth="2" />
        <rect x={X(q1)} y="12" width={Math.max(2, X(q3) - X(q1))} height="32" rx="4" fill="#bae6fd" stroke={COUL.a} strokeWidth="2" />
        <line x1={X(med)} x2={X(med)} y1="12" y2="44" stroke={COUL.b} strokeWidth="3" />
        <circle cx={X(moy)} cy="28" r="5" fill="#b45309" />
      </svg>
      <Verdict>Moyenne <b>{f(moy, 2)}</b> (●) · médiane <b>{f(med, 1)}</b> (trait rouge) · Q1 = {f(q1, 1)} · Q3 = {f(q3, 1)} · étendue = {tri[tri.length - 1] - tri[0]}</Verdict>
    </Boite>
  )
}

/* ───────── Python : une boucle, pas à pas (Première) ───────── */
function Boucle({ params = {} }) {
  const [n, setN] = useState(params.n ?? 4)
  const [etape, setEtape] = useState(0)
  const taux = params.taux ?? 5
  const capital0 = params.capital ?? 1000
  const valeurs = useMemo(() => { const out = [capital0]; for (let i = 0; i < 12; i++) out.push(Math.round(out[i] * (1 + taux / 100) * 100) / 100); return out }, [capital0, taux])
  const e = Math.min(etape, n)
  return (
    <Boite data-no-translate titre="Labo : une boucle pas à pas" consigne={`capital = ${capital0}  puis, à chaque tour de boucle, le capital augmente de ${taux} %. Avance tour par tour.`}>
      <Curseur label="Nombre de tours n" value={n} set={(v) => { setN(v); setEtape(0) }} min={1} max={12} fmt={(v) => f(v, 0)} />
      <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 text-xs leading-6 text-slate-100" aria-label="Programme Python">
{`capital = ${capital0}
for i in range(${n}):
    capital = capital * ${f(1 + taux / 100, 2)}`}
      </pre>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => setEtape((v) => Math.min(n, v + 1))}>Tour suivant ▶</Bouton>
        <Bouton onClick={() => setEtape(0)}>Recommencer</Bouton>
        <span className="text-sm font-semibold">tour {e} / {n}</span>
      </div>
      <Verdict ok={e === n}>{e === 0 ? `Au départ : capital = ${f(capital0, 2)}` : `Après le tour ${e} : capital = ${f(capital0, 2)} × ${f(1 + taux / 100, 2)}^${e} = ${f(valeurs[e], 2)}`}{e === n ? ' ✅ boucle terminée' : ''}</Verdict>
    </Boite>
  )
}

/* ───────── Résolution pas à pas : on dévoile chaque étape après avoir essayé ───────── */
const gras = (txt) => String(txt).split(/(\*\*[^*]+\*\*)/g).map((m, i) => (m.startsWith('**') ? <b key={i}>{m.slice(2, -2)}</b> : m))
function Pas({ params = {} }) {
  const etapes = params.etapes || []
  const [vues, setVues] = useState(0)
  return (
    <Boite data-no-translate titre="Étape par étape" consigne="Essaie de trouver chaque étape de tête (ou sur ton brouillon), puis dévoile-la pour vérifier.">
      <ol className="space-y-2">
        {etapes.map((e, i) => (
          <li key={i} className={`rounded-xl border-2 px-3 py-2 text-sm ${i < vues ? 'border-emerald-500 bg-white dark:bg-slate-800' : 'border-dashed border-sky-300 bg-transparent'}`}>
            <span className="font-bold">Étape {i + 1}{i < vues ? '' : ' — à toi !'}</span>
            {i < vues ? <p className="mt-1 leading-relaxed">{gras(e)}</p> : null}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        {vues < etapes.length ? <Bouton onClick={() => setVues((v) => v + 1)}>Dévoiler l’étape {vues + 1} ▶</Bouton> : <Verdict ok>✅ Résolution complète : tu peux la refaire sans regarder.</Verdict>}
        {vues > 0 && <Bouton onClick={() => setVues(0)}>Recommencer</Bouton>}
        <span className="text-sm font-semibold">{vues} / {etapes.length}</span>
      </div>
    </Boite>
  )
}

/* ───────── Remettre les étapes dans l'ordre (boutons ↑ ↓, accessible au clavier) ───────── */
function Remettre({ params = {} }) {
  const etapes = params.etapes || []
  const melange = () => {
    const idx = etapes.map((_, i) => i)
    // mélange déterministe pour un rendu stable, jamais l'ordre d'origine
    const m = [...idx].sort((a, b) => ((a * 7 + 3) % 11) - ((b * 7 + 3) % 11))
    return m.every((v, i) => v === i) ? [...m].reverse() : m
  }
  const [ordre, setOrdre] = useState(melange)
  const [verifie, setVerifie] = useState(false)
  const bouge = (i, d) => { const j = i + d; if (j < 0 || j >= ordre.length) return; const o = [...ordre]; [o[i], o[j]] = [o[j], o[i]]; setOrdre(o); setVerifie(false) }
  const bien = ordre.filter((v, i) => v === i).length
  return (
    <Boite data-no-translate titre="À toi : remets dans l’ordre" consigne={params.consigne || 'Les étapes de la méthode sont mélangées. Remets-les dans le bon ordre avec les flèches.'}>
      <ol className="space-y-2">
        {ordre.map((v, i) => (
          <li key={v} className={`flex items-center gap-2 rounded-xl border-2 px-2 py-2 text-sm ${verifie ? (v === i ? 'border-emerald-500 bg-white dark:bg-slate-800' : 'border-rose-500 bg-white dark:bg-slate-800') : 'border-sky-300 bg-white dark:border-slate-600 dark:bg-slate-800'}`}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sky-700 text-xs font-bold text-white">{i + 1}</span>
            <span className="min-w-0 flex-1 leading-snug">{gras(etapes[v])}</span>
            <span className="flex shrink-0 flex-col">
              <button type="button" aria-label={`Monter l’étape « ${String(etapes[v]).replace(/\*\*/g, '').slice(0, 30)} »`} onClick={() => bouge(i, -1)} disabled={i === 0} className="h-8 w-9 rounded-lg text-base font-bold disabled:opacity-30">▲</button>
              <button type="button" aria-label={`Descendre l’étape « ${String(etapes[v]).replace(/\*\*/g, '').slice(0, 30)} »`} onClick={() => bouge(i, 1)} disabled={i === ordre.length - 1} className="h-8 w-9 rounded-lg text-base font-bold disabled:opacity-30">▼</button>
            </span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => setVerifie(true)}>Vérifier</Bouton>
        <Bouton onClick={() => { setOrdre(melange()); setVerifie(false) }}>Mélanger</Bouton>
      </div>
      {verifie && <Verdict ok={bien === etapes.length}>{bien === etapes.length ? '✅ Parfait : tu connais la méthode dans l’ordre.' : `${bien} étape${bien > 1 ? 's' : ''} sur ${etapes.length} bien placée${bien > 1 ? 's' : ''} (bord vert). Corrige les autres.`}</Verdict>}
    </Boite>
  )
}

const LABOS = { remettre: Remettre, pas: Pas, evolution: Evolution, successives: Successives, suites: Suites, derivee: Derivee, nuage: Nuage, arbre: Arbre, binomiale: Binomiale, exponentielle: Exponentielle, parabole: Parabole, stats: Stats, boucle: Boucle }
export const NOMS_LABOS = Object.keys(LABOS)

export default function LabMaths({ name, params }) {
  const Labo = LABOS[name]
  if (!Labo) return null
  return <Labo params={params} />
}
