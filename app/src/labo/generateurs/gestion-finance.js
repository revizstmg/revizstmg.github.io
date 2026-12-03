// Générateurs d'entreprises fictives du Labo. Un générateur = un objet { generer, conditions, variables, cas }.
// Le moteur (Labo.jsx et modules/) ne connaît que la forme de l'entreprise renvoyée :
//   { nom, activite, ca, caN1, compte, notes, lignes, escalier, caf, valeurs }
// Pour un autre chapitre : écrire un autre générateur dans le fichier de sa matière (generateurs/<matière>.js)
// et le nommer dans l'entrée du registre (labo/registre/<matière>.js). Contrat : docs/LABO.md.
import { fmtNombre, fmtEuro, estJuste, tolerance } from '../saisie.js'

const ENTREPRISES = [
  ['PlumeTech', 'fabrication de composants électroniques'],
  ['Atelier Lumen', 'fabrication de luminaires'],
  ['Vertigo SAS', 'fabrication de matériel d’escalade'],
  ['Orvelle Textiles', 'tissage de textiles techniques'],
  ['Mécavion', 'usinage de pièces de précision'],
  ['Brisolys', 'fabrication de menuiseries en aluminium'],
  ['Kaolinor', 'fabrication de céramiques d’art'],
  ['Atelier Fargeau', 'fabrication de meubles en bois'],
  ['Zéphyr Composites', 'fabrication de pièces en matériaux composites'],
  ['Ferrochaud', 'fonderie de pièces en acier'],
  ['Maison Alvéole', 'fabrication de matériel apicole'],
  ['Lumigrain', 'transformation de céréales en farines'],
  ['Cordelia Industrie', 'fabrication de câbles et de cordages'],
  ['Tannerie du Val Clair', 'fabrication d’articles en cuir'],
  ['Optivane', 'fabrication de lentilles optiques'],
]

const entre = (rng, a, b) => a + (b - a) * rng()
const arrondi = (x) => Math.round(x / 1000) * 1000
const montant = (rng, base, a, b) => Math.max(1000, arrondi(base * entre(rng, a, b)))
const chance = (rng, p) => rng() < p

// Un terme d'une formule : { label, val, signe } ; signe +1 ou -1.
const T = (label, val, signe = 1) => ({ label, val, signe })

// Écrit une formule : la forme générale, puis les vrais chiffres (les termes nuls sont omis).
function formule(titre, termes) {
  const generale = `${titre} = ${termes.map((t, i) => (i ? (t.signe > 0 ? ' + ' : ' − ') : '') + t.label).join('')}`
  const utiles = termes.filter((t) => t.val !== 0)
  const total = termes.reduce((s, t) => s + t.signe * t.val, 0)
  const chiffres = utiles.map((t, i) => {
    const nb = fmtNombre(t.val)
    const val = t.val < 0 ? `(${nb})` : nb
    if (i === 0) return t.signe > 0 ? nb : `\u2212 ${val}`
    return `${t.signe > 0 ? ' + ' : ' \u2212 '}${val}`
  }).join('')
  return { generale, chiffres: chiffres || '0', total }
}

// Calcule tous les résultats à partir des éléments de départ (jamais des saisies de l'élève).
function calculer(p) {
  const production = p.ca + p.ps + p.pi
  const ci = p.achats + p.varStock + p.autresAchats
  const va = production - ci
  const ebe = va + p.subv - p.impots - p.personnel
  const re = ebe + p.reprises + p.pc + p.autresProduits - p.dot - p.vnc - p.autresCharges
  const rf = p.pf - p.cf
  const rcai = re + rf
  const rex = p.pex - p.cex
  const base = rcai + rex - p.part
  const is = base > 0 ? arrondi(base * 0.25) : 0
  const rn = rcai + rex - p.part - is
  const cafAdd = rn + p.dot - p.reprises - p.pc + p.vnc
  const cafSous = ebe + p.autresProduits + p.pf + p.pex - p.autresCharges - p.cf - p.cex - p.part - is
  return {
    production, ci, va, ebe, re, rf, rcai, rex, is, rn, cafAdd, cafSous,
    tVarCA: ((p.ca - p.caN1) / p.caN1) * 100,
    tVA: (va / p.ca) * 100,
    tEBE: (ebe / p.ca) * 100,
    tMarge: (rn / p.ca) * 100,
  }
}

