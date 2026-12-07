// Générateurs de calcul des Labos de gestion-finance : chaque réponse est recalculée à la main à partir de l'énoncé
// (formules du cours), sur 200 tirages. Le contrat général (ids, formules, erreurs classiques, valeurs finies) est
// vérifié par labo-contenu.test.js ; ici on vérifie la justesse des réponses et la variété des énoncés.
import { describe, it, expect } from 'vitest'
import generateurs from '../src/labo/generateurs/gestion-finance.js'
import { creerRng } from '../src/labo/saisie.js'
import { verifierCalcul, normaliserCalcul } from '../src/labo/calcul.js'
import { valeursInvalides } from './labo-validation.js'

const TIRAGES = 200
const num = (v) => (typeof v === 'number' ? v : parseFloat(String(v).replace(/[\s  ]/g, '').replace(',', '.')))
const tirer = (nom, graine) => {
  const g = generateurs[nom]
  return (typeof g === 'function' ? g : g.generer)(creerRng(graine))
}
const lire = (e) => {
  const ctx = (lib) => {
    const x = e.contexte.find((c) => c.libelle === lib)
    if (!x) throw new Error(`donnée « ${lib} » absente de l’énoncé ${e.titre}`)
    return num(x.valeur)
  }
  const rep = (id) => {
    const l = e.lignes.find((x) => x.id === id)
    if (!l) throw new Error(`ligne « ${id} » absente de l’énoncé ${e.titre}`)
    return l.reponse
  }
  const a = (id) => e.lignes.some((x) => x.id === id)
  return { ctx, rep, a }
}
const proche = (x, y, tol = 0.011) => expect(Math.abs(x - y), `${x} ≠ ${y}`).toBeLessThanOrEqual(tol)

