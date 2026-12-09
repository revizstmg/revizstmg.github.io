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

// ---------------------------------------------------------------------------
// Générateurs des Labos par chapitre du programme (contrat : docs/LABO.md, section 4).
// Fonctions (rng) => énoncé { titre, consigne, contexte, lignes, analyse }. Toutes les valeurs dérivent des mêmes tirages.
// ---------------------------------------------------------------------------
const choisir = (rng, liste) => liste[Math.floor(rng() * liste.length)]
const entierEntre = (rng, a, b) => a + Math.floor(rng() * (b - a + 1))
const centimes = (x) => Math.round(x * 100) / 100
const NBSP = ' '
const e0 = (n) => fmtEuro(n)
const e2 = (n) => `${fmtNombre(n, 2)}${NBSP}€`
const pc = (n) => `${fmtNombre(n, Number.isInteger(n) ? 0 : 1)}${NBSP}%`
const erreur = (valeur, message, tolerance) => ({ valeur, message, ...(tolerance !== undefined ? { tolerance } : {}) })
// Garde seulement les erreurs classiques qui ne coïncident pas avec la bonne réponse.
const piegesDe = (reponse, liste, tol = 0.5) => liste.filter((x) => x && Number.isFinite(x.valeur) && Math.abs(x.valeur - reponse) > tol)
const NOMS_PME = ['Atelier Nacre', 'Maison Orvane', 'Brisolys', 'Lumenis', 'Kaolinor', 'Ferrochaud', 'Zéphyr Composites', 'Optivane', 'Cordelia', 'Vertigo SAS', 'Orvelle', 'Mécavion']

// 1. Compte de résultat et bilan : résultat de l'exercice, total de l'actif, capitaux propres.
function genererResultatBilan(rng = Math.random) {
  if (rng() < 0.4) return genererJournal(rng)
  const nom = choisir(rng, NOMS_PME)
  const ventes = 50000 * entierEntre(rng, 6, 20)
  const mauvaise = rng() < 0.2
  const achats = 10000 * entierEntre(rng, Math.floor((ventes * 0.28) / 10000), Math.floor((ventes * 0.4) / 10000))
  const salaires = 10000 * entierEntre(rng, Math.floor((ventes * (mauvaise ? 0.42 : 0.2)) / 10000), Math.floor((ventes * (mauvaise ? 0.5 : 0.3)) / 10000))
  const autres = 10000 * entierEntre(rng, Math.max(1, Math.floor((ventes * 0.05) / 10000)), Math.max(2, Math.floor((ventes * 0.1) / 10000)))
  const dotation = 5000 * entierEntre(rng, 2, 8)
  const charges = achats + salaires + autres + dotation
  const resultat = ventes - charges
  const immo = 20000 * entierEntre(rng, 6, 30)
  const stocks = 10000 * entierEntre(rng, 2, 10)
  const creances = 10000 * entierEntre(rng, 2, 12)
  const treso = 10000 * entierEntre(rng, 1, 10)
  const actif = immo + stocks + creances + treso
  const dettesFin = 10000 * entierEntre(rng, 3, Math.floor(actif / 40000))
  const dettesExpl = 10000 * entierEntre(rng, 2, 10)
  const cp = actif - dettesFin - dettesExpl
  if (resultat === 0 || cp <= 0) return genererResultatBilan(rng)
  const bilan = resultat > 0
  return {
    titre: `${nom} : résultat et bilan`,
    consigne: 'Calcule le résultat de l’exercice, puis complète le bilan. Les capitaux propres incluent le résultat.',
    contexte: [
      { libelle: 'Ventes (produits)', valeur: ventes, unite: '€' },
      { libelle: 'Achats consommés', valeur: achats, unite: '€' },
      { libelle: 'Salaires', valeur: salaires, unite: '€' },
      { libelle: 'Autres charges', valeur: autres, unite: '€' },
      { libelle: 'Dotation aux amortissements', valeur: dotation, unite: '€' },
      { libelle: 'Immobilisations', valeur: immo, unite: '€' },
      { libelle: 'Stocks', valeur: stocks, unite: '€' },
      { libelle: 'Créances clients', valeur: creances, unite: '€' },
      { libelle: 'Banque et caisse', valeur: treso, unite: '€' },
      { libelle: 'Dettes financières', valeur: dettesFin, unite: '€' },
      { libelle: 'Dettes d’exploitation', valeur: dettesExpl, unite: '€' },
    ],
    lignes: [
      { id: 'charges', libelle: 'Total des charges', unite: '€', reponse: charges,
        formule: `Total des charges = achats + salaires + autres charges + dotation = ${fmtNombre(achats)} + ${fmtNombre(salaires)} + ${fmtNombre(autres)} + ${fmtNombre(dotation)} = ${e0(charges)}`,
        erreursClassiques: piegesDe(charges, [erreur(charges - dotation, 'Tu as oublié la dotation aux amortissements : c’est bien une charge.'), erreur(achats + salaires, 'Additionne toutes les charges : achats, salaires, autres charges et dotation.')]) },
      { id: 'resultat', libelle: 'Résultat de l’exercice (négatif si perte)', unite: '€', reponse: resultat,
        formule: `Résultat = produits − charges = ${fmtNombre(ventes)} − ${fmtNombre(charges)} = ${e0(resultat)}`,
        erreursClassiques: piegesDe(resultat, [erreur(-resultat, 'Attention au sens : résultat = produits − charges.'), erreur(ventes - charges + dotation, 'Tu as oublié la dotation aux amortissements dans les charges.')]) },
      { id: 'actif', libelle: 'Total de l’actif', unite: '€', reponse: actif,
        formule: `Total actif = immobilisations + stocks + créances + banque = ${fmtNombre(immo)} + ${fmtNombre(stocks)} + ${fmtNombre(creances)} + ${fmtNombre(treso)} = ${e0(actif)}`,
        erreursClassiques: piegesDe(actif, [erreur(actif - treso, 'Tu as oublié la trésorerie : banque et caisse sont à l’actif.')]) },
      { id: 'dettes', libelle: 'Total des dettes', unite: '€', reponse: dettesFin + dettesExpl,
        formule: `Total des dettes = dettes financières + dettes d’exploitation = ${fmtNombre(dettesFin)} + ${fmtNombre(dettesExpl)} = ${e0(dettesFin + dettesExpl)}`,
        erreursClassiques: piegesDe(dettesFin + dettesExpl, [erreur(dettesFin, 'Ajoute aussi les dettes d’exploitation (fournisseurs, État).')]) },
      { id: 'cp', libelle: 'Capitaux propres', unite: '€', reponse: cp,
        formule: `Actif = passif, donc capitaux propres = total actif − dettes financières − dettes d’exploitation = ${fmtNombre(actif)} − ${fmtNombre(dettesFin)} − ${fmtNombre(dettesExpl)} = ${e0(cp)}`,
        erreursClassiques: piegesDe(cp, [erreur(actif - dettesFin, 'Retire aussi les dettes d’exploitation : le total du passif est égal à celui de l’actif.'), erreur(actif, 'Les capitaux propres ne sont qu’une partie du passif : retire les dettes.')]) },
      { id: 'capital', libelle: 'Capitaux propres avant le résultat de l’exercice', unite: '€', reponse: cp - resultat,
        formule: `Les capitaux propres incluent le résultat, donc avant résultat = ${fmtNombre(cp)} − (${fmtNombre(resultat)}) = ${e0(cp - resultat)}`,
        erreursClassiques: piegesDe(cp - resultat, [erreur(cp + resultat, 'Retire le résultat des capitaux propres (et ajoute une perte).')]) },
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'Le résultat de l’exercice est un bénéfice.', vraie: bilan },
        { id: 'b', texte: 'Le résultat de l’exercice est une perte.', vraie: !bilan },
        { id: 'c', texte: 'Le total de l’actif est égal au total du passif.', vraie: true },
        { id: 'd', texte: 'Le résultat se reporte à l’actif du bilan.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `${nom} réalise ${bilan ? 'un bénéfice' : 'une perte'} de ${e0(Math.abs(resultat))} (produits − charges). Ce résultat est reporté au passif, dans les capitaux propres. Comme actif = passif, les capitaux propres valent ${e0(cp)}.` },
    },
  }
}

