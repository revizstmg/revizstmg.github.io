# Les Labos : référence pour écrire un Labo

Un **Labo** est un ensemble d'exercices interactifs (flashcards, QCM, vrai/faux, classements, cas, calculs guidés) pour **un chapitre du programme**. Il est réservé aux abonnés Premium et Ultimate (préfixe `/labo` dans `PAGES_PAYANTES`, `app/src/data/acces.js`), sans IA et sans appel réseau.

Il existe deux sortes de Labos, servis par le même moteur (`app/src/labo/Labo.jsx`) :

| | Labo riche | Labo léger automatique |
|---|---|---|
| Écrit par | un agent de contenu, à la main | personne : construit à la volée depuis le contenu existant |
| Adresse | `/labo/<id>/<onglet>` | `/labo/auto/<thème>/<n° de section>/<onglet>` |
| Contenu | `app/src/labo/data/<id>.json` + générateur éventuel | flashcards = notions et dates de la section ; QCM et vrai/faux = exercices du chapitre et mini-défis du cours ; classer = exercices de tri (`app/src/labo/auto.js`) |
| Entrée | registre `app/src/labo/registre/<matière>.js` | aucune (calculé) |
| Carte | chapitre (onglet Exercices) et page du thème (onglet Outils) | chapitre (onglet Exercices), seulement si le chapitre n'a pas de Labo riche |

Les Labos ont **leur propre espace** dans le site (§10) : `/labo` (accueil), `/labo/m/<matière>` (chapitres), avec une progression à eux. On y entre sans passer par un cours.

Règle d'or : **n'inventer aucune notion**. Tout doit correspondre au cours du site et au programme officiel de STMG. Les agents de contenu ne touchent ni à `app/content/`, ni aux fichiers des autres matières.

## 1. Où écrire (un agent = les fichiers de sa matière)

Pour une matière `<m>` (`gestion-finance`, `maths`, `economie`, `droit`, `management`, `mercatique`, `rh-communication`, `sig`, `p1-sgn`, `p1-management`, `p1-droit`, `p1-economie`, `p1-maths`, et aussi `philosophie`, `histoire-geo`, `p1-francais`, `p1-histoire-geo`) :

| Fichier | Rôle |
|---|---|
| `app/src/labo/registre/<m>.js` | tableau des entrées de Labos riches de la matière (`export default [ … ]`) |
| `app/src/labo/data/<id>.json` | le contenu d'un Labo (un fichier par Labo, `<id>` = identifiant de l'entrée) |
| `app/src/labo/generateurs/<m>.js` | générateurs de données chiffrées de la matière (`export default { nom: fonction }`) |
| `app/src/data/chapitresProgramme/<m>.js` | regroupement des sections en chapitres du programme (facultatif, voir §7) |

Ne modifiez **jamais** `registre/index.js`, `generateurs/index.js`, `chapitresProgramme/index.js`, `Labo.jsx`, `modules/*` (plateforme) ni les fichiers d'une autre matière. Si le moteur manque d'une fonction, signalez-le au propriétaire au lieu de le contourner.

L'EPS n'a pas de Labo. Les langues ont des Labos de compréhension écrite (§ 11 bis) et d'exercices (§ 14).

## 2. L'entrée du registre

```js
// app/src/labo/registre/droit.js
export default [
  {
    id: 'droit-contrat-formation',            // unique sur tout le site : minuscules, chiffres, tirets
    titre: 'Labo : former un contrat',          // titre affiché (h1), commence par « Labo : »
    emoji: '🧪',
    resume: 'QCM, vrai/faux et cas sur les conditions de validité du contrat.', // une demi-phrase (la carte reste sobre)
    matiere: 'droit',                           // id de la matière (= nom du fichier registre)
    theme: 'droit-t5',                          // id du thème (ALL_CHAPTERS)
    sections: [0, 1, 2],                        // n° (à partir de 0) des sections du thème couvertes : ce sont elles qui affichent la carte
    chapitre: 'Le contrat : formation et validité', // titre du chapitre du programme (voir §7) qui contient ces sections
    modules: ['flashcards', 'qcm', 'vraiFaux', 'classer', 'cas'], // modules proposés, dans l'ordre des onglets
    generateur: 'nomDuGenerateur',              // seulement si modules contient 'calcul' ou 'escalier'
    donnees: () => import('../data/droit-contrat-formation.json'),
    cours: [                                    // liens « fiche de cours » ; le premier est le lien principal
      { libelle: 'Voir la fiche de cours', idx: 0 },
      { libelle: 'Fiche : les vices du consentement', idx: 2 },
    ],
  },
]
```

Règles :
- `modules` ⊂ `escalier`, `flashcards`, `plusMoins`, `qcm`, `vraiFaux`, `classer`, `cas`, `calcul`. Un onglet n'existe que si le module est déclaré **et** garni (données non vides). `escalier` n'existe que si le générateur fournit un escalier (§4.8). `/labo/<id>` ouvre le **Parcours** du chapitre (§12), puis les modules dans leur ordre pédagogique, quel que soit l'ordre de `modules`.
- `theme` doit appartenir à `matiere`. Chaque numéro de `sections` et chaque `cours[].idx` doit exister dans le thème.
- Les adresses d'onglet : `escalier`, `flashcards`, `plus-moins`, `qcm`, `vrai-faux`, `classer`, `cas`, `calcul`.
- Un chapitre ne doit avoir qu'un Labo riche (si deux entrées couvrent la même section, la première gagne).
- Le chapitre qui a un Labo riche montre sa carte (`Labo : …`) ; sinon il montre la carte « Labo du chapitre » du Labo léger. La page du thème (onglet Outils) liste les Labos riches du thème.

## 3. Le fichier de contenu (`data/<id>.json`)

```json
{
  "id": "droit-contrat-formation",
  "titre": "Former un contrat",
  "flashcards": [ … ],
  "plusMoins": [ … ],
  "qcm": [ … ],
  "vraiFaux": [ … ],
  "classer": [ … ],
  "cas": [ … ],
  "analyse": { … }
}
```

Seules les clés des modules déclarés sont obligatoires. `id` doit être égal à l'`id` de l'entrée. **Aucun tiret long** (— ou –) dans le texte : utilisez deux-points, virgule, parenthèses ou « − » (signe moins) pour les calculs. Phrases courtes, tutoiement, français.

Tout élément (flashcard, QCM, vrai/faux, classer, cas, étape de cas) peut porter `"section": <n°>` : la section du site d'où il vient. Le test vérifie qu'elle existe dans le thème ; après chaque réponse (QCM, vrai/faux, étape de cas), l'écran propose « Revoir dans le cours » vers cette section, et les écrans de fin listent les notions à revoir. Indiquez-la quand vous le pouvez.

### 3.1 `flashcards` (minimum 8)

```json
{ "id": "f1", "recto": "Quelles sont les quatre conditions de validité d'un contrat ?", "verso": "Consentement, capacité, contenu licite et certain, (cause supprimée depuis 2016).", "section": 0 }
```
`id` unique ; `recto` unique ; `verso` non vide. Le joueur retourne la carte (+2 XP la première fois), puis « Je savais » ou « Je ne savais pas » (la carte ratée revient en fin de paquet et entre dans la banque « À revoir », §12).

### 3.2 `qcm` (minimum 8)

