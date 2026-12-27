// math-c3 · chapitre 7 (Terminale, Inès, directrice de production) : la fonction inverse et le coût moyen.
export default {
  7: {
    scenes: [
      { type: 'dialogue', perso: 'ines', texte: 'La machine coûte **600 €**, puis chaque box coûte **2 €**. Le coût moyen d’une box est **M(x) = 2 + 600/x** : la fonction inverse est cachée dedans.' },
      { type: 'saisie', perso: 'ines', question: 'Quel est le coût moyen d’une box si on en fabrique 100 ? (en €)', verif: '2+600/100', reponse: 8, tolerance: 0.01, unite: '€', aide: 'modele', indice: 'Remplace x par 100 dans 2 + 600/x.', explication: 'M(100) = 2 + 6 = **8 €**.', gain: 200 },
      { type: 'saisie', perso: 'ines', question: 'Et si on en fabrique 600 ? (en €)', verif: '2+600/600', reponse: 3, tolerance: 0.01, unite: '€', aide: 'modele', indice: 'Remplace x par 600 dans 2 + 600/x.', explication: 'M(600) = 2 + 1 = **3 €**.', gain: 200 },
      { type: 'choix', perso: 'ines', question: 'Pour quelle valeur de x la fonction inverse 1/x n’existe-t-elle pas ?', cartes: [{ t: 'x = 0', ok: true, retour: 'Oui : on ne divise jamais par zéro.' }, { t: 'x = 1', retour: 'Non : 1/1 = 1, le calcul est possible.' }, { t: 'Les valeurs négatives', retour: 'Non : 1/(−2) = −0,5, le calcul est possible.' }], aide: 'modele', gain: 200 },
      { type: 'dialogue', perso: 'ines', texte: 'La dérivée de 1/x est **−1/x²**. Un carré est positif : avec le signe moins, elle est **toujours négative**.' },
      { type: 'saisie', perso: 'ines', question: 'Soit f(x) = 1/x. Calcule f′(2).', verif: '-1/2^2', reponse: -0.25, tolerance: 0.001, aide: 'regles', indice: 'f′(x) = −1/x² : remplace x par 2.', explication: 'f′(2) = −1/4 = **−0,25**.', gain: 250 },
      { type: 'choix', perso: 'ines', question: 'Sur ]0 ; +∞[, quel est le sens de variation de la fonction inverse ?', cartes: [{ t: 'Croissante', retour: 'Non : f′(x) = −1/x² est négative, donc f décroît.' }, { t: 'Décroissante', ok: true, retour: 'Oui : sa dérivée est toujours négative.' }, { t: 'Constante', retour: 'Non : f(1) = 1 et f(2) = 0,5.' }], aide: 'regles', gain: 250 },
      { type: 'saisie', perso: 'ines', question: 'Quand on fabrique de plus en plus de box, de quelle valeur le coût moyen 2 + 600/x se rapproche-t-il ? (en €)', verif: '2', reponse: 2, tolerance: 0.001, unite: '€', aide: 'derive', indice: '600/x devient presque nul quand x est très grand.', explication: '600/x se rapproche de 0 : M(x) se rapproche de **2 €**, sans l’atteindre.', gain: 300 },
      { type: 'choix', perso: 'ines', question: 'La courbe de 1/x se rapproche de l’axe des abscisses sans le toucher. Comment appelle-t-on cette droite ?', cartes: [{ t: 'Une tangente', retour: 'Non : une tangente touche la courbe en un point.' }, { t: 'Une asymptote', ok: true, retour: 'Oui : y = 0 est une asymptote horizontale.' }, { t: 'Une parabole', retour: 'Non : une parabole est une courbe, celle d’un polynôme de degré 2.' }], aide: 'derive', gain: 250 },
      { type: 'saisie', perso: 'ines', question: 'Combien de box faut-il fabriquer pour un coût moyen de 4 € ? (2 + 600/x = 4)', verif: '600/(4-2)', reponse: 300, tolerance: 0.01, unite: 'box', aide: 'optimum', indice: '600/x = 2, donc x = 600 ÷ 2.', explication: '600/x = 4 − 2 = 2, donc x = **300** box.', gain: 350 },
    ],
    notions: [
      { id: 'modele', titre: 'Calculer une image avec 1/x', modeles: [
        { aide: 'modele', question: 'Soit f(x) = 1/x. Calcule f({a}).', params: { a: [2, 4, 5, 8, 10, 20, 25, 40, 50] }, reponse: '1/{a}', decimales: 4, indice: 'Divise 1 par la valeur de x.', explication: 'f({a}) = 1 ÷ {a} = {r}.' },
        { aide: 'modele', question: 'Le coût moyen d’une box est M(x) = {v} + {k}/x (en €). Calcule M({x0}).', params: { v: [2, 3, 5], k: [400, 600, 800, 1200], x0: [50, 100, 200] }, reponse: '{v}+{k}/{x0}', decimales: 2, unite: '€', indice: 'Fais d’abord la division, puis l’addition.', explication: '{v} + {k} ÷ {x0} = {r} €.' },
        { aide: 'modele', question: 'Une location de {k} € est partagée entre {n} amis. Combien paie chacun, en € ?', params: { k: [120, 240, 360, 600], n: [2, 3, 4, 5, 6, 8] }, reponse: '{k}/{n}', decimales: 2, unite: '€', indice: 'Part = prix total ÷ nombre d’amis.', explication: '{k} ÷ {n} = {r} €.' },
      ] },
      { id: 'regles', titre: 'Dériver la fonction inverse', modeles: [
        { aide: 'regles', question: 'Soit f(x) = 1/x. Calcule f′({a}).', params: { a: [1, 2, 4, 5, 10] }, reponse: '-1/{a}^2', decimales: 4, indice: 'f′(x) = −1/x².', explication: 'f′({a}) = −1 ÷ {a}² = {r}.' },
        { aide: 'regles', question: 'Soit g(x) = {k}/x. Calcule g′({a}).', params: { k: [4, 10, 20, 100], a: [1, 2, 5, 10] }, reponse: '-{k}/{a}^2', decimales: 4, indice: 'g′(x) = −k/x².', explication: 'g′({a}) = −{k} ÷ {a}² = {r}.' },
        { aide: 'regles', question: 'Le coût moyen est M(x) = {v} + {k}/x. Calcule M′({a}).', params: { v: [2, 3, 5], k: [100, 200, 400], a: [5, 10, 20] }, reponse: '-{k}/{a}^2', decimales: 4, indice: 'La constante disparaît ; la dérivée de k/x est −k/x².', explication: 'M′({a}) = −{k} ÷ {a}² = {r} : le coût moyen baisse.' },
      ] },
      { id: 'optimum', titre: 'Résoudre une équation avec k/x', modeles: [
        { aide: 'optimum', question: 'Résous {k}/x = {m}.', params: { m: [2, 4, 5, 8], x0: [5, 10, 20, 50], k: '{m}*{x0}' }, reponse: '{k}/{m}', decimales: 2, indice: 'x = k ÷ m.', explication: 'x = {k} ÷ {m} = {r}.' },
        { aide: 'optimum', question: 'Le coût moyen est M(x) = {v} + {k}/x. Pour combien de box vaut-il {t} € ?', params: { v: [2, 3], d: [1, 2, 4], x0: [100, 200, 300], k: '{d}*{x0}', t: '{v}+{d}' }, reponse: '{k}/({t}-{v})', decimales: 0, unite: 'box', indice: 'Isole k/x, puis divise k par la valeur obtenue.', explication: '{k}/x = {t} − {v}, donc x = {r}.' },
      ] },
    ],
    exercices: [
      { niveau: 1, enonce: 'Soit f(x) = 1/x. Calcule f(4), f(−2) et f(0,5).', corrige: 'f(4) = 0,25 ; f(−2) = −0,5 ; f(0,5) = 2.' },
      { niveau: 1, enonce: 'Pourquoi la fonction inverse n’est-elle pas définie en 0 ?', corrige: 'Parce que 1/0 n’existe pas : on ne peut pas diviser par zéro.' },
      { niveau: 1, enonce: 'Soit f(x) = 1/x. Donne f′(x), puis calcule f′(5).', corrige: 'f′(x) = −1/x², donc f′(5) = −1/25 = −0,04.' },
      { niveau: 2, enonce: 'Dresse le tableau de variations de la fonction inverse sur ]−∞ ; 0[ et sur ]0 ; +∞[.', corrige: 'f′(x) = −1/x² est négative partout : f est décroissante sur ]−∞ ; 0[ et décroissante sur ]0 ; +∞[. On place une double barre en 0.' },
      { niveau: 2, enonce: 'Donne les équations des deux asymptotes de la courbe de la fonction inverse.', corrige: 'y = 0 (asymptote horizontale) et x = 0 (asymptote verticale).' },
      { niveau: 2, enonce: 'Écris l’équation de la tangente à la courbe de f(x) = 1/x en x = 1.', corrige: 'f(1) = 1 et f′(1) = −1. Tangente : y = −1 × (x − 1) + 1 = −x + 2.' },
      { niveau: 3, enonce: 'Le coût moyen d’une box est M(x) = 2 + 600/x. Calcule M′(x), donne le sens de variation de M sur ]0 ; +∞[ et explique ce que cela signifie pour l’entreprise.', corrige: 'M′(x) = −600/x², négative : M est décroissante. Plus l’entreprise produit, plus le coût moyen baisse : le coût de la machine est réparti sur davantage de box.' },
      { niveau: 3, enonce: 'Avec M(x) = 2 + 600/x, à partir de combien de box le coût moyen est-il inférieur ou égal à 2,50 € ?', corrige: '2 + 600/x ≤ 2,5 donne 600/x ≤ 0,5, donc x ≥ 600 ÷ 0,5 = 1 200 box.' },
    ],
  },
}