// 1 bis. Écritures du journal : une vente à crédit et un achat à crédit (partie double, TVA).
function genererJournal(rng) {
  const nom = choisir(rng, NOMS_PME)
  const taux = choisir(rng, [20, 10])
  const htV = 500 * entierEntre(rng, 2, 20)
  const htA = 100 * entierEntre(rng, 5, Math.floor(htV / 100) - 1)
  const tvaV = (htV * taux) / 100
  const ttcV = htV + tvaV
  const tvaA = (htA * taux) / 100
  const ttcA = htA + tvaA
  const marge = htV - htA
  const t = fmtNombre(taux / 100, 2)
  return {
    titre: `${nom} : une vente et un achat à crédit`,
    consigne: `Enregistre la vente puis l’achat de marchandises, tous deux à crédit. TVA au taux de ${taux} %.`,
    contexte: [
      { libelle: 'Vente de marchandises (HT)', valeur: htV, unite: '€' },
      { libelle: 'Achat de marchandises (HT)', valeur: htA, unite: '€' },
      { libelle: 'Taux de TVA', valeur: pc(taux) },
    ],
    lignes: [
      { id: 'tvaV', libelle: 'TVA collectée sur la vente (crédit du compte 44571)', unite: '€', reponse: tvaV,
        formule: `TVA collectée = HT × taux = ${fmtNombre(htV)} × ${t} = ${e0(tvaV)}`,
        erreursClassiques: piegesDe(tvaV, [erreur(ttcV, 'Tu as donné le TTC : la TVA est seulement la taxe ajoutée au HT.')]) },
      { id: 'ttcV', libelle: 'Montant débité au compte 411 Clients', unite: '€', reponse: ttcV,
        formule: `Le client doit le TTC = HT + TVA = ${fmtNombre(htV)} + ${fmtNombre(tvaV)} = ${e0(ttcV)}`,
        erreursClassiques: piegesDe(ttcV, [erreur(htV, 'La créance sur le client porte sur le TTC, pas sur le HT.')]) },
      { id: 'credV', libelle: 'Total des crédits de l’écriture de vente (707 et 44571)', unite: '€', reponse: ttcV,
        formule: `Crédits = ventes HT + TVA collectée = ${fmtNombre(htV)} + ${fmtNombre(tvaV)} = ${e0(ttcV)} : égal au débit de 411`,
        erreursClassiques: piegesDe(ttcV, [erreur(htV, 'Ajoute la TVA collectée : débits et crédits doivent être égaux.')]) },
      { id: 'tvaA', libelle: 'TVA déductible sur l’achat (débit du compte 44566)', unite: '€', reponse: tvaA,
        formule: `TVA déductible = HT × taux = ${fmtNombre(htA)} × ${t} = ${e0(tvaA)}`,
        erreursClassiques: piegesDe(tvaA, [erreur(ttcA, 'Tu as donné le TTC : la TVA est seulement la taxe.')]) },
      { id: 'ttcA', libelle: 'Montant crédité au compte 401 Fournisseurs', unite: '€', reponse: ttcA,
        formule: `La dette envers le fournisseur porte sur le TTC = ${fmtNombre(htA)} + ${fmtNombre(tvaA)} = ${e0(ttcA)}`,
        erreursClassiques: piegesDe(ttcA, [erreur(htA, 'Le fournisseur doit être crédité du TTC, sinon débit ≠ crédit.')]) },
      { id: 'debA', libelle: 'Total des débits de l’écriture d’achat (607 et 44566)', unite: '€', reponse: ttcA,
        formule: `Débits = achats HT + TVA déductible = ${fmtNombre(htA)} + ${fmtNombre(tvaA)} = ${e0(ttcA)} : égal au crédit de 401`,
        erreursClassiques: piegesDe(ttcA, [erreur(htA, 'Ajoute la TVA déductible : débits et crédits doivent être égaux.')]) },
      { id: 'tvaDue', libelle: 'TVA à décaisser sur ces deux opérations', unite: '€', reponse: tvaV - tvaA,
        formule: `TVA à décaisser = collectée − déductible = ${fmtNombre(tvaV)} − ${fmtNombre(tvaA)} = ${e0(tvaV - tvaA)}`,
        erreursClassiques: piegesDe(tvaV - tvaA, [erreur(tvaV + tvaA, 'La TVA déductible se retire de la TVA collectée.')]) },
      { id: 'marge', libelle: 'Marge sur ces marchandises (ventes HT − achats HT)', unite: '€', reponse: marge,
        formule: `Marge = ${fmtNombre(htV)} − ${fmtNombre(htA)} = ${e0(marge)}`,
        erreursClassiques: piegesDe(marge, [erreur(ttcV - ttcA, 'Compare des montants HT : la TVA n’est ni un produit ni une charge.')]) },
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'Dans l’écriture de vente, le compte 411 Clients est débité du TTC.', vraie: true },
        { id: 'b', texte: 'La TVA collectée est inscrite au débit.', vraie: false },
        { id: 'c', texte: 'Dans chaque écriture, le total des débits est égal au total des crédits.', vraie: true },
        { id: 'd', texte: 'La TVA déductible est une dette envers l’État.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `${nom} vend ${e0(htV)} HT (client débité de ${e0(ttcV)}) et achète ${e0(htA)} HT (fournisseur crédité de ${e0(ttcA)}). Chaque écriture est équilibrée. Elle collecte ${e0(tvaV)} de TVA et en déduit ${e0(tvaA)} : elle reverse ${e0(tvaV - tvaA)} à l’État.` },
    },
  }
}

// 2. TVA : taux, HT et TTC, TVA collectée, déductible, à décaisser.
function genererTva(rng = Math.random) {
  const taux = choisir(rng, [20, 10, 5.5])
  const htA = 200 * entierEntre(rng, 1, 10)
  const tvaA = centimes((htA * taux) / 100)
  const ttcA = htA + tvaA
  const htB = 200 * entierEntre(rng, 1, 10)
  const ttcB = centimes(htB * (1 + taux / 100))
  const tvaB = centimes(ttcB - htB)
  // Dans 30 % des cas, un gros investissement fait basculer le mois en crédit de TVA.
  const creditTva = rng() < 0.3
  const ventes = creditTva ? 1000 * entierEntre(rng, 5, 12) : 1000 * entierEntre(rng, 20, 60)
  const achats = creditTva ? 1000 * entierEntre(rng, 5, 10) : 1000 * entierEntre(rng, 5, 14)
  const immo = creditTva ? 1000 * entierEntre(rng, 15, 30) : 1000 * entierEntre(rng, 1, 5)
  const collectee = ventes * 0.2
  const deductible = (achats + immo) * 0.2
  const decaisser = collectee - deductible
  const coef = 1 + taux / 100
  return {
    titre: 'TVA d’une entreprise fictive',
    consigne: 'Calcule la TVA des articles, puis la TVA du mois (taux normal de 20 % pour les ventes, achats et immobilisations).',
    contexte: [
      { libelle: 'Taux de TVA des articles A et B', valeur: pc(taux) },
      { libelle: 'Article A : prix hors taxes', valeur: htA, unite: '€' },
      { libelle: 'Article B : prix toutes taxes comprises', valeur: ttcB, unite: '€' },
      { libelle: 'Ventes du mois (HT)', valeur: ventes, unite: '€' },
      { libelle: 'Achats du mois (HT)', valeur: achats, unite: '€' },
      { libelle: 'Machine achetée (HT)', valeur: immo, unite: '€' },
    ],
    lignes: [
      { id: 'tvaA', libelle: 'TVA de l’article A', unite: '€', reponse: tvaA, entier: false, tolerance: 0.01,
        formule: `TVA = HT × taux = ${fmtNombre(htA)} × ${fmtNombre(taux / 100, taux % 1 ? 3 : 2)} = ${e2(tvaA)}`,
        erreursClassiques: piegesDe(tvaA, [erreur(ttcA, 'Tu as donné le prix TTC : la TVA est seulement l’impôt ajouté au HT.', 0.01)], 0.01) },
      { id: 'ttcA', libelle: 'Prix TTC de l’article A', unite: '€', reponse: ttcA, entier: false, tolerance: 0.01,
        formule: `TTC = HT × (1 + taux) = ${fmtNombre(htA)} × ${fmtNombre(coef, taux % 1 ? 3 : 2)} = ${e2(ttcA)}`,
        erreursClassiques: piegesDe(ttcA, [erreur(tvaA, 'Tu as donné la TVA seule : il faut l’ajouter au prix HT.', 0.01)], 0.01) },
      { id: 'htB', libelle: 'Prix HT de l’article B', unite: '€', reponse: htB, entier: false, tolerance: 0.01,
        formule: `HT = TTC ÷ (1 + taux) = ${fmtNombre(ttcB, ttcB % 1 ? 2 : 0)} ÷ ${fmtNombre(coef, taux % 1 ? 3 : 2)} = ${e0(htB)}`,
        erreursClassiques: piegesDe(htB, [erreur(centimes(ttcB * (1 - taux / 100)), 'On ne « retire pas le pourcentage » : il faut diviser le TTC par (1 + taux).', 0.02)], 0.01) },
      { id: 'tvaB', libelle: 'TVA de l’article B', unite: '€', reponse: tvaB, entier: false, tolerance: 0.01,
        formule: `TVA = TTC − HT = ${fmtNombre(ttcB, ttcB % 1 ? 2 : 0)} − ${fmtNombre(htB)} = ${e2(tvaB)}`,
        erreursClassiques: piegesDe(tvaB, [erreur(centimes(ttcB * (taux / 100)), 'Tu as appliqué le taux au TTC : la TVA est TTC − HT, ou HT × taux.', 0.02)], 0.01) },
      { id: 'collectee', libelle: 'TVA collectée du mois', unite: '€', reponse: collectee,
        formule: `TVA collectée = ventes HT × 20 % = ${fmtNombre(ventes)} × 0,20 = ${e0(collectee)}`,
        erreursClassiques: piegesDe(collectee, [erreur(ventes * 1.2, 'Tu as calculé le TTC des ventes : la TVA collectée est seulement la taxe.')]) },
      { id: 'dedAchats', libelle: 'TVA déductible sur les achats', unite: '€', reponse: achats * 0.2,
        formule: `TVA déductible sur achats = achats HT × 20 % = ${fmtNombre(achats)} × 0,20 = ${e0(achats * 0.2)}`,
        erreursClassiques: piegesDe(achats * 0.2, [erreur(achats * 1.2, 'Tu as calculé le TTC des achats : la TVA seule est demandée.')]) },
      { id: 'dedImmo', libelle: 'TVA déductible sur la machine', unite: '€', reponse: immo * 0.2,
        formule: `TVA sur immobilisation = prix HT × 20 % = ${fmtNombre(immo)} × 0,20 = ${e0(immo * 0.2)}`,
        erreursClassiques: piegesDe(immo * 0.2, [erreur(immo, 'Tu as recopié le prix HT de la machine : applique le taux de 20 %.')]) },
      { id: 'deductible', libelle: 'TVA déductible du mois (achats et machine)', unite: '€', reponse: deductible,
        formule: `TVA déductible = (achats + machine) × 20 % = (${fmtNombre(achats)} + ${fmtNombre(immo)}) × 0,20 = ${e0(deductible)}`,
        erreursClassiques: piegesDe(deductible, [erreur(achats * 0.2, 'Tu as oublié la TVA sur la machine : elle est aussi déductible.')]) },
      { id: 'decaisser', libelle: 'TVA à décaisser (négative : crédit de TVA)', unite: '€', reponse: decaisser,
        formule: `TVA à décaisser = collectée − déductible = ${fmtNombre(collectee)} − ${fmtNombre(deductible)} = ${e0(decaisser)}`,
        erreursClassiques: piegesDe(decaisser, [erreur(collectee - achats * 0.2, 'Tu as oublié la TVA déductible sur la machine.'), erreur(deductible - collectee, 'Attention au sens : collectée − déductible.')]) },
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'La TVA à décaisser est inférieure à la TVA collectée.', vraie: true },
        { id: 'b', texte: 'La TVA payée sur la machine vient s’ajouter à la TVA déductible des achats.', vraie: true },
        { id: 'c', texte: 'La TVA collectée est un gain pour l’entreprise.', vraie: false },
        { id: 'e', texte: 'Ce mois-ci, l’entreprise a un crédit de TVA : l’État lui doit de l’argent.', vraie: creditTva },
        { id: 'f', texte: 'Ce mois-ci, l’entreprise doit reverser de la TVA à l’État.', vraie: !creditTva },
        { id: 'd', texte: 'Pour retrouver le HT, on retire le pourcentage de TVA au prix TTC.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `L’entreprise collecte ${e0(collectee)} de TVA et en récupère ${e0(deductible)} sur ses achats et sa machine. ${creditTva ? `La TVA déductible dépasse la collectée : elle a un crédit de TVA de ${e0(-decaisser)}, reporté ou remboursé.` : `Elle reverse ${e0(decaisser)} à l’État.`} La TVA n’est pas une charge pour elle : c’est le consommateur final qui la supporte.` },
    },
  }
}