// Contrôles d'une entreprise : renvoie la liste des incohérences (vide si tout est juste).
export function verifierEntreprise(e) {
  const v = e.valeurs
  const erreurs = []
  const produitsExploitation = v.ca + v.ps + v.pi + v.subv + v.reprises + v.pc + v.autresProduits
  const chargesExploitation = v.achats + v.varStock + v.autresAchats + v.impots + v.personnel + v.dot + v.vnc + v.autresCharges
  if (produitsExploitation - chargesExploitation !== v.re) erreurs.push('résultat d’exploitation : produits − charges ≠ cascade des SIG')
  const produits = produitsExploitation + v.pf + v.pex
  const charges = chargesExploitation + v.cf + v.cex + v.part + v.is
  if (produits - charges !== v.rn) erreurs.push('résultat net : total des produits − total des charges ≠ cascade')
  if (v.cafAdd !== v.cafSous) erreurs.push('CAF additive ≠ CAF soustractive')
  if (!(v.achats > 0 && v.autresAchats > 0 && v.ci > 0 && v.production > 0)) erreurs.push('consommations ou production non positives')
  if (v.caN1 <= 0 || v.tVarCA === 0 || v.rn === 0 || v.cafAdd === 0) erreurs.push('valeur nulle qui rendrait un commentaire ambigu')
  if (v.ca % 1000 !== 0) erreurs.push('chiffre d’affaires non arrondi au millier')
  return erreurs
}

