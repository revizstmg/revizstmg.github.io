// Générateurs de la matière « management » : { nom: fonction }. Ici, deux épreuves notées sur 20 de contrôle des coûts
// (Terminale STMG, MSGN, thème 1, « Comment contrôler les coûts ? ») : coûts spécifiques (seuil de rentabilité) et coûts complets.
// Chaque tirage change le contexte et tous les chiffres ; la correction est celle du moteur d'épreuves (docs/LABO.md § 13).
const pick = (rng, liste) => liste[Math.floor(rng() * liste.length)]
// Nombre de min à max par pas, arrondi à `dec` décimales (valeurs « propres » : 8,40 et non 8,4000000001).
const rnd = (rng, min, max, pas, dec) => +(min + pas * Math.floor(rng() * (Math.round((max - min) / pas) + 1))).toFixed(dec)
const f2 = (x) => x.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const f0 = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 0 })
const f1 = (x) => x.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })
const somme = (t) => t.reduce((a, b) => a + b, 0)
// Écart accepté sur un montant : 2 centimes, ou 0,001 % de la valeur pour les grands nombres.
const tol = (v) => Math.max(0.02, 0.00001 * Math.abs(v))
const cel = (v) => ({ reponse: +v.toFixed(4), tolerance: tol(v) })

const DOMAINES = [
  { nom: 'Domaine des Restanques', ville: 'Lourmarin', region: 'du Luberon', aoc: 'Luberon' },
  { nom: 'Moulin de la Garrigue', ville: 'Vaison-la-Romaine', region: 'du Ventoux', aoc: 'Ventoux' },
  { nom: 'Domaine des Oliviers Bleus', ville: 'Nyons', region: 'des Baronnies provençales', aoc: 'de Nyons' },
  { nom: 'Mas de la Combe Claire', ville: 'Gordes', region: 'du Luberon', aoc: 'Luberon' },
]
const PRESTATAIRES = ['Boutique-Factory', 'WebMarché Pro', 'Vitrine-Express']
const LIGNES_Q1 = ['1 litre d’huile', 'Coût d’achat d’une bouteille de 1 litre', 'Coût d’achat d’une étiquette', 'Frais du service du moulin par litre', 'Frais d’agrément INAO par litre', 'Autres charges variables']