// 3. Facture (réductions, escompte, TVA, net à payer) et paie (net, coût employeur).
function genererFacturePaie(rng = Math.random) {
  const q = 10 * entierEntre(rng, 2, 10)
  const pu = 10 * entierEntre(rng, 1, 8)
  const brut = q * pu
  const remise = choisir(rng, [5, 10, 15])
  const escompteTaux = choisir(rng, [1, 2, 3])
  // Une fois sur deux, un rabais pour retard de livraison s'ajoute à la remise (les deux se calculent sur le brut).
  const rabaisTaux = rng() < 0.5 ? choisir(rng, [2, 4, 5]) : 0
  const remiseMt = centimes((brut * remise) / 100)
  const rabaisMt = centimes((brut * rabaisTaux) / 100)
  const nc = centimes(brut - remiseMt - rabaisMt)
  const esc = centimes((nc * escompteTaux) / 100)
  const nf = centimes(nc - esc)
  const tva = centimes(nf * 0.2)
  const nap = centimes(nf + tva)
  const salaireBrut = 100 * entierEntre(rng, 15, 40)
  const salaireNet = centimes(salaireBrut * 0.78)
  const patronales = centimes(salaireBrut * 0.42)
  const cout = salaireBrut + patronales
  const salariales = centimes(salaireBrut * 0.22)
  const ligne = (id, libelle, reponse, formule, erreurs) => ({ id, libelle, unite: '€', reponse, entier: false, tolerance: 0.01, formule, erreursClassiques: piegesDe(reponse, erreurs, 0.01) })
  return {
    titre: 'Une facture à régler et un salarié',
    consigne: 'Calcule dans l’ordre : réductions commerciales (remise, et rabais s’il y en a) sur le brut, escompte sur le net commercial, TVA sur le net financier. Arrondis au centime. Pour la paie : cotisations salariales de 22 %, patronales de 42 %.',
    contexte: [
      { libelle: 'Quantité commandée', valeur: q },
      { libelle: 'Prix unitaire HT', valeur: pu, unite: '€' },
      { libelle: 'Remise commerciale', valeur: pc(remise) },
      ...(rabaisTaux ? [{ libelle: 'Rabais pour retard de livraison', valeur: pc(rabaisTaux) }] : []),
      { libelle: 'Escompte pour paiement rapide', valeur: pc(escompteTaux) },
      { libelle: 'Taux de TVA', valeur: pc(20) },
      { libelle: 'Salaire brut mensuel d’un employé', valeur: salaireBrut, unite: '€' },
    ],
    lignes: [
      ligne('brut', 'Prix brut HT', brut, `Brut = quantité × prix unitaire = ${fmtNombre(q)} × ${fmtNombre(pu)} = ${e0(brut)}`,
        [erreur(pu, 'Multiplie le prix unitaire par la quantité commandée.', 0.01)]),
      ligne('nc', 'Net commercial', nc, `Net commercial = brut − remise${rabaisTaux ? ' − rabais' : ''} = ${fmtNombre(brut)} − ${fmtNombre(remiseMt, 2)}${rabaisTaux ? ` − ${fmtNombre(rabaisMt, 2)}` : ''} = ${e2(nc)}`,
        [erreur(brut, 'Tu as oublié de retirer les réductions commerciales du prix brut.', 0.01), erreur(centimes(brut - remiseMt), 'Retire aussi le rabais : les trois R (rabais, remise, ristourne) se déduisent du brut.', 0.01)]),
      ligne('esc', 'Escompte', esc, `Escompte = net commercial × ${fmtNombre(escompteTaux)} % = ${fmtNombre(nc, 2)} × ${fmtNombre(escompteTaux / 100, 2)} = ${e2(esc)}`,
        [erreur(centimes((brut * escompteTaux) / 100), 'L’escompte se calcule sur le net commercial, pas sur le brut.', 0.01)]),
      ligne('nf', 'Net financier', nf, `Net financier = net commercial − escompte = ${fmtNombre(nc, 2)} − ${fmtNombre(esc, 2)} = ${e2(nf)}`,
        [erreur(nc, 'Tu as oublié de retirer l’escompte du net commercial.', 0.01)]),
      ligne('tva', 'TVA', tva, `TVA = net financier × 20 % = ${fmtNombre(nf, 2)} × 0,20 = ${e2(tva)}`,
        [erreur(centimes(brut * 0.2), 'La TVA se calcule sur le net financier, pas sur le brut.', 0.01), erreur(centimes(nc * 0.2), 'La TVA se calcule après l’escompte : sur le net financier.', 0.01)]),
      ligne('nap', 'Net à payer TTC', nap, `Net à payer = net financier + TVA = ${fmtNombre(nf, 2)} + ${fmtNombre(tva, 2)} = ${e2(nap)}`,
        [erreur(nf, 'Tu as oublié d’ajouter la TVA.', 0.01), erreur(centimes(brut * 1.2), 'Tu as ignoré les réductions : remise et escompte se déduisent avant la TVA.', 0.01)]),
      ligne('salariales', 'Cotisations salariales (22 % du brut)', salariales, `Cotisations salariales = brut × 22 % = ${fmtNombre(salaireBrut)} × 0,22 = ${e2(salariales)}`,
        [erreur(patronales, 'Les cotisations salariales sont de 22 % du brut ; les 42 % sont les cotisations patronales.', 0.01)]),
      ligne('net', 'Salaire net de l’employé', salaireNet, `Net = brut − cotisations salariales = ${fmtNombre(salaireBrut)} − 22 % = ${fmtNombre(salaireBrut)} × 0,78 = ${e2(salaireNet)}`,
        [erreur(salaireBrut, 'Tu as recopié le brut : retire les cotisations salariales de 22 %.', 0.01)]),
      ligne('patronales', 'Cotisations patronales (42 % du brut)', patronales, `Cotisations patronales = brut × 42 % = ${fmtNombre(salaireBrut)} × 0,42 = ${e2(patronales)}`,
        [erreur(salariales, 'Les cotisations patronales sont de 42 % du brut (celles de 22 % sont retenues sur le salarié).', 0.01)]),
      ligne('cout', 'Coût total pour l’employeur', cout, `Coût employeur = brut + cotisations patronales = ${fmtNombre(salaireBrut)} + ${fmtNombre(patronales)} = ${e2(cout)}`,
        [erreur(salaireNet, 'Le coût employeur n’est pas le net : il ajoute les cotisations patronales au brut.', 0.01), erreur(salaireBrut, 'Ajoute les cotisations patronales (42 % du brut) au salaire brut.', 0.01)]),
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'La TVA se calcule sur le net financier.', vraie: true },
        { id: 'b', texte: 'L’escompte se calcule sur le net commercial.', vraie: true },
        { id: 'c', texte: 'La remise commerciale s’enregistre dans un compte à part.', vraie: false },
        ...(rabaisTaux ? [{ id: 'e', texte: 'Le rabais et la remise se retirent tous les deux du prix brut pour obtenir le net commercial.', vraie: true }] : [{ id: 'e', texte: 'Cette facture comporte une remise, une réduction commerciale qui se déduit du brut.', vraie: true }]),
        { id: 'd', texte: 'Le coût pour l’employeur est égal au salaire net perçu.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `Le net à payer (${e2(nap)}) est inférieur au brut TTC grâce à la remise et à l’escompte. Côté paie, l’employé touche ${e2(salaireNet)} alors que l’employeur dépense ${e2(cout)} : les cotisations patronales s’ajoutent au brut.` },
    },
  }
}