const lignesDe = (v) => {
  const L = {}
  const piege = (valeur, message, tol) => ({ valeur, message, tol })
  const somme = (id, label, titre, termes, pieges = []) => {
    const f = formule(titre, termes)
    L[id] = { id, label, unite: '€', attendu: f.total, formule: f.generale, chiffres: f.chiffres, calcul: `${f.chiffres} = ${fmtEuro(f.total)}`, pieges: pieges.filter((x) => x && Math.abs(x.valeur - f.total) > 0.5) }
  }
  const taux = (id, label, titre, expression, valeur, pieges = []) => {
    L[id] = { id, label, unite: '%', attendu: valeur, formule: `${titre} = ${expression.generale}`, chiffres: expression.chiffres, calcul: `${expression.chiffres} = ${fmtNombre(valeur, 1)} %`, pieges: pieges.filter((x) => x && Math.abs(x.valeur - valeur) > 0.05) }
  }

  somme('production', 'Production de l’exercice', 'Production de l’exercice', [
    T('Production vendue', v.ca), T('Production stockée', v.ps), T('Production immobilisée', v.pi),
  ], [
    v.ps < 0 && piege(v.ca + Math.abs(v.ps) + v.pi, 'Attention au signe : la production stockée est négative (le stock a diminué), elle se retranche de la production vendue.'),
    v.ps + v.pi !== 0 && piege(v.ca, 'La production de l’exercice ne se limite pas à la production vendue : ajoute la production stockée et la production immobilisée, avec leur signe.'),
  ])
  somme('ci', 'Consommations intermédiaires', 'Consommations intermédiaires', [
    T('Achats de matières premières et approvisionnements', v.achats), T('Variation de stocks de matières premières', v.varStock), T('Autres achats et charges externes', v.autresAchats),
  ], [
    v.varStock !== 0 && piege(v.achats - v.varStock + v.autresAchats, 'Attention au signe de la variation de stocks de matières premières : elle s’ajoute avec son signe (négative, elle diminue les consommations).'),
    v.varStock !== 0 && piege(v.achats + v.autresAchats, 'Tu as oublié la variation de stocks de matières premières : elle fait partie des consommations intermédiaires.'),
  ])
  somme('va', 'Valeur ajoutée (VA)', 'Valeur ajoutée', [
    T('Production de l’exercice', v.production), T('Consommations intermédiaires', v.ci, -1),
  ], [
    v.production !== v.ca && piege(v.ca - v.ci, 'Pars de la production de l’exercice (vendue, stockée et immobilisée), pas du seul chiffre d’affaires.'),
  ])
  somme('ebe', 'Excédent brut d’exploitation (EBE)', 'EBE', [
    T('Valeur ajoutée', v.va), T('Subventions d’exploitation', v.subv), T('Impôts, taxes et versements assimilés', v.impots, -1), T('Charges de personnel', v.personnel, -1),
  ], [
    v.subv !== 0 && piege(v.va - v.impots - v.personnel, 'Tu as oublié les subventions d’exploitation : elles s’ajoutent à la valeur ajoutée.'),
    piege(v.va + v.subv - v.personnel, 'Tu as oublié de retirer les impôts, taxes et versements assimilés.'),
    piege(v.va + v.subv - v.impots, 'Tu as oublié de retirer les charges de personnel.'),
  ])
  somme('re', 'Résultat d’exploitation (RE)', 'Résultat d’exploitation', [
    T('EBE', v.ebe), T('Reprises et transferts de charges', v.reprises), T('Produits de cession d’immobilisations', v.pc), T('Autres produits', v.autresProduits),
    T('Dotations aux amortissements et provisions', v.dot, -1), T('VNC des immobilisations cédées', v.vnc, -1), T('Autres charges', v.autresCharges, -1),
  ], [
    piege(v.ebe + v.reprises + v.pc + v.autresProduits - v.vnc - v.autresCharges, 'Tu as oublié les dotations aux amortissements et provisions : elles se retirent de l’EBE.'),
    v.pc !== 0 && piege(v.ebe + v.reprises + v.autresProduits - v.dot - v.autresCharges, 'Tu as oublié la cession : ajoute le produit de cession et retire la VNC (ici, elles sont classées dans l’exploitation).'),
    v.pc !== 0 && piege(v.ebe + v.reprises + v.pc + v.autresProduits - v.dot - v.autresCharges, 'Tu as oublié de retirer la valeur nette comptable (VNC) de l’immobilisation cédée.'),
    v.reprises !== 0 && piege(v.ebe + v.pc + v.autresProduits - v.dot - v.vnc - v.autresCharges, 'Tu as oublié les reprises et transferts de charges : elles s’ajoutent à l’EBE.'),
  ])
  somme('rf', 'Résultat financier', 'Résultat financier', [T('Produits financiers', v.pf), T('Charges financières', v.cf, -1)], [
    piege(v.cf - v.pf, 'Résultat financier = produits financiers − charges financières, pas l’inverse.'),
  ])
  somme('rcai', 'Résultat courant avant impôts (RCAI)', 'RCAI', [T('Résultat d’exploitation', v.re), T('Résultat financier', v.rf)], [
    v.rf !== 0 && piege(v.re - v.rf, 'Le résultat financier s’ajoute avec son signe : négatif, il diminue le résultat d’exploitation.'),
    v.rf !== 0 && piege(v.re, 'Tu as oublié le résultat financier : RCAI = résultat d’exploitation + résultat financier.'),
  ])
  somme('rex', 'Résultat exceptionnel', 'Résultat exceptionnel', [T('Produits exceptionnels', v.pex), T('Charges exceptionnelles', v.cex, -1)], [
    piege(v.cex - v.pex, 'Résultat exceptionnel = produits exceptionnels − charges exceptionnelles, pas l’inverse.'),
  ])
  somme('rn', 'Résultat net (RN)', 'Résultat net', [
    T('RCAI', v.rcai), T('Résultat exceptionnel', v.rex), T('Participation des salariés', v.part, -1), T('Impôts sur les bénéfices', v.is, -1),
  ], [
    v.is !== 0 && piege(v.rcai + v.rex - v.part, 'Tu as oublié l’impôt sur les bénéfices : il se retire pour obtenir le résultat net.'),
    v.rex !== 0 && piege(v.rcai - v.part - v.is, 'Tu as oublié le résultat exceptionnel : il s’ajoute (avec son signe) au RCAI.'),
    v.part !== 0 && piege(v.rcai + v.rex - v.is, 'Tu as oublié la participation des salariés : elle se retire pour obtenir le résultat net.'),
  ])
  somme('cafAdd', 'CAF, méthode additive', 'CAF', [
    T('Résultat net', v.rn), T('Dotations aux amortissements et provisions', v.dot), T('Reprises', v.reprises, -1),
    T('Produits de cession', v.pc, -1), T('VNC des éléments cédés', v.vnc),
  ], [
    piege(v.ca + v.dot - v.reprises - v.pc + v.vnc, 'Tu es parti du chiffre d’affaires : la CAF additive commence par le résultat net.'),
    piege(v.ca, 'Tu as recopié le chiffre d’affaires : la CAF additive commence par le résultat net, puis on corrige des charges et produits calculés.'),
    piege(v.rn, 'La CAF n’est pas le résultat net : ajoute les dotations, retire les reprises et le produit de cession, ajoute la VNC.'),
    (v.reprises !== 0 || v.pc !== 0 || v.vnc !== 0) && piege(v.rn + v.dot, 'Tu as ajouté les dotations mais oublié le reste : retire les reprises et le produit de cession, ajoute la VNC des éléments cédés.'),
    v.pc !== 0 && piege(v.rn + v.dot - v.reprises, 'Tu as oublié la cession : retire le produit de cession et ajoute la VNC des éléments cédés.'),
    v.pc !== 0 && piege(v.rn + v.dot - v.reprises - v.pc - v.vnc, 'La VNC est une charge calculée : elle s’ajoute au résultat net (elle ne se retire pas).'),
  ])
  somme('cafSous', 'CAF, méthode soustractive', 'CAF', [
    T('EBE', v.ebe), T('Autres produits', v.autresProduits), T('Produits financiers encaissables', v.pf), T('Produits exceptionnels encaissables', v.pex),
    T('Autres charges', v.autresCharges, -1), T('Charges financières décaissables', v.cf, -1), T('Charges exceptionnelles décaissables', v.cex, -1),
    T('Participation des salariés', v.part, -1), T('Impôts sur les bénéfices', v.is, -1),
  ], [
    piege(v.ebe, 'Tu t’es arrêté à l’EBE : la CAF soustractive tient aussi compte des produits et charges financiers et exceptionnels encaissables ou décaissables, de la participation et de l’impôt.'),
    v.is !== 0 && piege(v.cafAdd + v.is, 'Tu as oublié de retirer l’impôt sur les bénéfices.'),
    v.cf !== 0 && piege(v.cafAdd + v.cf, 'Tu as oublié de retirer les charges financières décaissables.'),
    piege(v.rn, 'La CAF soustractive part de l’EBE, pas du résultat net.'),
  ])
  taux('tVarCA', 'Taux de variation du chiffre d’affaires', 'Taux de variation du CA', { generale: '(CA N − CA N−1) ÷ CA N−1 × 100', chiffres: `(${fmtNombre(v.ca)} − ${fmtNombre(v.caN1)}) ÷ ${fmtNombre(v.caN1)} × 100` }, v.tVarCA, [
    piege(((v.ca - v.caN1) / v.ca) * 100, 'Divise par le chiffre d’affaires de l’année précédente (N−1), pas par celui de l’année N.'),
    piege((v.ca - v.caN1) / v.caN1, 'Tu as oublié de multiplier par 100 : le résultat s’exprime en pourcentage.', 0.005),
    piege(-v.tVarCA, 'Attention au signe : une augmentation est positive, une baisse négative.'),
  ])
  taux('tVA', 'Taux de valeur ajoutée', 'Taux de VA', { generale: 'VA ÷ CA × 100', chiffres: `${fmtNombre(v.va)} ÷ ${fmtNombre(v.ca)} × 100` }, v.tVA, [
    v.production !== v.ca && piege((v.va / v.production) * 100, 'Le taux de valeur ajoutée se calcule par rapport au chiffre d’affaires, pas à la production.'),
    piege(v.va / v.ca, 'Tu as oublié de multiplier par 100.', 0.005),
  ])
  taux('tEBE', 'Taux d’EBE', 'Taux d’EBE', { generale: 'EBE ÷ CA × 100', chiffres: `${fmtNombre(v.ebe)} ÷ ${fmtNombre(v.ca)} × 100` }, v.tEBE, [
    piege((v.ebe / v.va) * 100, 'Rapporte l’EBE au chiffre d’affaires, pas à la valeur ajoutée.'),
    piege(v.ebe / v.ca, 'Tu as oublié de multiplier par 100.', 0.005),
  ])
  taux('tMarge', 'Taux de marge bénéficiaire', 'Taux de marge bénéficiaire', { generale: 'RN ÷ CA × 100', chiffres: `${fmtNombre(v.rn)} ÷ ${fmtNombre(v.ca)} × 100` }, v.tMarge, [
    piege((v.re / v.ca) * 100, 'Le taux de marge bénéficiaire utilise le résultat net, pas le résultat d’exploitation.'),
    piege(v.rn / v.ca, 'Tu as oublié de multiplier par 100.', 0.005),
  ])
  return L
}

