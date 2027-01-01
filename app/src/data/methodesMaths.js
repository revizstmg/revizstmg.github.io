// Scroll en maths : personne ne retient une longue formule. À la place, la marche à suivre avec des mots et un petit
// exemple chiffré. La formule écrite reste dans le cours (« Voir le cours »).
const pas = (titre, etapes, exemple) => ({ titre, texte: `${etapes.map((e, i) => `**${i + 1}.** ${e}`).join('\n')}\n\n**Exemple :** ${exemple}` })

const TAUX = pas('Calculer un taux d’évolution', ['Prends la valeur d’arrivée et **enlève** la valeur de départ.', '**Divise** le résultat par la valeur de départ.', 'Multiplie par 100 pour l’avoir en pourcentage.'], 'un prix passe de 50 € à 60 €. L’écart est de 10 € ; 10 ÷ 50 = 0,20, donc + 20 %.')
const CM = pas('Passer d’un pourcentage au coefficient', ['Écris le pourcentage en décimal : 20 % devient 0,20.', 'Pour une **hausse**, ajoute-le à 1. Pour une **baisse**, enlève-le de 1.', 'Multiplie la valeur de départ par ce coefficient : tu as la valeur d’arrivée.'], 'une hausse de 20 % donne 1,20 ; 50 € × 1,20 = 60 €.')
const MOYEN = pas('Trouver un taux moyen', ['Trouve le coefficient global (arrivée ÷ départ).', 'Compte le nombre de périodes.', 'À la calculatrice, mets ce coefficient à la puissance (1 ÷ nombre de périodes).', 'Enlève 1, puis multiplie par 100.'], '+ 21 % en 2 ans. 1,21 à la puissance (1 ÷ 2) donne 1,10, donc + 10 % par an.')
const INDICE = pas('Calculer un indice base 100', ['Choisis la valeur de référence : elle vaut 100.', '**Divise** la valeur étudiée par la valeur de référence.', 'Multiplie par 100.', 'Compare à 100 : ce qui dépasse, c’est le pourcentage de hausse.'], 'les ventes passent de 200 à 230. 230 ÷ 200 × 100 = 115, donc + 15 %.')
const ARITHMETIQUE = pas('Trouver un terme d’une suite arithmétique', ['Repère le premier terme et la raison : le nombre qu’on **ajoute** à chaque fois.', 'Compte combien de fois on l’ajoute entre le premier terme et celui que tu cherches.', 'Multiplie la raison par ce nombre de fois.', 'Ajoute le résultat au premier terme.'], 'tu as 200 € et tu mets 15 € par mois. Après 10 mois : 10 × 15 = 150, puis 200 + 150 = 350 €.')
const GEOMETRIQUE = pas('Trouver un terme d’une suite géométrique', ['Repère le premier terme et la raison : le nombre par lequel on **multiplie** à chaque fois.', 'Compte combien de fois on multiplie entre le premier terme et celui que tu cherches.', 'Mets la raison à la puissance ce nombre de fois.', 'Multiplie le résultat par le premier terme.'], '1 000 € placés à + 10 % par an. Après 2 ans : 1,10 puissance 2 = 1,21, puis 1 000 × 1,21 = 1 210 €.')
const SOMME = pas('Additionner les termes d’une suite géométrique', ['Compte le nombre de termes à additionner.', 'Mets la raison à la puissance ce nombre, puis calcule **1 moins** ce résultat.', 'Calcule aussi **1 moins la raison**.', 'Divise le premier résultat par le second.', 'Multiplie par le premier terme.'], '100 + 200 + 400 : 3 termes, raison 2. 1 − 8 = −7 et 1 − 2 = −1 ; −7 ÷ −1 = 7, puis 7 × 100 = 700.')
const TANGENTE = pas('Trouver l’équation de la tangente', ['Calcule l’**image** du point : remplace x par a dans la fonction. C’est la hauteur du point.', 'Calcule la **dérivée** de la fonction, puis remplace x par a. C’est la pente.', 'Écris la droite qui a cette pente et qui passe par ce point.'], 'x² au point 1. La hauteur vaut 1, la dérivée 2x vaut 2. La droite de pente 2 passant par (1 ; 1) est y = 2x − 1.')
const BINOMIALE = pas('Calculer une probabilité avec la loi binomiale', ['Vérifie qu’on répète la **même épreuve**, sans que les essais s’influencent.', 'Compte le nombre d’essais.', 'Repère la probabilité de réussir un essai.', 'Repère le nombre de réussites voulu.', 'Entre ces trois nombres dans le menu « loi binomiale » de la calculatrice.'], 'avoir exactement 2 piles en 3 lancers. 3 essais, probabilité 0,5, 2 réussites : la calculatrice donne 0,375.')
const ESPERANCE = pas('Combien de réussites en moyenne ?', ['**Moyenne attendue (espérance)** : multiplie le nombre d’essais par la probabilité de réussir.', '**Écart-type** : multiplie ce résultat par la probabilité de rater, puis prends la racine carrée.'], '100 essais, 0,5 de réussir. 100 × 0,5 = 50 réussites en moyenne ; 50 × 0,5 = 25, et la racine de 25 est 5.')
const SACHANT = pas('Trouver la probabilité de B sachant A', ['Trouve la probabilité que A **et** B arrivent ensemble.', 'Trouve la probabilité de A tout seul.', '**Divise** la première par la seconde.'], '40 % des clients sont abonnés, et 10 % sont abonnés et étudiants. Parmi les abonnés : 0,10 ÷ 0,40 = 0,25, soit 25 % d’étudiants.')
const INDEPENDANTS = pas('Savoir si deux événements sont indépendants', ['Multiplie la probabilité de A par la probabilité de B.', 'Cherche dans l’énoncé la probabilité que les deux arrivent ensemble.', 'Compare : si c’est **égal**, ils sont indépendants. Sinon, ils ne le sont pas.'], 'A vaut 0,5, B vaut 0,4 et les deux ensemble 0,2. 0,5 × 0,4 = 0,2 : ils sont indépendants.')
const TOTALES = pas('Trouver une probabilité totale avec l’arbre', ['Repère **tous les chemins** de l’arbre qui mènent à l’événement.', 'Sur chaque chemin, **multiplie** les probabilités.', '**Additionne** les résultats des chemins.'], 'un chemin donne 0,6 × 0,1 = 0,06 et l’autre 0,4 × 0,2 = 0,08. Total : 0,06 + 0,08 = 0,14.')