// 4. Fin d'exercice : coût d'acquisition, amortissement linéaire, VNC, coût des marchandises vendues, dépréciation.
function genererInventaire(rng = Math.random) {
  const duree = choisir(rng, [4, 5, 8, 10])
  const annuite = 500 * entierEntre(rng, 4, 16)
  const acquisition = annuite * duree
  const transport = 100 * entierEntre(rng, 2, 8)
  const installation = 100 * entierEntre(rng, 3, 15)
  const prix = acquisition - transport - installation
  const n = entierEntre(rng, 2, duree - 1)
  const cumul = annuite * n
  const vnc = acquisition - cumul
  const si = 1000 * entierEntre(rng, 2, 12)
  const achats = 1000 * entierEntre(rng, 20, 60)
  let sf = 1000 * entierEntre(rng, 2, 15)
  if (sf === si) sf += 1000
  const cmv = achats + si - sf
  const creanceHt = 1000 * entierEntre(rng, 1, 10)
  const creanceTtc = creanceHt * 1.2
  const risque = choisir(rng, [10, 20, 25, 40, 50])
  const deprec = (creanceHt * risque) / 100
  const ligne = (id, libelle, reponse, formule, erreurs) => ({ id, libelle, unite: '€', reponse, formule, erreursClassiques: piegesDe(reponse, erreurs) })
  return {
    titre: 'Travaux de fin d’exercice',
    consigne: 'Une entreprise fictive prépare son inventaire : une machine, des marchandises et un client douteux. Amortissement linéaire sans valeur résiduelle.',
    contexte: [
      { libelle: 'Machine : prix d’achat HT', valeur: prix, unite: '€' },
      { libelle: 'Transport', valeur: transport, unite: '€' },
      { libelle: 'Installation', valeur: installation, unite: '€' },
      { libelle: 'Durée d’utilisation', valeur: `${duree} ans` },
      { libelle: 'Années écoulées', valeur: `${n} ans` },
      { libelle: 'Stock initial de marchandises', valeur: si, unite: '€' },
      { libelle: 'Achats de marchandises', valeur: achats, unite: '€' },
      { libelle: 'Stock final de marchandises', valeur: sf, unite: '€' },
      { libelle: 'Créance d’un client douteux (HT)', valeur: creanceHt, unite: '€' },
      { libelle: 'Risque de non-paiement estimé', valeur: pc(risque) },
    ],
    lignes: [
      ligne('acq', 'Coût d’acquisition de la machine', acquisition, `Coût d’acquisition = prix HT + transport + installation = ${fmtNombre(prix)} + ${fmtNombre(transport)} + ${fmtNombre(installation)} = ${e0(acquisition)}`,
        [erreur(prix, 'Ajoute les frais nécessaires à la mise en service : transport et installation.'), erreur(prix + transport, 'Tu as oublié les frais d’installation.')]),
      ligne('annuite', 'Annuité d’amortissement', annuite, `Annuité = valeur d’origine ÷ durée = ${fmtNombre(acquisition)} ÷ ${duree} = ${e0(annuite)}`,
        [erreur(prix / duree, 'Pars de la valeur d’origine (prix + frais), pas du seul prix d’achat.', 1)]),
      ligne('cumul', `Cumul des amortissements après ${n} ans`, cumul, `Cumul = ${n} × annuité = ${n} × ${fmtNombre(annuite)} = ${e0(cumul)}`,
        [erreur(annuite, 'Multiplie l’annuité par le nombre d’années écoulées.')]),
      ligne('vnc', `Valeur nette comptable après ${n} ans`, vnc, `VNC = valeur d’origine − cumul = ${fmtNombre(acquisition)} − ${n} × ${fmtNombre(annuite)} = ${e0(vnc)}`,
        [erreur(cumul, 'Tu as donné le cumul des amortissements : la VNC est ce qui reste.'), erreur(acquisition - annuite, 'Retire le cumul de toutes les annuités écoulées, pas seulement une.')]),
      ligne('cmv', 'Coût d’achat des marchandises vendues', cmv, `Coût d’achat des marchandises vendues = achats + stock initial − stock final = ${fmtNombre(achats)} + ${fmtNombre(si)} − ${fmtNombre(sf)} = ${e0(cmv)}`,
        [erreur(achats, 'Tiens compte de la variation de stock : on ne compte que ce qui a été consommé.'), erreur(achats - si + sf, 'Le stock initial s’ajoute et le stock final se retire.')]),
      ligne('variation', 'Augmentation du stock sur l’exercice (négative si le stock baisse)', sf - si, `Augmentation du stock = stock final − stock initial = ${fmtNombre(sf)} − ${fmtNombre(si)} = ${e0(sf - si)}`,
        [erreur(si - sf, 'Attention au sens : stock final − stock initial (positif si le stock augmente).')]),
      ligne('deprec', 'Dépréciation de la créance douteuse', deprec, `Dépréciation = créance HT × risque = ${fmtNombre(creanceHt)} × ${fmtNombre(risque)} % = ${e0(deprec)}`,
        [erreur((creanceTtc * risque) / 100, 'La dépréciation se calcule sur le montant HT, pas sur le TTC.')]),
      ligne('net', 'Valeur de la créance après dépréciation (HT)', creanceHt - deprec, `Valeur nette de la créance = créance HT − dépréciation = ${fmtNombre(creanceHt)} − ${fmtNombre(deprec)} = ${e0(creanceHt - deprec)}`,
        [erreur(creanceHt, 'Retire la dépréciation de la créance.'), erreur(deprec, 'Tu as donné la dépréciation : il reste la créance diminuée de la dépréciation.')]),
      { id: 'taux', libelle: 'Taux d’amortissement linéaire', unite: '%', reponse: 100 / duree, tolerance: 0.05,
        formule: `Taux = 100 ÷ durée = 100 ÷ ${duree} = ${fmtNombre(100 / duree, 1)} %`,
        erreursClassiques: piegesDe(100 / duree, [erreur(1 / duree, 'Tu as oublié de multiplier par 100.', 0.001)], 0.05) },
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'Le coût d’acquisition inclut le transport et l’installation.', vraie: true },
        { id: 'b', texte: 'La dépréciation d’une créance se calcule sur le montant HT.', vraie: true },
        { id: 'c', texte: 'Le stock a augmenté pendant l’exercice.', vraie: sf > si },
        { id: 'd', texte: 'Le stock a diminué pendant l’exercice.', vraie: sf < si },
        { id: 'e', texte: 'La dotation aux amortissements est une sortie d’argent chaque année.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `La machine entre à l’actif pour ${e0(acquisition)} et perd ${e0(annuite)} par an : après ${n} ans, sa valeur nette est de ${e0(vnc)}. Le stock a ${sf > si ? 'augmenté' : 'diminué'} : le coût d’achat des marchandises vendues (${e0(cmv)}) est ${sf > si ? 'inférieur' : 'supérieur'} aux achats. La dépréciation de ${e0(deprec)} constate une perte probable et réversible.` },
    },
  }
}

// 5. Bilan fonctionnel : FRNG, BFR, trésorerie nette (et vérification par la trésorerie active et passive).
function genererEquilibre(rng = Math.random) {
  const nom = choisir(rng, NOMS_PME)
  const emplois = 10000 * entierEntre(rng, 20, 60)
  const frng = 10000 * entierEntre(rng, 2, 12)
  const ressources = emplois + frng
  const bfr = 10000 * entierEntre(rng, 1, 14)
  const fournisseurs = 10000 * entierEntre(rng, 3, 10)
  const circulant = bfr + fournisseurs
  const stocks = Math.max(10000, 10000 * Math.floor((circulant * entre(rng, 0.3, 0.5)) / 10000))
  const creances = circulant - stocks
  const tn = frng - bfr
  const banque = Math.max(tn, 0) + 10000 * entierEntre(rng, 0, 3)
  const decouvert = banque - tn
  if (creances < 10000) return genererEquilibre(rng)
  const ok = tn >= 0
  return {
    titre: `${nom} : équilibre financier`,
    consigne: 'À partir du bilan fonctionnel, calcule le FRNG, le BFR et la trésorerie nette, puis vérifie-la.',
    contexte: [
      { libelle: 'Ressources stables', valeur: ressources, unite: '€' },
      { libelle: 'Emplois stables', valeur: emplois, unite: '€' },
      { libelle: 'Stocks', valeur: stocks, unite: '€' },
      { libelle: 'Créances clients', valeur: creances, unite: '€' },
      { libelle: 'Dettes fournisseurs', valeur: fournisseurs, unite: '€' },
      { libelle: 'Trésorerie active (banque, caisse)', valeur: banque, unite: '€' },
      { libelle: 'Trésorerie passive (découvert)', valeur: decouvert, unite: '€' },
    ],
    lignes: [
      { id: 'ac', libelle: 'Actif circulant d’exploitation (stocks + créances)', unite: '€', reponse: stocks + creances,
        formule: `Actif circulant d’exploitation = stocks + créances clients = ${fmtNombre(stocks)} + ${fmtNombre(creances)} = ${e0(stocks + creances)}`,
        erreursClassiques: piegesDe(stocks + creances, [erreur(stocks, 'Ajoute aussi les créances clients.')]) },
      { id: 'frng', libelle: 'FRNG', unite: '€', reponse: frng,
        formule: `FRNG = ressources stables − emplois stables = ${fmtNombre(ressources)} − ${fmtNombre(emplois)} = ${e0(frng)}`,
        erreursClassiques: piegesDe(frng, [erreur(-frng, 'Attention au sens : ressources stables − emplois stables.'), erreur(ressources + emplois, 'On soustrait les emplois stables des ressources stables.')]) },
      { id: 'bfr', libelle: 'BFR', unite: '€', reponse: bfr,
        formule: `BFR = (stocks + créances clients) − dettes fournisseurs = (${fmtNombre(stocks)} + ${fmtNombre(creances)}) − ${fmtNombre(fournisseurs)} = ${e0(bfr)}`,
        erreursClassiques: piegesDe(bfr, [erreur(stocks + creances, 'Tu as oublié de retirer les dettes fournisseurs.'), erreur(-bfr, 'Le BFR est (stocks + créances) − dettes, pas l’inverse.')]) },
      { id: 'tn', libelle: 'Trésorerie nette (négative si découvert)', unite: '€', reponse: tn,
        formule: `Trésorerie nette = FRNG − BFR = ${fmtNombre(frng)} − ${fmtNombre(bfr)} = ${e0(tn)}`,
        erreursClassiques: piegesDe(tn, [erreur(frng + bfr, 'La trésorerie nette est FRNG − BFR, pas FRNG + BFR.'), erreur(bfr - frng, 'Attention au sens : FRNG − BFR.')]) },
      { id: 'verif', libelle: 'Vérification : trésorerie active − trésorerie passive', unite: '€', reponse: tn,
        formule: `Trésorerie nette = active − passive = ${fmtNombre(banque)} − ${fmtNombre(decouvert)} = ${e0(tn)} : on retrouve FRNG − BFR`,
        erreursClassiques: piegesDe(tn, [erreur(banque + decouvert, 'Le découvert se retire de la trésorerie active.')]) },
      { id: 'bfr2', libelle: 'BFR si l’activité augmente de 50 % (stocks, créances et dettes aussi)', unite: '€', reponse: bfr * 1.5,
        formule: `Le BFR augmente comme l’activité : ${fmtNombre(bfr)} × 1,5 = ${e0(bfr * 1.5)}`,
        erreursClassiques: piegesDe(bfr * 1.5, [erreur(bfr + 50, 'Une hausse de 50 % se calcule en multipliant par 1,5.')]) },
      { id: 'tn2', libelle: 'Trésorerie nette dans ce cas (FRNG inchangé)', unite: '€', reponse: frng - bfr * 1.5,
        formule: `Trésorerie nette = FRNG − nouveau BFR = ${fmtNombre(frng)} − ${fmtNombre(bfr * 1.5)} = ${e0(frng - bfr * 1.5)}`,
        erreursClassiques: piegesDe(frng - bfr * 1.5, [erreur(tn, 'Utilise le nouveau BFR, pas l’ancien : le FRNG ne change pas.')]) },
      { id: 'besoin', libelle: 'Financement durable à trouver (0 s’il n’en faut pas)', unite: '€', reponse: Math.max(0, bfr * 1.5 - frng),
        formule: `Besoin = max(0, nouveau BFR − FRNG) = max(0, ${fmtNombre(bfr * 1.5)} − ${fmtNombre(frng)}) = ${e0(Math.max(0, bfr * 1.5 - frng))}`,
        erreursClassiques: piegesDe(Math.max(0, bfr * 1.5 - frng), [erreur(bfr * 1.5, 'Seule la part du BFR que le FRNG ne couvre pas reste à financer.'), erreur(bfr * 1.5 - frng === 0 ? 1 : frng - bfr * 1.5, 'Un besoin de financement ne peut pas être négatif : mets 0 si le FRNG suffit.')]) },
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'Le FRNG finance entièrement le BFR.', vraie: ok },
        { id: 'b', texte: 'Le BFR dépasse le FRNG : l’entreprise est en déficit de trésorerie.', vraie: !ok },
        { id: 'c', texte: 'La trésorerie nette est égale à FRNG − BFR.', vraie: true },
        { id: 'd', texte: 'La trésorerie nette est égale à FRNG + BFR.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: ok
        ? `Le FRNG (${e0(frng)}) couvre le BFR (${e0(bfr)}) : la trésorerie nette est de ${e0(tn)}. L’équilibre financier est assuré.`
        : `Le FRNG (${e0(frng)}) ne couvre pas le BFR (${e0(bfr)}) : la trésorerie nette est de ${e0(tn)}. Il faut réduire le BFR (relancer les clients, alléger les stocks) ou renforcer le FRNG (emprunt à long terme).` },
    },
  }
}