// Ordre des calculs demandés à l'élève.
export const ORDRE_CALCULS = ['production', 'ci', 'va', 'ebe', 're', 'rf', 'rcai', 'rex', 'rn', 'cafAdd', 'cafSous', 'tVarCA', 'tVA', 'tEBE', 'tMarge']

function compteDe(v) {
  const ligne = (id, label, m, ouvert = false) => ({ id, label, montant: m, visible: ouvert || m !== 0 })
  const sections = [
    { id: 'produits-exploitation', titre: 'Produits d’exploitation', lignes: [
      ligne('ca', 'Production vendue (chiffre d’affaires)', v.ca, true),
      ligne('ps', 'Production stockée (+ si le stock augmente, − s’il diminue)', v.ps),
      ligne('pi', 'Production immobilisée', v.pi),
      ligne('subv', 'Subventions d’exploitation', v.subv),
      ligne('reprises', 'Reprises sur amortissements et provisions, transferts de charges', v.reprises),
      ligne('pc', 'Produits de cession d’immobilisations', v.pc),
      ligne('ap', 'Autres produits', v.autresProduits),
    ] },
    { id: 'charges-exploitation', titre: 'Charges d’exploitation', lignes: [
      ligne('achats', 'Achats de matières premières et approvisionnements', v.achats, true),
      ligne('varStock', 'Variation de stocks de matières premières (stock initial − stock final)', v.varStock),
      ligne('autresAchats', 'Autres achats et charges externes', v.autresAchats, true),
      ligne('impots', 'Impôts, taxes et versements assimilés', v.impots, true),
      ligne('personnel', 'Charges de personnel', v.personnel, true),
      ligne('dot', 'Dotations aux amortissements et aux provisions', v.dot, true),
      ligne('vnc', 'Valeur nette comptable des immobilisations cédées', v.vnc),
      ligne('ac', 'Autres charges', v.autresCharges),
    ] },
    { id: 'financier', titre: 'Opérations financières', lignes: [ligne('pf', 'Produits financiers', v.pf), ligne('cf', 'Charges financières', v.cf)] },
    { id: 'exceptionnel', titre: 'Opérations exceptionnelles', lignes: [ligne('pex', 'Produits exceptionnels', v.pex), ligne('cex', 'Charges exceptionnelles', v.cex)] },
    { id: 'impots-participation', titre: 'Participation et impôt', lignes: [ligne('part', 'Participation des salariés', v.part), ligne('is', 'Impôts sur les bénéfices', v.is)] },
  ]
  return sections.map((s) => ({ ...s, lignes: s.lignes.filter((l) => l.visible) }))
}