const VERIF = {
  resultatBilan(e) {
    const { ctx, rep, a } = lire(e)
    if (a('tvaV')) {
      const taux = ctx('Taux de TVA') / 100
      const htV = ctx('Vente de marchandises (HT)')
      const htA = ctx('Achat de marchandises (HT)')
      proche(rep('tvaV'), htV * taux); proche(rep('ttcV'), htV * (1 + taux)); proche(rep('credV'), htV + htV * taux)
      proche(rep('tvaA'), htA * taux); proche(rep('ttcA'), htA * (1 + taux)); proche(rep('debA'), htA + htA * taux)
      proche(rep('tvaDue'), (htV - htA) * taux); proche(rep('marge'), htV - htA)
      expect(htA).toBeLessThan(htV)
      return
    }
    const charges = ctx('Achats consommés') + ctx('Salaires') + ctx('Autres charges') + ctx('Dotation aux amortissements')
    const resultat = ctx('Ventes (produits)') - charges
    const actif = ctx('Immobilisations') + ctx('Stocks') + ctx('Créances clients') + ctx('Banque et caisse')
    const dettes = ctx('Dettes financières') + ctx('Dettes d’exploitation')
    proche(rep('charges'), charges); proche(rep('resultat'), resultat); proche(rep('actif'), actif); proche(rep('dettes'), dettes)
    proche(rep('cp'), actif - dettes); proche(rep('capital'), actif - dettes - resultat)
    expect(rep('cp')).toBeGreaterThan(0)
    expect(rep('cp') + rep('dettes')).toBe(rep('actif'))
  },
  tva(e) {
    const { ctx, rep } = lire(e)
    const taux = ctx('Taux de TVA des articles A et B') / 100
    const htA = ctx('Article A : prix hors taxes')
    const ttcB = ctx('Article B : prix toutes taxes comprises')
    const ventes = ctx('Ventes du mois (HT)')
    const achats = ctx('Achats du mois (HT)')
    const immo = ctx('Machine achetée (HT)')
    proche(rep('tvaA'), htA * taux); proche(rep('ttcA'), htA * (1 + taux))
    proche(rep('htB'), ttcB / (1 + taux)); proche(rep('tvaB'), ttcB - ttcB / (1 + taux))
    proche(rep('collectee'), ventes * 0.2); proche(rep('dedAchats'), achats * 0.2); proche(rep('dedImmo'), immo * 0.2)
    proche(rep('deductible'), (achats + immo) * 0.2); proche(rep('decaisser'), (ventes - achats - immo) * 0.2)
  },
  facturePaie(e) {
    const { ctx, rep } = lire(e)
    const q = ctx('Quantité commandée'); const pu = ctx('Prix unitaire HT')
    const brut = q * pu
    const rabais = e.contexte.some((c) => c.libelle === 'Rabais pour retard de livraison') ? ctx('Rabais pour retard de livraison') / 100 : 0
    const nc = brut * (1 - ctx('Remise commerciale') / 100 - rabais)
    const nf = nc * (1 - ctx('Escompte pour paiement rapide') / 100)
    const b = ctx('Salaire brut mensuel d’un employé')
    proche(rep('brut'), brut); proche(rep('nc'), nc); proche(rep('esc'), nc * ctx('Escompte pour paiement rapide') / 100)
    proche(rep('nf'), nf); proche(rep('tva'), nf * 0.2); proche(rep('nap'), nf * 1.2)
    proche(rep('salariales'), b * 0.22); proche(rep('net'), b * 0.78); proche(rep('patronales'), b * 0.42); proche(rep('cout'), b * 1.42)
  },
  inventaire(e) {
    const { ctx, rep } = lire(e)
    const acq = ctx('Machine : prix d’achat HT') + ctx('Transport') + ctx('Installation')
    const duree = parseInt(String(e.contexte.find((c) => c.libelle === 'Durée d’utilisation').valeur), 10)
    const n = parseInt(String(e.contexte.find((c) => c.libelle === 'Années écoulées').valeur), 10)
    const si = ctx('Stock initial de marchandises'); const sf = ctx('Stock final de marchandises'); const ach = ctx('Achats de marchandises')
    const cr = ctx('Créance d’un client douteux (HT)'); const risque = ctx('Risque de non-paiement estimé')
    proche(rep('acq'), acq); proche(rep('annuite'), acq / duree); proche(rep('cumul'), (acq / duree) * n); proche(rep('vnc'), acq - (acq / duree) * n)
    proche(rep('cmv'), ach + si - sf); proche(rep('variation'), sf - si); proche(rep('deprec'), (cr * risque) / 100)
    proche(rep('net'), cr - (cr * risque) / 100); proche(rep('taux'), 100 / duree, 0.05)
    expect(n).toBeLessThan(duree); expect(sf).not.toBe(si)
  },
  equilibre(e) {
    const { ctx, rep } = lire(e)
    const frng = ctx('Ressources stables') - ctx('Emplois stables')
    const ac = ctx('Stocks') + ctx('Créances clients')
    const bfr = ac - ctx('Dettes fournisseurs')
    const tn = frng - bfr
    proche(rep('ac'), ac); proche(rep('frng'), frng); proche(rep('bfr'), bfr); proche(rep('tn'), tn)
    proche(rep('verif'), ctx('Trésorerie active (banque, caisse)') - ctx('Trésorerie passive (découvert)')); proche(rep('verif'), tn)
    proche(rep('bfr2'), bfr * 1.5); proche(rep('tn2'), frng - bfr * 1.5); proche(rep('besoin'), Math.max(0, bfr * 1.5 - frng))
    expect(ctx('Trésorerie passive (découvert)')).toBeGreaterThanOrEqual(0); expect(ctx('Trésorerie active (banque, caisse)')).toBeGreaterThanOrEqual(0)
  },
  liquiditeSolvabilite(e) {
    const { ctx, rep } = lire(e)
    const caf = ctx('Capacité d’autofinancement (CAF)'); const div = ctx('Dividendes versés')
    const dettes = ctx('Dettes financières'); const inv = ctx('Investissement à financer')
    const actif = ctx('Total de l’actif (= total du bilan)'); const td = ctx('Total des dettes')
    proche(rep('auto'), caf - div); proche(rep('reste'), inv - (caf - div)); proche(rep('remb'), dettes / caf, 0.05)
    proche(rep('remb2'), (dettes + inv - (caf - div)) / caf, 0.05)
    proche(rep('liquidite'), ctx('Actif circulant') / ctx('Dettes à court terme'), 0.01); proche(rep('solvabilite'), actif / td, 0.01)
    proche(rep('cp'), actif - td); proche(rep('autonomie'), ((actif - td) / actif) * 100, 0.05)
    expect(div).toBeLessThan(caf)
  },
  seuil(e) {
    const { ctx, rep, a } = lire(e)
    if (a('mcv')) {
      const ca = ctx('Chiffre d’affaires'); const cv = ctx('Charges variables'); const cf = ctx('Charges fixes')
      const mcv = ca - cv; const tx = mcv / ca; const seuil = cf / tx
      proche(rep('mcv'), mcv, 1); proche(rep('taux'), tx * 100, 0.05); proche(rep('resultat'), mcv - cf, 1); proche(rep('seuil'), seuil, 1)
      proche(rep('verif'), cf, 1); proche(rep('pointmort'), (seuil / ca) * 360, 1); proche(rep('resultat2'), ca * 1.25 * tx - cf, 1)
      expect(seuil).toBeLessThan(ca)
      return
    }
    const p = ctx('Prix de vente unitaire HT'); const cvu = ctx('Coût variable unitaire'); const cf = ctx('Charges fixes de l’année'); const q = ctx('Quantité vendue dans l’année')
    const m = p - cvu; const sq = cf / m; const ca = q * p
    proche(rep('mcvu'), m); proche(rep('taux'), (m / p) * 100, 0.05); proche(rep('seuilQ'), sq, 1); proche(rep('seuilE'), sq * p, 1)
    proche(rep('ca'), ca); proche(rep('mcvTot'), q * m); proche(rep('resultat'), q * m - cf)
    proche(rep('objectif'), (cf + ctx('Bénéfice visé')) / m, 1); proche(rep('pointmort'), ((sq * p) / ca) * 360, 1)
    expect(Number.isInteger(sq)).toBe(true); expect(q).toBeGreaterThan(sq)
  },
  coutComplet(e) {
    const { ctx, rep, a } = lire(e)
    if (a('heures')) {
      const qA = ctx('Articles fabriqués : A'); const qB = ctx('Articles fabriqués : B'); const hA = ctx('Heures-machine par article A'); const hB = ctx('Heures-machine par article B')
      const centre = ctx('Total des charges indirectes du centre production'); const uo = qA * hA + qB * hB; const cuo = centre / uo
      const dA = ctx('Produit A : matières + main-d’œuvre par article'); const dB = ctx('Produit B : matières + main-d’œuvre par article')
      proche(rep('heures'), uo, 1); proche(rep('cuo'), cuo); proche(rep('indA'), cuo * hA); proche(rep('indB'), cuo * hB)
      proche(rep('ccA'), dA + cuo * hA); proche(rep('ccB'), dB + cuo * hB)
      proche(rep('prixA'), (dA + cuo * hA) * (1 + ctx('Marge visée sur le coût complet du produit A') / 100), 0.02)
      proche(rep('totalA'), (dA + cuo * hA) * qA); proche(rep('totalB'), (dB + cuo * hB) * qB)
      expect(Number.isInteger(cuo)).toBe(true)
      return
    }
    const mat = ctx('Matières premières par article'); const mo = ctx('Main-d’œuvre directe par article'); const cv = mat + mo
    const cuo = ctx('Total du centre production') / ctx('Heures-machine du centre'); const ind = cuo * ctx('Heures-machine consommées par article')
    const cc = cv + ind; const cmd = ctx('Prix proposé pour une commande ponctuelle'); const evite = cv + ctx('Charge fixe évitable par article (si on sous-traite)')
    const ext = ctx('Prix d’achat externe par article')
    proche(rep('cuo'), cuo); proche(rep('ind'), ind); proche(rep('cc'), cc); proche(rep('prix'), cc * (1 + ctx('Marge visée sur le coût complet') / 100), 0.02)
    proche(rep('marge'), cmd - cv); proche(rep('resCmd'), (cmd - cv) * ctx('Articles de la commande ponctuelle'))
    proche(rep('evite'), evite); proche(rep('ecartExt'), ext - evite); proche(rep('totalExt'), (ext - evite) * ctx('Articles fabriqués dans l’année'))
    expect(cmd).toBeGreaterThan(cv); expect(cmd).toBeLessThan(cc); expect(ext).not.toBe(evite)
  },
  budgets(e) {
    const { ctx, rep } = lire(e)
    const vp = ctx('Ventes prévues'); const vr = ctx('Ventes réelles'); const cp = ctx('Charges prévues'); const cr = ctx('Charges réelles')
    const t1 = ctx('Trésorerie en début de mois') + ctx('Encaissements du mois') - ctx('Décaissements du mois')
    const inv = ctx('Investissement envisagé'); const gain = ctx('Gain net annuel attendu (constant)'); const y = inv / gain
    proche(rep('ecV'), vr - vp); proche(rep('ecC'), cr - cp); proche(rep('resP'), vp - cp); proche(rep('resR'), vr - cr)
    proche(rep('ecR'), vr - cr - (vp - cp)); proche(rep('treso'), t1)
    proche(rep('treso2'), t1 + ctx('Encaissements du mois suivant') - ctx('Décaissements du mois suivant'))
    proche(rep('delai'), y, 0.05)
    const an = e.lignes.find((l) => l.id === 'cumul').reponse / gain
    expect(Number.isInteger(an) && an >= 1 && an < y).toBe(true)
    proche(rep('reste'), inv - gain * an); expect(vr).not.toBe(vp); expect(cr).not.toBe(cp)
  },
}