// 7. Financement et solvabilité : autofinancement, capacité de remboursement, liquidité, solvabilité, autonomie.
function genererLiquiditeSolvabilite(rng = Math.random) {
  for (let essai = 0; essai < 500; essai++) {
    const nom = choisir(rng, NOMS_PME)
    const caf = 10000 * entierEntre(rng, 3, 15)
    const c = choisir(rng, [2, 3, 4, 5, 6, 8])
    const dettesFin = caf * c
    const dct = 10000 * entierEntre(rng, 5, 15)
    const l = choisir(rng, [0.8, 1.2, 1.5, 2])
    const ac = Math.round(dct * l)
    const autres = 10000 * entierEntre(rng, 0, 5)
    const totalDettes = dettesFin + dct + autres
    const s = choisir(rng, [1.25, 2, 2.5, 4])
    const totalActif = Math.round(totalDettes * s)
    if (ac > 0.8 * totalActif) continue
    const cp = totalActif - totalDettes
    const autonomie = (cp / totalActif) * 100
    if (!Number.isInteger(autonomie)) continue
    const dividendes = 5000 * entierEntre(rng, 1, Math.floor((caf * 0.4) / 5000))
    const auto = caf - dividendes
    const k = choisir(rng, [1, 2])
    const reste = caf * k
    const invest = auto + reste
    const fmt = fmtNombre
    return {
      titre: `${nom} : financement et solvabilité`,
      consigne: 'Calcule l’autofinancement, puis les ratios de liquidité et de solvabilité.',
      contexte: [
        { libelle: 'Capacité d’autofinancement (CAF)', valeur: caf, unite: '€' },
        { libelle: 'Dividendes versés', valeur: dividendes, unite: '€' },
        { libelle: 'Dettes financières', valeur: dettesFin, unite: '€' },
        { libelle: 'Actif circulant', valeur: ac, unite: '€' },
        { libelle: 'Dettes à court terme', valeur: dct, unite: '€' },
        { libelle: 'Total de l’actif (= total du bilan)', valeur: totalActif, unite: '€' },
        { libelle: 'Total des dettes', valeur: totalDettes, unite: '€' },
        { libelle: 'Investissement à financer', valeur: invest, unite: '€' },
      ],
      lignes: [
        { id: 'auto', libelle: 'Autofinancement', unite: '€', reponse: auto,
          formule: `Autofinancement = CAF − dividendes versés = ${fmt(caf)} − ${fmt(dividendes)} = ${e0(auto)}`,
          erreursClassiques: piegesDe(auto, [erreur(caf + dividendes, 'Les dividendes distribués se retirent de la CAF.'), erreur(caf, 'Retire les dividendes versés : seule la part conservée s’autofinance.')]) },
        { id: 'reste', libelle: 'Part de l’investissement à financer par d’autres sources', unite: '€', reponse: reste,
          formule: `Reste à financer = investissement − autofinancement = ${fmt(invest)} − ${fmt(auto)} = ${e0(reste)}`,
          erreursClassiques: piegesDe(reste, [erreur(invest, 'Retire l’autofinancement : on le mobilise en premier.'), erreur(invest - caf, 'L’autofinancement est la CAF moins les dividendes, pas la CAF entière.')]) },
        { id: 'remb', libelle: 'Capacité de remboursement', unite: 'ans', reponse: c, tolerance: 0.05,
          formule: `Capacité de remboursement = dettes financières ÷ CAF = ${fmt(dettesFin)} ÷ ${fmt(caf)} = ${fmt(c)} ans`,
          erreursClassiques: piegesDe(c, [erreur(caf / dettesFin, 'Tu as inversé : dettes financières ÷ CAF.', 0.01)], 0.01) },
        { id: 'remb2', libelle: 'Capacité de remboursement si le reste est financé par emprunt', unite: 'ans', reponse: c + k, tolerance: 0.05,
          formule: `Dettes financières après emprunt = ${fmt(dettesFin)} + ${fmt(reste)} = ${fmt(dettesFin + reste)} ; ÷ CAF ${fmt(caf)} = ${fmt(c + k)} ans`,
          erreursClassiques: piegesDe(c + k, [erreur(c, 'Ajoute le nouvel emprunt aux dettes financières avant de diviser par la CAF.', 0.01)], 0.01) },
        { id: 'liquidite', libelle: 'Liquidité générale', unite: '', reponse: l, tolerance: 0.01,
          formule: `Liquidité générale = actif circulant ÷ dettes à court terme = ${fmt(ac)} ÷ ${fmt(dct)} = ${fmtNombre(l, 1)}`,
          erreursClassiques: piegesDe(l, [erreur(dct / ac, 'Tu as inversé : actif circulant ÷ dettes à court terme.', 0.01)], 0.01) },
        { id: 'solvabilite', libelle: 'Solvabilité générale', unite: '', reponse: s, tolerance: 0.01,
          formule: `Solvabilité générale = total de l’actif ÷ total des dettes = ${fmt(totalActif)} ÷ ${fmt(totalDettes)} = ${fmtNombre(s, 2)}`,
          erreursClassiques: piegesDe(s, [erreur(totalDettes / totalActif, 'Tu as inversé : total de l’actif ÷ total des dettes.', 0.01)], 0.01) },
        { id: 'cp', libelle: 'Capitaux propres (actif − dettes)', unite: '€', reponse: cp,
          formule: `Capitaux propres = total de l’actif − total des dettes = ${fmt(totalActif)} − ${fmt(totalDettes)} = ${e0(cp)}`,
          erreursClassiques: piegesDe(cp, [erreur(totalDettes, 'Le total des dettes est à retirer de l’actif, pas à recopier.')]) },
        { id: 'autonomie', libelle: 'Autonomie financière', unite: '%', reponse: autonomie,
          formule: `Autonomie financière = capitaux propres ÷ total du bilan × 100 = ${fmt(cp)} ÷ ${fmt(totalActif)} × 100 = ${pc(autonomie)}`,
          erreursClassiques: piegesDe(autonomie, [erreur(cp / totalActif, 'Tu as oublié de multiplier par 100.', 0.005)], 0.05) },
      ],
      analyse: {
        consigne: 'Choisis les phrases justes.',
        propositions: [
          { id: 'a', texte: 'La capacité de remboursement dépasse le repère indicatif de 4 ans.', vraie: c > 4 },
          { id: 'b', texte: 'La capacité de remboursement ne dépasse pas le repère indicatif de 4 ans.', vraie: c <= 4 },
          { id: 'c', texte: 'La liquidité générale est supérieure à 1.', vraie: l > 1 },
          { id: 'd', texte: 'La liquidité générale est inférieure à 1.', vraie: l < 1 },
          { id: 'e', texte: 'L’autofinancement est la CAF diminuée des dividendes versés.', vraie: true },
          { id: 'f', texte: 'Une solvabilité générale supérieure à 1 garantit le paiement des dettes.', vraie: false },
          { id: 'g', texte: 'Financer le reste par emprunt augmente la capacité de remboursement (en années).', vraie: true },
        ],
        modele: { titre: 'Analyse modèle', texte: `${nom} conserve ${e0(auto)} après dividendes. Il lui faudrait ${fmt(c)} ans de CAF pour rembourser ses dettes financières (${c > 4 ? 'plus que le repère de 4 ans : une banque serait prudente' : 'dans le repère de 4 ans'}). Sa liquidité (${fmtNombre(l, 1)}) ${l > 1 ? 'couvre' : 'ne couvre pas'} ses dettes à court terme. Les repères sont indicatifs.` },
      },
    }
  }
  throw new Error('Générateur liquiditeSolvabilite : aucun énoncé cohérent trouvé')
}