// Une entreprise industrielle fictive, cohérente. mauvaiseAnnee : le résultat net est négatif (environ 1 fois sur 5).
function genererSigCaf(rng = Math.random) {
  const mauvaise = rng() < 0.2
  const [nom, activite] = ENTREPRISES[Math.floor(rng() * ENTREPRISES.length)]
  const profil = mauvaise
    ? { ci: [0.5, 0.6], pers: [0.33, 0.4], dot: [0.07, 0.1], cf: [0.015, 0.04] }
    : { ci: [0.35, 0.52], pers: [0.25, 0.36], dot: [0.03, 0.08], cf: [0.003, 0.02] }
  for (let essai = 0; essai < 2000; essai++) {
    // Chiffre d'affaires de 500 k€ à 60 M€, réparti de façon régulière sur l'échelle des grandeurs.
    const ca = arrondi(Math.exp(entre(rng, Math.log(500000), Math.log(60000000))))
    let evolution = entre(rng, -0.12, 0.18)
    if (Math.abs(evolution) < 0.005) evolution = 0.05
    const caN1 = arrondi(ca / (1 + evolution))
    const p = { ca, caN1 }
    p.ps = chance(rng, 0.7) ? arrondi(ca * entre(rng, -0.05, 0.06)) : 0
    p.pi = chance(rng, 1 / 3) ? montant(rng, ca, 0.005, 0.03) : 0
    const ci = arrondi(ca * entre(rng, ...profil.ci))
    const varStock = chance(rng, 0.6) ? arrondi(ci * entre(rng, -0.06, 0.06)) : 0
    p.autresAchats = arrondi(ci * entre(rng, 0.25, 0.4))
    p.varStock = varStock
    p.achats = ci - varStock - p.autresAchats
    p.subv = chance(rng, 1 / 3) ? montant(rng, ca, 0.005, 0.03) : 0
    p.impots = montant(rng, ca, 0.01, 0.04)
    p.personnel = montant(rng, ca, ...profil.pers)
    p.dot = montant(rng, ca, ...profil.dot)
    p.reprises = chance(rng, 0.25) ? montant(rng, ca, 0.003, 0.015) : 0
    if (chance(rng, 0.5)) {
      p.pc = montant(rng, ca, 0.005, 0.04)
      p.vnc = Math.max(1000, arrondi(p.pc * entre(rng, 0.4, 1.5)))
    } else { p.pc = 0; p.vnc = 0 }
    p.autresProduits = chance(rng, 0.25) ? montant(rng, ca, 0.002, 0.01) : 0
    p.autresCharges = chance(rng, 0.25) ? montant(rng, ca, 0.002, 0.01) : 0
    p.pf = chance(rng, 0.5) ? montant(rng, ca, 0.002, 0.01) : 0
    p.cf = montant(rng, ca, ...profil.cf)
    p.pex = chance(rng, 0.25) ? montant(rng, ca, 0.002, 0.02) : 0
    p.cex = chance(rng, 1 / 3) ? montant(rng, ca, 0.002, 0.02) : 0
    p.part = 0
    let r = calculer(p)
    if (r.ebe < 0.02 * ca) continue
    if (chance(rng, 0.2) && r.rcai + r.rex >= 300000) {
      p.part = arrondi((r.rcai + r.rex) * entre(rng, 0.03, 0.07))
      r = calculer(p)
    }
    if (mauvaise ? r.rn >= 0 : r.rn <= 0) continue
    const e = construire(nom, activite, p, r)
    if (!verifierEntreprise(e).length) return e
  }
  throw new Error('Générateur sigCaf : aucune entreprise cohérente trouvée')
}