describe('Labos de gestion-finance : générateurs de calcul', () => {
  for (const [nom, verif] of Object.entries(VERIF)) {
    it(`${nom} : ${TIRAGES} tirages, contrat respecté et réponses recalculées à la main`, () => {
      const titres = new Set()
      let lignes = 0
      for (let i = 1; i <= TIRAGES; i++) {
        const e = tirer(nom, i * 7919)
        expect(valeursInvalides(e), `${nom} #${i}`).toEqual([])
        expect(verifierCalcul(normaliserCalcul(e)), `${nom} #${i}`).toEqual([])
        verif(e)
        titres.add(e.titre)
        lignes = Math.max(lignes, e.lignes.length)
        expect(e.lignes.length, `${nom} #${i}`).toBeGreaterThanOrEqual(6)
        expect(e.lignes.length).toBeLessThanOrEqual(15)
      }
      expect(lignes).toBeGreaterThanOrEqual(7)
      expect(titres.size).toBeGreaterThanOrEqual(1)
    })
  }
  it('deux parties successives présentent des données différentes', () => {
    for (const nom of Object.keys(VERIF)) {
      const a = JSON.stringify(tirer(nom, 11).contexte); const b = JSON.stringify(tirer(nom, 12).contexte)
      expect(a === b, nom).toBe(false)
    }
  })
  it('les générateurs à variantes proposent bien plusieurs scénarios', () => {
    const scenarios = (nom, id) => new Set(Array.from({ length: 100 }, (_, i) => tirer(nom, i + 1).lignes.some((l) => l.id === id)))
    expect(scenarios('resultatBilan', 'tvaV').size).toBe(2)
    expect(scenarios('seuil', 'mcv').size).toBe(2)
    expect(scenarios('coutComplet', 'heures').size).toBe(2)
    expect(scenarios('facturePaie', 'esc').size).toBe(1)
    expect(new Set(Array.from({ length: 100 }, (_, i) => tirer('tva', i + 1).lignes.find((l) => l.id === 'decaisser').reponse < 0)).size).toBe(2)
  })
})