// 8. Seuil de rentabilité : MCV, taux, seuil en quantité et en euros, résultat, point mort.
function genererSeuil(rng = Math.random) {
  if (rng() < 0.4) return genererSeuilTotaux(rng)
  const produit = choisir(rng, ['burger', 'smoothie', 'pizza', 'cookie', 'sandwich'])
  let p, mcvu, tx
  for (;;) {
    p = choisir(rng, [10, 20, 25, 40, 50])
    tx = choisir(rng, [0.2, 0.25, 0.4, 0.5, 0.6, 0.75])
    mcvu = p * tx
    if (Number.isInteger(mcvu) && mcvu >= 2) break
  }
  const cvu = p - mcvu
  const seuilQ = 100 * entierEntre(rng, 3, 20)
  const f = choisir(rng, [1.2, 1.25, 1.5, 2, 2.5])
  const q = Math.round(seuilQ * f)
  const cf = mcvu * seuilQ
  const ca = q * p
  const seuilE = seuilQ * p
  const resultat = q * mcvu - cf
  const pm = (seuilQ / q) * 360
  const objectif = mcvu * 100 * entierEntre(rng, 2, 10)
  const qObjectif = seuilQ + objectif / mcvu
  const fmt = fmtNombre
  return {
    titre: `Seuil de rentabilité (${produit}s)`,
    consigne: 'Une entreprise fictive vend un seul produit. Calcule dans l’ordre.',
    contexte: [
      { libelle: 'Prix de vente unitaire HT', valeur: p, unite: '€' },
      { libelle: 'Coût variable unitaire', valeur: cvu, unite: '€' },
      { libelle: 'Charges fixes de l’année', valeur: cf, unite: '€' },
      { libelle: 'Quantité vendue dans l’année', valeur: q },
      { libelle: 'Bénéfice visé', valeur: objectif, unite: '€' },
    ],
    lignes: [
      { id: 'mcvu', libelle: 'Marge sur coût variable unitaire', unite: '€', reponse: mcvu,
        formule: `MCV unitaire = prix − coût variable unitaire = ${fmt(p)} − ${fmt(cvu)} = ${e0(mcvu)}`,
        erreursClassiques: piegesDe(mcvu, [erreur(p, 'Retire le coût variable unitaire du prix de vente.')]) },
      { id: 'taux', libelle: 'Taux de marge sur coût variable', unite: '%', reponse: tx * 100,
        formule: `Taux de MCV = MCV unitaire ÷ prix × 100 = ${fmt(mcvu)} ÷ ${fmt(p)} × 100 = ${pc(tx * 100)}`,
        erreursClassiques: piegesDe(tx * 100, [erreur((cvu / p) * 100, 'Tu as calculé la part des charges variables : le taux de MCV est la marge ÷ le prix.', 0.05), erreur(tx, 'Tu as oublié de multiplier par 100.', 0.005)], 0.05) },
      { id: 'seuilQ', libelle: 'Seuil de rentabilité en quantité', unite: 'unités', reponse: seuilQ, tolerance: 1,
        formule: `Seuil en quantité = charges fixes ÷ MCV unitaire = ${fmt(cf)} ÷ ${fmt(mcvu)} = ${fmt(seuilQ)} unités`,
        erreursClassiques: piegesDe(seuilQ, [erreur(cf / p, 'Divise par la MCV unitaire, pas par le prix de vente.', 1), erreur(cf / cvu, 'Divise par la MCV unitaire, pas par le coût variable.', 1)], 1) },
      { id: 'seuilE', libelle: 'Seuil de rentabilité en chiffre d’affaires', unite: '€', reponse: seuilE,
        formule: `Seuil en euros = charges fixes ÷ taux de MCV = ${fmt(cf)} ÷ ${fmtNombre(tx, 2)} = ${e0(seuilE)}`,
        erreursClassiques: piegesDe(seuilE, [erreur(cf / mcvu, 'Pour un seuil en euros, divise par le taux de MCV, pas par la MCV unitaire.', 1), erreur(cf, 'Divise les charges fixes par le taux de MCV.')], 1) },
      { id: 'ca', libelle: 'Chiffre d’affaires de l’année', unite: '€', reponse: ca,
        formule: `Chiffre d’affaires = quantité × prix = ${fmt(q)} × ${fmt(p)} = ${e0(ca)}`,
        erreursClassiques: piegesDe(ca, [erreur(q * cvu, 'Multiplie la quantité par le prix de vente, pas par le coût variable.')]) },
      { id: 'mcvTot', libelle: 'Marge sur coût variable totale', unite: '€', reponse: q * mcvu,
        formule: `MCV totale = quantité × MCV unitaire = ${fmt(q)} × ${fmt(mcvu)} = ${e0(q * mcvu)}`,
        erreursClassiques: piegesDe(q * mcvu, [erreur(q * mcvu - cf, 'La MCV totale se calcule avant de retirer les charges fixes.')]) },
      { id: 'resultat', libelle: 'Résultat de l’année', unite: '€', reponse: resultat,
        formule: `Résultat = quantité × MCV unitaire − charges fixes = ${fmt(q)} × ${fmt(mcvu)} − ${fmt(cf)} = ${e0(resultat)}`,
        erreursClassiques: piegesDe(resultat, [erreur(q * mcvu, 'Retire aussi les charges fixes de la marge sur coût variable.'), erreur(ca - cf, 'Retire d’abord les charges variables : résultat = MCV − charges fixes.')]) },
      { id: 'objectif', libelle: 'Quantité à vendre pour atteindre le bénéfice visé', unite: 'unités', reponse: qObjectif, tolerance: 1,
        formule: `Quantité = (charges fixes + bénéfice visé) ÷ MCV unitaire = (${fmt(cf)} + ${fmt(objectif)}) ÷ ${fmt(mcvu)} = ${fmt(qObjectif)} unités`,
        erreursClassiques: piegesDe(qObjectif, [erreur(objectif / mcvu, 'Ajoute les charges fixes au bénéfice visé avant de diviser.', 1), erreur(seuilQ, 'Le seuil donne un résultat nul : ajoute le bénéfice visé.', 1)], 1) },
      { id: 'pointmort', libelle: 'Point mort (en jours, année de 360 jours)', unite: 'jours', reponse: pm, tolerance: 1,
        formule: `Point mort = seuil ÷ CA annuel × 360 = ${fmt(seuilE)} ÷ ${fmt(ca)} × 360 = ${fmt(pm)} jours`,
        erreursClassiques: piegesDe(pm, [erreur(seuilE / ca, 'Tu as oublié de multiplier par 360 : le point mort s’exprime en jours.', 0.01)], 1) },
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'Au seuil de rentabilité, le résultat est nul.', vraie: true },
        { id: 'b', texte: 'Cette entreprise vend plus que son seuil : elle réalise un bénéfice.', vraie: true },
        { id: 'c', texte: 'Le seuil en euros se calcule en divisant les charges fixes par la MCV unitaire.', vraie: false },
        { id: 'd', texte: 'Le point mort est atteint à la fin de l’année.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `Il faut vendre ${fmt(seuilQ)} ${produit}s (${e0(seuilE)} de chiffre d’affaires) pour couvrir les charges fixes ; au-delà, chaque unité rapporte ${e0(mcvu)}. Avec ${fmt(q)} unités vendues, le résultat est de ${e0(resultat)}. Le seuil est atteint après ${fmt(pm)} jours de l’année.` },
    },
  }
}

// 8 bis. Seuil de rentabilité à partir de totaux annuels (CA, charges variables, charges fixes).
function genererSeuilTotaux(rng) {
  const nom = choisir(rng, NOMS_PME)
  const tx = choisir(rng, [0.25, 0.4, 0.5, 0.6])
  const ca = 100000 * entierEntre(rng, 2, 8)
  const part = choisir(rng, [0.5, 0.6, 0.75, 0.8])
  const seuil = Math.round(ca * part)
  const cf = Math.round(seuil * tx)
  const cv = Math.round(ca * (1 - tx))
  const mcv = ca - cv
  const resultat = mcv - cf
  const pm = (seuil / ca) * 360
  const ca2 = Math.round(ca * 1.25)
  const resultat2 = Math.round(ca2 * tx) - cf
  const fmt = fmtNombre
  return {
    titre: `${nom} : seuil de rentabilité (totaux annuels)`,
    consigne: 'Les données sont des totaux annuels : raisonne avec le taux de marge sur coût variable.',
    contexte: [
      { libelle: 'Chiffre d’affaires', valeur: ca, unite: '€' },
      { libelle: 'Charges variables', valeur: cv, unite: '€' },
      { libelle: 'Charges fixes', valeur: cf, unite: '€' },
    ],
    lignes: [
      { id: 'mcv', libelle: 'Marge sur coût variable', unite: '€', reponse: mcv,
        formule: `MCV = chiffre d’affaires − charges variables = ${fmt(ca)} − ${fmt(cv)} = ${e0(mcv)}`,
        erreursClassiques: piegesDe(mcv, [erreur(cv, 'Tu as recopié les charges variables : retire-les du chiffre d’affaires.')]) },
      { id: 'taux', libelle: 'Taux de marge sur coût variable', unite: '%', reponse: tx * 100,
        formule: `Taux de MCV = MCV ÷ chiffre d’affaires × 100 = ${fmt(mcv)} ÷ ${fmt(ca)} × 100 = ${pc(tx * 100)}`,
        erreursClassiques: piegesDe(tx * 100, [erreur((cv / ca) * 100, 'Tu as calculé la part des charges variables : le taux de MCV est la MCV ÷ le CA.', 0.05), erreur(tx, 'Tu as oublié de multiplier par 100.', 0.005)], 0.05) },
      { id: 'resultat', libelle: 'Résultat de l’année', unite: '€', reponse: resultat,
        formule: `Résultat = MCV − charges fixes = ${fmt(mcv)} − ${fmt(cf)} = ${e0(resultat)}`,
        erreursClassiques: piegesDe(resultat, [erreur(mcv, 'Retire aussi les charges fixes de la MCV.'), erreur(ca - cv - cf - cf, 'Les charges fixes ne se retirent qu’une fois.')]) },
      { id: 'seuil', libelle: 'Seuil de rentabilité en chiffre d’affaires', unite: '€', reponse: seuil,
        formule: `Seuil = charges fixes ÷ taux de MCV = ${fmt(cf)} ÷ ${fmtNombre(tx, 2)} = ${e0(seuil)}`,
        erreursClassiques: piegesDe(seuil, [erreur(cf, 'Divise les charges fixes par le taux de MCV.'), erreur(cf * tx, 'Divise par le taux (en décimal), ne multiplie pas.')], 1) },
      { id: 'verif', libelle: 'Vérification : seuil × taux de MCV', unite: '€', reponse: cf,
        formule: `Seuil × taux de MCV = ${fmt(seuil)} × ${fmtNombre(tx, 2)} = ${e0(cf)} : on retrouve les charges fixes`,
        erreursClassiques: piegesDe(cf, [erreur(seuil, 'Multiplie le seuil par le taux de MCV.')]) },
      { id: 'pointmort', libelle: 'Point mort (en jours, année de 360 jours)', unite: 'jours', reponse: pm, tolerance: 1,
        formule: `Point mort = seuil ÷ CA annuel × 360 = ${fmt(seuil)} ÷ ${fmt(ca)} × 360 = ${fmt(pm)} jours`,
        erreursClassiques: piegesDe(pm, [erreur(seuil / ca, 'Tu as oublié de multiplier par 360 : le point mort s’exprime en jours.', 0.01)], 1) },
      { id: 'resultat2', libelle: 'Résultat si le CA augmente de 25 % (taux de MCV stable)', unite: '€', reponse: resultat2,
        formule: `Nouveau CA = ${fmt(ca)} × 1,25 = ${fmt(ca2)} ; MCV = ${fmt(ca2)} × ${fmtNombre(tx, 2)} = ${fmt(ca2 * tx)} ; résultat = ${fmt(ca2 * tx)} − ${fmt(cf)} = ${e0(resultat2)}`,
        erreursClassiques: piegesDe(resultat2, [erreur(resultat * 1.25, 'Les charges fixes ne changent pas : le résultat augmente plus vite que le CA.'), erreur(ca2 * tx, 'Retire les charges fixes de la nouvelle MCV.')]) },
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'Au seuil de rentabilité, le résultat est nul.', vraie: true },
        { id: 'b', texte: 'Cette entreprise réalise un chiffre d’affaires supérieur à son seuil : elle gagne de l’argent.', vraie: true },
        { id: 'c', texte: 'Les charges fixes augmentent quand le chiffre d’affaires augmente de 25 %.', vraie: false },
        { id: 'd', texte: 'Le résultat augmente moins vite que le chiffre d’affaires.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `${nom} a une MCV de ${e0(mcv)} (${pc(tx * 100)} du CA) pour ${e0(cf)} de charges fixes : son résultat est de ${e0(resultat)} et son seuil de ${e0(seuil)}, atteint après ${fmt(pm)} jours. Avec 25 % de CA en plus, le résultat passe à ${e0(resultat2)} : les charges fixes ne bougent pas (levier d’exploitation).` },
    },
  }
}