function construire(nom, activite, p, r) {
  const v = { ...p, ...r, autresProduits: p.autresProduits, autresCharges: p.autresCharges }
  const L = lignesDe(v)
  const lignes = ORDRE_CALCULS.map((id) => L[id])
  const escalier = [
    { id: 'ca', label: 'Chiffre d’affaires', montant: v.ca, formule: 'Chiffre d’affaires = ventes de la période (production vendue)', calcul: fmtEuro(v.ca) },
    ...['production', 'va', 'ebe', 're', 'rcai', 'rn'].map((id) => ({ id, label: L[id].label, montant: L[id].attendu, formule: L[id].formule, calcul: L[id].calcul })),
  ]
  const caf = { id: 'caf', label: 'CAF', montant: v.cafAdd, formule: L.cafAdd.formule, calcul: L.cafAdd.calcul, formuleSous: L.cafSous.formule, calculSous: L.cafSous.calcul }
  return {
    nom, activite,
    ca: v.ca, caN1: v.caN1,
    compte: compteDe(v),
    notes: [
      'Cette entreprise ne vend pas de marchandises : il n’y a pas de marge commerciale, la valeur ajoutée part de la production de l’exercice.',
      'Les produits financiers et exceptionnels sont tous encaissables et les charges financières et exceptionnelles toutes décaissables.',
    ],
    lignes, escalier, caf,
    valeurs: v,
  }
}