```json
{
  "id": "q1",
  "question": "Quelle est la sanction d'un consentement obtenu par dol ?",
  "choix": ["La nullité du contrat", "La résolution du contrat", "La caducité du contrat", "Aucune sanction"],
  "bonne": 0,
  "indice": "Le contrat est vicié dès sa formation, pas après.",
  "explication": "Un consentement vicié (erreur, dol, violence) entraîne la nullité : le contrat est réputé n'avoir jamais existé.",
  "notion": "Sanction des vices du consentement",
  "section": 3
}
```
- 3 à 5 `choix` non vides et **distincts** ; `bonne` = indice (à partir de 0) de la **seule** bonne réponse. Aucun autre choix ne doit être défendable : relisez chaque piège.
- `indice` (≥ 10 caractères) : aide sans donner la réponse (10 XP sans indice, 5 avec). `explication` (≥ 10 caractères) : pourquoi la bonne réponse est bonne, affichée après la réponse.
- `notion` : nom court de la notion, repris dans « Notions à revoir ».
- Questions uniques. L'ordre des questions et des choix est mélangé à chaque partie ; l'élève choisit 10, 20 ou toutes les questions avant de commencer (s'il y en a moins de 10, la partie démarre directement).
- **Champs facultatifs** (le moteur les gère, les tests les valident s'ils existent ; rien n'est à changer pour les Labos existants) :
  - `retours` : tableau d'explications **par réponse**, dans le même ordre que `choix` (même longueur ; la case de la bonne réponse peut rester vide `""`). Après une mauvaise réponse, l'élève lit l'explication de **la réponse qu'il a choisie** ; si l'entrée est vide ou si `retours` manque, c'est l'`explication` générale. Chaque retour non vide fait 10 caractères au moins. Exemple : `"retours": ["", "Non : la résolution suppose un contrat valable.", "Non : la caducité vient après la formation.", "Non : il y a toujours une sanction."]`. Les étapes d'un `cas` acceptent aussi `retours`.
  - `niveau` : 1 (facile) à 4 (bac), voir §3.6 ter. Quand des questions portent un niveau, le tirage de 10 ou 20 questions prend à tour de rôle dans chaque niveau (une question sans niveau compte comme niveau 2).

### 3.3 `vraiFaux` (minimum 8, vrais ET faux)

```json
{ "id": "v1", "texte": "Un mineur peut toujours annuler tous ses contrats.", "vrai": false, "explication": "Les actes de la vie courante, conclus à des conditions normales, restent valables.", "section": 1 }
```
Mode éclair de 60 secondes (+3 XP par bonne réponse, −3 s par erreur, badge à 15 bonnes réponses) ou entraînement sans chrono (10, 20 ou toutes les phrases, explication après chaque réponse, +2 XP par bonne réponse). Énoncés uniques, sans ambiguïté, vrais ou faux sans nuance cachée. `explication` ≥ 10 caractères.

### 3.4 `classer`

Une liste d'exercices ; chacun range des éléments dans des catégories.

```json
{
  "id": "c1",
  "titre": "Obligations du contrat de vente",
  "consigne": "Range chaque obligation chez la bonne partie au contrat de vente.",
  "categories": [
    { "id": "vendeur", "libelle": "Vendeur" },
    { "id": "acheteur", "libelle": "Acheteur" }
  ],
  "elements": [
    { "id": "e1", "texte": "Livrer le bien", "categorie": "vendeur", "explication": "Le vendeur doit délivrer la chose vendue." },
    { "id": "e2", "texte": "Payer le prix", "categorie": "acheteur" },
    { "id": "e3", "texte": "Garantir les vices cachés", "categorie": "vendeur" },
    { "id": "e4", "texte": "Retirer le bien", "categorie": "acheteur" }
  ],
  "explication": "Le contrat de vente crée des obligations des deux côtés.",
  "section": 0
}
```
- 2 à 5 catégories ; au moins 4 éléments (idéalement 6 à 10) ; chaque catégorie reçoit au moins un élément ; `categorie` doit être l'`id` d'une catégorie ; textes d'éléments distincts. `titre`, `explication` (finale) et l'`explication` de chaque élément sont facultatifs mais utiles ; s'ils existent, ils ne sont pas vides.
- Interface : un groupe de boutons-catégories par élément (clavier OK, pas de glisser-déposer). « Vérifier » s'active quand tout est rangé ; vert/rouge par élément, « X sur Y », bonne catégorie indiquée pour les erreurs. +2 XP par élément bien rangé la première fois, +5 XP et le badge « Tout bien rangé » pour un sans-faute.
- Fabriquez des éléments qui n'appartiennent clairement qu'à une catégorie (pas de cas limite discutable).

### 3.5 `cas`

Une liste de cas ; chacun = mise en situation + 2 à 5 étapes à choix unique.

```json
{
  "id": "k1",
  "titre": "La vente d'un vélo",
  "contexte": "Inès achète un vélo d'occasion à Paul pour 200 €. Le frein arrière lâche dès le premier trajet.",
  "etapes": [
    { "id": "s1", "titre": "Qualifier les faits", "question": "Quel est le problème juridique ?", "choix": ["Un vice caché", "Une erreur de prix", "Un défaut de paiement"], "bonne": 0, "explication": "Le défaut existait avant la vente et n'était pas visible.", "section": 3 },
    { "id": "s2", "titre": "Énoncer la règle", "question": "Quelle garantie le vendeur doit-il ?", "choix": ["La garantie des vices cachés", "Aucune garantie"], "bonne": 0, "explication": "Le vendeur garantit les défauts cachés de la chose vendue." },
    { "id": "s3", "titre": "Appliquer", "question": "Que peut demander Inès ?", "choix": ["Une réduction du prix ou l'annulation de la vente", "Un deuxième vélo gratuit", "Rien du tout"], "bonne": 0, "explication": "L'acheteur peut garder le bien et demander une réduction, ou le rendre contre remboursement." }
  ]
}
```
- `contexte` : 2 à 4 phrases (≥ 20 caractères), avec les faits utiles ; un saut de ligne est conservé.
- 2 à 5 `etapes`, chacune avec `id` unique dans le cas, `question`, 2 à 5 `choix` distincts, `bonne` (indice), `explication` (≥ 10 caractères) ; `titre` (nom de l'étape) et `section` facultatifs.
- Suivez la démarche de la matière : droit = qualifier les faits → énoncer la règle → appliquer ; management = diagnostic → décision ; gestion = lire les documents → calculer → conclure.
- Correction à chaque étape, score final, liste « À revoir » avec lien vers la section si `section` est donnée. +6 XP par étape réussie, +10 XP et le badge « Cas résolu » pour un sans-faute.

### 3.6 `plusMoins`

Placer chaque élément d'une formule : `+` (s'ajoute), `-` (se retire) ou `x` (n'en fait pas partie). Au moins un piège `x` et un `+` par formule.

```json
{
  "id": "va", "resultat": "Valeur ajoutée (VA)",
  "formule": "VA = marge commerciale + production − consommations intermédiaires",
  "elements": [
    { "id": "va-mc", "texte": "Marge commerciale", "signe": "+", "note": "Elle s'ajoute." },
    { "id": "va-ci", "texte": "Consommations intermédiaires", "signe": "-", "note": "Ce qui vient de tiers se retire." },
    { "id": "va-pers", "texte": "Charges de personnel", "signe": "x", "note": "Elles ne se retirent qu'ensuite, pour l'EBE." }
  ]
}
```
(Voir `data/gf-sig-caf.json` pour un exemple complet.) `formule` doit contenir `=`.

### 3.6 bis `saisie` (réponse à écrire, facultatif)

Jouée seulement dans la séance mélangée (§12) ; ne se déclare pas dans `modules`. Deux formes :

```json
{ "id": "s1", "question": "Prix HT : 250 €. TVA à 20 %. Combien vaut la TVA ?", "reponse": 50, "unite": "€", "indice": "Multiplie le prix HT par le taux.", "explication": "250 × 20 % = 50 €.", "section": 1, "niveau": 2 }
{ "id": "s2", "question": "Écris le verbe « go » au prétérit.", "accepte": ["went"], "indice": "C'est un verbe irrégulier.", "explication": "go, went, gone.", "section": 0, "niveau": 1 }
```

- Nombre : `tolerance` obligatoire si la réponse a des décimales, et la question dit l'arrondi attendu.
- Texte : majuscules, espaces et ponctuation finale sont ignorés ; un accent oublié est accepté mais signalé. Réserver aux réponses courtes et sans ambiguïté, et lister toutes les écritures justes.

### 3.6 ter `niveau` (sur tous les exercices sauf les flashcards)

`1` Facile (reconnaître une notion), `2` Moyen (appliquer, calculer), `3` Difficile (cas, pièges), `4` Bac (écrit comme à l'examen). Sans `niveau` : vrai/faux 1 ; QCM, saisie, classer et + ou − 2 ; cas 3. Objectif : une centaine d'exercices par Labo, sans doublon, hors flashcards. Pour en ajouter vite : `node scripts/labo-ajouter.mjs <id> <fichier.txt>` (format en tête du script), puis inscrire le Labo terminé dans `tests/labo-cent.test.js`.

### 3.7 `analyse` (commentaire final du calcul guidé, facultatif)

Deux façons de la fournir. La plus simple est dans le générateur (§4.5). L'ancienne forme (Gestion-Finance) reste possible : des `propositions` avec une condition nommée dans le générateur (`conditions`), un modèle avec conclusions par cas (`cas`) ; voir `data/gf-sig-caf.json`.

## 4. Les générateurs de données chiffrées (modules `calcul` et `escalier`)

Un générateur crée à chaque partie un énoncé chiffré différent (« nouvelles données »). Il vit dans `app/src/labo/generateurs/<m>.js` :

```js
// app/src/labo/generateurs/droit.js
import { fmtNombre } from '../saisie.js'

function genererFacture(rng = Math.random) {
  const ht = 100 * (1 + Math.floor(rng() * 9))
  const tva = (ht * 20) / 100
  return {
    titre: 'Facture de vente',
    consigne: 'Calcule la TVA puis le prix TTC.',            // facultative
    contexte: [                                                // données de l'énoncé, affichées en tableau
      { libelle: 'Prix hors taxes', valeur: ht, unite: '€' },
      { libelle: 'Taux de TVA', valeur: 20, unite: '%' },
    ],
    lignes: [                                                  // un calcul par ligne, dans l'ordre
      { id: 'tva', libelle: 'Montant de la TVA',
        formule: `TVA = prix HT × taux = ${ht} × 20 % = ${tva} €`, // 💡 : formule AVEC les vrais chiffres
        reponse: tva, unite: '€',
        erreursClassiques: [{ valeur: ht, message: 'Tu as recopié le prix HT.' }] },
      { id: 'ttc', libelle: 'Prix TTC', formule: `TTC = HT + TVA = ${ht} + ${tva} = ${ht + tva} €`, reponse: ht + tva, unite: '€' },
      { id: 'coef', libelle: 'Coefficient multiplicateur', formule: 'Coefficient = 1 + taux = 1,2', reponse: 1.2, unite: '', tolerance: 0.001 },
    ],
    analyse: {                                                 // facultative : commentaire final
      consigne: 'Choisis les 2 phrases justes sur cette facture.',
      propositions: [
        { id: 'a', texte: 'Le prix TTC est supérieur au prix HT.', vraie: true },
        { id: 'b', texte: 'La TVA est ajoutée au prix hors taxes.', vraie: true },
        { id: 'c', texte: 'Le prix TTC est inférieur au prix HT.', vraie: false },
      ],
      modele: { titre: 'Analyse modèle', texte: `Le prix TTC (${ht + tva} €) dépasse le prix HT (${ht} €) de la TVA (${tva} €).` },
    },
  }
}

export default { facture: genererFacture }   // nom → fonction (ou objet { generer, … })
```
Puis, dans l'entrée du registre : `modules: ['calcul', …]`, `generateur: 'facture'`.

### 4.1 Contrat

- Le générateur est une **fonction `(rng) => objet`** (`rng` : fonction sans argument qui renvoie un nombre dans [0, 1[ ; c'est `Math.random` en production, un générateur à graine dans les tests : `creerRng(graine)` de `saisie.js`). **N'appelez jamais `Math.random` directement** : utilisez `rng`. Ou un objet `{ generer(rng), conditions?, variables?, cas? }` (forme réservée au commentaire à l'ancienne mode de Gestion-Finance).
- Les données doivent être **cohérentes** : toutes les valeurs dérivent des mêmes tirages ; aucune réponse n'est lue depuis la saisie de l'élève ; aucun `NaN`, `undefined` ou `null`.
- Arrondissez à des valeurs « propres » (montants entiers ou multiples de 10, taux à 0,1 près) : l'élève calcule à la main.
- Variez assez pour que deux parties diffèrent, sans produire de cas absurdes (négatifs inattendus, divisions par zéro).

### 4.2 `contexte` : `[{ libelle, valeur, unite? }]`
Affiché en tableau « Les données ». `valeur` : nombre (formaté à la française, `unite` `'€'` → « 1 200 € ») ou texte.

### 4.3 `lignes` : une par calcul demandé
| Champ | Rôle |
|---|---|
| `id` | identifiant unique dans l'énoncé |
| `libelle` | ce qu'on demande (« Montant de la TVA ») ; l'unité est ajoutée après |
| `formule` | formule rédigée **avec les vrais chiffres**, affichée par le bouton 💡 Indice |
| `chiffres` | (facultatif) seconde ligne « Avec les chiffres : … » |
| `solution` | (facultative) texte affiché après la réussite ou par « Voir la solution » ; par défaut `formule` |
| `reponse` | la bonne valeur (nombre fini) |
| `unite` | `'€'`, `'%'`, `''` ou un texte (« km », « jours »…) |
| `tolerance` | écart accepté ; par défaut ±1 pour `'€'`, ±0,05 pour `'%'`, ±0,01 sinon |
| `entier` | (facultatif) lire « 1.234 » comme 1234 ; vrai par défaut pour `'€'` |
| `erreursClassiques` | `[{ valeur, message, tolerance? }]` : si la saisie vaut `valeur`, le message ciblé s'affiche (« Tu as oublié de multiplier par 100. ») |

La saisie est lue avec tolérance (espaces, virgule ou point, « € », « % », signe − ou -). Après 2 erreurs, « Voir la solution » apparaît. +5 XP par ligne (3 avec indice), +25 XP quand tout est fini, badge « Entreprise bouclée sans indice » si aucun indice ni solution.

### 4.4 `titre` et `consigne`
`titre` en gras suivi de `consigne` (ou de « Calcule chaque ligne dans l'ordre. »).

### 4.5 `analyse` (facultative) : `{ consigne?, propositions: [{ id, texte, vraie }], modele: { titre, texte } }`
Plusieurs phrases dont certaines sont justes (`vraie: true`), d'autres non ; il faut au moins une de chaque. L'élève coche autant de phrases que de justes (+10 XP s'il les trouve toutes), puis lit `modele.texte`. Les textes sont déjà remplis avec les chiffres du tirage.

### 4.6 Anciens noms
Pour Gestion-Finance restent compris : `label` (= `libelle`), `attendu` (= `reponse`), `pieges` (= `erreursClassiques`, avec `tol`), `calcul` (= `solution`), `nom` et `activite` (en-tête « entreprise fictive »), `compte` (compte de résultat). Pour un nouveau Labo, utilisez les noms de §4.3.

### 4.7 Valider un générateur
Le test `tests/labo-contenu.test.js` tire 100 énoncés de chaque générateur nommé dans le registre et vérifie : contrat respecté (`verifierCalcul` dans `src/labo/calcul.js` : ids uniques, libellés, formules, réponses finies, tolérances, erreurs classiques complètes, analyse avec phrases justes et fausses), et aucune valeur invalide. Ajoutez en plus **vos propres vérifications de cohérence** dans un test dédié `tests/labo-<id>.test.js` (refaites les calculs à la main sur 200 tirages : voir `tests/labo.test.js`).

### 4.8 Escalier (module `escalier`, cas particulier « cascade »)
Réservé aux calculs en cascade (comme les SIG). Le générateur renvoie en plus `nom`, `activite`, `escalier: [{ id, label, montant, formule, calcul }]` et `caf: { montant, formule, calcul, formuleSous, calculSous }` (voir `generateurs/gestion-finance.js`). Sans `escalier`, l'onglet n'apparaît pas. Pour une autre cascade, demandez d'abord au propriétaire : le module affiche aujourd'hui un « hors-escalier » propre à la CAF.

## 5. Chapitres du programme (`chapitresProgramme/<m>.js`, facultatif)

La page d'un thème regroupe ses sections en « chapitres du programme » si le thème est déclaré ici :

```js
export default {
  'droit-t5': [
    { titre: 'Le contrat : formation et validité', sections: [0, 1, 2, 3] },
    { titre: "L'exécution et l'inexécution", sections: [4, 5, 6] },
  ],
}
```
Règles (test `tests/chapitres-programme.test.js`) : chaque section du thème est dans **un seul** chapitre (partition exacte) ; les thèmes du fichier appartiennent à la matière du fichier. Le champ `chapitre` d'un Labo riche doit être le `titre` du chapitre qui contient toutes ses `sections`. Un thème non déclaré garde son affichage habituel. Helper : `chapitreProgrammeDe(themeId, idx)`.

## 6. Le Labo léger automatique (rien à écrire)

`laboAuto(themeId, idx)` (`app/src/labo/auto.js`) fabrique un Labo pour chaque chapitre : flashcards, QCM, vrai/faux, classer. Un module n'existe que s'il a au moins 4 éléments (pour « classer » : un exercice d'au moins 4 éléments répartis dans au moins 2 catégories). Sans module, pas de Labo pour ce chapitre. Langues et EPS sont exclues. Les éléments gardent leur `section`. Les QCM n'ont pas d'indice (rien n'est inventé). Les cartes dont le texte source contient un gras mal découpé sont écartées. Pour enrichir un chapitre, **écrivez un Labo riche** : sa carte remplace celle du Labo léger.

## 7. Titres, XP et badges

- XP commune à tous les Labos du compte (`stmg_labo_v1`, par compte), ajoutée aussi à l'XP du site.
- Titres : métiers de la comptabilité (Stagiaire, Comptable junior, Analyste financier, Contrôleur de gestion, DAF) pour `gestion-finance` ; titres généraux (Débutant, Apprenti, Confirmé, Expert, Maître du Labo) pour les autres matières. Mêmes seuils : 80, 200, 380, 600 XP.
- Badges (`src/labo/xp.js`) : Sans-faute QCM, 15+ en Vrai/Faux, Entreprise bouclée sans indice, Tout bien rangé (classer), Cas résolu (cas). L'écran « Mes badges » ne liste que ceux des modules du Labo.

## 8. Tester (obligatoire avant la PR)

1. `cd app && npx vitest run tests/labo-contenu.test.js tests/labo.test.js tests/labo-auto.test.js tests/chapitres-programme.test.js tests/liens.test.js`
   `labo-contenu` vérifie **pour tout Labo du registre** : entrée complète (thème de la bonne matière, sections et `cours[].idx` existants, `chapitre` cohérent avec le programme, modules valides, générateur existant) ; JSON : `id` égal, aucun tiret long ; **minimums** (≥ 8 flashcards, ≥ 8 QCM, ≥ 8 vrai/faux si déclarés, ≥ 1 classer, ≥ 1 cas) ; **une seule bonne réponse** par QCM (choix distincts, `bonne` valide) ; indices et explications non vides ; `section` valide ; pas de doublon de question ; vrai/faux avec vrais et faux ; classer (catégories utilisées, éléments valides) ; cas (2 à 5 étapes) ; générateur (100 tirages sans valeur invalide). Les règles sont dans `tests/labo-validation.js` ; le Labo de test `tests/fixtures/labo-test.js` en est le modèle complet.
2. Votre test de cohérence des calculs (`tests/labo-<id>.test.js`) si vous avez un générateur : refaites chaque réponse à la main (formule du cours) sur 200 tirages ; vérifiez les cas limites (négatifs, zéros).
3. Un parcours Playwright pour votre Labo (modèle : `tests/parcours/labo.spec.js` et `tests/parcours/labo-plateforme.spec.js`) : `npx vite build` puis `npx playwright test -c pw.local.config.mjs --trace off tests/parcours/<spec>`. Vérifiez à 360 px, thème clair et sombre, au clavier, stockage bloqué, contraste (axe).
4. `npx vitest run` complet : tout doit passer ; si une empreinte de contenu change, STOP (vous n'avez pas à toucher au contenu du site).
5. Ne mettez **jamais** un Labo de test dans le registre de production. Les parcours déclarent un Labo de test dans la page avec `installerLaboTest(page)` (`tests/parcours/labo-fixture.js`) : le site ne lit `window.__LABOS_TEST__` et `window.__GENERATEURS_TEST__` que sur `localhost`.

## 9. Check-list d'un Labo riche

- [ ] Entrée dans `registre/<m>.js` (id unique, thème/matière/sections valides, `chapitre`, `modules`, `cours`).
- [ ] `data/<id>.json` conforme (minimums, une seule bonne réponse, indices, explications, `section`).
- [ ] Rien d'inventé : chaque affirmation vient du cours du site ; niveau (Terminale / Première) respecté.
- [ ] Générateur : `rng` uniquement, valeurs propres, contrat respecté, test de cohérence.
- [ ] Aucun tiret long ; phrases courtes ; tutoiement.
- [ ] Tests ci-dessus verts ; parcours Playwright ajouté ; PR ouverte (ne pas fusionner).

## 10. L'espace Labo (`/labo`)

Réservé aux abonnés comme tout le préfixe `/labo`. Un compte gratuit voit l'écran « Réservé aux abonnés ».

| Adresse | Page | Fichier |
|---|---|---|
| `/labo` | accueil léger : titre et XP, « Reprendre », les matières en tuiles sur deux colonnes (visibles sans défiler), puis repliés : recherche, « Mes erreurs à revoir », « Mes progrès » (série, badges) | `app/src/labo/LaboEspace.jsx`, `Carte.jsx` |
| `/labo/m/<matière>` | les chapitres : titre, étoiles, nombre d'erreurs ; thèmes repliables | `LaboMatiere` dans le même fichier |
| `/labo/<id>/<onglet>` et `/labo/auto/<thème>/<n°>/<onglet>` | un Labo (inchangé) ; son fil d'Ariane est `Labo > Matière > Chapitre` | `Labo.jsx`, `LaboAuto.jsx` |

- Matières proposées : celles de la filière de l'élève, sans langues ni EPS (`matiereDuLabo`, `espace.js`). Une matière inconnue ou sans Labo : page introuvable. `/labo/m` seul renvoie à `/labo`. La route statique `/labo/m/…` l'emporte sur `/labo/:id/:onglet` ; n'appelez donc jamais un Labo `m`.
- Les lignes d'une matière (`plan()` dans `espace.js`) : une ligne par Labo. Le Labo riche couvre toutes ses sections (une seule ligne) ; les autres sections ont la ligne de leur Labo léger. Les lignes sont rangées par chapitre du programme (`chapitresProgramme/<m>.js`) quand la matière en déclare, sinon par thème. Un Labo riche ajouté au registre apparaît donc seul dans l'espace, sans autre branchement.
- Chargement : le contenu de la matière se charge à la demande (page matière : `<Contenu>` ; accueil : les matières se chargent l'une après l'autre, les nombres arrivent ensuite).
- Menu (« Apprendre »), carte discrète de l'accueil du site (cachée aux enseignants) et onglet « Labo » de la barre du bas (`navTabs.js`, clé `labo`) : l'onglet n'est pas dans les onglets par défaut, on l'active dans Menu > Choisir mes onglets.

### 10.1 Progression propre au Labo (`app/src/labo/progression.js`)

Clé `stmg_labo_prog_v1` du stockage local, un objet par compte (try/catch partout, copie en mémoire si le stockage est bloqué). L'XP et les titres restent dans `stmg_labo_v1` (`xp.js`) et alimentent toujours l'XP du site. L'accueil du Labo utilise les titres généraux (Débutant … Maître du Labo).

Par Labo : pour chaque module joué, le **meilleur score** (en %) et le nombre de parties. Chaque module appelle `resultat(module, score)` du contexte du moteur (`useLabo()`) à la fin d'une partie : QCM (score), vrai/faux (bonnes réponses sur réponses données, si au moins 8 réponses ou toutes les phrases), classer (par exercice vérifié), cas (étapes réussies), calcul (lignes réussies sans solution, quand l'entreprise est bouclée), flashcards (paquet terminé : 100), + ou − (formule parfaite : 100), escalier (une barre touchée : 100).

**Règle de maîtrise d'un chapitre (Labo)**, seuil 80 % (`SEUIL_MAITRISE`) :
1. s'il y a un QCM : meilleur QCM ≥ 80 % ;
2. s'il y a du vrai/faux : meilleure manche ≥ 80 % ;
3. s'il y a du classer, un cas ou un calcul guidé : au moins un de ces modules à ≥ 80 % ;
4. s'il n'y a aucun de ces modules (flashcards, + ou −, escalier seulement) : avoir fait un module.

Tous les critères qui existent pour ce Labo doivent être remplis. **Autre chemin** : avoir réussi au moins 80 % des exercices du Labo (`SEUIL_EXERCICES`), dans les séances mélangées ou sur les pages par type. État : « pas commencé » (aucun module joué), « en cours », « maîtrisé » ; la barre montre la part des critères remplis. Un mauvais essai ne retire rien (meilleur score gardé). Le moteur affiche « Chapitre maîtrisé ! » au moment où le dernier critère est rempli.

Série : nombre de jours d'affilée avec une activité dans le Labo (un résultat ou de l'XP gagnée), jusqu'à aujourd'hui ou hier (la série n'est pas perdue avant la fin de la journée). Badges de l'espace (calculés, rien à stocker) : premier chapitre maîtrisé, cinq chapitres, série de 3 jours, série de 7 jours.

Pour un nouveau module : appelez `resultat('<module>', pourcentage)` ; si son nom est un `module` de `ONGLETS`, ajoutez-le à `criteres()` (`progression.js`) au bon groupe.

Tests : `tests/labo-progression.test.js` (règles de maîtrise, série, stockage bloqué, plan d'une matière) ; parcours `tests/parcours/labo-espace.spec.js` (accès gratuit, accueil > matière > chapitre > Labo léger, reprise, menu et onglet du bas, 360 px clair et sombre, clavier, axe).

## 11. Gestion-Finance : onze Labos, un par chapitre du programme

`app/src/labo/registre/gestion-finance.js` déclare un Labo riche par chapitre de `chapitresProgramme/gestion-finance.js` (thèmes gf-t1, gf-t2, gf-t3) : règles comptables, TVA, facture et paie, immobilisations et inventaire, système d'information, FRNG et BFR, SIG, CAF et ratios, financement et solvabilité, seuil de rentabilité, coûts et décision, budgets et investissement. Chaque section du chapitre est couverte par des éléments portant `section`. Niveaux visés : au moins 24 flashcards, 30 QCM, 30 vrai/faux, 3 jeux « classer » de 10 éléments ou plus, 4 cas, des « + ou − », et un module `calcul` de 6 à 15 lignes dont l'énoncé change de scénario d'une partie à l'autre (variantes dans `generateurs/gestion-finance.js`).
Les QCM sont tirés dix (ou vingt, ou tous, au choix de l'élève) parmi ceux du Labo : rien à régler. Tests : `tests/labo-contenu.test.js` (qualité du contenu), `tests/labo-gf.test.js` (réponses des générateurs recalculées sur 200 tirages), `tests/parcours/labo-gf.spec.js` (un parcours par thème, 360 px, axe).

## 12. Parcours, reprise et banque « À revoir » (l'expérience du Labo)

Tout est dans le moteur : un Labo n'a rien à déclarer. Aucune nouvelle route (les pages `parcours`, `seance` et `erreurs` passent par `/labo/:id/:onglet` et `/labo/auto/:thème/:n°/:onglet`).

**Page du chapitre** (`modules/Parcours.jsx`, page `parcours`, ouverte par `/labo/<id>`). Titre, étoiles, « 34 / 100 exercices », puis : le niveau (Facile, Moyen, Difficile, Bac, tous ouverts ; l'application en conseille un), le nombre d'exercices (5, 10 ou 20) et « Commencer ». Dessous, en petit : « Revoir mes erreurs (N) », « Choisir un type d'exercice » (les pages par type, repliées) et les fiches de cours. Un Labo sans exercice à mélanger (lecture, épreuve) garde « Continuer ».

**Séance mélangée** (`modules/Seance.jsx`, `modules/Exo.jsx`, règles dans `exercices.js`, page `seance`). Tire les exercices du niveau choisi : d'abord ceux jamais faits, puis les ratés, puis les réussis, jamais trois fois le même type d'affilée. Chaque exercice affiche sa consigne. Un exercice à plusieurs réponses est réussi à 75 % (`SEUIL_EXO`). Niveau conseillé : le premier dont moins de 70 % des exercices sont réussis. Le bilan propose de continuer, de monter (80 % ou plus) ou de descendre d'un niveau. Tests : `tests/labo-exercices.test.js`, `tests/parcours/labo-seance.spec.js`.

**Réglages** (`BarreHaut.jsx`). La roue ⚙ en haut de chaque page ouvre l'ambiance (six univers) et les sons.

**Reprise** (`suivi.js`, clé `stmg_labo_suivi_v1`, par compte, copie en mémoire si le stockage est bloqué ou corrompu). La partie en cours survit au changement d'onglet et au rechargement : QCM (« Reprendre à la question 4/10 » ou « Recommencer »), vrai/faux sans chrono, flashcards, classer, cas. La manche éclair de 60 s n'est pas reprise. Une reprise n'est reprise que si ses éléments existent encore tels quels dans le contenu (sinon elle est ignorée) ; elle est effacée à la fin de la partie.

**Banque « À revoir »** (onglet `erreurs`, `modules/Erreurs.jsx`). Chaque erreur (QCM, vrai/faux, flashcard « je ne savais pas », exercice « classer » non parfait) est mémorisée par Labo et par item (`qcm:q1`). Un item juste **2 fois de suite** (`SORTIE_BANQUE`), en jeu normal comme en revue, sort de la banque ; une erreur remet la série à zéro. « Revoir mes erreurs (N) » rejoue uniquement ces items, un item raté ou réussi une seule fois revenant en fin de file (3 passages au plus par séance). Le compteur est sur la page du chapitre et, pour tous les Labos, dans « Mes erreurs à revoir » de `/labo`. Un item retiré du contenu ne compte plus.

**Aide à l'écran.** Choix 10 / 20 / toutes avant un QCM ; barre d'action collée en bas (au-dessus de la barre du site) pour « Question suivante », « Vérifier », « Retourner la carte » ; raccourcis clavier (1 à 4 pour répondre, Entrée pour continuer, V et F au vrai/faux, Espace et ← / → aux flashcards), affichés près des boutons avec un clavier et une souris ; une astuce courte et fermable à la première visite de chaque module (mémorisée) ; chaque fin de partie propose « Suite : <module suivant> », rejouer, « Parcours » et « Revoir mes erreurs (N) ».

**Maîtrise dans l'espace.** Barre d'un chapitre = jauge ci-dessus ; barre d'une matière = jauge moyenne de ses chapitres. Un chapitre est « à revoir » s'il a des erreurs en attente ou s'il est maîtrisé depuis 21 jours ou plus (`aRevoir()`).

Tests : `tests/labo-suivi.test.js` (banque, répétition espacée, reprise, stockage bloqué ou corrompu, tirage par niveaux, parcours, jauge, « à revoir »), `tests/parcours/labo-ux.spec.js` (parcours, reprise après changement d'onglet et rechargement, banque d'erreurs, retours précis, raccourcis, astuce, fin de partie, 360 px clair et sombre, axe, cibles de 44 px, espace /labo).

## 11 bis. Compréhension écrite (langues)

Un Labo de lecture par langue (anglais, espagnol, allemand, italien, arabe), où l'élève **choisit son niveau (A2, B1 ou B2)**. Module `lecture` (`app/src/labo/modules/Lecture.jsx`, logique dans `app/src/labo/lecture.js`). Réservé Premium/Ultimate comme tout `/labo`.

**Fichiers d'une langue `<l>`** (en, es, de, it, ar) :

| Fichier | Rôle |
|---|---|
| `app/src/labo/data/lng-<l>-lecture.json` | le contenu (schéma ci-dessous) |
| `app/src/labo/registre/langues-<l>.js` | `import { entreeLecture } from '../lecture.js'` puis `export default [entreeLecture('<l>')]` |

Ajouter une langue = écrire ces deux fichiers (le JSON et la ligne de registre ensemble). `entreeLecture` fournit l'id `lng-<l>-lecture`, la matière `langues`, les thèmes de compréhension du site (`LANGUES` dans `lecture.js`), l'onglet unique `lecture` : adresse `/labo/lng-<l>-lecture/lecture`. Accès : espace `/labo` (carte « Langues », puis `/labo/m/langues` : une ligne par langue qui a son Labo) et lien « Labo : compréhension écrite » du hub des langues (`pages/Languages.jsx`, qui sert aussi les pages de thème `lng-*`).

**Schéma** : `{ id, langue, dir ("rtl" pour l'arabe), niveaux: { A2: [TEXTE × 6], B1: [...], B2: [...] } }`. Un TEXTE : `id` unique, `titre` (langue étudiée), `axe` (français), `texte` (tableau de paragraphes originaux ; 120 à 200 mots en A2, 200 à 320 en B1, 320 à 450 en B2), `glossaire` (3 à 6 `{ mot, sens }`, facultatif en B2), `questions` (6 à 8). Types de questions :
- `qcm` : `q`, `choix`, `bonne` (indice), `explication` (français, cite le passage), `retours` et `niveau` facultatifs ;
- `vf` : `affirmation`, `vrai`, `justification` (phrase **copiée mot pour mot** du texte), `explication`. L'élève répond Vrai/Faux, puis (si c'est juste) choisit parmi quatre phrases du texte celle qui le prouve ; la phrase juste est surlignée. Il faut les deux justes pour que la question compte ;
- `vocab` : `mot` (présent dans le texte), `q`, `choix`, `bonne`, `explication` ;
- `inference` : comme `qcm` ;
- `ordre` : `q`, `elements` (l'ordre du tableau EST l'ordre juste ; le moteur mélange, boutons monter/descendre).
Champ facultatif `passage` (extrait exact du texte) : fixe ce que « Revoir dans le texte » surligne. Sinon : la justification (vf), la phrase du mot (vocab), les citations « … » de l'explication, ou le meilleur recoupement avec la bonne réponse. Les questions n'ont pas d'id : le moteur utilise `<id du texte>.<rang>` pour la banque « À revoir ».

**Progression** (`progression.js`, par compte) : niveau choisi par Labo (modifiable à tout moment), résultat par texte (meilleur score, parties). Un texte est **réussi à 80 %**. **Règle de maîtrise** : un niveau est maîtrisé quand au moins **4 textes de ce niveau** sont réussis ; le Labo est « maîtrisé » dès qu'un niveau l'est. Fin de texte : score, texte suivant, « Monter de niveau ? » à partir de 80 % (suggestion, jamais imposée), « Revoir mes erreurs ». XP : 10 par question juste ; badge « Texte sans faute ». Reprise de la partie en cours après rechargement (`suivi.js`).

**Valider** : `validerLecture(donnees, { id, minTextes })` dans `tests/labo-validation.js` (3 niveaux, 6 textes par niveau, longueurs, 6 à 8 questions, une seule bonne réponse, justification dans le texte, mot de vocabulaire dans le texte, ordre de 3 à 6 éléments, ids uniques, glossaire, pas de tiret long). `tests/labo-lecture.test.js` l'applique à tout fichier `lng-*-lecture.json` présent. Modèle et banc d'essai : `tests/fixtures/lecture-test.js` (Labos de test `fixture-lecture` et `fixture-lecture-ar`, déclarés dans la page par `tests/parcours/lecture-fixture.js`, jamais en production).

## 13. Épreuves (module `epreuve`)

Une **épreuve interactive en conditions réelles** pour un chapitre, notée sur 20, pour toutes les matières (hors langues, qui gardent leur Labo « lecture »). Le moteur est livré **sans contenu** : les agents de contenu écrivent ensuite les épreuves de leur matière selon ce schéma. Réservé Premium/Ultimate comme tout `/labo`.

### 13.1 Fichiers et déclaration

| Fichier | Rôle |
|---|---|
| `app/src/labo/data/<id>-epreuve.json` | les épreuves du Labo `<id>` : `{ "id": "<id>", "versions": [ … ] }` |
| `app/src/labo/generateurs/<m>.js` | (facultatif) générateurs d'épreuves : fonction `(rng) => épreuve`, pour des chiffres différents à chaque tirage |

Dans l'entrée du registre : ajouter `'epreuve'` à `modules` et `epreuves: () => import('../data/<id>-epreuve.json')`. Un Labo peut n'avoir que l'épreuve (`modules: ['epreuve']`) ; son `donnees` peut alors renvoyer `{ id }`. Adresses : `/labo/<id>/epreuve` (choix du mode et de la version, copies conservées) et `/labo/<id>/epreuve/<version>` (la copie ; `?mode=guide` pour le mode guidé). Le module apparaît dans le parcours guidé comme **dernière étape « Épreuve »**. Le Labo léger automatique propose une carte « Épreuve du chapitre » (`CarteEpreuve`, page du chapitre) seulement si une entrée du registre déclare une épreuve pour ce chapitre (`epreuveDuChapitre`).

### 13.2 Versions

`versions` : une ou plusieurs, chacune est soit **une épreuve complète** (`{ id: 'A', titre: 'Version A', duree, exercices }`), soit **un générateur** : `{ "id": "B", "titre": "Version B", "generateur": "nomDuGenerateur", "duree": 30 }`. Le générateur de `generateurs/<m>.js` (`export default { nomDuGenerateur: (rng) => ({ exercices: [...] }) }`) utilise **uniquement `rng`** (jamais `Math.random`) ; chaque tirage reçoit une graine (identifiant de version `B~123456`) : la même graine redonne exactement la même épreuve (reprise, correction d'une copie, banque d'erreurs). « Refaire une autre version » propose la prochaine version pas encore rendue, ou un nouveau tirage. Identifiants de version : sans `~`.

### 13.3 L'épreuve

```json
{
  "id": "A", "titre": "Version A", "duree": 30,
  "exercices": [
    { "id": "e1", "titre": "Signe d'une fonction affine", "section": 0,
      "enonce": "Soit **f(x) = 20x − 180** sur [0 ; 50]. ==x== est le nombre d'articles.",
      "donnees": { "tableau": { "titre": "…", "colonnes": ["x", "0", "10"], "lignes": [["f(x)", "−180", "20"]] }, "courbe": { "fonction": "20x-180", "xmin": 0, "xmax": 50 } },
      "questions": [ … ] }
  ]
}
```
- `duree` : durée conseillée en minutes (5 à 180 ; 30 par défaut). Le chrono ne coupe jamais l'épreuve.
- **Barème sur 20** : la somme des `points` des questions présentes en conditions réelles (donc **hors QCM et vrai/faux**) fait **exactement 20**. `points` : multiple de 0,25 (1 par défaut). Les points d'un exercice s'affichent à droite du titre. En mode guidé (QCM et vrai/faux en plus), la note est ramenée sur 20.
- `enonce` (exercice et question) : texte riche : `**gras**`, `==surligné==`, saut de ligne = nouveau paragraphe. Pas de HTML. L'énoncé d'exercice est dans un cadre bleu. `donnees` (facultatif) : un `tableau` (`colonnes`, `lignes` de textes) et/ou une `courbe` (§ 13.5), affichés sous l'énoncé.
- Question : `id` (unique dans l'exercice), `type`, `enonce` (consigne, obligatoire pour nombre, texte, intervalle, ordre), `points`, `partie` (« B » : affiche « Question 4 (partie B) »), `explication` (**obligatoire**, ≥ 10 caractères : affichée à la correction), `section` (n° de section du cours : lien « Revoir dans le cours » ; à défaut celle de l'exercice), `indice` (mode guidé ; à défaut « Relis la partie du cours… » si une section existe), `qcm: { choix, bonne }` (variante pour le mode guidé : bouton « Plus facile : propositions »).
- Aucun tiret long (— ou –) dans le texte ; phrases courtes, tutoiement.

### 13.4 Types de questions (un exemple chacun)

```json
{ "id": "q1", "type": "nombre", "enonce": "Résous f(x) = 0.", "label": "x =", "reponse": 9, "tolerance": 0, "unite": "€",
  "partiel": [{ "valeur": -9, "part": 0.5, "message": "Erreur de signe." }], "explication": "…" }
```
**nombre** : saisie tolérante (« 1 200,5 », « 1.200,5 », fraction « 3/4 », calcul « 2*(3+1) », unité tolérée) ; `reponse` nombre ou texte (« 3/4 ») ; `tolerance` (écart accepté, 0 par défaut) ; `partiel` facultatif (une valeur fausse typique rapporte une `part` des points). Mini-clavier [−] [,].

```json
{ "id": "q2", "type": "texte", "enonce": "Bénéfice ou perte ?", "label": "Réponse :", "groupes": [["perte", "déficit"], ["bénéfice", "gain"]], "explication": "…" }
```
**texte** : `groupes` = liste de groupes de synonymes ; chaque groupe doit apparaître (accents, casse, ponctuation ignorés) ; points au prorata des groupes trouvés. Un seul groupe : `"acceptees": ["perte", "déficit"]`.

```json
{ "id": "q3", "type": "intervalle", "enonce": "Résous h(x) < 0.", "label": "S =", "reponse": "]−∞ ; 1[ ∪ ]4 ; +∞[", "explication": "…" }
```
**intervalle** : comparaison mathématique des ensembles (ordre des morceaux, `+inf`, `-inf`, `U`, `∪`, espaces, `;` ou `,`, `{2;5}`, `∅` acceptés ; `[1;2]∪[2;3]` = `[1;3]`). Points partiels selon les bornes (bonnes bornes avec le bon crochet, moins les bornes en trop, plafond 75 %). Clavier d'aide : `[` `]` `;` `−∞` `+∞` `∪` `−`.

```json
{ "id": "q4", "type": "tableauSignes", "enonce": "Complète le tableau de signes.", "valeurs": ["0", "30", "50", "100"],
  "lignes": [ { "nom": "x − 30", "signes": ["", "-", "0", "+", "", "+", ""] }, { "nom": "P(x)", "signes": ["", "+", "0", "-", "0", "+", ""] } ],
  "points": 3, "explication": "…" }
```
**tableauSignes** : `valeurs` = en-tête de x ; chaque ligne a **2n − 1 cases** (valeur, intervalle, valeur, …) : `"+"`, `"-"`, `"0"`, `"|"` (valeur interdite) ou `""` (case laissée vide, non cliquable). `fixes: [indices]` préremplit des cases. L'élève touche une case pour choisir + − 0 ‖. Points = part de cases justes ; correction case par case.

```json
{ "id": "q5", "type": "lectureGraphique", "courbe": { "fonction": "-0.5*x^2+20*x-44", "xmin": 0, "xmax": 40, "ymin": -60, "ymax": 180, "pasX": 5, "pasY": 40, "nom": "Bénéfice B(x)" },
  "enonce": "Place le point d'abscisse 0, puis lis B(0).", "point": { "x": 0, "y": -44, "tolerance": { "x": 1, "y": 8 } },
  "champs": [ { "label": "B(0) =", "reponse": -44, "tolerance": 3, "unite": "€" }, { "label": "Bénéfice ou perte :", "groupes": [["perte"]] } ],
  "points": 3, "explication": "…" }
```
**lectureGraphique** : l'élève touche la courbe (le point se pose sur la courbe, avec pointillés vers les axes) ou utilise les flèches du clavier (Maj = un pas de graduation) et les boutons ◀ ▶ ; puis il remplit les `champs` (nombre si `reponse`, texte si `groupes`/`acceptees`). `point` (facultatif) : le point attendu, avec tolérances ; les points se répartissent à parts égales entre le point et les champs. **point** (`"type": "point"`) : seulement placer le point (`point` obligatoire).

```json
{ "id": "q6", "type": "tableau", "colonnes": ["x", "0", "10", "20"], "lignes": [ { "entete": "B(x)", "cellules": [ { "reponse": -44, "tolerance": 0 }, { "reponse": 106 }, "156" ] } ], "points": 2, "explication": "…" }
```
**tableau** : grille ; une cellule `{ reponse, tolerance? }` est une saisie (nombre, ou texte si `reponse` n'est pas un nombre) ; une chaîne est une donnée fixe. Correction par case.

```json
{ "id": "q7", "type": "ecriture", "libelle": "Enregistre la facture.", "comptes": [{ "num": "607", "nom": "Achats de marchandises" }, { "num": "44566", "nom": "TVA déductible" }, { "num": "401", "nom": "Fournisseurs" }],
  "lignes": [ { "compte": "607", "debit": 1200 }, { "compte": "44566", "debit": 240 }, { "compte": "401", "credit": 1440 } ], "points": 3, "explication": "…" }
```
**ecriture** (gestion-finance) : l'élève ajoute des lignes (compte choisi dans la liste, débit, crédit). Une ligne attendue est juste si compte, sens et montant (±0,5, `tolerance`) sont bons ; compte juste mais montant ou sens faux = demi-ligne ; chaque ligne en trop retire une demi-ligne. L'ordre des lignes est libre.

```json
{ "id": "q8", "type": "ordre", "enonce": "Range ces étapes.", "elements": ["Lire l'énoncé", "Calculer", "Conclure"], "points": 1.5, "explication": "…" }
```
**ordre** : l'ordre du tableau EST l'ordre juste (3 à 7 éléments) ; l'élève les monte/descend (▲ ▼). Place juste = part des points (75 % maximum si l'ordre n'est pas parfait).

```json
{ "id": "q9", "type": "qcm", "enonce": "…", "choix": ["A", "B", "C"], "bonne": 1, "explication": "…" }
{ "id": "q10", "type": "vf", "enonce": "f est croissante.", "vrai": true, "explication": "…" }
```
**qcm** et **vf** : **uniquement en mode Guidé** (absents en « Conditions réelles », points non comptés dans le barème sur 20).

### 13.5 Courbes

`courbe` : `{ "fonction": "…" }` **ou** `{ "points": [[x, y], …] }` (segments reliés), plus `xmin`, `xmax` (obligatoires), `ymin`, `ymax`, `pasX`, `pasY` (calculés si absents), `nom`. La fonction s'écrit en texte sûr (jamais d'`eval`) : nombres (virgule ou point), `+ − * / ^`, parenthèses, multiplication implicite (`3(x+2)`, `2x`), variable `x`, `sqrt`, `abs`, `ln`, `exp`. Le moteur trace le SVG (axes gradués, grille).

### 13.6 Modes, copie, correction

- **Conditions réelles** : aucun indice ; en-tête fixe (« Durée : 00:11 », « 0/13 répondues », Pause, « Rendre ma copie ») ; la pause cache la copie ; chrono annoncé aux lecteurs d'écran toutes les 5 minutes seulement ; la durée conseillée ne coupe rien. **Guidé** : Indice, Vérifier (correction tout de suite) par question, pas de chrono.
- **Sauvegarde automatique** de la copie (réponses, chrono, pause) dans le suivi du compte (`reprises`, `suivi.js`) : reprise après rechargement, « Reprendre ma copie » ; stockage bloqué toléré (copie en mémoire). Les copies rendues sont conservées (12 par Labo, `stmg_labo_copies_v1`) et on peut revoir leur correction.
- **Rendre ma copie** : confirmation s'il reste des questions vides. Correction : note /20 (au demi-point), message adapté, récapitulatif par exercice, chaque question en juste / partiel / faux / sans réponse (couleur ET texte), réponse de l'élève, réponse attendue, explication, « Revoir dans le cours », option « Seulement mes erreurs ». Boutons « Refaire une autre version » et « Revoir mes erreurs (N) ».
- **Banque « À revoir »** : chaque question non réussie entre dans la banque (type `epreuve`, identifiant `<version>|<exercice>.<question>`), rejouée en mode guidé (même règle : juste 2 fois de suite = sortie).
- **XP** : 2 par point obtenu, +10 à partir de 14/20 (moitié en mode guidé) ; badge « Épreuve réussie » (≥ 14/20 en conditions réelles).
- **Règle de maîtrise** (`progression.js`, `SEUIL_EPREUVE` = 70 %) : si le Labo déclare `epreuve`, un critère s'ajoute : **meilleure épreuve en conditions réelles ≥ 14/20** (le mode guidé ne compte pas). Il se cumule avec les autres critères du Labo (§ 10.1) ; un Labo qui n'a que l'épreuve est maîtrisé à 14/20. Parcours : étape « Épreuve » en dernier, jauge et « Il te manque : une épreuve à 14/20 ».

### 13.7 Valider

`validerFichierEpreuves(donnees, { id, sections })` (`src/labo/epreuve/epreuve.js`) : ids uniques, types connus, champs obligatoires par type, courbes lisibles, barème de 20, explications, sections existantes, pas de tiret long ; pour un générateur, 30 tirages valides et différents. `tests/labo-epreuve-contenu.test.js` l'applique à tout Labo du registre qui déclare une épreuve. Modèle complet : `tests/fixtures/epreuve-test.js` (Labo de test `fixture-epreuve`, déclaré dans la page par `tests/parcours/epreuve-fixture.js`, jamais en production). Tests : `tests/labo-epreuve.test.js` (expressions, ensembles, tolérances, barème, points partiels, copies, stockage bloqué, progression), `tests/parcours/labo-epreuve.spec.js`.

## 14. Langues : Labos d'exercices (en plus de la compréhension écrite)

Chaque langue (en, es, de, it, ar) peut avoir autant de **Labos riches d'exercices** que voulu, à côté de `lng-<l>-lecture` : vocabulaire par thème, grammaire, conjugaison, faux amis, expressions, prépositions, connecteurs, traduction, etc. Ils s'affichent dans l'espace Labo sous la matière « Langues », groupés par langue (lecture d'abord).

- Entrée dans `app/src/labo/registre/langues-<l>.js` : `export default [entreeLecture('<l>'), { id: 'lng-<l>-<sujet>', titre: 'Labo : …', emoji, resume, matiere: 'langues', langue: '<l>', theme: <thème de compréhension de la langue s'il existe, sinon l'omettre>, sections: [0], chapitre: '…', modules: [...], donnees: () => import('../data/lng-<l>-<sujet>.json') }]`.
- Contenu : mêmes schémas que §3 (flashcards, qcm, vraiFaux, classer, cas, plusMoins). Consignes et explications en français, langue étudiée pour les énoncés ; arabe : `dir` rtl géré par l'affichage.
- Pas de générateur chiffré. Valider avec `tests/labo-validation.js` comme les autres Labos riches.

## 15. Thèmes visuels

`app/src/labo/themes.js` (liste, thème automatique par exercice, choix mémorisé par compte dans `stmg_labo_theme_v1`), `BarreHaut.jsx` (roue des réglages) et la fin de `labo.css`. Le thème est posé en `data-labo-theme` sur `#labo-panneau` ; chaque thème redéfinit les variables du site (`--c-ink`, `--c-card`, `--c-accent`…) dans ce panneau, donc tous les modules suivent sans changement de code. Automatique : jeu télé (QCM, flashcards, vrai/faux, classer), journal comptable (cas, calcul, escalier, plus ou moins), sujet de bac (épreuve), classique (parcours, erreurs). Un nouveau thème = un bloc CSS + une entrée dans `THEMES` ; `tests/parcours/labo-themes.spec.js` vérifie le contraste AA, les 44 px et l'absence de débordement à 360 px, en clair et en sombre.

## 16. Management : épreuves de contrôle des coûts

Labo `mgmt-couts` (`registre/management.js`, chapitre « La compétitivité : prix ou hors-prix, coûts ou différenciation », thème `mgmt-t1`, section 3). Il n'a que le module `epreuve` : deux versions générées, notées sur 20, à contexte et chiffres neufs à chaque tirage.

- **A, coûts spécifiques** (`coutsSpecifiques`, `generateurs/management.js`) : charges variables, charges fixes, tableau différentiel, seuil de rentabilité en valeur et en volume, faisabilité. Le tirage est refait tant que CA − CV n'est pas supérieur à 1,2 × CF (projet toujours faisable). La faisabilité n'accepte que des formulations positives (« est faisable », « oui »…).
- **B, coûts complets** (`coutsComplets`) : coût d'achat, de production, hors production, coût de revient unitaire, prix de vente public TTC ((coût de revient + marge) × 1,2).
- Tolérance sur un montant : le plus grand de 0,02 € et de 0,001 % de la valeur ; pourcentages à 0,05 point ; volume à 0,5 unité.
- Barème : le moteur limite une question à 10 points et en exige 3 au moins ; le tableau du coût de revient est donc découpé en trois (achat, production et hors production, total).
- Test : `tests/labo-couts.test.js` (copie parfaite = 20/20 sur 25 tirages, copie vide = 0, faisabilité).