// 9. Coût complet, prix de vente, décision ponctuelle, faire ou faire faire.
function genererCoutComplet(rng = Math.random) {
  if (rng() < 0.35) return genererCoutDeuxProduits(rng)
  const mat = entierEntre(rng, 8, 20)
  const mo = entierEntre(rng, 6, 14)
  const cv = mat + mo
  const cuo = choisir(rng, [10, 12, 15, 18, 20, 25])
  const nUO = choisir(rng, [2000, 3000, 4000])
  const centre = cuo * nUO
  const h = choisir(rng, [0.5, 1, 1.5, 2])
  const ind = centimes(cuo * h)
  const cc = centimes(cv + ind)
  const m = choisir(rng, [20, 25, 40, 50])
  const prix = centimes(cc * (1 + m / 100))
  const commande = entierEntre(rng, cv + 1, Math.floor(cc) - 1)
  const margeCmd = commande - cv
  const fixeEvit = entierEntre(rng, 1, 3)
  const evite = cv + fixeEvit
  let externe = evite + entierEntre(rng, -2, 3)
  if (externe === evite) externe += 1
  const qCmd = 50 * entierEntre(rng, 2, 8)
  const qAn = 500 * entierEntre(rng, 2, 6)
  const fmt = fmtNombre
  const l = (id, libelle, reponse, formule, erreurs) => ({ id, libelle, unite: '€', reponse, entier: false, tolerance: 0.011, formule, erreursClassiques: piegesDe(reponse, erreurs, 0.011) })
  return {
    titre: 'Coût complet et aide à la décision',
    consigne: 'Un atelier fabrique un article. Les charges directes sont variables. Arrondis au centime.',
    contexte: [
      { libelle: 'Matières premières par article', valeur: mat, unite: '€' },
      { libelle: 'Main-d’œuvre directe par article', valeur: mo, unite: '€' },
      { libelle: 'Total du centre production', valeur: centre, unite: '€' },
      { libelle: 'Heures-machine du centre', valeur: nUO },
      { libelle: 'Heures-machine consommées par article', valeur: fmtNombre(h, 1) },
      { libelle: 'Marge visée sur le coût complet', valeur: pc(m) },
      { libelle: 'Prix proposé pour une commande ponctuelle', valeur: commande, unite: '€' },
      { libelle: 'Articles de la commande ponctuelle', valeur: qCmd },
      { libelle: 'Articles fabriqués dans l’année', valeur: qAn },
      { libelle: 'Charge fixe évitable par article (si on sous-traite)', valeur: fixeEvit, unite: '€' },
      { libelle: 'Prix d’achat externe par article', valeur: externe, unite: '€' },
    ],
    lignes: [
      l('cuo', 'Coût de l’heure-machine', cuo, `Coût d’unité d’œuvre = total du centre ÷ nombre d’heures = ${fmt(centre)} ÷ ${fmt(nUO)} = ${e0(cuo)}`,
        [erreur(centre, 'Divise le total du centre par le nombre d’heures-machine.', 0.011)]),
      l('ind', 'Charges indirectes par article', ind, `Charges indirectes = coût de l’unité d’œuvre × heures consommées = ${fmt(cuo)} × ${fmtNombre(h, 1)} = ${e2(ind)}`,
        [erreur(cuo, 'Multiplie par le nombre d’heures-machine consommées par article.', 0.011)]),
      l('cc', 'Coût complet par article', cc, `Coût complet = charges directes + indirectes = (${fmt(mat)} + ${fmt(mo)}) + ${fmtNombre(ind, 2)} = ${e2(cc)}`,
        [erreur(cv, 'Ajoute les charges indirectes réparties.', 0.011), erreur(ind, 'Ajoute aussi les charges directes (matières et main-d’œuvre).', 0.011)]),
      l('prix', 'Prix de vente HT avec la marge visée', prix, `Prix = coût complet × (1 + ${fmt(m)} %) = ${fmtNombre(cc, 2)} × ${fmtNombre(1 + m / 100, 2)} = ${e2(prix)}`,
        [erreur(centimes(cc * (m / 100)), 'Tu as calculé la marge seule : ajoute-la au coût complet.', 0.02), erreur(cc, 'Applique la marge visée au coût complet.', 0.011)]),
      l('marge', 'Marge unitaire de la commande ponctuelle', margeCmd, `Marge = prix de la commande − coût variable = ${fmt(commande)} − ${fmt(cv)} = ${e0(margeCmd)}`,
        [erreur(commande - cc, 'Pour une commande ponctuelle, compare le prix au coût variable, pas au coût complet.', 0.011)]),
      l('resCmd', 'Résultat dégagé par la commande ponctuelle', margeCmd * qCmd, `Résultat = marge unitaire × quantité = ${fmt(margeCmd)} × ${fmt(qCmd)} = ${e0(margeCmd * qCmd)}`,
        [erreur((commande - cc) * qCmd, 'Pour une commande ponctuelle, la marge se calcule par rapport au coût variable.', 0.011)]),
      l('evite', 'Coût réellement évité en sous-traitant', evite, `Coût évité = charges variables + charge fixe évitable = ${fmt(cv)} + ${fmt(fixeEvit)} = ${e0(evite)}`,
        [erreur(cv, 'Ajoute la charge fixe qui disparaîtrait vraiment.', 0.011), erreur(cc, 'Compare le prix externe au coût réellement évité, pas au coût complet.', 0.011)]),
      l('ecartExt', 'Écart par article : prix d’achat externe − coût évité (négatif : acheter coûte moins)', externe - evite, `Écart = ${fmt(externe)} − ${fmt(evite)} = ${e0(externe - evite)}`,
        [erreur(evite - externe, 'Attention au sens : prix externe − coût évité.', 0.011)]),
      l('totalExt', 'Effet annuel de l’achat externe sur les coûts (négatif : économie)', (externe - evite) * qAn, `Effet annuel = écart × articles de l’année = ${fmt(externe - evite)} × ${fmt(qAn)} = ${e0((externe - evite) * qAn)}`,
        [erreur(externe - evite, 'Multiplie l’écart unitaire par le nombre d’articles de l’année.', 0.011)]),
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'La commande ponctuelle est rentable à la marge : son prix dépasse le coût variable.', vraie: true },
        { id: 'b', texte: 'Le prix de la commande ponctuelle est inférieur au coût complet.', vraie: true },
        { id: 'c', texte: 'Produire en interne coûte moins que d’acheter à l’extérieur.', vraie: evite < externe },
        { id: 'd', texte: 'Acheter à l’extérieur coûte moins que de produire en interne.', vraie: externe < evite },
        { id: 'e', texte: 'Pour fixer un prix de vente durable, on s’appuie sur le coût variable seul.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `Le coût complet est de ${e2(cc)} : il sert à fixer un prix durable (${e2(prix)}). La commande ponctuelle à ${e0(commande)} reste rentable car elle couvre le coût variable (${e0(cv)}) : elle contribue aux charges fixes. Pour « faire ou faire faire », le coût évité (${e0(evite)}) est ${evite < externe ? 'inférieur' : 'supérieur'} au prix externe (${e0(externe)}) : il vaut mieux ${evite < externe ? 'produire en interne' : 'acheter à l’extérieur'}.` },
    },
  }
}