// Conditions utilisables dans le contenu (propositions d'analyse du JSON).
const conditions = {
  ca_hausse: (e) => e.valeurs.tVarCA > 0,
  ca_baisse: (e) => e.valeurs.tVarCA < 0,
  rn_positif: (e) => e.valeurs.rn > 0,
  rn_negatif: (e) => e.valeurs.rn < 0,
  caf_positive: (e) => e.valeurs.cafAdd > 0,
  caf_negative: (e) => e.valeurs.cafAdd < 0,
}

// Valeurs insérées dans les gabarits de phrases ({tVarCA}, {rn}…).
const variables = (e) => {
  const v = e.valeurs
  return {
    nom: e.nom,
    tVarCA: fmtNombre(Math.abs(v.tVarCA), 1),
    tVA: fmtNombre(v.tVA, 1),
    tEBE: fmtNombre(v.tEBE, 1),
    tMarge: fmtNombre(Math.abs(v.tMarge), 1),
    rn: fmtEuro(Math.abs(v.rn)),
    caf: fmtEuro(Math.abs(v.cafAdd)),
    dot: fmtEuro(v.dot),
  }
}

// Cas d'analyse : choisit la conclusion de l'analyse modèle.
const cas = (e) => `${e.valeurs.rn > 0 ? 'rn_positif' : 'rn_negatif'}_${e.valeurs.cafAdd > 0 ? 'caf_positive' : 'caf_negative'}`

// Générateurs de la matière (nom → objet { generer, conditions, variables, cas }), agrégés par generateurs/index.js.
export default {
  sigCaf: { id: 'sigCaf', generer: genererSigCaf, conditions, variables, cas },
}
export const sigCaf = genererSigCaf

// Correction d'une saisie : { statut: 'juste' | 'faux', message? } (message ciblé pour une erreur classique).
export function corriger(ligne, valeur) {
  if (estJuste(valeur, ligne.attendu, ligne.unite)) return { statut: 'juste' }
  const piege = (ligne.pieges || []).find((x) => estJuste(valeur, x.valeur, ligne.unite, x.tol ?? tolerance(ligne.unite)))
  return piege ? { statut: 'faux', message: piege.message } : { statut: 'faux' }
}