// Début de la formule du cours → la méthode qui la remplace.
const METHODES = [
  [/^Taux d’évolution : t/, TAUX], [/^t = \(Valeur d’arrivée/, TAUX], [/^CM = 1 \+ t/, CM],
  [/^CM global = /, pas('Enchaîner plusieurs évolutions', ['Transforme chaque pourcentage en coefficient : + 10 % donne 1,10 et − 20 % donne 0,80.', '**Multiplie** les coefficients entre eux. N’additionne jamais les pourcentages.', 'Enlève 1 et multiplie par 100 pour lire l’évolution globale.'], '+ 10 % puis − 20 %. 1,10 × 0,80 = 0,88, donc − 12 % au total.')],
  [/^CM moyen = |^Le \*\*coefficient multiplicateur moyen/, MOYEN],
  [/^CM réciproque/, pas('Revenir à la valeur de départ', ['Trouve le coefficient de l’évolution : + 25 % donne 1,25.', 'Calcule **1 divisé par** ce coefficient.', 'Enlève 1 et multiplie par 100 : c’est l’évolution qui annule la première.'], 'après + 25 %, 1 ÷ 1,25 = 0,80. Il faut une baisse de 20 %, pas de 25 %.')],
  [/^Indice = /, INDICE],
  [/^x % de V/, pas('Prendre un pourcentage d’un nombre', ['Divise le pourcentage par 100.', 'Multiplie par le nombre.'], '15 % de 80 €. 15 ÷ 100 = 0,15, puis 0,15 × 80 = 12 €.')],
  [/^Arithmétique : uₙ|^Terme général : uₙ = u₀ \+/, ARITHMETIQUE], [/^Géométrique : uₙ|^Terme général : uₙ = u₀ ×/, GEOMETRIQUE],
  [/^Somme géométrique|^Géométrique \(q ≠ 1\) : S/, SOMME],
  [/^Équation de la tangente/, TANGENTE],
  [/^\(u \+ v\)′/, pas('Dériver une somme', ['Découpe la fonction en morceaux, à chaque + ou −.', 'Dérive chaque morceau séparément.', 'Si un nombre multiplie un morceau, **garde-le** devant.', 'Recolle les morceaux avec les mêmes signes.'], '3x² + 5x. x² donne 2x, donc 3x² donne 6x ; 5x donne 5. Résultat : 6x + 5.')],
  [/^Point moyen : G/, pas('Placer le point moyen', ['Calcule la moyenne de toutes les valeurs de x.', 'Calcule la moyenne de toutes les valeurs de y.', 'Place le point qui a ces deux moyennes pour coordonnées.'], 'les x sont 1, 2 et 3, les y sont 10, 12 et 17. Les moyennes sont 2 et 13 : le point moyen est (2 ; 13).')],
  [/^Droite d’ajustement/, pas('Trouver la droite d’ajustement', ['Entre les x dans la liste 1 de la calculatrice et les y dans la liste 2.', 'Lance la **régression linéaire**.', 'Recopie les deux nombres affichés : a est la pente, b la hauteur de départ.', 'Pour prévoir, remplace x par la valeur voulue.'], 'la calculatrice donne a = 3 et b = 20. Pour x = 10 : 3 × 10 + 20 = 50.')],
  [/^P_A\(B\)|^Probabilité de B sachant A/, SACHANT], [/^A et B indépendants/, INDEPENDANTS], [/^P\(B\) = P\(A/, TOTALES],
  [/^Probabilité d’un chemin/, pas('Suivre un chemin de l’arbre', ['Pars de la gauche de l’arbre et suis les branches jusqu’au bout.', '**Multiplie** les probabilités écrites sur ces branches.'], 'une branche à 0,6 puis une branche à 0,1. 0,6 × 0,1 = 0,06.')],
  [/^P\(X = k\)/, BINOMIALE], [/^Espérance : E\(X\)|^E\(X\) = /, ESPERANCE],
]
export const methodePour = (formule) => METHODES.find(([debut]) => debut.test(formule))?.[1] || null

// Définitions du glossaire écrites en formule : la même chose avec des mots.
const EN_MOTS = new Map(Object.entries({
  'Taux d’évolution moyen': 'Le même pourcentage, répété à chaque période, qui donne au bout du compte l’évolution globale.',
  'Taux moyen': 'Le même pourcentage, répété à chaque période, qui donne au bout du compte l’évolution globale.',
  'Coefficient moyen': 'Le nombre par lequel on multiplie à chaque période pour arriver au même résultat final.',
  'Terme général': 'Une écriture qui donne directement n’importe quel terme de la suite à partir de son rang, sans calculer tous ceux d’avant.',
  'Probabilité conditionnelle': 'La chance que B arrive quand on sait déjà que A est arrivé. On ne regarde plus que les cas où A s’est produit.',
  'Événements indépendants': 'Deux événements qui ne s’influencent pas : savoir que l’un est arrivé ne change pas la chance de l’autre.',
  'Probabilités totales': 'On additionne tous les chemins de l’arbre qui mènent à l’événement cherché.',
  Linéaire: 'Qui varie toujours du même montant à chaque étape : sur un graphique, on obtient une droite.',
  Union: 'L’événement « A ou B » : l’un, l’autre, ou les deux. On additionne les deux probabilités, puis on enlève celle des deux ensemble, sinon on la compte deux fois.',
  'Produit de puissances de même base': 'Quand on multiplie deux puissances du même nombre, on garde le nombre et on additionne les exposants.',
  'Propriétés des puissances': 'Pour multiplier deux puissances du même nombre, on additionne les exposants. Pour une puissance de puissance, on les multiplie.',
}))
export const definitionEnMots = (titre, def) => EN_MOTS.get(titre) || def

export const estMaths = (sid) => sid === 'maths' || sid === 'p1-maths'
// Un texte plein de symboles ne se lit pas en faisant défiler : il n'entre pas dans le fil.
const SYMBOLES = /uₙ|u₀|qⁿ|C\(n|P\(A|P\(B|P\(X|P_|V_f|CM|σ|E\(X\)|√|\^|[∩∪]/
export const tropDeSymboles = (texte) => /\^\(/.test(texte) || SYMBOLES.test(texte) && (texte.match(/[=×÷√^∩∪·]/g) || []).length >= 4
const TEXTES = ['q', 'texte', 'recto', 'verso', 'indice', 'consigne', 'explication']
export const carteLisible = (c) => c.type === 'calcul' || ![...TEXTES.map((k) => c[k]), ...(c.choix || []), ...(c.etapes || []), ...(c.paires || []).flatMap((p) => [p.g, p.d])].some((t) => typeof t === 'string' && tropDeSymboles(t))