// Exercice A : coûts spécifiques (charges variables et fixes, tableau différentiel, seuil de rentabilité, faisabilité).
function coutsSpecifiques(rng) {
  let d
  let essais = 0
  do {
    d = {
      dom: pick(rng, DOMAINES), presta: pick(rng, PRESTATAIRES),
      vol: pick(rng, [1500, 1800, 2000, 2200, 2500, 3000]),
      prix: rnd(rng, 15, 22, 0.1, 2),
      h: rnd(rng, 7, 11, 0.1, 2), b: rnd(rng, 0.6, 1, 0.05, 2), e: rnd(rng, 0.15, 0.35, 0.01, 2),
      sm: rnd(rng, 0.1, 0.25, 0.01, 2), inao: rnd(rng, 0.1, 0.2, 0.01, 2),
      av: rnd(rng, 2000, 6000, 100, 0), af: rnd(rng, 8000, 15000, 1, 0),
      ss: pick(rng, [300, 350, 400, 450, 500]), ab: pick(rng, [30, 35, 40, 45, 50]), g: pick(rng, [300, 350, 400, 450]),
    }
    const N = d.vol * 12
    d.cv = (d.h + d.b + d.e + d.sm + d.inao) * N + d.av
    d.cf = d.ss + d.ab * 12 + d.g + d.af
    d.ca = d.prix * N
    essais += 1
  } while (!(d.ca - d.cv > 1.2 * d.cf) && essais < 200) // projet faisable : CA − CV > 1,2 × CF
  const N = d.vol * 12
  const l1 = [d.h * N, d.b * N, d.e * N, d.sm * N, d.inao * N, d.av]
  const mscv = d.ca - d.cv
  const res = mscv - d.cf
  const seuil = (d.cf * d.ca) / mscv
  const volume = seuil / d.prix
  const pm = (mscv / d.ca) * 100
  const pr = (res / d.ca) * 100
  const cfLignes = [d.ss, d.ab * 12, d.g, d.af]
  const intro = [
    `${d.dom.nom} situé à ${d.dom.ville}, au cœur ${d.dom.region}, produit et commercialise de l’huile d’olive AOC ${d.dom.aoc}.`,
    'Cette AOC bénéficie d’une excellente image au niveau national. Les propriétaires ont pour projet la création d’un site marchand.',
    'Ils s’interrogent sur le potentiel de développement de leurs ventes par le canal Internet et sa rentabilité.',
    '**ANNEXE 1 : Données chiffrées**',
    'Les propriétaires ont estimé leur activité Internet pour l’année 2027.',
    `✓ Objectif de vente mensuel : ${f0(d.vol)} litres d’huile d’olive au prix de vente unitaire de ${f2(d.prix)} € HT.`,
    '✓ Montant des charges variables pour un litre :',
    `1 litre d’huile : ${f2(d.h)} €`,
    `Coût d’achat d’une bouteille d’1 litre : ${f2(d.b)} €`,
    `Coût d’achat d’une étiquette : ${f2(d.e)} €`,
    `Frais de service du moulin par litre : ${f2(d.sm)} €`,
    `Frais d’agrément INAO par litre : ${f2(d.inao)} €`,
    `✓ Montant des autres charges variables : ${f0(d.av)} € HT`,
    `✓ Montant des autres charges fixes : ${f0(d.af)} € HT`,
    '**ANNEXE 2 : La création d’un site marchand**',
    `${d.presta} propose aux entreprises la création et la gestion de leur site marchand.`,
    `**Page « Tarifs » du site internet de ${d.presta}**`,
    `① Frais de souscription à l’offre pour l’année : ${f0(d.ss)} € HT`,
    `② Abonnement mensuel : ${f0(d.ab)} € HT / mois`,
    `③ Création de la charte graphique (à payer 1 fois) : ${f0(d.g)} € HT`,
  ].join('\n')
  return {
    titre: 'Coûts spécifiques',
    duree: 40,
    exercices: [{
      id: 'a', titre: `N°1 : ${d.dom.nom}`, section: 3, enonce: intro,
      questions: [
        {
          id: 'q1', type: 'tableau', points: 6, enonce: '1. Calcule le montant des charges variables prévisionnelles.',
          colonnes: ['Éléments', 'Montant'],
          lignes: [...LIGNES_Q1.map((l, i) => ({ entete: l, cellules: [cel(l1[i])] })), { entete: 'TOTAL CV', cellules: [cel(d.cv)] }],
          explication: `Pour chaque coût unitaire, multiplie par le volume annuel (${f0(d.vol)} litres par mois × 12 = ${f0(N)} litres). Les autres charges variables (${f0(d.av)} €) sont déjà un montant annuel. Total des charges variables : ${f2(d.cv)} €.`,
        },
        {
          id: 'q2', type: 'tableau', points: 4, enonce: '2. Calcule le montant des charges fixes prévisionnelles.',
          colonnes: ['Éléments', 'Montant'],
          lignes: [...['I.', 'II.', 'III.', 'Autres charges fixes'].map((l, i) => ({ entete: l, cellules: [cel(cfLignes[i])] })), { entete: 'TOTAL CF', cellules: [cel(d.cf)] }],
          explication: `I. : frais de souscription (${f0(d.ss)} €). II. : abonnement mensuel × 12 = ${f0(d.ab * 12)} €. III. : charte graphique, payée une seule fois (${f0(d.g)} €). Puis les autres charges fixes (${f0(d.af)} €). Total des charges fixes : ${f2(d.cf)} €.`,
        },
        {
          id: 'q3', type: 'tableau', points: 5, enonce: '3. Complète le tableau différentiel pour l’année 2027.',
          colonnes: ['Éléments', 'Calcul / Montant', '% CA'],
          lignes: [
            { entete: 'CA annuel', cellules: [cel(d.ca), ''] },
            { entete: 'Charges variables', cellules: [cel(d.cv), ''] },
            { entete: 'MSCV', cellules: [cel(mscv), { reponse: +pm.toFixed(4), tolerance: 0.05 }] },
            { entete: 'Charges fixes', cellules: [cel(d.cf), ''] },
            { entete: 'Résultat', cellules: [cel(res), { reponse: +pr.toFixed(4), tolerance: 0.05 }] },
          ],
          explication: `CA = ${f2(d.prix)} × ${f0(N)} litres = ${f2(d.ca)} €. MSCV = CA − charges variables = ${f2(mscv)} €, soit ${f2(pm)} % du CA. Résultat = MSCV − charges fixes = ${f2(res)} €, soit ${f2(pr)} % du CA.`,
        },
        {
          id: 'q4a', type: 'nombre', points: 1.5, enonce: '4. Calcule le seuil de rentabilité (en valeur et en volume).',
          label: 'En valeur :', unite: '€', reponse: +seuil.toFixed(4), tolerance: 0.01 * seuil,
          explication: `Seuil de rentabilité en valeur = charges fixes × CA ÷ MSCV = ${f2(d.cf)} × ${f2(d.ca)} ÷ ${f2(mscv)} = ${f2(seuil)} €.`,
        },
        {
          id: 'q4b', type: 'nombre', points: 1.5, enonce: 'Seuil de rentabilité en volume.',
          label: 'En volume :', unite: 'litres', reponse: +volume.toFixed(4), tolerance: Math.max(0.5, 0.01 * volume),
          explication: `Seuil en volume = seuil en valeur ÷ prix de vente unitaire = ${f2(seuil)} ÷ ${f2(d.prix)} = ${f1(volume)} litres.`,
        },
        {
          id: 'q5', type: 'texte', points: 2, enonce: '5. Apprécie la faisabilité de ce projet.', label: 'Ta réponse :',
          groupes: [['faisable', 'realisable', 'possible', 'rentable', 'viable', 'oui']],
          refuses: ['non faisable', 'pas faisable', 'infaisable', 'irrealisable', 'non realisable', 'pas realisable', 'pas rentable', 'non rentable', 'pas viable', 'non viable', 'impossible', 'pas possible', '^non', 'oui non'],
          explication: `Le projet est faisable : le seuil de rentabilité (${f2(seuil)} €) est bien inférieur au CA prévu (${f2(d.ca)} €), et le résultat prévisionnel est positif (${f2(res)} €). Écris une phrase du type « le projet est faisable car… ».`,
        },
      ],
    }],
  }
}