// 9 bis. Coût complet de deux produits qui se partagent un centre de production.
function genererCoutDeuxProduits(rng) {
  const nom = choisir(rng, NOMS_PME)
  const matA = entierEntre(rng, 6, 16)
  const moA = entierEntre(rng, 4, 12)
  const matB = entierEntre(rng, 10, 24)
  const moB = entierEntre(rng, 6, 16)
  const hA = 1
  const hB = 2
  const qA = 500 * entierEntre(rng, 2, 6)
  const qB = 250 * entierEntre(rng, 2, 6)
  const nUO = qA * hA + qB * hB
  const cuo = choisir(rng, [10, 12, 15, 20])
  const centre = cuo * nUO
  const indA = cuo * hA
  const indB = cuo * hB
  const ccA = matA + moA + indA
  const ccB = matB + moB + indB
  const m = choisir(rng, [20, 25, 40, 50])
  const prixA = centimes(ccA * (1 + m / 100))
  const totalA = ccA * qA
  const totalB = ccB * qB
  const fmt = fmtNombre
  const l = (id, libelle, reponse, formule, erreurs) => ({ id, libelle, unite: '€', reponse, entier: false, tolerance: 0.011, formule, erreursClassiques: piegesDe(reponse, erreurs, 0.011) })
  return {
    titre: `${nom} : coût complet de deux produits`,
    consigne: 'Deux produits se partagent le même centre de production. Répartis les charges indirectes avec l’heure-machine.',
    contexte: [
      { libelle: 'Produit A : matières + main-d’œuvre par article', valeur: matA + moA, unite: '€' },
      { libelle: 'Produit B : matières + main-d’œuvre par article', valeur: matB + moB, unite: '€' },
      { libelle: 'Heures-machine par article A', valeur: hA },
      { libelle: 'Heures-machine par article B', valeur: hB },
      { libelle: 'Articles fabriqués : A', valeur: qA },
      { libelle: 'Articles fabriqués : B', valeur: qB },
      { libelle: 'Total des charges indirectes du centre production', valeur: centre, unite: '€' },
      { libelle: 'Marge visée sur le coût complet du produit A', valeur: pc(m) },
    ],
    lignes: [
      { id: 'heures', libelle: 'Total des heures-machine du centre', unite: 'heures', reponse: nUO, tolerance: 1,
        formule: `Heures = ${fmt(qA)} × ${hA} + ${fmt(qB)} × ${hB} = ${fmt(nUO)} heures`,
        erreursClassiques: piegesDe(nUO, [erreur(qA + qB, 'Multiplie chaque quantité par ses heures-machine par article.', 1)], 1) },
      l('cuo', 'Coût de l’heure-machine', cuo, `Coût d’unité d’œuvre = ${fmt(centre)} ÷ ${fmt(nUO)} = ${e0(cuo)}`,
        [erreur(centre / (qA + qB), 'Divise par le total des heures-machine, pas par le nombre d’articles.', 0.011)]),
      l('indA', 'Charges indirectes par article A', indA, `Charges indirectes A = ${fmt(cuo)} × ${hA} h = ${e0(indA)}`,
        [erreur(indB, 'Le produit A consomme 1 heure-machine par article.', 0.011)]),
      l('indB', 'Charges indirectes par article B', indB, `Charges indirectes B = ${fmt(cuo)} × ${hB} h = ${e0(indB)}`,
        [erreur(indA, 'Le produit B consomme 2 heures-machine par article.', 0.011)]),
      l('ccA', 'Coût complet par article A', ccA, `Coût complet A = ${fmt(matA + moA)} + ${fmt(indA)} = ${e0(ccA)}`,
        [erreur(matA + moA, 'Ajoute les charges indirectes imputées.', 0.011)]),
      l('ccB', 'Coût complet par article B', ccB, `Coût complet B = ${fmt(matB + moB)} + ${fmt(indB)} = ${e0(ccB)}`,
        [erreur(matB + moB, 'Ajoute les charges indirectes imputées.', 0.011)]),
      l('prixA', 'Prix de vente HT du produit A avec la marge visée', prixA, `Prix A = ${fmt(ccA)} × ${fmtNombre(1 + m / 100, 2)} = ${e2(prixA)}`,
        [erreur(ccA, 'Applique la marge visée au coût complet.', 0.011)]),
      l('totalA', 'Coût complet total du produit A', totalA, `Coût total A = ${fmt(ccA)} × ${fmt(qA)} = ${e0(totalA)}`,
        [erreur(ccA, 'Multiplie par le nombre d’articles fabriqués.', 0.011)]),
      l('totalB', 'Coût complet total du produit B', totalB, `Coût total B = ${fmt(ccB)} × ${fmt(qB)} = ${e0(totalB)}`,
        [erreur(ccB, 'Multiplie par le nombre d’articles fabriqués.', 0.011)]),
    ],
    analyse: {
      consigne: 'Choisis les phrases justes.',
      propositions: [
        { id: 'a', texte: 'Le produit B supporte plus de charges indirectes par article, car il consomme plus d’heures-machine.', vraie: true },
        { id: 'b', texte: 'Les charges indirectes se répartissent avec le coût de l’unité d’œuvre.', vraie: true },
        { id: 'c', texte: 'Les deux produits supportent la même charge indirecte par article.', vraie: false },
        { id: 'd', texte: 'Les charges indirectes s’affectent à un produit sans calcul de répartition.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `Le coût de l’heure-machine est de ${e0(cuo)}. Le produit A supporte ${e0(indA)} de charges indirectes par article, le produit B ${e0(indB)} : B consomme deux fois plus d’heures. Coûts complets : ${e0(ccA)} pour A, ${e0(ccB)} pour B.` },
    },
  }
}

// 10. Budgets et écarts, budget de trésorerie, délai de récupération.
function genererBudgets(rng = Math.random) {
  for (let essai = 0; essai < 500; essai++) {
    const nom = choisir(rng, NOMS_PME)
    const vp = 10000 * entierEntre(rng, 8, 30)
    const vr = vp + 1000 * entierEntre(rng, -12, 12)
    const cp = 1000 * Math.round((vp * entre(rng, 0.5, 0.75)) / 1000)
    const cr = cp + 1000 * entierEntre(rng, -8, 8)
    if (vr === vp || cr === cp) continue
    const ecV = vr - vp
    const ecC = cr - cp
    const rp = vp - cp
    const rr = vr - cr
    const ecR = rr - rp
    const debut = 1000 * entierEntre(rng, 5, 40)
    const enc = 1000 * entierEntre(rng, 10, 60)
    const dec = 1000 * entierEntre(rng, 10, 70)
    const tresoFin = debut + enc - dec
    const enc2 = 1000 * entierEntre(rng, 10, 60)
    const dec2 = 1000 * entierEntre(rng, 10, 70)
    const treso2 = tresoFin + enc2 - dec2
    const gain = 1000 * entierEntre(rng, 5, 25)
    const y = entierEntre(rng, 2, 6)
    const an = entierEntre(rng, 1, y - 1)
    const invest = gain * y
    const fmt = fmtNombre
    const s = (n) => (n > 0 ? '+' : '') + fmt(n)
    return {
      titre: `${nom} : prévu, réalisé et investissement`,
      consigne: 'Écart = réel − prévu : garde le signe. Calcule les écarts, la trésorerie de fin de mois et le délai de récupération.',
      contexte: [
        { libelle: 'Ventes prévues', valeur: vp, unite: '€' },
        { libelle: 'Ventes réelles', valeur: vr, unite: '€' },
        { libelle: 'Charges prévues', valeur: cp, unite: '€' },
        { libelle: 'Charges réelles', valeur: cr, unite: '€' },
        { libelle: 'Trésorerie en début de mois', valeur: debut, unite: '€' },
        { libelle: 'Encaissements du mois', valeur: enc, unite: '€' },
        { libelle: 'Décaissements du mois', valeur: dec, unite: '€' },
        { libelle: 'Encaissements du mois suivant', valeur: enc2, unite: '€' },
        { libelle: 'Décaissements du mois suivant', valeur: dec2, unite: '€' },
        { libelle: 'Investissement envisagé', valeur: invest, unite: '€' },
        { libelle: 'Gain net annuel attendu (constant)', valeur: gain, unite: '€' },
      ],
      lignes: [
        { id: 'ecV', libelle: 'Écart sur les ventes (réel − prévu)', unite: '€', reponse: ecV,
          formule: `Écart = réel − prévu = ${fmt(vr)} − ${fmt(vp)} = ${e0(ecV)}`,
          erreursClassiques: piegesDe(ecV, [erreur(-ecV, 'Attention au sens : écart = réel − prévu.')]) },
        { id: 'ecC', libelle: 'Écart sur les charges (réel − prévu)', unite: '€', reponse: ecC,
          formule: `Écart = réel − prévu = ${fmt(cr)} − ${fmt(cp)} = ${e0(ecC)}`,
          erreursClassiques: piegesDe(ecC, [erreur(-ecC, 'Attention au sens : écart = réel − prévu.')]) },
        { id: 'resP', libelle: 'Résultat prévu (ventes − charges)', unite: '€', reponse: rp,
          formule: `Résultat prévu = ${fmt(vp)} − ${fmt(cp)} = ${e0(rp)}`,
          erreursClassiques: piegesDe(rp, [erreur(vp + cp, 'Les charges se retirent des ventes.')]) },
        { id: 'resR', libelle: 'Résultat réel (ventes − charges)', unite: '€', reponse: rr,
          formule: `Résultat réel = ${fmt(vr)} − ${fmt(cr)} = ${e0(rr)}`,
          erreursClassiques: piegesDe(rr, [erreur(rp, 'Utilise les ventes et charges réelles, pas les prévues.')]) },
        { id: 'ecR', libelle: 'Écart sur le résultat (réel − prévu)', unite: '€', reponse: ecR,
          formule: `Résultat prévu = ${fmt(vp)} − ${fmt(cp)} = ${fmt(rp)} ; résultat réel = ${fmt(vr)} − ${fmt(cr)} = ${fmt(rr)} ; écart = ${fmt(rr)} − ${fmt(rp)} = ${e0(ecR)}`,
          erreursClassiques: piegesDe(ecR, [erreur(ecV + ecC, 'Une charge supplémentaire diminue le résultat : écart de résultat = écart de ventes − écart de charges.'), erreur(-ecR, 'Attention au sens : réel − prévu.')]) },
        { id: 'treso', libelle: 'Trésorerie en fin de mois (négative si déficit)', unite: '€', reponse: tresoFin,
          formule: `Trésorerie fin = début + encaissements − décaissements = ${fmt(debut)} + ${fmt(enc)} − ${fmt(dec)} = ${e0(tresoFin)}`,
          erreursClassiques: piegesDe(tresoFin, [erreur(enc - dec, 'Tu as oublié la trésorerie du début de mois.'), erreur(debut + enc + dec, 'Les décaissements se retirent.')]) },
        { id: 'treso2', libelle: 'Trésorerie en fin de mois suivant (négative si déficit)', unite: '€', reponse: treso2,
          formule: `Trésorerie fin du mois suivant = ${fmt(tresoFin)} + ${fmt(enc2)} − ${fmt(dec2)} = ${e0(treso2)}`,
          erreursClassiques: piegesDe(treso2, [erreur(enc2 - dec2, 'Pars de la trésorerie de fin du mois précédent.'), erreur(debut + enc2 - dec2, 'Le point de départ est la trésorerie de fin de mois, pas celle du début.')]) },
        { id: 'delai', libelle: 'Délai de récupération de l’investissement', unite: 'ans', reponse: y, tolerance: 0.05,
          formule: `Délai = montant investi ÷ gain annuel = ${fmt(invest)} ÷ ${fmt(gain)} = ${fmt(y)} ans`,
          erreursClassiques: piegesDe(y, [erreur(gain / invest, 'Tu as inversé : montant investi ÷ gain annuel.', 0.01)], 0.01) },
        { id: 'cumul', libelle: `Gains cumulés après ${an} an${an > 1 ? 's' : ''}`, unite: '€', reponse: gain * an,
          formule: `Gains cumulés = ${an} × ${fmt(gain)} = ${e0(gain * an)}`,
          erreursClassiques: piegesDe(gain * an, [erreur(gain, 'Multiplie le gain annuel par le nombre d’années écoulées.')]) },
        { id: 'reste', libelle: `Reste à récupérer après ${an} an${an > 1 ? 's' : ''}`, unite: '€', reponse: invest - gain * an,
          formule: `Reste à récupérer = investissement − gains cumulés = ${fmt(invest)} − ${fmt(gain * an)} = ${e0(invest - gain * an)}`,
          erreursClassiques: piegesDe(invest - gain * an, [erreur(gain * an, 'Tu as donné les gains cumulés : il reste l’investissement moins ces gains.')]) },
      ],
      analyse: {
        consigne: 'Choisis les phrases justes.',
        propositions: [
          { id: 'a', texte: 'L’écart sur les ventes est favorable.', vraie: ecV > 0 },
          { id: 'b', texte: 'L’écart sur les ventes est défavorable.', vraie: ecV < 0 },
          { id: 'c', texte: 'L’écart sur les charges est défavorable.', vraie: ecC > 0 },
          { id: 'd', texte: 'L’écart sur les charges est favorable.', vraie: ecC < 0 },
          { id: 'e', texte: 'Un écart se calcule en faisant réel − prévu.', vraie: true },
          { id: 'f', texte: 'Plus le délai de récupération est long, moins le risque est élevé.', vraie: false },
        ],
        modele: { titre: 'Analyse modèle', texte: `Ventes : écart de ${s(ecV)} € (${ecV > 0 ? 'favorable' : 'défavorable'}). Charges : écart de ${s(ecC)} € (${ecC > 0 ? 'défavorable, on a dépensé plus que prévu' : 'favorable, on a dépensé moins que prévu'}). Au final, le résultat s’écarte de ${s(ecR)} € du prévu. L’investissement se récupère en ${fmt(y)} ans : plus ce délai est court, moins le risque est élevé.` },
      },
    }
  }
  throw new Error('Générateur budgets : aucun énoncé cohérent trouvé')
}

// Générateurs de la matière (nom → objet { generer, conditions, variables, cas }), agrégés par generateurs/index.js.
export default {
  sigCaf: { id: 'sigCaf', generer: genererSigCaf, conditions, variables, cas },
  resultatBilan: genererResultatBilan,
  tva: genererTva,
  facturePaie: genererFacturePaie,
  inventaire: genererInventaire,
  equilibre: genererEquilibre,
  liquiditeSolvabilite: genererLiquiditeSolvabilite,
  seuil: genererSeuil,
  coutComplet: genererCoutComplet,
  budgets: genererBudgets,
}
export const sigCaf = genererSigCaf

// Correction d'une saisie : { statut: 'juste' | 'faux', message? } (message ciblé pour une erreur classique).
export function corriger(ligne, valeur) {
  if (estJuste(valeur, ligne.attendu, ligne.unite)) return { statut: 'juste' }
  const piege = (ligne.pieges || []).find((x) => estJuste(valeur, x.valeur, ligne.unite, x.tol ?? tolerance(ligne.unite)))
  return piege ? { statut: 'faux', message: piege.message } : { statut: 'faux' }
}