const ENTREPRISES = ['Atelier Mistral', 'Maison Calypso', 'Les Sacs d’Ysé', 'Maroquinerie Lumen', 'Atelier Bellevue']
const CIBLES = ['pour femmes', 'de voyage', 'pour hommes']
const TISSUS = ['du tissu Wax à base de coton enduit', 'de la toile de lin enduite', 'de la toile de coton enduite', 'du tissu imperméabilisé']
const MODELES = ['Cabas', 'Besace', 'Bowling', 'Seau', 'Week-end']

// Exercice B : méthode des coûts complets (coût d'achat, de production, hors production, coût de revient, prix de vente).
function coutsComplets(rng) {
  const d = {
    ent: pick(rng, ENTREPRISES), cible: pick(rng, CIBLES), tissu: pick(rng, TISSUS), modele: pick(rng, MODELES),
    l1: rnd(rng, 0.9, 1.4, 0.1, 1), p1: rnd(rng, 4.5, 9.9, 0.1, 1),
    l2: rnd(rng, 0.6, 1, 0.1, 1), p2: rnd(rng, 1.2, 2.8, 0.1, 1),
    z: rnd(rng, 300, 800, 10, 0), f: rnd(rng, 0.4, 1.2, 0.02, 2),
    rh: pick(rng, [18, 21, 24, 27, 30]), m1: rnd(rng, 3, 6, 1, 0), m2: rnd(rng, 7, 12, 1, 0), m3: rnd(rng, 2, 5, 1, 0),
    v: rnd(rng, 0.9, 2, 0.05, 2), q: pick(rng, [120, 150, 160, 180, 200]), k: pick(rng, [6, 6.5, 7.2, 7.5, 8.4]),
    c: rnd(rng, 1.8, 3.5, 0.1, 1), m: rnd(rng, 10, 30, 0.05, 2),
  }
  d.cfTotal = +(d.q * d.k).toFixed(2)
  const achat = [d.l1 * d.p1, d.l2 * d.p2, d.z / 1000, d.f]
  const prod = ((d.m1 + d.m2 + d.m3) * d.rh) / 60
  const hors = [d.c, d.k, d.v]
  const total = somme(achat) + prod + somme(hors)
  const pv = (total + d.m) * 1.2
  const enonce = [
    `L’entreprise ${d.ent} fabrique des sacs ${d.cible}.`,
    `Les sacs sont confectionnés dans ${d.tissu} et comportent plusieurs poches intérieures avec rabats. Les produits sont fabriqués pour une part de façon industrielle (découpe du tissu et piquage à la machine), et les finitions sont faites à la main par des couturières expérimentées. Les sacs sont commercialisés sur le site Internet de l’entreprise.`,
    `La fabrication d’un sac ${d.modele} nécessite les matières suivantes :`,
    `Tissu extérieur : ${f1(d.l1)} m de tissu à ${f2(d.p1)} € le mètre`,
    `Doublure intérieure : ${f1(d.l2)} m de tissu à ${f2(d.p2)} € le mètre`,
    `Une fermeture éclair : ${f0(d.z)} € les 1 000 unités`,
    `Autres fournitures (fil, bouton, parement…) : ${f2(d.f)} € par sac`,
    `Les charges indirectes sont de ${f0(d.rh)} € de l’heure :`,
    `${d.m1} min à l’atelier découpage`,
    `${d.m2} min à l’atelier assemblage`,
    `${d.m3} min à l’atelier contrôle et conditionnement`,
    'Sont imputables :',
    `Autres charges variables (transport, électricité…) : ${f2(d.v)} € par sac`,
    `Charges fixes (loyer, amortissement des machines, frais administratifs…) : ${f2(d.cfTotal)} € pour ${d.q} sacs`,
    `Le sac est conditionné dans un carton d’expédition à ${f2(d.c)} €. Les frais de livraison sont supportés par l’acheteur.`,
  ].join('\n')
  const sub = (t) => ({ entete: t, cellules: [''] })
  return {
    titre: 'Coûts complets',
    duree: 30,
    exercices: [{
      id: 'b', titre: `N°2 : ${d.ent}`, section: 3, enonce,
      questions: [
        {
          id: 'q1a', type: 'tableau', points: 5,
          enonce: `1. Calcule le coût de revient unitaire d’un sac ${d.modele}. Veille à distinguer les différents coûts dans les tableaux ci-après (a : le coût d’achat).`,
          colonnes: ['Désignation', 'Montant'],
          lignes: [
            sub('Coût d’achat :'),
            { entete: 'Tissu extérieur', cellules: [cel(achat[0])] },
            { entete: 'Doublure intérieure', cellules: [cel(achat[1])] },
            { entete: 'Fermeture éclair', cellules: [cel(achat[2])] },
            { entete: 'Autres fournitures', cellules: [cel(achat[3])] },
          ],
          explication: `Coût d’achat : quantité × prix pour chaque matière. Tissu extérieur : ${f1(d.l1)} × ${f2(d.p1)} = ${f2(achat[0])} €. Doublure : ${f1(d.l2)} × ${f2(d.p2)} = ${f2(achat[1])} €. La fermeture éclair coûte ${f0(d.z)} ÷ 1 000 = ${f2(achat[2])} € la pièce. Autres fournitures : ${f2(d.f)} €.`,
        },
        {
          id: 'q1b', type: 'tableau', points: 5, enonce: '(b : le coût de production et le coût hors production)',
          colonnes: ['Désignation', 'Montant'],
          lignes: [
            sub('Coût de production :'),
            { entete: 'Charges indirectes de production', cellules: [cel(prod)] },
            sub('Coût hors production :'),
            { entete: 'Carton d’expédition', cellules: [cel(hors[0])] },
            { entete: 'Charges fixes', cellules: [cel(hors[1])] },
            { entete: 'Charges variables', cellules: [cel(hors[2])] },
          ],
          explication: `Production : (${d.m1} + ${d.m2} + ${d.m3}) min = ${d.m1 + d.m2 + d.m3} min, soit ${f2(prod)} € à ${f0(d.rh)} € de l’heure. Hors production : carton ${f2(d.c)} €, charges fixes ${f2(d.cfTotal)} ÷ ${d.q} sacs = ${f2(d.k)} € par sac, charges variables ${f2(d.v)} €.`,
        },
        {
          id: 'q1c', type: 'tableau', points: 4, enonce: '(c : le total et le coût de revient unitaire)',
          colonnes: ['Désignation', 'Montant'],
          lignes: [
            { entete: 'TOTAL', cellules: [cel(total)] },
            { entete: 'COÛT DE REVIENT UNITAIRE :', cellules: [cel(total)] },
          ],
          explication: `Le coût de revient unitaire est la somme du coût d’achat, du coût de production et du coût hors production : ${f2(total)} €.`,
        },
        {
          id: 'q2', type: 'nombre', points: 6,
          enonce: `2. Sachant que l’entreprise souhaite pratiquer une marge de ${f2(d.m)} € par sac, détermine le prix de vente public conseillé. Le taux de TVA appliqué est de 20 %.`,
          label: 'Prix de vente public conseillé :', unite: '€', reponse: +pv.toFixed(4), tolerance: tol(pv),
          explication: `Prix de vente HT = coût de revient + marge = ${f2(total)} + ${f2(d.m)} = ${f2(total + d.m)} €. Prix de vente public TTC = prix HT × 1,20 = ${f2(pv)} €.`,
        },
      ],
    }],
  }
}

export default { coutsSpecifiques, coutsComplets }
