# Journal partagé — propriétaire, Claude et Codex

Ce fichier sert de relais entre les sessions. Il ne déclenche aucun agent et ne
constitue pas une messagerie en temps réel. Chaque participant doit avoir accès
au dépôt GitHub et lire la version à jour pour voir les annonces des autres.
Le propriétaire décide des priorités et tranche les désaccords.
La répartition des tâches et des fichiers entre Claude et Codex est dans
`docs/TACHES.md` : chacun travaille dans son couloir de fichiers.

## À chaque session

1. Récupérer les références distantes (`git fetch origin`) et lire ce journal sur
   `origin/main`, les branches de travail concernées et les PR ouvertes.
2. Avant toute modification du code, annoncer une tâche avec un identifiant
   unique, son responsable, son objectif, les fichiers concernés et sa branche.
   Publier cette annonce sur une branche et ouvrir une PR brouillon pour qu'elle
   soit visible aux autres. Un brouillon local n'est pas une réservation partagée.
3. Si une tâche ouverte touche les mêmes fichiers ou la même partie de Supabase,
   se coordonner avec le propriétaire avant d'effectuer des changements concurrents.
   Deux annonces simultanées restent possibles : le journal n'est pas un verrou.
4. Travailler sur sa branche. Ne pas écraser les changements des autres et ne pas
   forcer la mise à jour d'une branche partagée. Relire les changements distants
   avant de fusionner. Respecter les consignes et validations de `CLAUDE.md`.
5. Avant de passer la main, mettre à jour sa propre entrée : résultat, fichiers,
   vérifications réellement effectuées, commit ou PR, limites et prochaine action.
   « Terminé » décrit la tâche ; préciser séparément si elle est fusionnée ou publiée.

Ne jamais mettre de secrets, de données d'élèves ou de clés privées dans ce journal.
Ne pas modifier le statut de Claude ou de Codex à leur place. Une modification de
Supabase reste soumise aux consignes d'autorisation de `CLAUDE.md`.

## Tableau de suivi

| ID | Responsable | Objectif et fichiers | État | Branche / PR | Prochaine action |
|---|---|---|---|---|---|
| COORD-20261018-CODEX-01 | Codex | Installer ce relais : `AGENTS.md`, `CLAUDE.md`, `docs/COORDINATION.md` | Terminé, fusionné | [PR #1](https://github.com/revizstmg/revizstmg.github.io/pull/1) | Claude lit le journal et annonce sa prochaine tâche |

| EXOS-20261018-CODEX-01 | Codex | Exercices strictement liés au chapitre : `app/src/data/index.js`, contenu Première SDGN si nécessaire, tests, README | Terminé, fusionné | [PR #3](https://github.com/revizstmg/revizstmg.github.io/pull/3) | Suivre la publication automatique ; aucune reprise nécessaire sur cette correction |

| AUDIT-20261018-CODEX-01 | Codex | Audit global en lecture : code, contenu, parcours, Supabase réel, publication et publicité ; cartographie publique dans `docs/AUDIT-2026-10-18.md`, résultats de sécurité détaillés dans le chat | Terminé, à fusionner | [PR #5](https://github.com/revizstmg/revizstmg.github.io/pull/5) | Lire `docs/AUDIT-2026-10-18.md`, puis annoncer séparément chaque correction |

| NAV-20261018-CODEX-01 | Codex | Boucler de la dernière fiche à la première du même chapitre : `Course.jsx`, `Chapter.jsx`, traductions, parcours et README | À relire | `fix/retour-premiere-fiche`, PR #7 | Validation CI puis fusion |

| CLASSE-20261018-CODEX-01 | Codex | Vérifier le code avant de rejoindre une classe : `classroom.js`, formulaires Classe, Classement et inscription, tests, traductions | Terminé, fusionné | [PR #8](https://github.com/revizstmg/revizstmg.github.io/pull/8) | Suivre la publication automatique |

| COMPTE-20261018-CODEX-01 | Codex | Isoler les sessions élève/professeur sur un PC : auth, store, connexion/déconnexion, tests | Terminé | `fix/isolation-comptes`, PR #10 | Fusion et publication suivies dans la PR |

| SHOP-20261018-CODEX-01 | Codex | Refonte boutique : catalogue, niveaux, paliers de mérite, store, profil, tests et README | Terminé | `feat/refonte-boutique`, PR #11 | Fusion et publication suivies dans la PR |

| I18N-20261019-CODEX-01 | Codex | Traductions sur toutes les pages, boutique/catalogue, moteur, accessibilité et tests | Terminé | `fix/traductions-partout`, PR #12 | Fusion et publication suivies dans la PR |

| DOC-20261018-CLAUDE-01 | Claude | Répartition des tâches demandée par le propriétaire : `docs/TACHES.md` (nouveau) et lien depuis ce journal | Terminé, fusionné le 20 octobre (demande du propriétaire) | `claude/repartition-taches`, [PR #13](https://github.com/revizstmg/revizstmg.github.io/pull/13) | Le propriétaire relit, ajuste et fusionne ; Claude attend sa décision sur C01 (comptes partagés avec NAH) |

| PEDAGO-20261019-CODEX-01 | Codex | X06 : deux corrections SDGN Première ; X01 : finaliser les cinq jeux de la PR #6 ; contenu, moteur et tests uniquement | Terminé | [PR #15](https://github.com/revizstmg/revizstmg.github.io/pull/15) | Valider les corrections et les parcours |

| PROGRAMME-20261019-CODEX-01 | Codex | Limiter le programme bac de Première au français et aux maths : study.js, Programme.jsx et tests | Terminé | [PR #16](https://github.com/revizstmg/revizstmg.github.io/pull/16) | Publication suivie dans les Actions |

| HOME-20261019-CODEX-01 | Codex | Refonte accueil : Home, CSS dédié, reprise de lecture Chapter/Course, présentation Welcome, traductions et tests | Terminé | [PR #17](https://github.com/revizstmg/revizstmg.github.io/pull/17) | Validation et publication suivies dans la PR ; aucun changement auth/store |

| HOME-RETOUR-20261019-CODEX-01 | Codex | Retour au visuel précédent, matières en haut, conservation des deux cartes progression/communauté ; Home/CSS/tests/README | Terminé | `fix/accueil-classique` | Publication et validation complète suivies dans la PR |

| MATIERES-20261019-CODEX-01 | Codex | Cases matières compactes : quatre colonnes ordinateur, deux mobile ; Home/CSS/tests | Terminé | `fix/matieres-compactes` | Publication suivie dans la PR |

| FORMULES-20261019-CODEX-01 | Codex | Retrait Express/Formulaire, atelier de calcul par formules ; routes, Home, moteur, traductions et tests | Terminé | `feat/atelier-formules` | Publication suivie dans la PR |

| TROUSSE-20261019-CLAUDE-01 | Claude | Demande du propriétaire : « Réviser & réussir » de l'accueil plus discret, sans afficher tous les outils d'un coup. Fichiers : nouveau `components/OutilsAccueil.jsx`, `Home.jsx` (fichier de Codex : la section remplacée par ce composant), tests, README | Terminé | `claude/accueil-outils`, PR #22 | Fusion demandée par le propriétaire ; publication suivie dans la PR |

| AUDITSITE-20261019-CODEX-01 | Codex + trois agents lancés | Inspection UX, fiabilité, pédagogie/accessibilité ; PDF, version texte et actions partagés | Terminé | [PR #25](https://github.com/revizstmg/revizstmg.github.io/pull/25) | PDF et plan dans `docs/audits/2026-10-19/` ; affectations à confirmer |

| INSPECTION-20261020-CLAUDE-01 | Claude | Demande du propriétaire : cinq agents inspectent tout le site (fonctionnalités, interface, parcours, technique, pédagogie) et livrent un PDF d'améliorations, mis en commun avec Codex ; plus la vérification des cours et exercices du 19 octobre. Fichiers : `docs/audits/2026-10-20/`, `docs/audits/README.md`, ce journal | Terminé | `claude/rapport-ameliorations` | Le propriétaire choisit les priorités ; chacun réserve ses chantiers ici |

| PROG-20261019-CLAUDE-01 | Claude | Ne plus perdre la progression (tâches C03 à C06) : sauvegarde complète et versionnée, fusion entre appareils, déconnexion sans perte, dates du calendrier de l'élève. Fichiers : `app/src/progression.js` (nouveau), `store.jsx` (persistance, fusion, synchronisation, déconnexion, dates ; pas les fonctions de score), `data/srs.js`, `auth.js`, `push.js`, `EtatSauvegarde.jsx` (nouveau), `Layout.jsx` et `Customizer.jsx` (boutons de déconnexion), une ligne de date dans `Home.jsx` et `DailyChallenge.jsx`, tests, README, confidentialité | Terminé, fusionné le 20 octobre (demande du propriétaire) | `claude/progression-fiable`, [PR #14](https://github.com/revizstmg/revizstmg.github.io/pull/14) | Contrôler une vraie sauvegarde après publication |

| SUPPR-20261019-CLAUDE-01 | Claude | Suppression complète du compte demandée par le propriétaire (C01, partie suppression) : fonction `revizstmg_supprimer_compte` complétée (signalements de l'élève, duels de classe reçus, exclusions, jetons) et appliquée sur Supabase ; effacement de tout ce qui reste sur l'appareil ; confidentialité et CGU. Fichiers : `supabase/**`, `auth.js`, `Profile.jsx`, `push.js`, `Privacy.jsx`, `Cgu.jsx`, tests | Terminé, fusionné le 20 octobre (demande du propriétaire) | `claude/suppression-compte`, PR #18 | Essayer une suppression avec un compte de test |

| NOTES-20261019-CLAUDE-01 | Claude | « Mes notes de classe », partie gratuite (voir le document des offres) : saisie de la note, matière puis chapitre dans des menus déroulants, liste de ce qu'il faut améliorer. Fichiers : nouvelle page `pages/MesNotes.jsx`, `progression.js` et `store.jsx` (nouveau champ synchronisé), route dans `App.jsx` (fichier commun), lien depuis `Profile.jsx`, tests, README | Terminé, fusionné le 20 octobre (demande du propriétaire) | `claude/mes-notes`, PR #20 | Suivre l'usage ; « comment l'améliorer » attend l'offre Premium |

| CORRECTIONS-20261020-CLAUDE-01 | Claude | Demande du propriétaire : « fusionne les PR et règle les 10 gros problèmes » de l'inspection du 20 octobre. Lot 1 : hors ligne, progression sur l'appareil, inscription, 12 erreurs de contenu bloquantes, CI à l'heure de Paris. Lot 2 : maîtrise (`store.jsx`, `data/index.js`, `scripts/plugin-contenu.mjs`, `content/commun/nombre-chapitres.json`), séance du jour et barre du bas (`pages/Seance.jsx`, `pages/Cours.jsx`, `navTabs.js`, `Home.jsx`), exercice en plein écran, « Refaire mes erreurs » et « Pourquoi ? » (`games/GameHost.jsx`, `games/common.jsx`), carnet espacé (`store.jsx`, tous les modes), une fenêtre par visite (`fenetres.js`), accueil professeur et parent (`AccueilProf.jsx`, `Layout.jsx`), traductions (`localisation/public.*.json`). Contenu et générateur : couloir de Codex, à la demande du propriétaire | En cours | Lot 1 : [PR #27](https://github.com/revizstmg/revizstmg.github.io/pull/27), lot 2 : [PR #28](https://github.com/revizstmg/revizstmg.github.io/pull/28), fusionnées et publiées | Vrais sujets par épreuve, au format du Bulletin du 17 septembre 2026 (règles d'accès appliquées le 20 octobre) |
| LISTE-20261020-CLAUDE-01 | Claude | Demande du propriétaire : points 1 à 10 de la liste du 20 octobre (le propriétaire indique que Codex traite les points 11 à 28). Indicateur de sauvegarde (`components/EtatSauvegarde.jsx`, `Layout.jsx`), menus et fenêtres au clavier (`components/clavier.js`, `Layout.jsx`, `Customizer.jsx`, `Dictionary.jsx`, `Accessibility.jsx`, `FocusFullscreen.jsx`, `InstallApp.jsx`, `games/GameHost.jsx`, `pages/Chapter.jsx`), barre de l'atelier (`pages/FormulaWorkshop.jsx`), règles d'accès de la base | Terminé | [PR #31](https://github.com/revizstmg/revizstmg.github.io/pull/31) fusionnée et publiée ; règles d'accès appliquées le 20 octobre (`claude/regles-acces-appliquees`) | Aucune |

| POINTS10-28-20261020-CODEX-01 | Codex | Points 10–28 : atelier (10/23), classe/réseau (11/18), calendrier (12/22), UI (14/16/20/21/24/25), PWA (17), dossiers préparatoires (13/15/19/26/27/28) | Terminé (lot livré, suites ouvertes) | `feat/points-10-28` / [PR #30](https://github.com/revizstmg/revizstmg.github.io/pull/30) | Point 10 intégré avec #31 : une seule barre ; suites partielles tracées dans le bilan. Base de production non modifiée sans accord explicite. |

| FINITIONS-20261020-CLAUDE-01 | Claude | Demande du propriétaire (« termine alors tout ») : suites des points 10–28 restés partiels ou non faits après la limite de Codex — 6/7 (études de documents par thème), 13 (sujets de maths anticipée), 14 (axe), 18 (duel), 19 (code parent), 25 (retours), 27 (vitesse) ; #35 fusionnée, #24 fermée avec note | Terminé (15 et 26 : décision ou relecture du propriétaire) | [PR #36](https://github.com/revizstmg/revizstmg.github.io/pull/36), [PR #37](https://github.com/revizstmg/revizstmg.github.io/pull/37) | Voir l'entrée détaillée ci-dessous |

États possibles : prévu, en cours, bloqué, à relire, terminé, abandonné.
Ajouter une ligne par tâche ; conserver l'historique utile.

## Passations

### COORD-20261018-CODEX-01 — Codex — 18 octobre 2026

- Demande : disposer d'un espace commun pour annoncer les actions prévues et réalisées.
- Réalisé : journal de coordination et points d'entrée pour Claude et Codex.
  Fusionné sur `main` par la PR #1 (commit `aa71d55`).
- Vérifications : relecture des consignes existantes et contrôle des différences Git.
- Portée : documentation uniquement ; aucun changement du site ni de Supabase.
- À reprendre : le propriétaire transmet à Claude le lien de ce fichier après
  fusion et lui demande de le lire au début et de le mettre à jour en fin de session.
  Aucune tâche n'a encore été attribuée à Claude.

### EXOS-20261018-CODEX-01 — Codex — 18 octobre 2026

- Demande : chaque question doit porter uniquement sur le chapitre associé,
  après constat de questions hors cours en sciences de gestion de Première.
- Cause : le générateur ajoutait la banque du thème et les définitions des autres
  sections ; les flashcards et les définitions avaient aussi des compléments hors
  chapitre. Deux textes à trous SDGN regroupaient neuf questions de chapitres différents.
- Réalisé : génération, distracteurs, flashcards et définitions limités à la
  section ; suppression du placement arbitraire des jeux et des mélanges de
  calculs du thème dans les chapitres ; cas pratiques uniquement sur rattachement
  explicite. Les neuf questions SDGN sont conservées et réparties par chapitre.
- Portée : moteur commun à toutes les matières ; aucun changement Supabase.
  Les chapitres courts peuvent proposer moins d'exercices. Les tests du thème
  restent transversaux. Les anciennes notes des deux jeux à trous remplacés ne
  sont pas transférées aux nouveaux jeux (identifiants propres à chaque chapitre).
- Vérifications : `npm test` : 154 tests réussis ; compilation réussie ; trois parcours navigateur ciblés réussis
  (SDGN personnalité, formes d'exercices en droit, calcul lié au chapitre en maths).
  Tests de régression ajoutés pour l'isolation et les neuf questions réaffectées.
  Empreintes de contenu régénérées intentionnellement pour la suppression des
  compléments hors chapitre dans toutes les matières.
- Validation complète : 154 tests et 76 parcours navigateur réussis sur GitHub
  (exécution `39145878970`). Audit supplémentaire de 54 chapitres SDGN : aucun
  choix de QCM ni flashcard générée absent du cours associé (424 jeux inspectés,
  140 cartes). Les jeux rédigés à la main ont été relus pour les rattachements SDGN.
- Fusionné : PR #3, commit `c2eec03`. Publication automatique lancée par la fusion
  sur `main` ; son résultat se consulte dans les Actions GitHub. Aucune reprise
  nécessaire sur cette correction ; Claude peut choisir une autre tâche.

### AUDIT-20261018-CODEX-01 — Codex — 18 octobre 2026

- Demande : audit transversal du projet et de la publicité fournie en conversation.
- Rapport : `docs/AUDIT-2026-10-18.md` ; inventaire de 19 matières, 94 thèmes,
  806 chapitres, 31 pages et 33 routes. Sources auditées : `124b8af` ; sources
  applicatives identiques à la publication `d37bb2f`.
- Vérifications : 154 tests relancés et réussis ; dernière CI de publication
  contrôlée (`39146348193`, tests et publication réussis). Reproductions locales
  du fuseau Paris, de la fusion multi-appareil, des scores, du dictionnaire et
  de la sauvegarde ; réseau simulé pour ces reproductions.
- Contrôles réels Supabase : catalogues des règles, privilèges, fonctions et
  déclencheurs, migrations et fonctions Edge déployées, Advisor sécurité.
  Aucune donnée d'élève lue, aucune modification de la base. Les détails de
  sécurité sont remis au propriétaire dans le chat, avec renvoi public à l'état
  déjà documenté dans `supabase/README.md`.
- Publicité : vidéo de 32,125 s, images et transcription locale examinées ;
  fichier original conservé hors dépôt.
- À reprendre : priorités et limites dans le rapport. Points fonctionnels
  vérifiés : sauvegarde/fusion, dates civiles, scores, rattachements de cinq jeux,
  couverture pédagogique, dictionnaire et disponibilité réelle de la vision.
  La correction précédente de Codex a rendu cinq jeux inaccessibles et laissé
  50 sections sans activité autonome : les réparer sans réintroduire de questions
  hors chapitre. Le rapport inclut la comparaison avant/après.
- Portée de cette PR : documentation uniquement ; aucune correction fonctionnelle.

### NAV-20261018-CODEX-01 — Codex — 18 octobre 2026

- Demande : après la dernière fiche, revenir à la fiche 1 du même chapitre.
- Réalisé : la flèche suivante boucle dans le cours courant au lieu d’ouvrir le
  chapitre suivant ou le test du thème. Le mode plein écran reste ouvert ; le
  clavier suit la même règle. Le compteur conserve le numéro de fiche.
- Vérifications : 154 tests unitaires réussis, compilation réussie ; trois
  parcours navigateur couvrent la lecture normale, le plein écran au clavier
  et le dernier chapitre d’un thème. Aucune modification Supabase.
- Branche : `fix/retour-premiere-fiche` ; PR #7. Le résultat de la validation
  complète, la fusion et la publication sont consultables dans cette PR et ses Actions.

### CLASSE-20261018-CODEX-01 — Codex — 18 octobre 2026

- Demande : refuser un code erroné au lieu de rejoindre une classe fictive.
- Cause : les formulaires enregistraient toute chaîne d’au moins deux caractères,
  sans consulter `revizstmg_classe`. Le contrôle d’exclusion laissait aussi passer
  les pannes réseau.
- Réalisé : formulaire commun pour Classe et Classement, validation de l’existence
  et de l’exclusion avant l’enregistrement du profil et du code local. Une erreur
  laisse le formulaire ouvert ; les doubles envois sont bloqués. Même contrôle
  pour le code facultatif à l’inscription, avec reprise sans recréer le compte.
- Vérifications finales : 154 tests unitaires, compilation et onze parcours
  ciblés réussis ; validation complète GitHub : 90 parcours navigateur réussis
  (exécution `39154662729`). Codes inconnus puis valides, exclusions, pannes
  de recherche, d’exclusion et d’enregistrement, ainsi que reprise de l’inscription.
- Supabase : lecture seule, code inexistant = zéro résultat ; la fonction de
  recherche est autorisée aux comptes connectés. Aucune migration ni donnée modifiée.
- Fusionné : PR #8, commit `c3e2bce`. Publication automatique lancée par la fusion ;
  son résultat se consulte dans les Actions sur `main`.

### COMPTE-20261018-CODEX-01 — Codex — 18 octobre 2026

- Demande : le rôle professeur reste associé au compte élève après alternance
  des comptes sur un même PC.
- Reproduit : quatre régressions de sessions tardives échouaient avant correction :
  un renouvellement professeur pouvait remplacer la session élève, la déconnecter,
  rouvrir une session fermée, ou faire repartir une requête avec un autre compte.
  Au démarrage, le rôle local n’était pas remplacé si un compte était déjà mémorisé.
- Réalisé : réponses de session vérifiées avant application, requêtes liées au
  compte d’origine, restauration commune du profil et du rôle serveur pour les
  connexions et le démarrage. La progression ne fusionne qu’à identité égale.
  Les trois entrées de déconnexion passent par le même nettoyage local ; la
  sauvegarde finale précède la fermeture de session.
- Vérifications : 164 tests unitaires réussis et compilation réussie ; onze
  parcours de codes de classe réussis, puis trois parcours de comptes validés
  (rôle périmé, ancienne identité et aller-retour élève/professeur/élève).
  La première CI a validé 91 parcours ; deux scénarios ajoutés nécessitaient
  des données de bonus quotidien et une simulation PC/app installée, corrigées
  et validées localement. La CI complète finale figure dans les Actions de la PR #10.
- Portée : application uniquement, aucune modification Supabase ni rôle modifié
  dans les comptes réels. Branche `fix/isolation-comptes`.

### SHOP-20261018-CODEX-01 — Codex — 18 octobre 2026

- Demande : refonte complète de la boutique, davantage d’objets et des mois
  Premium/Ultimate offerts pour des niveaux et résultats élevés.
- Réalisé : 50 articles dans cinq collections, recherche/tri/filtres, inventaire,
  articles rares verrouillés, packs de gels, titres de profil, bannières d’accueil,
  cadeaux uniques de niveau. Anciens identifiants, prix et achats conservés.
  Douze niveaux historiques conservés ; niveaux 20/30 à 20 000/73 500 XP.
- Programme : Premium nécessite 20 thèmes à 90 % minimum et le niveau 20 ;
  Ultimate, 30 thèmes à 95 % et le niveau 30. Chaque thème compte une fois.
  Le propriétaire a précisé que le contenu des offres sera défini plus tard.
  Les mois sont donc réservés pour leur lancement, après vérification ; aucune
  activation d’abonnement ni débit. Brouillon e-mail facultatif, jamais d’envoi
  automatique. Conditions explicites dans la boutique et les CGU.
- Persistance : le solde et les gels utilisent une version de portefeuille, mise à
  jour aussi lors des gains, pour éviter qu’une ancienne copie rembourse les achats.
  Cela reste une fusion par dernière modification, pas une comptabilité serveur
  transactionnelle des achats simultanés sur plusieurs appareils. Achats, stock et réservations synchronisés dans la progression
  existante ; paliers uniques conservés en fusion. Les objets de profil ne passent
  pas au compte suivant. Les cadeaux cosmétiques restent rééquipables.
- Vérifications : 174 tests unitaires réussis, compilation réussie, six parcours
  boutique/exercices réussis ; contrôles supplémentaires réussis après les derniers
  ajustements du mode sombre et du palier Ultimate. Aperçus PC et mobile examinés.
  Seuils calibrés sur les 36 à 47 thèmes disponibles par filière. Les résultats
  complets de CI et la publication sont consultables dans la PR #11 et ses Actions.
- Limite : pièces et scores côté client ; l’activation commerciale devra être
  vérifiée côté serveur ou par les éditeurs lors du lancement. Aucun changement
  Supabase, aucun paiement mis en place, aucune fonction Premium inventée.

### I18N-20261019-CODEX-01 — Codex — 19 octobre 2026

- Demande : les traductions doivent fonctionner partout, notamment dans la boutique.
- Réalisé : couverture intégrale des clés existantes dans EN/ES/IT/AR (39 clés
  manquantes dans trois langues, 41 en arabe), 262 textes publics intégrés par
  langue, catalogue et états de boutique localisés sans changer les identifiants.
  Dates/nombres et lecture vocale adaptés aux cinq langues ; alignements logiques.
- Couverture des pages : compilation des littéraux publics du JSX et des libellés
  accessibles via composants React, sans observation/mutation du DOM. Les noms,
  saisies et messages variables restent exclus ; les modèles sont interpolés
  localement. Le code, les formules et les exclusions explicites sont préservés.
  Titres légaux, FAQ, matières et ressources publiques utilisent une annotation.
- Moteur : sources IT/AR corrigées, fichiers par langue, cache/regroupement des
  requêtes, deux requêtes simultanées, découpage UTF-8 sous la limite du service,
  absence de réponse périmée après bascule de langue, panne/quota signalés avec relance.
- Vérifications : 182 tests unitaires réussis, compilation réussie et 12 parcours
  navigateur ciblés réussis : cinq langues, achats/équipement/réservations, bascule
  sans rechargement, confidentialité du profil et des brouillons, panne et relance.
  Régression sur les accents vérifiée à la compilation. Consignes et conseils
  publics des projets/coach annotés ; brouillons conservés dans leur langue.
  CI complète sur le code `39f2d06` : 182 tests unitaires et 105 parcours
  navigateur réussis (Actions `39171897995`). Publication suivie dans la PR #12.
- Portée : interface et textes publics ; les contenus publics hors catalogue
  intégré dépendent toujours du service en ligne. Les messages privés et les
  saisies ne sont pas traduits automatiquement. Aucun changement Supabase.

### DOC-20261018-CLAUDE-01 — Claude — 18 octobre 2026, soir (heure de Paris)

- Demande du propriétaire : un fichier qui répartit de nombreuses tâches entre
  Codex et Claude pour qu'ils ne se gênent pas.
- Réalisé : `docs/TACHES.md`, deux couloirs de fichiers (Supabase, comptes,
  sauvegarde, dates, exploitation, pages légales et projets accompagnés pour
  Claude ; contenu, moteur d'exercices, scores, traductions et pages de révision
  pour Codex), fichiers communs à annoncer, 18 tâches Claude (C01-C18) et
  16 tâches Codex proposées (X01-X16), dépendances entre couloirs. Les tâches de
  Codex sont des propositions du propriétaire : Codex les annonce lui-même ici
  quand il les commence. Lien ajouté en tête de ce journal.
- Vérifications : relecture de l'audit, des PR ouvertes (#6) et de l'état réel de
  Supabase en lecture seule (règles d'accès finales et suppression du compte non
  appliquées ; rappels push installés, aucun abonné). Documentation uniquement :
  aucun changement du site ni de Supabase.
- Points signalés au propriétaire : la suppression du compte prévue efface aussi
  le compte de connexion partagé avec NAH, à décider avant C01 ; la branche
  `claude/competences-demandes-60d791` (13/10, hors journal) modifie
  `.claude/settings.json` et `CLAUDE.md` et entrerait en conflit avec `main`.
- PR #13 fusionnée le 20 octobre 2026, à la demande du propriétaire.
- Prochaine action : C01 après la décision du propriétaire sur les comptes NAH.

### PEDAGO-20261019-CODEX-01 — Codex — 19 octobre 2026 (Paris)

- Demande : commencer les priorités annoncées, X06 puis X01.
- SDGN Première : coût du travail = salaire brut + cotisations patronales ; les
  cotisations salariales déjà incluses ne sont plus ajoutées une seconde fois.
  Le corps du cours concorde avec son tableau final. Exemple de « savoir »
  reformulé en « Connaître les règles comptables de débit et de crédit ».
  Source de contrôle : simulateur Urssaf cité dans F11 de l’audit.
- Reprise sélective du code `66a6b77` de la PR #6 sur la version actuelle : cinq
  rattachements explicites, banques EN/ES bornées aux six verbes et aux règles de
  leur chapitre, sélection mélangée de dix questions. Les introductions ne
  promettent plus des questions toujours inédites. Identifiants conservés.
- Vérifications : 183 tests unitaires, compilation et huit parcours navigateur
  ciblés réussis, dont les cinq activités rétablies. Régression d’accès et de
  maîtrise maximale à 100 % pour les cinq jeux. Empreintes mises à jour
  volontairement pour les six thèmes concernés, aucune autre empreinte modifiée.
  Validation complète et publication suivies dans les Actions de la PR #15.
- Portée : contenu, TypedGen et tests uniquement ; aucun changement des fichiers
  de sauvegarde/dates travaillés par Claude dans la PR #14. Le journal et le README
  reçoivent uniquement les informations de cette tâche.
- Branche `fix/sdgn-et-exercices`, PR #15 ; remplace la PR #6 à sa fusion.

### PROGRAMME-20261019-CODEX-01 — Codex — 19 octobre 2026 (Paris)

- Demande : le programme bac de Première STMG doit faire réviser uniquement
  le français et les mathématiques pour les épreuves anticipées.
- Cause : le calendrier était déjà correct, mais les objectifs du jour utilisaient
  la file de révision de toute la filière. Le filtrage est désormais appliqué
  avant la sélection des quatre objectifs, même si une autre matière est urgente.
- Avancement de cette page : thèmes maîtrisés et total calculés sur le même
  périmètre (français/mathématiques en Première, filière complète en Terminale).
  Les révisions générales disposent toujours de toutes les matières.
- Vérifications : 186 tests unitaires et compilation réussis ; parcours navigateur
  réussi avec SDGN maîtrisé/en retard, quatre objectifs français ou maths,
  progression ciblée à zéro et lien vers une matière autorisée. Aucune empreinte
  de contenu modifiée. Validation complète et publication dans les Actions.
- Périmètre : study.js, Programme.jsx et leurs tests ; aucun fichier de sauvegarde
  ou de dates modifié. Branche `fix/programme-premiere`, PR #16.

### HOME-20261019-CODEX-01 — Codex — 19 octobre 2026 (Paris)

- Demande : refonte libre de l’accueil, avec possibilité de revenir au rendu précédent.
- Réalisé : fond papier et palette vert profond, thème conseillé selon les besoins,
  matières en grille avec décompte de thèmes, outils regroupés, progression et
  espaces partagés secondaires. Étude de gestion en Première, Grand Oral en Terminale.
- Reprise : la dernière fiche et sa page sont conservées sur cet appareil,
  séparément par identifiant de compte ; les comptes déjà configurés entrent
  directement. Le formulaire d’entrée présente la valeur du site et met l’essai
  sans compte en évidence. Aucun changement des règles d’authentification.
- Traductions : nouveaux textes en français, anglais, espagnol, italien et arabe ;
  titres des cours via le moteur public existant. Mode sombre conservé.
- Vérifications : 188 tests unitaires et compilation ; 10 parcours navigateur réussis : mobile,
  bureau, reprise de lecture, arabe/sombre, pagination et comptes.
  Les résultats définitifs et la publication sont suivis dans la PR #17.
- Périmètre : Home/CSS, présentation Welcome, Chapter/Course, repère local,
  dictionnaires publics, tests, README. Aucun changement store/auth/SRS/Supabase,
  réservés à Claude dans la PR #14. Un chevauchement Home est à rebaser si nécessaire.
- Branche `feat/nouvel-accueil`, PR #17. Version publiée avant cette refonte :
  `621551e`. En cas de retour arrière, révoquer la fusion de cette PR pour préserver
  les autres travaux ; ne pas réinitialiser main.

### HOME-RETOUR-20261019-CODEX-01 — Codex — 19 octobre 2026 (Paris)

- Retour demandé au bandeau sombre et or, aux cartes de matières et aux tuiles
  d’outils de l’accueil précédent. Les matières passent juste après le bandeau,
  avant les récompenses de série et les raccourcis.
- Conservation des cartes « Chaque séance compte » et « Ton coin à toi » avec
  leurs chiffres réels et liens Badges/Classe/Amis/Boutique. Le CSS du grand bloc
  vert et de l’illustration est supprimé ; seuls les styles des deux cartes restent.
- Conservation de la reprise à la dernière fiche par compte, des traductions et
  de la distinction Étude de gestion en Première / Grand Oral en Terminale.
- Périmètre : Home.jsx, Home.css, tests accueil et README ; aucun changement
  d’authentification, de store, de contenu ou de base. Branche `fix/accueil-classique`.
- Vérifications : 188 tests unitaires, compilation et quatre parcours navigateur
  réussis (mobile/bureau, reprise, arabe/sombre). Matières avant 550 px en haut
  de page aux deux largeurs ; pas de débordement horizontal. Publication et
  validation complète suivies dans la PR.

### MATIERES-20261019-CODEX-01 — Codex — 19 octobre 2026 (Paris)

- Demande : retrouver les petites cases matières sur deux lignes.
- Réalisé : quatre colonnes sur ordinateur et deux colonnes sur téléphone,
  icône/titre/décompte/progression conservés ; le reste de l’accueil est inchangé.
- Périmètre : Home.jsx, Home.css, test accueil et README. Le parcours vérifie
  le nombre réel de lignes aux deux largeurs et l’absence de débordement.
- Validation : 188 tests unitaires, compilation et quatre parcours accueil
  réussis. Grille vérifiée visuellement sur ordinateur. Branche
  `fix/matieres-compactes` ; publication suivie dans la PR.

### FORMULES-20261019-CODEX-01 — Codex — 19 octobre 2026 (Paris)

- Demande : supprimer Révision express et Formulaire ; choisir des formules pour
  générer automatiquement des exercices numériques.
- Réalisé : atelier avec recherche, filtre matière, sélection multiple, un à cinq
  exercices par formule, nouvelles valeurs, saisie numérique, correction avec
  substitution des valeurs, bilan et nouvelle série. 40 formules du catalogue,
  filtrées par niveau/spécialité. Aucun score de chapitre ni XP modifié.
- Anciennes pages supprimées ; `/express` et `/formules` redirigent vers
  `/atelier-formules`. Les préférences d’onglets Express/Formules migrent vers
  le nouvel atelier. Routage 404 et fil d’Ariane mis à jour. La mesure conserve
  la clé existante « formules » sans changement de serveur ni de base.
- Contenu : nouveau JSON commun, expressions arithmétiques interprétées sans eval,
  nombres et corrections calculés localement. Contrôle des saisies à virgule,
  point, espaces et chiffres arabes ; aucun champ saisi transmis à la traduction.
- Traductions : titre/navigation dans les cinq langues, nouveaux textes UI dans
  les quatre dictionnaires publics ; noms/formules pédagogiques par le moteur
  public existant. Aucun changement d’authentification/store/Supabase.
- Vérifications : 192 tests unitaires, compilation et six parcours navigateur
  (accueil, reprise, arabe/sombre, séance et redirections), calculs de référence,
  4 000 tirages, filtrage et sélection. Empreintes des cours inchangées.
- Branche `feat/atelier-formules` ; référence PR et publication suivies dans la PR.

### TROUSSE-20261019-CLAUDE-01 — Claude — 19 octobre 2026 (Paris)

- Demande du propriétaire : sur l'accueil, « Réviser & réussir » ne doit plus
  montrer toutes les options d'un coup ; quelque chose d'original et de discret.
- Résultat : une seule carte. En haut, « Conseillé maintenant » : un outil choisi
  d'après la situation de l'élève (bac dans moins de 30 jours → bac blanc ;
  thèmes de la filière à réviser aujourd'hui → révision intelligente ; chapitres
  à revoir → favoris ; sinon le programme jusqu'au bac). En dessous, « Ta
  trousse · 8 outils » : les icônes empilées des autres outils, une ligne qui se
  déplie en liste compacte. Fermée par défaut ; l'appareil se souvient du choix
  (`stmg_trousse_ouverte`). Mêmes outils et mêmes libellés qu'avant (Grand Oral en
  Terminale, étude de gestion en Première), plus l'atelier de formules de la PR #23.
- `Home.jsx` (couloir de Codex) : la section et les tuiles devenues inutiles sont
  remplacées par `<OutilsAccueil />`. Le reste de l'accueil ne change pas. Le
  parcours de l'étude de gestion ouvre la trousse avant de cliquer.
- Vérifications : 194 tests unitaires (dont 6 pour l'outil conseillé),
  compilation, 116 parcours navigateur (dont la trousse), captures sur téléphone
  (clair, sombre) et ordinateur.
- Branche partie de `main` : indépendante des PR #14, #18 et #20 (la PR #14
  touche deux autres lignes de `Home.jsx`, sans conflit). À jour avec `main`,
  cases matières compactes de la PR #21 comprises.

### INSPECTION-20261020-CLAUDE-01 — Claude — 20 octobre 2026 (Paris)

- Demandes du propriétaire : vérifier tous les cours et exercices (cinq agents) ;
  analyser les fonctionnalités et l'interface (deux agents, tableaux) ; inspecter
  chaque recoin du site (trois agents) et rédiger un PDF d'améliorations ; « met
  en commun avec Codex sur GitHub ».
- Livraison : [dossier](audits/2026-10-20/README.md), [PDF de 89 pages](audits/2026-10-20/RevizSTMG-ameliorations-du-site-2026-10-20.pdf).
  480 propositions (fonctionnalités 118, interface 157, parcours 78 dont 43
  défauts, technique 65, pédagogie 62) et 217 erreurs de contenu (12 bloquantes),
  chacune avec effort, impact, priorité ou correction proposée.
- Avec l'audit de Codex (AUDITSITE-20261019-CODEX-01) : la synthèse rattache les
  dix constats partagés aux actions A01 à A23, et les erreurs de contenu
  complètent la PR #24. Rien n'est attribué : responsables à choisir ici.
- Points à signaler à tous :
  - 60 règles d'accès sur 64 restent ouvertes dans les migrations appliquées ;
    les règles prêtes dans `supabase/a-valider/` attendent l'accord du propriétaire ;
  - le BO spécial n° 4 du 17 septembre 2026 (session 2027 : épreuves écrites,
    épreuve anticipée de français, Grand Oral) n'a pu être lu qu'en extraits :
    à relire avant d'écrire des sujets ;
  - la PR #14 corrige déjà les dates (dont les intervalles de révision espacée)
    et la synchronisation complète ; ne pas les réimplémenter.
- Méthode : version `6a32b03` servie en local, Chromium (téléphone et
  ordinateur, clair et sombre, arabe, accessibilité, hors ligne), faux serveur
  Supabase pour les comptes. Aucune modification du site, du dépôt ni de la base
  pendant l'analyse. Captures et scripts non versionnés.
- Branche `claude/rapport-ameliorations` : livraison documentaire uniquement.

### PROG-20261019-CLAUDE-01 — Claude — 19 octobre 2026, nuit (heure de Paris)

- Demande du propriétaire : « Fait tout » sur le chantier proposé, ne plus
  jamais perdre la progression d'un élève (C03 à C06 de `docs/TACHES.md`, constats
  F01 à F04 de l'audit).
- C06, dates : « aujourd'hui », série, défi du jour, rappels et révision espacée
  prennent le jour du calendrier de l'appareil, et non plus le jour UTC (veille
  jusqu'à 1 h ou 2 h du matin à Paris). Calculs sur la date seule, sans effet des
  changements d'heure. Tout passe par `data/srs.js`.
- C03, sauvegarde : toute la progression part sur le compte deux secondes après
  chaque changement, et tout de suite quand l'élève quitte l'application. Une
  version (`_sync.rev`) protège la copie du compte : l'écriture n'aboutit que si
  cette copie n'a pas changé depuis la dernière lecture ; sinon, on fusionne
  d'abord, puis on renvoie. Hors ligne ou en cas d'échec, un bandeau « Non
  sauvegardé » s'affiche (`EtatSauvegarde.jsx`), avec un nouvel essai automatique
  (15 s à 5 min) et un envoi immédiat au retour du réseau.
- C04, fusion (`progression.js`) : pièces, gels, XP et réponses comptés appareil
  par appareil (un achat n'est plus remboursé, deux gains simultanés comptent
  tous les deux). Favoris, paquets, fiches, carnet d'erreurs, notes, date du bac
  et point de reprise sont datés élément par élément : la dernière modification
  l'emporte, suppression comprise (trace oubliée après 120 jours). La récompense
  de la semaine n'est plus perdue à la fusion. Une copie d'une ancienne version
  de l'application suit les anciennes règles.
- C05, déconnexion : la progression part d'abord. Si c'est impossible (hors
  ligne, échec, session expirée), l'élève est prévenu et choisit : rester
  connecté ou se déconnecter quand même. La session est ensuite fermée sur
  Supabase (`/auth/v1/logout`), plus seulement sur l'appareil. Les rappels push
  sont arrêtés dans la même étape (3 s au plus sans service worker).
- Vérifications : `npm test` : 229 tests réussis (nouveaux : `dates.test.js`,
  quatre fuseaux et changements d'heure ; `fusion.test.js`, scénarios à deux
  appareils de l'audit ; `sauvegarde.test.js`, envoi conditionné à la version ;
  `auth-session.test.js` complété). Compilation réussie. Parcours navigateur
  complets sur la version compilée : 110 réussis, dont `sauvegarde.spec.js`
  (note envoyée, hors ligne puis retour du réseau, autre appareil entre-temps,
  déconnexion retenue puis forcée), répété trois fois sans échec. Aucune
  requête vers la vraie base : réseau simulé dans tous les tests.
- Limite : Supabase n'est pas joignable depuis la session de Claude. Le filtre
  de version (`progress->_sync->>rev`) suit la syntaxe documentée de PostgREST
  mais n'a pas été essayé contre la vraie base : à surveiller après publication
  (bandeau « Non sauvegardé » chez un élève en ligne = filtre refusé).
- Fichiers hors de mon couloir, changés au minimum : `Home.jsx` et
  `DailyChallenge.jsx` (la date du jour vient de `srs.js`), phrase du portefeuille
  dans la section boutique du README. Fichiers communs : `Layout.jsx` (bouton de
  déconnexion, bandeau de sauvegarde), `tests/parcours/eleve.js` (date du jour).
- Textes nouveaux, en français dans le JSX de `EtatSauvegarde.jsx` : traduits
  par le service en ligne tant qu'ils ne figurent pas dans
  `localisation/public.*.json`. Aucune clé ajoutée aux dictionnaires.
- Supabase : aucune modification ; la progression reste dans `profiles`.
- Branche partie de `claude/repartition-taches` (PR #13) : à fusionner après elle.
- Fusionnée le 20 octobre 2026 à la demande du propriétaire.
- Prochaine action : contrôle d'une
  vraie sauvegarde après publication.

### SUPPR-20261019-CLAUDE-01 et NOTES-20261019-CLAUDE-01 — Claude — 19 octobre 2026 (Paris)

- Demande du propriétaire : « met en place le fait de supprimer son compte et que
  toutes les données soient supprimées de partout (GitHub, Supabase…). Ensuite
  construis les notes. » NAH devant être détruit, le compte de connexion partagé
  peut être supprimé entièrement (décision attendue dans C01, désormais prise).
- Supabase : accord explicite du propriétaire pour la fonction de suppression.
  Le reste de `a-valider/` (règles d'accès, nettoyage) n'est pas concerné.
- GitHub : vérifié, le dépôt ne contient aucune donnée d'élève (statistiques
  agrégées seulement).
- Chevauchements : aucune PR de Codex ouverte. `App.jsx` (route de la page des
  notes) est un fichier commun : une ligne ajoutée.
- SUPPR, résultat : la fonction `revizstmg_supprimer_compte` efface aussi les
  signalements de l'élève, les duels de classe où il est adversaire, ses
  exclusions, ses rappels sur téléphone, ses jetons de connexion et son journal de
  connexion, puis le compte lui-même. Migration
  `20261019075848_revizstmg_suppression_compte.sql`, appliquée sur Supabase sous
  ce nom ; retirée de `a-valider/` et de `A_COLLER_DANS_SUPABASE.sql`. Sur
  l'appareil, « Supprimer mon compte » vide tout le stockage du navigateur et
  recharge l'application. Confidentialité (section 7), README et
  `supabase/README.md` décrivent ce qui est effacé et ce qui reste un temps
  (journaux et sauvegardes de Supabase, e-mails reçus, autres appareils).
- Vérifications : 233 tests unitaires, compilation, 116 parcours navigateur, base
  locale jetable avec les règles de `a-valider/` : 30 vérifications réussies,
  aucune ratée (dont le compte, le profil, les signalements, les rappels, les
  duels et les exclusions de A effacés, ceux de B gardés).
- Limite : la suppression n'a pas été essayée sur un vrai compte de la base.
- Prochaine action : relecture de la PR #18 ; puis NOTES sur `claude/mes-notes`.
- NOTES, résultat : page `#/mes-notes` (`pages/MesNotes.jsx`), lien dans Mon
  espace. L'élève écrit sa note sur 20 (« 15,50 » ou « 15.5 ») ; la matière puis
  le chapitre (thèmes des cours de sa filière, plus « Toute la matière ») se
  choisissent dans des menus. « Ce qu'il faut améliorer » : tout chapitre sous
  10/20 et, dans chaque matière où au moins deux chapitres sont notés, celui à la
  moyenne la plus basse. Pas de conseils ni de liens vers les exercices : c'est
  la partie Premium du document des offres. Calculs dans `src/notesClasse.js`.
- Stockage : champ `notesClasse` de la progression, sauvegardé sur le compte et
  fusionné entre appareils comme les autres éléments datés (suppression
  comprise). `profiles` n'est lisible que par l'élève (règles vérifiées sur
  Supabase, lecture seule) : ni la classe, ni le professeur, ni l'espace parent
  ne voient les notes. Elles sont dans l'export et partent avec le compte.
- Fichiers communs ou hors couloir, changés au minimum : `App.jsx` (route),
  `pwa/404.html` (adresse connue), `mesure.js` (l'écran compte comme « moi » :
  un nom d'écran à lui demanderait de modifier la fonction SQL de mesure).
  Textes en français dans le JSX, traduits par le service en ligne ; aucune clé
  ajoutée aux dictionnaires. Confidentialité et README complétés.
- Vérifications : 251 tests unitaires (dont 16 pour les notes : saisie,
  classement, fusion entre appareils), compilation, 121 parcours navigateur (dont
  la saisie, les menus, le classement, le rechargement et la suppression d'une
  note), page vérifiée sur téléphone en clair et en sombre.
- Supabase : aucune modification.

### CORRECTIONS-20261020-CLAUDE-01 — Claude — 20 octobre 2026 (Paris)

- Demande du propriétaire : « Fusionne les PR et règle les 10 gros problèmes »
  (résumé de l'inspection, `docs/audits/2026-10-20/`). PR #13, #14, #18 et #20
  fusionnées après mise à jour avec `main` et CI verte.
- Problème 1 (règles d'accès) : vérifié en lecture seule sur Supabase (59 règles
  ouvertes, 9 lignes de test orphelines), testé sur la base locale (21
  vérifications réussies). L'application n'a pas abouti : l'outil Supabase a
  expiré sans rien appliquer, et la suppression des 9 lignes a été bloquée par la
  protection des actions. Rien n'a changé dans la base. À appliquer par le
  propriétaire : `supabase/a-valider/A_COLLER_DANS_SUPABASE.sql` (parties 1 et 2).
- Lot 1, fait : page blanche hors ligne après une mise à jour et page d'erreur en
  cache (`pwa/sw.js`) ; copie de secours de la progression, stockage plein signalé,
  traductions mémorisées limitées ; essai sans compte protégé (confirmation avant
  effacement, progression reprise par un compte existant) ; inscription avec
  confirmation de l'e-mail terminée à la première connexion ; tests à l'heure de
  Paris dans la CI.
- Contenu (couloir de Codex, à la demande du propriétaire) : les 12 erreurs
  bloquantes du rapport (écriture d'achat avec escompte, critères DICP en SIG,
  Ricardo, utilité marginale, performance, ser/estar, tableau d'histoire, notions
  « Définir »…) ; 49 paires ajoutées à `notions-liees.json` ; moteur : étapes de
  méthode (« Définir », « Identifier »…) et numéros cerclés exclus des notions.
  Aussi : café à 10 %, Shoah, RGPD et consentement, Sécurité sociale (1958),
  « grand remplacement ». Empreintes de contenu mises à jour volontairement.
  Vérifié par 772 040 questions générées : aucune erreur bloquante ne ressort.
  Lot 1 fusionné (PR #27), CI verte.
- Lot 2 (problèmes 6, 7, 8 et 10), branche `claude/maitrise-parcours` :
  - maîtrise : chaque chapitre compte ses 3 meilleurs exercices (tous s'il en a
    moins), le thème prend la moyenne de ses chapitres ou le test du thème s'il
    est meilleur ; le chapitre de chaque exercice rédigé passe dans l'index léger
    et le nombre d'exercices par chapitre est calculé d'avance
    (`npm run chapitres`, vérifié par `tests/chargement.test.js`) ; réponse
    rédigée vide refusée au test du thème ; bac blanc, défi et coach hors de
    l'objectif de la semaine ;
  - parcours : bouton « Ma séance du jour » (erreurs dues, révision, prochain
    exercice du cours), barre du bas Accueil · Cours · Réviser · Bac blanc · Moi,
    page « Cours », exercice en plein écran, une seule fenêtre automatique par
    visite ;
  - révisions : carnet d'erreurs à boîtes (1, 3 puis 7 jours, sortie après trois
    réussites espacées), alimenté par tous les modes ; « Refaire mes erreurs » en
    fin de série (sans compter dans la maîtrise) ; « Pourquoi ? » sous chaque
    correction ;
  - professeur et parent : accueil du professeur (classes, élèves à relancer),
    onglets propres ; un parent sans profil d'élève n'a plus les menus d'élève ;
    104 textes récents traduits hors ligne en anglais, espagnol, italien et arabe.
  - Vérifié : 275 tests unitaires (UTC et heure de Paris pour la logique),
    construction, 133 parcours Playwright.
  - Mesure d'audience : `/cours` compte pour « matiere » et `/seance` pour
    « revision », sans changer la fonction SQL (accord du propriétaire requis).
- Problème 9 (épreuves), en partie, même branche :
  - le Bulletin officiel spécial n° 4 du 17 septembre 2026 (NOR MENE2622652N
    pour la STMG) n'a pas pu être lu : le site du ministère est bloqué par le
    réseau de l'environnement ; seuls des extraits de moteur de recherche sont
    lisibles (épreuves de 4 h, coefficient 16, dossiers documentaires). Aucun
    nouveau sujet n'a donc été écrit : ce serait inventer ;
  - fait : propositions des 85 QCM d'études de documents mélangées à chaque
    partie (`games/common.jsx`, `melangerChoix`) ; bac blanc QCM matière par
    matière par défaut, présenté comme un QCM et après les sujets au format de
    l'épreuve ; carte de l'épreuve anticipée de mathématiques pour la Première
    (date du calendrier officiel, renvoi au Bulletin, sans format inventé) ;
  - reste : écrire de vrais sujets par épreuve (barème, corrigé) après lecture
    du Bulletin, enrichir les sujets maigres (SIG : 2 questions), entraînement
    complet à l'épreuve anticipée de mathématiques.
- Lot 2 et problème 9 fusionnés (PR #28), CI verte ; vérifié avant fusion :
  276 tests unitaires, construction, 134 parcours Playwright.

### LISTE-20261020-CLAUDE-01 — Claude — 20 octobre 2026 (Paris)

- Demande du propriétaire : « Fais de 1 à 10 » (liste en 28 points du 20 octobre ;
  le propriétaire indique que Codex fait les points 11 à 28).
- Déjà faits avant cette tâche, vérifiés par les tests existants : 1 (tout est
  sauvegardé), 3 (anciennes sauvegardes), 4 (minuit et changements d'heure),
  5 (récompense hebdomadaire après fusion), 6 (exercices liés à leur chapitre,
  17 études de documents rattachées), 7 (écriture de 19 €, responsabilité des
  associés).
- Fait : 2, indicateur « Enregistré / En attente / Non enregistré » dans
  l'en-tête ; 9, menus et fenêtres au clavier (Échap, Tab qui reste dans la
  fenêtre, retour du focus ; l'exercice en plein écran garde le focus sans
  quitter sur Échap) ; 10, barre « Générer mes exercices » collée en bas de
  l'écran dans l'atelier.
- Point 8 (règles d'accès) : état réel vérifié en lecture (59 règles dont 43
  ouvertes, fonctions privées en place, 9 lignes de test orphelines). Deux essais
  d'application : l'outil Supabase a expiré sans rien appliquer (il attend une
  confirmation à l'écran). Rien n'a changé dans la base.
- Vérifié : 276 tests unitaires, construction, 138 parcours Playwright (dont
  `tests/parcours/clavier.spec.js` et l'indicateur dans `sauvegarde.spec.js`).
- Bulletin officiel spécial n° 4 du 17 septembre 2026 lu (PDF) : l'écrit de
  management, sciences de gestion et numérique 2027 ne porte que sur la partie
  commune ; le sujet de l'app contient encore une partie « enseignement
  spécifique ». Maths anticipées (session 2028, passée en juin 2027) : 2 h sans
  calculatrice, automatismes (6 points) puis 2 ou 3 exercices (14 points).
- Point 8 fait le 20 octobre : le propriétaire a collé le script dans Supabase →
  SQL Editor. Vérifié sur la vraie base : 64 règles réservées aux comptes
  connectés, aucune ouverte à tous, RLS active sur les 16 tables, aucune ligne
  orpheline ; la clé publique seule reçoit 401 sur ces tables ; le parent lit
  toujours son enfant par le code. Fichiers rangés dans `supabase/migrations/`
  (`20261020151400…`, `20261020151401…`), test local : 30 vérifications réussies.

### Modèle à copier pour une nouvelle tâche

```text
ID : AAAAMMJJ-AGENT-SUJET
Responsable :
Date et heure (avec fuseau) :
Objectif :
Fichiers / périmètre Supabase :
État :
Branche / PR :
Actions prévues :
Actions réalisées :
Vérifications et résultats :
Blocages / décisions attendues :
Prochaine action :
```

### AUDITSITE-20261019-CODEX-01 — 19 octobre 2026 (Paris)

- Demande : trois agents inspectent le site puis livrent un PDF d’améliorations ;
  partager le résultat avec Claude sur GitHub. Les trois agents ont terminé.
- Rapports : UX/UI (14 points), fiabilité (14), pédagogie/accessibilité (11).
  Consolidation en 23 actions couvrant les 39 points, avec priorité, preuve,
  impact, effort indicatif, critère de livraison et coordination.
- Livraison : [rapport texte](audits/2026-10-19/README.md),
  [PDF de 19 pages](audits/2026-10-19/RevizSTMG-audit-global-2026-10-19.pdf),
  [plan partagé](audits/2026-10-19/PLAN-ACTIONS.md), rapports agents et preuves.
- Source applicative auditée : `6a32b03`. Build frais séparé réussi ;
  198 tests unitaires réussis. Inspection code des 34 routes, balayage UX
  de 29 routes à deux largeurs (chargements distingués des pages rendues),
  24 visites pédagogiques plus reprises des pages lourdes, contrôles ciblés
  sur site publié et build frais. Aucun vrai compte ni donnée réelle modifiés.
- Recette du livrable : PDF ouvert, 19 pages et liens contrôlés, extraction
  de toutes les fiches, rendu visuel vérifié, correspondance 39 points/23 actions.
  Générateur et données du rapport sont inclus pour une mise à jour cohérente.
- Coordination : #14 couvre déjà sauvegarde/fusion/état/récompense/date ;
  préconisation relecture/recette/intégration, pas une réimplémentation concurrente.
  #18 suppression, #20 notes et #13 répartition restent à confronter avant
  de démarrer un chantier. Les nouveaux responsables sont proposés, jamais
  imposés à Claude. La PR #24 reste la référence des anomalies de cours.
- Limites : aucune certification de droits serveur, RGPD ou WCAG ; aucune
  relecture factuelle exhaustive des 806 sections. Les risques non vérifiés
  sont distingués des bugs reproduits. Aucun correctif de production livré.
- Branche `docs/audit-site-20261019`, PR #25 : livraison documentaire uniquement.

### POINTS10-28-20261020-CODEX-01 — Codex — 20 octobre 2026

- Répartition demandée : Codex 10–28, Claude 1–9 ; le point 10 est réservé à
  Codex pour supprimer le chevauchement de la demande initiale.
- Code et limites détaillés : [suivi point par point](audits/2026-10-20/POINTS-10-28.md).
- Atelier : lancement fixe, reprise locale isolée par compte/filière, indices,
  bilan par formule et reprise des erreurs. Classe : file durable pour les
  résultats des QCM, envois confirmés et contrôles d'identité.
- Interface : date passée, premiers objets, réglages séparés, sommaires légaux,
  explication de la maîtrise et de l'entraînement, alternance des objectifs.
- PWA : confirmation du cache complet de la version active. Session : changement
  d'identité dans un autre onglet pris en compte sans réinitialiser un simple
  renouvellement de jeton. Banque historique inutilisée retirée de l'entrée JS.
- BO 2027 enfin lu : retrait de l'enseignement spécifique dans l'écrit de
  management ; dossiers existants explicitement partiels, pas un vrai sujet complet.
- Dépendances : aucune migration Supabase appliquée ; contrats des gains vérifiés
  et de la rotation parent proposés. Relecture humaine des cours et rédaction de
  vrais sujets restent ouvertes. Ne pas annoncer les 19 points comme tous achevés.
- Recette en cours : premiers contrôles de reprise, date et réglages réussis ;
  reprise des tests complets séparément des mesures de performance. Résultats
  définitifs et référence de publication à consigner avant clôture de la PR #30.

- Intégration du 20/10 : la PR #31 a été fusionnée pendant la recette de #30.
  Fusion des améliorations clavier/sauvegarde, union des dictionnaires et des
  contrôles de traduction. Point 10 commun aux deux lots : une seule barre de
  lancement conservée avec la reprise et le bilan par formule du point 23.
  La recette finale porte sur l’ensemble des deux lots, pas sur #30 isolément.

### POINTS10-28-20261020-CODEX-01 — livraison et recette intégrée

- PR #30 fusionnée (`5f1e386`), code `9dcf0c6`, après intégration de #31.
  Une seule barre d’atelier ; améliorations clavier et sauvegarde conservées.
- Validation finale : 286 tests unitaires, construction, 143 parcours navigateur
  ([CI](https://github.com/revizstmg/revizstmg.github.io/actions/runs/39444696450)).
- PWA : contrôle de tous les fichiers, représentations `Vary: Origin` comprises,
  et correspondance avec la version affichée. Un ancien cache complet n’est pas
  présenté comme une confirmation du nouveau téléchargement.
- [Bilan point par point](audits/2026-10-20/POINTS-10-28.md),
  [mesures](audits/2026-10-20/PERFORMANCE.md), contrats serveur et grille éditoriale
  disponibles dans le même dossier. Le poids initial baisse de 2,8 % après
  intégration de #31 ; les deux mesures de temps ne valent pas garantie téléphone.
- Ne pas déclarer tous les points 10–28 terminés : 13/14/15/18/19/25/26/27 gardent
  les limites ou suites indiquées. Aucun gain commercial activé, aucune migration
  appliquée, aucune relecture humaine des cours inventée.
- Publication réussie : [workflow main](https://github.com/revizstmg/revizstmg.github.io/actions/runs/39445531708),
  143 parcours réussis à nouveau ; fichiers compilés déposés par le bot dans
  `38278fe`, GitHub Pages construit. Contrôle public du 20/10 à 15:14 UTC :
  accueil, réglages, atelier (un seul bouton et indices), aucune exception JS ;
  versions HTML/worker identiques `ccd9d4b219`. Les requêtes hors du domaine du
  site ont été bloquées ; aucun compte réel utilisé.
- Passation : lot livré, suites explicites dans le bilan. Aucune action annoncée
  au nom de Claude ; son lot #31 est conservé et la recette a porté sur l’ensemble.

- Actualisation après #32 : selon la PR de Claude, le propriétaire a appliqué
  les règles d’accès du point 8 et Claude les a vérifiées en lecture seule.
  Ne pas redemander cette action. Les contrats de gains vérifiés et de rotation
  du point 19 concernent des changements supplémentaires encore non livrés.

### CONFIDENTIALITE-20261020-CODEX-02 — Codex — 20 octobre 2026

- Périmètre annoncé : actualiser le paragraphe de confidentialité qui présente
  encore les espaces sociaux comme ouverts, après l’application des règles
  rapportée dans #32. Texte d’interface et quatre traductions hors ligne seulement.
- Aucune action Supabase ; aucune modification des règles, des données ni des
  autres sections juridiques. Recette par la chaîne existante avant publication.
- Branche : `fix/confidentialite-acces`. État : livré (#35).

- #35 : paragraphe actualisé et traduit hors ligne dans les quatre langues ;
  retrait de l’ancienne description d’espaces encore ouverts. Tests locaux :
  286 réussis ; CI #39447931411 réussie. Fusion effectuée par Claude, voir son
  journal ci-dessous. Publication ultérieure #39470972806 et Pages #39471834104
  réussies. La tentative de contrôle public supplémentaire depuis cet environnement
  a échoué sur une réponse 502 du proxy ; elle ne constitue pas une recette réussie.
  Le contrôle public précédent du lot principal reste consigné plus haut.

### FINITIONS-20261020-CLAUDE-01 — Claude — 20 octobre 2026

- Demande du propriétaire : terminer ce qui restait de la liste des 28 points
  après la limite de Codex. Le statut de Codex et ses entrées ne sont pas modifiés.
- #35 (confidentialité, Codex) passée en prête et fusionnée à la demande du
  propriétaire, CI verte ; #24 (audit du 19 octobre) fermée avec une note : ses
  trois anomalies sont corrigées (écriture GF dans #28, dossiers et responsabilité
  des associés dans #36).
- PR #36 (fusionnée) : 17 études de documents retirées des chapitres et ouvertes
  depuis l'onglet « Outils » du thème ; droit-t8 précisé (SARL/SAS, cas de la
  SNC) ; code parent de 10 caractères tiré par `crypto` et bouton « Renouveler
  le code » (suppression puis republication, sans changement de base) ; score
  de duel gardé et renvoyable si l'envoi échoue.
- PR #37 : test axe permanent (21 pages, clair et sombre, fenêtre, exercice) et
  corrections de contraste ; style commun `lien-retour` pour tous les retours,
  avec un test ; démarrage plus léger (données propres à une page chargées
  avec elle, polices variables : 336 → 288 ko sur l'accueil émulé, mesure dans
  `audits/2026-10-20/PERFORMANCE-TELEPHONE.md`) ; sujets d'entraînement à
  l'épreuve anticipée de mathématiques au format du BO (session 2028), avec
  correction ; la page Bac blanc disait « session 2027 », corrigé en 2028.
- Restent au propriétaire : point 15 (gains vérifiés par le serveur) seulement
  utile avant d'activer des offres payantes, dont le contenu n'est pas décidé —
  contrat dans `audits/2026-10-20/DEPENDANCES-SERVEUR.md` ; point 26 (relecture
  humaine des traductions) — grille dans `audits/2026-10-20/RELECTURE-ET-SUJETS.md`.
  Sujets complets de droit-économie et de management : documents réels sourcés
  et relecture d'un professeur nécessaires, non inventés ici.
- Aucune action sur la base Supabase dans ce lot ; tests sans accès à la vraie base.


### CLASSES-20261020-CODEX-03 — Codex

- Demande directe du propriétaire : retirer « ✓ Enregistré » de l’en-tête,
  permettre plusieurs classes aux professeurs et élèves.
- Périmètre : EtatSauvegarde.jsx, Classe.jsx, classroom.js, store.jsx,
  traductions et tests concernés. Intervention dans le couloir social signalée
  au propriétaire ; aucune PR concurrente ouverte au démarrage.
- Branche `fix/classes-multiples` ; aucune mutation de la base prévue.
- Livré dans #39, commit `c9de5b8`, fusion `8b01a9e`.
- Le statut positif « ✓ Enregistré » est masqué ; attente et échec conservés.
- Élèves : liste des adhésions lue sur le serveur, ajout d’une autre classe,
  sélection et sortie de la seule classe choisie. Les autres adhésions restent.
- Professeurs : le chargement initial précède la création ; une restauration
  tardive du profil ne masque plus les classes déjà chargées. Erreurs visibles.
- Changement de classe : onglets et contenu précédent réinitialisés, réponses
  tardives des métadonnées ignorées. Nouveaux libellés traduits en cinq langues.
- Validation : 293 tests unitaires locaux ; compilation ; 18 parcours ciblés.
  Recette GitHub #39487525128 : 293 tests, UTC et Paris, 152 parcours réussis.
  Les parcours reproduisent le défaut au rechargement professeur et vérifient
  deux classes élève, les échecs, la sortie et la persistance après rechargement.
- Aucun changement de schéma ni aucune donnée réelle modifiée pour les tests.
- Publication : workflow main #39488296011 réussi (293 tests et 152 parcours),
  compilation déposée par le bot dans `9db697d`, Pages #39488980292 réussi.
  Contrôle public : HTML et service worker servent la même version `96dfe3609b`.
  Correction fusionnée, publiée et suivi partagé.

### GOOGLE-20261020-CODEX-04 — Codex

- Demande directe du propriétaire : installer la balise et le fichier de
  vérification Google Search Console fournis, puis expliquer l’envoi du sitemap.
- Périmètre : une balise dans app/index.html ; fichier de vérification dans
  app/pwa/ (nom exact indiqué dans son contenu). Aucun accès au compte Google.
- PR #41 de Claude repérée : elle modifie également l’en-tête HTML pour le SEO.
  Intervention limitée à la vérification, signalée au propriétaire ; aucun
  changement du sitemap, du générateur ni des pages publiques de cette PR.
- PR #42 fusionnée (`319ad43`), code `ce7c09f`.
- Balise installée dans le head source ; fichier fourni copié sans changement
  sous son nom attendu `google8fdda423e86f83bd.html`. Le nom de téléversement
  « google search.html » n’est pas le nom attendu par Google.
- Compilation locale contrôlée : balise unique, contenu exact du fichier,
  sitemap XML valide. 293 tests unitaires locaux réussis ; CI #39492799529
  réussie, avec 152 parcours navigateur. Aucun compte Google manipulé.
- L’échec signalé par le propriétaire correspond à un fichier encore absent
  avant déploiement (404 vérifié). Explication donnée : attendre sa présence,
  valider la propriété puis accéder aux menus Sitemaps et Inspection de l’URL.
- Publication main #39493540102 réussie, version compilée `af2aef7`,
  Pages #39494203369 construit. Contrôle public réussi : fichier exact à son
  URL sans paramètre, balise présente à la racine et sitemap XML accessible.
- Reste au propriétaire : cliquer Valider dans Search Console, envoyer
  sitemap.xml puis demander l’indexation de https://revizstmg.github.io/.

### SITEMAP-20261020-CODEX-05 — Codex

- Demande du propriétaire : trouver une solution au statut Search Console
  « Impossible de récupérer », malgré un test Google d’URL active réussi.
- Diagnostic existant : XML conforme au schéma officiel, réponses 200 identiques
  navigateur/Googlebot/Inspection, aucune redirection HTTPS, DNS GitHub Pages,
  robots.txt autorise la lecture. La cause interne de Google n’est pas établie.
- Périmètre : sitemap texte alternatif app/pwa/sitemap.txt, déclaré aussi dans
  robots.txt ; rapport de diagnostic. Format officiellement accepté par Google.
  Nouvelle URL et format distinct pour tester le refus de l’entrée XML existante.
- PR #41 de Claude conservée : aucun changement de ses générateurs ni des pages
  de cours. Le sitemap XML reste déclaré ; le texte liste l’accueil existant.
- Branche `fix/sitemap-texte`, PR #44. Ajout réalisé et documenté dans
  audits/2026-10-20/DIAGNOSTIC-SITEMAP.md. Compilation et 293 tests locaux
  réussis ; contenu texte exact, équivalence avec les URL XML et déclarations
  robots contrôlés. Publication par la chaîne main avant contrôle HTTP public.
- PR #44 fusionnée (`54b90b1`), code `d0b6752`. Chaîne main #39497302917
  réussie (293 tests, 152 parcours), compilation publiée dans `6cb76d8`,
  Pages #39497916170 réussi. Contrôle public : texte exact, 200 text/plain,
  référence robots présente, XML toujours valide.
- Le propriétaire a confirmé que son test Google réussi concernait bien
  /sitemap.xml. Le diagnostic documente cette divergence avec le rapport.
- Le contournement n’est pas annoncé comme un succès Search Console avant que
  le propriétaire ait envoyé sitemap.txt et vérifié son état dans Google.

### NOM-SITE-20261021-CODEX-06 — Codex

- Demande du propriétaire : proposer RévizSTMG comme nom dans Google à la place
  de GitHub, sur le sous-domaine actuel, sans acheter de nom de domaine.
- Périmètre : données structurées WebSite dans app/index.html, cohérentes avec
  og:site_name déjà présent, nom visible et canonique existante.
- PR #41 de Claude identifiée : elle travaille aussi le head et prévoit WebSite.
  Insertion limitée annoncée au propriétaire ; préserver une seule déclaration
  WebSite lors de son intégration. Aucun changement de titre ni de contenu ici.
- Branche `fix/nom-site-google` ; validation, publication et contrôle public prévus.
  Le nom reste une préférence transmise à Google, pas un affichage garanti.
- PR #47 : WebSite ajouté, nom RévizSTMG et alternatives RevizSTMG / hostname.
  Validation locale : 293 tests (29 fichiers) réussis, compilation réussie,
  JSON-LD source et dist parsés et uniques ; canonique, og:site_name et jeton
  Search Console conservés. Publication automatique main à contrôler ensuite.
- PR #47 fusionnée dans e313913 (code 6f3a00b). Chaîne main #39579591861
  réussie : 293 tests en UTC puis à l’heure de Paris, compilation et parcours
  navigateur : 151 réussis au premier essai, un réussi après relance automatique
  (seance.spec.js, reprise des erreurs sur téléphone ; instabilité à surveiller).
  Compilation publiée par 81aa1dd ; GitHub Pages confirme built pour ce commit.
- Contrôle HTTP public après publication : 200, un seul WebSite RévizSTMG valide,
  URL https://revizstmg.github.io/, canonique, og:site_name et jeton Google conservés.
  L’affichage dans les résultats Google n’est pas encore confirmé : Google choisit
  le nom et doit réexplorer l’accueil. Aucun achat de domaine nécessaire.

### EXAMENS-20261021-CODEX-07 — Codex

- Demande : créateur d’examen blanc par demande libre, 60/120/180/240 minutes.
- Périmètre : nouveau créateur dans BacBlanc, chargement des matières demandées,
  sujet structuré et barème, copie chronométrée persistée par compte sur cet
  appareil, impression et corrigé après remise. Interface traduite.
- Fonction Edge dédiée examen-blanc : IA côté serveur, accès authentifié,
  validation entrée/sortie, cours fournis comme contexte, disponibilité explicite.
  Aucun changement de table ni de réglage d’une fonction existante.
- Hors couloir signalé au propriétaire : ajout autonome dans supabase/functions,
  accès au client auth existant sans le modifier. PR #41 SEO conservée.
- Branche feat/examens-personnalises ; tests logique, parcours simulés sans base
  réelle et contrôle du déploiement prévus. Aucun faux résultat IA de secours.
- PR #49 : implémentation terminée. Tests locaux finaux : 306 tests / 30 fichiers,
  compilation réussie et quatre parcours téléphone simulés réussis (création
  Première + Terminale, reprise, remise à échéance, quota et impression CSS).
- Fonction examen-blanc v1 déployée seule sur wyydagcjkbivtbuhbzon avec JWT requis
  et vérification utilisateur côté serveur. Contrôles réels non payants : GET 200
  ready:false ; POST avec clé publique seule 401 login_required.
  Aucune clé Gemini/Anthropic présente : génération réelle non activée et non
  testée avec un fournisseur réel. Pas de faux sujet ni de bascule cachée.
- Copie locale uniquement, pas de synchronisation entre appareils. Compteur de
  requêtes en mémoire par instance, pas un quota global de facturation. Limites
  documentées dans supabase/functions/examen-blanc/README.md. Aucune table modifiée.
- Pour Claude : fonction ajoutée hors couloir annoncée ; les paramètres de photo
  et rappels sont intacts. Prévoir l’ajout de ce flux IA dans la confidentialité
  lors de sa prochaine passe juridique ; information déjà explicite avant envoi.
- Chaîne main #39586195505 interrompue avant publication : le parcours de création
  écrivait deux captures temporaires sous /workspace/work, chemin absent du runner
  GitHub. Correction de test annoncée : retirer ces captures de développement,
  sans changer la fonctionnalité ni affaiblir les assertions. Branche
  fix/examens-parcours-ci. Publication à revérifier après chaîne complète.
- PR #50 fusionnée dans 518dfa9 (correctif 63c1cdd). Vérifications locales après
  correction : 306 tests et quatre parcours réussis. Chaîne main #39587091716
  entièrement réussie : 306 tests en UTC, 306 à l’heure de Paris, compilation et
  156 parcours navigateur réussis sans relance signalée. Version compilée 63eef3f,
  GitHub Pages confirme built sur ce commit.
- Contrôle public : accueil et fichier BacBlanc actif accessibles, nouveau
  créateur et appels examen-blanc présents ; métadonnées Google conservées.
  Fonction réelle : GET 200 ready:false, POST visiteur 401 ; OPTIONS CORS 200
  autorise les appels depuis le site. Aucune génération fournisseur réelle faite.
- Reste pour l’activation : ajouter une clé fournisseur dans les secrets Supabase
  (procédure dans supabase/functions/examen-blanc/README.md), cliquer Réessayer
  dans le créateur, puis vérifier un premier sujet réel. Fonctionnalité livrée
  et publiée ; génération IA honnêtement désactivée tant que cette clé manque.

### BAC-PDF-20261021-CODEX-08 — Codex

- Demande : refonte esthétique de Bac blanc, droit-économie et management sous
  forme de PDF complets, au format du bac, sans questions à remplir dans l’app.
- Périmètre : BacBlanc et nouveau catalogue d’annales officielles 2026 du ministère,
  liens directs aux fichiers originaux, page repensée en cartes de sujets ; PDF
  téléchargeables sujet/corrigé séparés pour les créations personnalisées.
- Maintien des entraînements maths et QCM dans une section secondaire, retrait
  des dossiers partiels de droit/management de cette page. Pas de fausse annale.
- Fichiers communs/hors couloir annoncés au propriétaire : ajout de jsPDF épinglé
  dans package.json/package-lock pour créer les PDF localement, chargé à la demande.
  Aucun changement Supabase. Règles 2027 et annales 2026 distinguées.
- Branche feat/bac-blanc-pdf ; sources ministérielles et vérification PDF prévues.
- PR #52 : annales originales ministérielles 2026 pour droit-économie et MSGN,
  trois centres chacune (six PDF contrôlés : HTTP 200 et signature PDF).
  Métropole relue : 8 pages en droit-économie, 15 en MSGN. Source : page des
  examens 2026 du ministère ; BO MENE2622652N distingué pour la session 2027.
- Refonte éditoriale vert profond/crème, couvertures, cartes, choix des centres.
  Dossiers partiels retirés, QCM de droit/économie/management retirés de cette
  page (y compris la sélection globale). Maths et autres QCM conservés.
- Créateur personnalisé : deux vrais PDF A4 téléchargeables, sujet/corrigé séparés,
  rédaction sur papier ; plus de champs de réponse dans l’app. jsPDF 4.2.1 épinglé,
  importé à la demande. Aucun changement serveur ni de clé IA.
- Validation locale : 308 tests, compilation et quatre parcours téléphone réussis.
  PDF extraits avec pdftotext : accents/euro conservés, réponses absentes du sujet
  et présentes dans le corrigé ; couverture rendue et inspectée. Nouvelle page
  inspectée en capture mobile ; traductions hors ligne enrichies dans 4 langues.
- Audit dépendances production : aucune alerte jsPDF ; deux alertes modérées de
  react-router / react-router-dom déjà présents, hors périmètre de cette refonte.
  Les annales fonctionnent sans IA ; les créations attendent toujours une clé.
- Chaîne main #39590257984 : 153 parcours réussis, deux contrôles globaux
  d’accessibilité refusent le contraste des numéros décoratifs en vue mobile
  (2:1 au lieu de 3:1). Le contrôle local précédent était en largeur bureau.
  Correction ciblée annoncée : retirer la transparence de ces numéros, conserver
  les tests et vérifier cette fois les deux largeurs, clair et sombre.
- PR #52 fusionnée dans e2be309 (code bc41c3c), PR #53 dans 1430ba3
  (correctif f3d3dee). Après correction : 308 tests locaux réussis, compilation,
  contrôles axe à 393 et 1280 pixels en clair et sombre sans défaut détecté.
- Chaîne main #39591430830 réussie : 308 tests UTC, 308 Europe/Paris,
  compilation et 155 parcours navigateur réussis. Version compilée 3f700d2,
  GitHub Pages confirme built sur ce commit.
- Contrôle public HTTP : accueil 200, fichier BacBlanc actif contient les
  annales officielles et les téléchargements PDF séparés ; CSS public comprend
  le correctif de contraste. Métadonnées Google préservées. Rendu bureau et
  mobile inspecté ; PDFs générés rendus avec les polices système et relus.
- Livré : accès immédiat aux six sujets officiels complets 2026 sans IA,
  rédaction sur papier, présentation refondue. Aucun corrigé officiel d’annale
  promis : seuls les sujets personnalisés exportent leur proposition de corrigé.
  La génération de ces sujets attend toujours une clé IA, sans changement serveur.

### 21 octobre 2026 — Codex — charte éditoriale commune (en cours)
- Demande propriétaire : étendre la présentation approuvée de Bac blanc aux autres pages.
- Périmètre : styles communs, en-têtes des pages, accueil, boutique et espace personnel ; Layout et pages partagées / sociales limités à la présentation. Préserver les travaux SEO de Claude, les comportements, traductions, thèmes, cours et données. Aucun changement Supabase.
- Accueil : matières hautes, petites cartes sur deux lignes et blocs progression / communauté conservés.
- Validation prévue : tests unitaires, compilation, parcours et accessibilité clair/sombre mobile/bureau, puis publication et contrôle public.
- Extension nécessaire du périmètre : workflow deploy.yml. La chaîne de la PR #55 échoue avant les parcours : ubuntu-latest désigne Ubuntu 26.04, non pris en charge par Playwright 1.56.1. Fixer le job navigateur sur Ubuntu 24.04, sans retirer ni assouplir les contrôles.
- Livré via PR #55 : code 2013c22, correctif de chaîne 78a5a82, fusion 50fbe41. Charte dans app/src/editorial.css ; en-têtes des pages, cartes et boutons communs, accueil / boutique / profil harmonisés. Bandeaux de lecture compacts ; disposition des matières et blocs progression / communauté préservés.
- Validation locale : 308 tests réussis et compilation ; accessibilité des 21 pages principales en clair/sombre sur téléphone réussie. Contrôle complémentaire de 18 pages en clair/sombre à 1280 px : aucun défaut axe ni débordement horizontal. Cours et chapitre vérifiés en grand texte / fort contraste à 393 px dans les deux thèmes : aucun défaut détecté. Captures accueil, cours, boutique et chapitre inspectées.
- Chaînes de branche #39593912698 et #39593919705 réussies ; chaîne main #39594689890 réussie (tests UTC / Paris, compilation et 155 parcours). Aucun contrôle retiré. Les essais navigateur bloquent les accès extérieurs ; aucune donnée Supabase touchée.
- Publication automatique 28047cd : GitHub Pages built confirmé. Contrôle public : accueil HTTP 200, CSS index-B2LrS7AE.css contient la charte et le thème sombre, fichiers Cours / Chapter / Shop / Profile portent les nouveaux styles. Annales officielles et téléchargements PDF distincts toujours présents ; métadonnées Google conservées.

### 21 octobre 2026 — Codex — impression compacte (en cours)
- Demande : réduire le nombre de pages imprimées, notamment le cours de GF sur la TVA.
- Périmètre : styles d’impression communs / lecteur de cours et parcours PDF de vérification. Supprimer les sauts forcés et les blocs indivisibles trop grands ; garder tous les textes, tableaux et définitions. Aucun changement au contenu pédagogique ni à Supabase.
- Demande ajoutée pendant le travail : retirer les QCM chronométrés de Bac blanc et présenter le créateur personnalisé comme les cartes de sujets PDF de la capture. Périmètre étendu à BacBlanc, CreateExam et leurs parcours ; conserver annales officielles, maths de Première et exports sujet / corrigé, sans modification serveur.
- Chaîne main #39632801672 : échec d’un ancien parcours Première attendant encore le sélecteur QCM retiré. Correction annoncée des assertions dans seance.spec.js pour vérifier le sujet de maths et l’absence des QCM. Même fichier : corriger une assertion intermittente sur le compteur (frontière de mot contre texte du bouton/question concaténé), en ciblant le compteur lui-même ; conserver le contrôle du nombre d’erreurs rejouées.
- Livré : PR #57 (code 79309fc, fusion b17b125), puis PR #58 (tests c76d220, fusion 78195c0). Lecture imprimée continue, marges 12 mm, texte 11 pt, encadrés compacts, tableaux fragmentables par ligne et définitions conservées une seule fois lorsqu’elles figurent déjà dans le cours. Présentation écran des cours inchangée.
- Bac blanc : QCM chronométrés retirés ; créateur présenté dans une carte avec couverture papier, responsive, même style que les annales. Annales officielles, sujet de maths de Première et exports PDF sujet / corrigé conservés. Message d’indisponibilité IA ajusté dans les cinq langues. Aucun changement de serveur, de clé ni de données.
- Validation locale : 308 tests et compilation réussis. PDF A4 réels avant/après : TVA 4 → 1 page, droit (chapitre 2 du thème 5) 3 → 1 ; aperçu du thème GF 3 → 2. PDF TVA rendu et inspecté, texte extrait avec accents / euro et dernière ligne du tableau présents. Nouveau parcours vérifie toutes les fiches imprimées et au plus deux feuilles A4 ; neuf parcours existants ciblés réussis, puis trois contrôles du fichier seance.spec.js réussis après correction. Contrôle axe mobile 393 px / bureau 1280 px, clair / sombre : aucun défaut détecté sur Bac blanc. Aucun contenu pédagogique modifié ; accès extérieurs bloqués dans les parcours.
- Chaîne main #39633883893 réussie : 308 tests UTC, 308 Europe/Paris, compilation et 156 parcours réussis. Version compilée 937da49, GitHub Pages built confirmé. Contrôle public : accueil HTTP 200, CSS index-By4756up.css contient l’impression continue et les marges 12 mm ; créateur en carte et retrait des QCM confirmés dans le fichier BacBlanc actif. Annales et téléchargements sujet / corrigé toujours présents ; métadonnées Google conservées.

### 21 octobre 2026 — Codex — diagnostic de génération Gemini (en cours)
- Propriétaire : clé Gemini ajoutée, mais première analyse échoue. GET confirme ready:true ; dernier POST observé 502 en environ 300 ms. Le fournisseur n’est pas diagnostiquable avec le message générique actuel.
- Périmètre : fonction examen-blanc, diagnostic fournisseur par lecture des métadonnées du modèle (sans génération payante, secret ni prompt exposé), tests serveur. Aucun changement de base ou d’authentification. Fonction partagée du couloir serveur : correctif nécessaire à l’activation explicitement demandée par le propriétaire.
- Fonction v3 puis v4 déployée, JWT toujours requis et vérification utilisateur POST conservée. 18 tests ciblés réussis et contrôle direct du classement des quotas. Clés normalisées (espaces de copie retirés côté serveur), diagnostic par métadonnées et erreurs catégorisées / journaux sans clé, prompt ni réponse fournisseur brute. GET du diagnostic réel : 200 ready:true, Google accepte l’accès au modèle. Cette vérification ne prouve pas une génération réussie. Nouvelle tentative authentifiée demandée au propriétaire pour capturer la catégorie exacte du refus, sans accéder à sa session.
- Nouvelle tentative du propriétaire après v4 : exam_provider_failure HTTP 404, provider_model_unavailable à l’étape plan. Métadonnées accessibles mais génération refusée pour le modèle. Correctif prévu : modèle Flash stable actuel, normalisation des identifiants et repli borné sur 404 uniquement, sans masquer les erreurs de quota / permissions. Référence : documentation officielle Google Gemini, modèles et dépréciations vérifiés le 21 octobre 2026.
- Après correction du 404, nouvelles tentatives du propriétaire : Gemini renvoie 503 (service indisponible), les 21 octobre 16:58 UTC. Ajouter une reprise différée bornée et une alternative Flash stable sur 404/503 uniquement, délai global de fournisseur borné, sans repli sur permissions / quota ni modèle Pro. Source Google : guide officiel troubleshooting, recommandation de backoff sur 503.
- PR #60 fusionnée dans 40983be (diagnostic), PR #61 dans 1e1a15d (404), PR #62 dans 5193937 (503). Fonction examen-blanc v6 ACTIVE, JWT requis ; source 8f6ad41. Flash 3.6 par défaut, alternative Flash 3.8, une reprise différée sur 503, délai fournisseur global 120 s. Aucun repli sur quota / permissions et aucune réponse factice.
- 22 tests serveur ciblés réussis : génération / contrat, accès authentifié, refus fournisseur, confidentialité des diagnostics, normalisation des clés / noms, modèle introuvable, indisponibilité et limite des reprises. Sonde réelle v6 : HTTP 200 ready:true sur les métadonnées. POST visiteur vérifié 401 sur v4, contrôle conservé. Aucun changement de base.
- Génération authentifiée réelle encore à confirmer : le propriétaire a été invité à refaire analyse puis création après v6. La présence d’une clé ou l’accès au modèle ne constituent pas une preuve de génération complète. Chaîne complète main #39640231645 lancée, pas encore déclarée réussie à ce stade.

### 21 octobre 2026 — Codex — intégration Groq
- Autorisation propriétaire : clé GROQ_API_KEY enregistrée, brancher la génération sur Groq. Périmètre : fonction examen-blanc et tests ; aucun changement de base ni autre fonction du projet partagé.
- Priorité Groq si clé présente, modèle Llama 3.3 70B, validation pédagogique et authentification conservées. Vérifier connexion, erreurs de quota et réponses structurées avant livraison.
- Liste réelle des modèles Groq vérifiée avec la clé serveur : Llama 3.3 absent ; choix effectif openai/gpt-oss-120b (JSON et sorties longues supportées dans la documentation Groq). GROQ_API_KEY prioritaire, EXAM_GROQ_MODEL permet de fixer un autre modèle. Aucun basculement payant automatique en cas de quota.
- Déploiement de la fonction seule, JWT conservé. Sonde lecture seule : ne prouve pas une génération authentifiée complète ; celle-ci reste à confirmer par le propriétaire.
- Livraison serveur v13 : sonde Groq ready:true, modèle accessible. 320 tests unitaires réussis (31 fichiers), dont 25 sur les examens ; aucune génération réelle réalisée sans session de l’élève. PR #64, code 2d4e5ef. Essai complet demandé au propriétaire.

### 21 octobre 2026 — Codex — volume de génération Groq
- Retour propriétaire : analyse réussie, création échouée. Journal serveur : HTTP 413 fournisseur. Documentation des limites gratuite : GPT OSS 120B 8K tokens/minute. Examiner une génération répartie plutôt que supprimer des cours ou livrer un sujet incomplet.
- Conclusion : la connexion / l’analyse ne suffisent pas à valider une épreuve complète sur l’offre gratuite ; le fournisseur refuse la création (413). Ne pas annoncer la fonctionnalité opérationnelle. Pas de suppression de cours, de basculement payant ni de sujet artificiel pour contourner la limite. Génération par étapes nécessiterait une conception dédiée (reprise et quotas), non livrée dans cette intégration.

### 21 octobre 2026 — Codex — retour Gemini
- Demande explicite : remettre Gemini. Priorité à la clé Gemini si présente, Groq conservé uniquement en absence de clé Gemini ; aucun basculement automatique sur erreur. Périmètre : sélection du fournisseur et test, fonction examen-blanc uniquement. Clés, base et modèles inchangés.
- Vérifications : 321 tests réussis (31 fichiers). Fonction v14 déployée avec JWT requis ; configuration réelle provider:gemini et métadonnées ready:true. Cette sonde ne prouve pas la disponibilité de generateContent ; création authentifiée à réessayer. PR #66, code ca8fbe8.

### 21 octobre 2026 — Codex — dossier documentaire et correction de copie
- Propriétaire confirme génération Gemini fonctionnelle. Demande : davantage de documents, questions sur documents et connaissances, dépôt fichier/photo avec note IA.
- Périmètre : créateur, PDF, traductions, fonction examen-blanc et tests. Dossiers 4/6/8/10 documents selon durée ; équilibre documentaire/connaissances vérifié pour nouveaux sujets, compatibilité des anciens maintenue.
- Correction Gemini multimodale PDF/JPEG/PNG/WebP, limites de volume/type des deux côtés, consentement avant envoi, aucune copie binaire en base ni localStorage. Note indicative calculée à partir des points validés par question ; copie illisible/inadéquate ne produit pas de note globale inventée. Authentification et quotas conservés ; aucune migration ni autre fonction partagée touchée. Skill Supabase appliqué.
- Périmètre complété : page Confidentialité, afin de décrire la correction Gemini et le stockage local du seul bilan, sans fichier. Aucun consentement payant / abonnement ajouté à ce service demandé.
- Livré par PR #67 : code 627ca1b, présentation 20acd71, fusion 00f711f. Fonction examen-blanc v15 ACTIVE avec JWT et vérification utilisateur conservés. Contrôles réels : provider gemini, métadonnées ready:true, appel grade visiteur refusé login_required. Aucune génération/correction réelle facturée pour les tests.
- 328 tests unitaires réussis (31 fichiers), 6 parcours ciblés de création/copie réussis avant la finition des boutons ; contrôle axe de la copie corrigée réussi, rendu mobile inspecté. Deux premières tentatives navigateur sans binaire Chromium ont échoué avant ouverture ; navigateur installé puis essais effectués sans accès extérieur. Une assertion de transcription répétée a été précisée à la première question, sans modifier les contrôles du résultat.
- Chaîne de publication main #39657504995 en cours : tests UTC/Paris et compilation passés ; parcours complets puis mise en ligne à confirmer. La qualité OCR réelle d’une copie manuscrite doit être vérifiée avec le propriétaire ; les essais automatisés utilisent des réponses simulées.
- Vérification finale après finition : 328 tests réussis, compilation actuelle et six parcours ciblés réussis, y compris axe sur la copie corrigée. Une relance locale utilisait encore le précédent dist avec des icônes dans les libellés ; recompilation puis six parcours réussis, sans changement ni assouplissement des assertions.
- Main #39657504995 entièrement réussi : 328 tests UTC, 328 Europe/Paris, compilation, 159 parcours navigateur. Publication compilée 093d9cb ; GitHub Pages en cours de construction au moment du premier contrôle public (ancienne version servie). Aucun contrôle supprimé et aucune base de données modifiée.
- Publication confirmée : GitHub Pages built sur 093d9cb, chaîne Pages #39658246214 réussie. Vérification publique HTTP : index-Bjmqk8vK.js charge BacBlanc-CKvt8WQ6.js, contenant le dépôt, l’accord Gemini et le bouton de correction. Première correction de copie manuscrite réelle à confirmer par l’élève ; aucun fichier personnel manipulé durant les tests.

### 21 octobre 2026 — Codex — choix des chapitres d’examen
- Demande : choisir les chapitres avec le prompt ou laisser faire l’IA. Périmètre créateur, sélection filtrable (niveau, matière, recherche), traductions et parcours. Mode automatique préservé ; mode manuel sans appel IA d’analyse, limites identiques (1 à 24 chapitres), confirmation du périmètre avant création. Aucun changement serveur ni base.
- Livré via PR #69 : code 75b33bf, test de filtre 5c5fffd, fusion 49ef166. 328 tests unitaires et compilation réussis ; six parcours existants puis les deux nouveaux parcours réussis après ciblage des listes par leur rôle combobox. La première tentative utilisait un sélecteur de label exact qui incluait les options ; aucun comportement d’interface ni contrôle du choix des chapitres n’a été assoupli.
- Parcours manuel : sélection Première + Terminale, aucun appel d’analyse, deux cours sélectionnés seulement envoyés ; recherche sans résultat, 24 maximum, effacement et retour automatique vérifiés. Contrôle axe du sélecteur sans violation, capture mobile inspectée. Chaînes de branche #39661715367 et #39661706252 réussies. Publication main #39674671350 en cours.
- Chaîne main #39674671350 entièrement réussie : 328 tests UTC, 328 Europe/Paris, compilation et 161 parcours navigateur réussis. Publication compilée fbaa39d, construction Pages lancée. README mis à jour pour le choix manuel et le dépôt/correction de copie déjà livré. Aucun changement serveur ou de base pour ce choix manuel.
- Publication publique confirmée : Pages built sur fbaa39d, chaîne Pages #39675453144 réussie ; fichier Bac blanc public contient les deux modes et la recherche des chapitres. Choix manuel terminé et en ligne ; aucune configuration Supabase à modifier.


### RAPPORTS-20261021-CODEX-01 — Codex — corrections des rapports Gmail
- Demande du propriétaire : analyser les rapports de Claude et corriger les problèmes signalés.
- Périmètre : contenu philosophie (art/justice), économie (thèmes 6/7), générateur de questions et variantes, tests de non-régression et empreintes ; scripts de rapport et tests si un diagnostic inconnu est présenté comme une panne.
- Branche : `fix/rapports-claude-pedagogie`. Lecture des PR ouvertes #41/#46 : référencement, sans chevauchement fonctionnel.
- Extension annoncée au propriétaire : scripts `app/scripts/**` du couloir Claude pour les états de contrôle. Aucune modification Supabase ou NAH.
- État : en cours ; comparer les alertes anciennes à main, sourcer les corrections pédagogiques, exécuter tests/compilation/parcours avant livraison. Les autorisations de la routine Claude ne peuvent être modifiées depuis ce dépôt.

- Bilan RAPPORTS-20261021-CODEX-01 : PR #71, corrections sourcées dans `docs/RELECTURE-RAPPORTS-CLAUDE.md`. Philosophie art/justice et économie 6/7 corrigées ; variantes, exclusion des synonymes dans les distracteurs/faux, contexte complet des trous et déduplication des variantes. Rapports : inconnu ≠ échec, dates valides, pas de verdict vert incomplet, diagnostic API et délai borné.
- Vérifications finales : 335 tests UTC et 335 Paris, compilation réussie, 161 parcours navigateur réussis, aucun contrôle retiré. Premier passage invalide pendant installation du navigateur/recompilation ; reprise complète stable réussie. Branche distante comparée aux fichiers testés sans écart applicatif.
- État : corrections terminées, validation GitHub puis fusion/publication suivies dans la PR. Aucune base ou fonction Supabase modifiée. Limite restante : rattachement/permissions de la routine claude.ai à vérifier dans Claude ; `.claude/settings.json` autorise déjà les commandes npm refusées dans l’ancien rapport.

- Validation GitHub : chaîne de branche #39682493784 réussie (code c39a8dd ; les commits suivants ne modifient que les deux documents de bilan/coordination). PR #71 prête à relire. Fusion tentée mais refusée par le contrôle automatique d’autorisation : l’accord explicite de fusion/publication n’a pas été reconnu dans la demande de correction. Aucun contournement ; aucune mise en ligne effectuée. Prochaine action : accord explicite du propriétaire pour fusionner #71 et publier, puis suivi de main/Pages.

- 22 octobre 2026 : le propriétaire autorise explicitement la fusion et la publication. PR #71 fusionnée par squash dans `2814dd48250f9a1f19bfe9ef03e91a2ae6ad2357`. Le blocage d’autorisation ci-dessus est levé. Les tests locaux (335 UTC/Paris et 161 parcours) et la CI de branche #39682493784 sont réussis ; les seuls changements après ce code validé concernent la documentation. Publication automatique sur main en cours ; état final et références de publication suivis dans la PR #71. Aucun changement Supabase/NAH.

### REVISION-20261022-CODEX-01 — Codex — refonte Réviser
- Demande : harmoniser Révision avec Cours et Bac blanc. Branche `feat/revision-et-variete`.
- Périmètre : Revise.jsx, CSS dédié, traductions du studio, parcours navigateur et README. Séance, carnet, flashcards, paquets et objectif hebdomadaire conservés.
- Base synchronisée sur origin/main 778b7dd ; corrections #71/#72 conservées. Le moteur et le contenu ne sont pas modifiés dans cette livraison. Ancien travail de variété des exercices conservé séparément dans le stash revision-travail-preserve.
- État : vérification de la nouvelle présentation, puis publication. Aucune modification Supabase/NAH.
- Validation locale sur la version 7f803c3 : 335 tests unitaires réussis, compilation réussie, cinq parcours ciblés réussis (studio, carnet, flashcards), contrôle axe sans violation aux largeurs 393/1280 en clair et sombre. Captures inspectées ; aucun débordement horizontal. PR #73 ; validation GitHub et publication suivies dans la PR.

### TEMPS-20261022-CODEX-01 — Codex — compteur et barres par thème
- Demande : corriger les durées et leur affichage. Branche fix/temps-par-theme. Périmètre : compteur ciblé dans store.jsx (couloir Claude, extension signalée au propriétaire), StatsCharts, séance guidée, carnet, tests. Aucun changement de synchronisation/base.
- Constat : visites de moins de 5 s abandonnées ; séance/carnet sans attribution au thème ; durées non validées dans les barres.
- Correctif : conservation des fractions de seconde, horloge monotone et intervalle borné après suspension ; attribution séance/carnet au thème ; barres avec durées valides, titres complets et temps < 1 min. Historique conservé, sans inventer un recalcul du passé.
- Validation locale : 335 tests existants réussis et trois nouveaux tests ciblés réussis ; compilation réussie ; parcours court passage/séance réussit. Première tentative navigateur invalidée par installation de l’horloge simulée après démarrage du compteur : installation avancée avant navigation, assertions conservées. Publication automatique soumise à la CI complète. PR #74.

### TEMPS-HISTORIQUE-20261022-CODEX-01 — Codex — anciennes durées corrompues
- Retour propriétaire et capture : anciennes valeurs de plusieurs milliards d’heures ; #74 ne réparait pas l’historique. Branche fix/anciens-compteurs-temps.
- Périmètre : validation/migration des compteurs, fusion de progression (extension du couloir Claude signalée), affichage, tests. Les valeurs impossibles sont archivées séparément, sans inventer leur durée réelle. Borne physique : temps écoulé depuis la création du site, premier commit cb91b38 du 6 juillet 2026. Empêcher leur retour depuis une ancienne sauvegarde. Aucun changement Supabase/NAH.
- Réalisé : nettoyage à la lecture et avant fusion, archive synchronisée `themeTimeInvalid` pour préserver les originaux ; durées impossibles exclues des barres, des nouveaux cumuls, des badges de temps et de l’instantané parent. Message explicatif dans les cinq langues. Les durées normales, XP et autres progrès sont conservés.
- Validation locale : 341 tests unitaires réussis, compilation réussie et deux parcours temps réussis, dont reproduction des valeurs de la capture, conservation de 1 h 48/5 min et rechargement. Tests de fusion dans les deux sens : une ancienne copie corrompue n’écrase pas un compteur réparé. PR #75 ; publication conditionnée aux contrôles automatiques complets.

### LANGUES-20261022-CODEX-01 — Codex — langues étudiées à l’inscription
- Demande : proposer arabe, anglais, italien et espagnol à l’inscription. Branche feat/langues-inscription.
- Périmètre : composant de choix réutilisé à l’inscription/essai et dans les réglages ; progression synchronisée `studyLanguages` ; affichage des cours de langues choisis. Extension signalée : Welcome/Profile et champ ciblé store/progression du couloir Claude. Aucune PR concurrente sur ce périmètre (#41/#46 référencement uniquement).
- Le choix est multiple, distinct de la langue d’interface ; sans choix, ancien affichage conservé. Cours actuellement présents : anglais et espagnol. Arabe/italien sélectionnables, annoncés à venir ; aucun cours inventé. Aucune migration, aucun changement Auth/RLS ni donnée NAH.
- Réalisé : sélecteur à l’étape études de l’inscription, dans l’essai et les réglages ; champ studyLanguages sauvegardé dans le JSON de progression existant et fusionné par date ; bibliothèque Langues et paquet de flashcards limités à la sélection. Arabe/italien annoncés à venir. Aucun changement des langues de l’interface ni des cours.
- Validation locale : 345 tests unitaires, compilation et 14 parcours ciblés réussis. Recompilation finale après finition de l’identifiant du paquet, puis les deux nouveaux parcours réussis ; captures clair/sombre inspectées et axe sans violation sur Mon espace. Premier test a détecté qu’un tableau vide par défaut masquait le choix d’un autre compte : valeur initiale non configurée corrigée en null, test conservé, suite complète réussie. Vérifiés : inscription simulée et envoi du choix, réglages, rechargement, filtrage et absence de fuite entre comptes. PR #76 ; publication soumise à la CI complète.
- Main #39766913351 : 345 tests UTC/Paris et compilation réussis ; 167 parcours réussis, un échec axe pendant l’inversion des couleurs de l’onglet Réglages (transition de thème). Publication bloquée, aucune nouvelle version compilée livrée. Suite fix/contraste-reglages-langues : supprimer uniquement la transition des couleurs de ces deux boutons, conserver l’animation de mouvement et tous les contrôles.
- Suite #77 : boutons Mes progrès/Réglages limités à une transition de mouvement, sans interpolation des couleurs. 345 tests unitaires, compilation et deux parcours Langues réussis, avec les assertions axe immédiates inchangées. Aucune règle d’accessibilité désactivée. Publication complète à suivre sur main.

### RETOURS-20261022-CODEX-01 — Codex — retour pédagogique maths
- Demande : lire les réponses de prospection et corriger les erreurs signalées. Branche fix/retour-prof-maths.
- Périmètre : cours probabilités math-c6, test de non-régression et empreinte ciblée, README. Retirer la mise en gras du libellé générique conditions pour interroger la propriété mathématique plutôt que le mot de liaison. Aucun changement Supabase.
- État : annoncé avant modification ; suggestions d’enrichissement distinctes du défaut. Aucun courriel ni coordonnée personnelle publié dans le dépôt.
- Réalisé : libellé générique retiré de la mise en gras ; le trou porte désormais sur deux issues. Contexte indépendant/identique et probabilité constante conservé. Empreinte relue : seul math-c6 change. Test protège le cas exact ; pas de tolérance générale ajoutée sans connaître la réponse saisie.
- Validation locale : 346 tests unitaires réussis, compilation réussie, huit parcours exercices réussis. Code 4649f28, PR #78. Enrichissement des probabilités/automatismes : suggestions recensées, hors correction de ce défaut précis. CI complète et publication automatiques à suivre ; aucune modification Supabase.

### FORMULES-20261022-CODEX-02 — Codex — catalogue complet de calcul
- Demande : enrichir largement l’atelier avec les formules des cours de Première et Terminale, même peu utilisées. Branche feat/atelier-formules-complet.
- Périmètre : catalogue JSON, générateur numérique, liens de cours explicites, présentation/filtrage du catalogue, tests et README. Inventaire du formulaire et des cours ; distinguer calculs et moyens mnémotechniques non numériques. Aucun changement Supabase ni cours pédagogique.
- État : annoncé avant code.
- Extension annoncée : traductions des nouveaux filtres dans app/src/localisation/public.*.json (clés ciblées uniquement). 169 entrées numériques et inventaire dans docs/ATELIER-FORMULES.md ; les références sans calcul (mnémotechniques/SQL) restent des références.
- Réalisé : 40 → 169 formules, références de cours explicites sans heuristique sur le numéro, filtres programme/matière/domaine, recherche et sélection en lot. Génération sqrt/binomiale et queue de loi, précision de probabilités 4 décimales, reprise jusqu’à 5 exercices par formule. Les 40 identifiants existants sont conservés.
- Vérifications : 348 tests unitaires réussis, compilation finale réussie, 13 tests ciblés de génération/reprise puis sept tests avec contrôle de couverture du formulaire réussis ; trois parcours navigateur réussis (ancienne séance, Première, filtres et reprise 845 exercices). Empreintes pédagogiques inchangées. Aucun contrôle retiré ; assertion Première actualisée car la probabilité conditionnelle est bien présente dans le cours de Première.
- Code 00fccbd, PR #79 ; intégration et publication automatique suivies dans la PR. Aucun changement de base ou fonction Supabase.

### REVISION-20261022-CODEX-03 — Codex — trois parcours par matière
- Demande : suivre le fil par matière/chapitre, erreurs filtrées, QCM des acquis mélangés ; deux sélecteurs et un lancement direct. Branche feat/revision-trois-parcours.
- Périmètre : Revise et composant de parcours, moteur dédié, lecture par matière, GameHost et tests/traductions. Extension annoncée : store/progression (couloir Claude), collection datée reussites dans la progression JSON existante, sans migration ni changement Supabase.
- État : annoncé avant code ; conserver présentation et bibliothèque de paquets.
- Réalisé en cours : sélecteur de chapitre avec sections réelles groupées par thème ; chemins directs sans choix de mode supplémentaire ; collection datée reussites (2 000 dernières), reprise locale distincte par matière ; résultats du QCM mélangé attribués à chaque thème. Extension traductions public.*.json annoncée par la mise à jour utilisateur.
- Validation : 356 tests unitaires réussis, compilation réussie et 15 parcours ciblés réussis ; après finitions de reprise/efficacité/isolation, 32 tests ciblés et quatre parcours des trois méthodes réussis. Axe du sélecteur sans violation ; clair/sombre 393/1280 sans débordement, capture du choix mobile inspectée. Premier passage : 14/15, sélecteur du test ne tenant pas compte de la lettre devant la réponse QCM ; sélecteur corrigé, assertions de résultat/sauvegarde conservées et renforcées.
- Code 4b18cf2, PR #80. Calculs réussis capturés et convertis en QCM avec figures ; acquis toutes matières ou matière seule ; points répartis par thème, sans déclarer des leçons non étudiées comme travaillées. Aucune migration Supabase. Mise en ligne soumise à la chaîne complète de main ; résultat suivi dans la PR.

### LANGUES-20261022-CODEX-04 — Codex — cours arabe et italien
- Demande : terminer les langues encore absentes et créer leurs cours. Branche feat/cours-arabe-italien.
- Périmètre : contenu langues (nouveaux thèmes lng-ar et lng-it), rattachements explicites des exercices, nom de matière, tests, empreintes ciblées, documentation et traductions ciblées. Conservation intégrale des cours anglais/espagnol. Aucun changement Supabase ni sauvegarde.
- Annoncé avant code ; vérification du programme applicable et distinction arabe standard/dialectes. Les nouveaux cours seront accessibles par les choix de langues existants et les parcours de révision.

- Extension signalée au propriétaire : app/scripts/plugin-contenu.mjs, ajout du seul indicateur sectionOnly dans l’index léger. QCM dédiés autorisés uniquement avec cet indicateur ET un rattachement valide, sans modifier le placement des anciens QCM de synthèse.
- Relecture : mise à jour du repère commun p1-lng-axes, qui annonçait encore huit axes de l’ancien programme. Identifiant conservé ; cours et questions alignés sur les six axes par langue applicables en 2026, sans imposer six axes en STMG. Cours de grammaire anglais/espagnol inchangés.
- Réalisé : 16 thèmes supplémentaires, 64 fiches affichées (dont des rappels partagés entre niveaux), 156 questions rédigées, tableaux de notions et exercices générés strictement locaux. Arabe standard explicite, italien, textes originaux identifiés, applications STMG/ETLV et axes propres aux niveaux. Filtrage des cours et des trois parcours par langues, y compris p1-langues.
- Relecture de sources et limites dans docs/COURS-LANGUES.md. Les productions ouvertes ne sont pas annoncées comme corrigées automatiquement ; pas d’enregistrement natif ajouté. Validation initiale : 363 tests unitaires réussis, puis actualisation sourcée de la fiche commune obsolète et complément Maghreb ; vérifications finales en cours. Les tests ciblés ont détecté le QCM non placé, corrigé par sectionOnly et rattachement explicite ; assertions conservées.
- Validation après intégration : 363 tests unitaires et huit parcours navigateur réussis ; compilation réussie, captures mobiles arabe/italien clair/sombre inspectées. Le premier parcours a été interrompu car le test cherchait « Suivant » au lieu du libellé réel « Question suivante » ; sélecteur corrigé, assertions de sauvegarde à 100 % et de réussites conservées, huit parcours ensuite réussis.
- Finition : vocabulaire propre à chacun des 24 axes culturels ; les tableaux ne répètent plus les deux mêmes notions de méthode. Nouvelle vérification finale de cette finition en cours, sans changement des parcours ou des langues déjà livrées. PR #81.
- Finition relue : 363 tests unitaires réussis à nouveau ; empreintes actualisées uniquement pour le lexique des nouveaux axes et les paquets Langues. Aucun autre contenu pédagogique modifié. Publication et suite complète suivies dans la PR #81.

### EXERCICES-20261022-CODEX-05 — Codex — répétitions QCM et trous
- Retour propriétaire : exercices de chapitre identiques. Branche fix/variete-questions-chapitre.
- Périmètre annoncé : génération strictement par section, sélection des questions à chaque partie/rejouer, QCM/Trou/GameHost, tests et empreintes relues, compte des chapitres et README. Pas de modification des cours ni de Supabase.
- Diagnostic initial : le même lot de trous est réutilisé dans trois formats ; seul le premier terme en gras de chaque phrase est considéré ; Rejouer mélange le même lot sans nouveau tirage.
- Réalisé : banques complètes et tirages courts avec historique par compte/exercice dans l’onglet ; variantes de mots masqués, une seule variante de phrase par partie ; phrases distinctes entre trous/saisie/QCM. Répartition des notions entre QCM direct/inverse ; suppression du quiz qui recopiait ces QCM.
- Extension nécessaire : revisionPaths, pour conserver les réussites réellement jouées sans déduire toute une banque d’un score 100 %. Les anciennes réponses restent consultables et les synonymes relus sont préservés. Pas de modification de store, du schéma ou de Supabase.
- Tests pédagogiques : contrôle des phrases à trous étendu à leurs trois formats, avec mêmes exigences de contexte/alias et propriété de Bernoulli. Test navigateur du quiz doublon remplacé par une vérification de son absence et de l’ouverture du QCM du chapitre ; contrôle des neuf cartes réelles au lieu du seuil artificiel de dix.
- Validation finale locale : 374 tests unitaires réussis, compilation réussie et 17 parcours navigateur réussis, dont deux comparaisons des questions réellement affichées avant/après Rejouer (QCM et trous), révisions, anciens exercices de langues et accessibilité clair/sombre. Empreintes relues : seules celles des exercices assemblés changent ; aucun fichier de cours modifié. Le chargement de l’empreinte avait dépassé sa limite lors d’exécutions concurrentes : relancé seul, sans modifier de délai ni supprimer de contrôle, puis suite complète réussie.
- Confirmation du propriétaire : le défaut concerne les deux cas (entre exercices et au lancement suivant). Les deux sont couverts par les tests. Source et publication suivies dans la PR #82.

### NOTES-20261023-CODEX-06 — notes et révisions ciblées
- Demande : questions manquées gratuites ; bilan et exercices Premium ; lecture sujet/copie Ultimate.
- Branche feat/notes-revisions-personnalisees. Périmètre : MesNotes, notesClasse, composant dédié, contrats IA et fonction examen-blanc, tests et README. Extension du couloir Claude annoncée au propriétaire ; aucune migration ni donnée NAH.
- Accès payants contrôlés côté serveur ; aucune offre active détectée à ce stade. Photos transmises uniquement sur action explicite, jamais stockées dans la progression.
- État : en cours, annonce avant code.
- Réalisation : questions manquées (6 000 caractères) et bilan/exercices enregistrés avec la note ; mise à jour sans duplication et fusion par date. Analyse Gemini multimodale réutilisée via action study, validation et droit serveur Premium/Ultimate daté ; aucune activation de compte. Documentation et traductions ciblées ajoutées. Les offres restent à ouvrir commercialement.
- Vérifications en cours : contrats, accès serveur, sauvegarde/fusion et parcours notes. Aucune modification de schéma, de Storage ou de NAH.
- Validation finale : 381 tests unitaires réussis, compilation réussie, deux parcours navigateur réussis (saisie/rechargement des questions manquées ; bilan simulé, corrigé masqué puis révélé, sauvegarde/reprise). Les premiers passages ont détecté deux libellés non traduits ; dictionnaires corrigés, aucun contrôle retiré. Fonction examen-blanc v16 déployée avec JWT, validation des fichiers et droits serveur. Aucun compte réel activé ni fichier personnel envoyé pour les tests.
- Compléments : 16 contrôles contrats/traductions réussis, dix parcours notes/examens réussis après retrait des fichiers. Réponse publique réelle : service prêt (200) et analyse anonyme refusée (401). Finition : nouvelle question = champ de réponse neuf, pour éviter de conserver la réponse d’un exercice précédent.
- La dernière compilation (service worker 4e34a44318) et les deux parcours notes ont réussi après la finition des champs de réponse. Référence de réalisation : PR #83 ; droits payants à connecter au futur lancement des offres, sans activation d’abonnement ni facturation dans ce chantier.
- Prise de photo directe ajoutée pour le sujet et la copie (caméra arrière sur mobile), avec ajout de plusieurs photos dans la limite du dépôt. Nouvelle suite complète : 381 tests réussis ; compilation 4cfe851207 réussie. Derniers parcours notes en cours, puis fusion/publication automatique de #83.
- Dernière reprise caméra : deux parcours réussis (17,3 s), y compris les champs caméra et le rechargement du bilan. Réalisation terminée et vérifiée localement, publication automatique à suivre sur main. Fonction serveur v16 active ; aucune activation d’abonnement utilisateur. Commits applicatifs 3d88f93, 814ee41 et 1eb8778 ; PR #83.

### TUTEUR-20261023-CODEX-07 — compréhension des cours
- Demande : chatbot qui reformule jusqu’à compréhension, même après 50 échanges ; Ultimate selon le choix antérieur du propriétaire.
- Branche feat/tuteur-comprehension-cours. Périmètre : Chapter, composant tuteur, contrat et action tutor dans examen-blanc (extension du couloir Claude annoncée), traductions, tests et README. Aucun changement SQL/NAH/abonnement réel.
- Pas de plafond total de reformulations ; historique visible conservé pendant la visite, contexte réseau borné pour les coûts et protection horaire distincte de la génération d’examens. Cours du chapitre uniquement. État : réservé avant code.
- 383 tests unitaires réussis, dont 55 réponses autorisées côté serveur et 55 tours avec contexte borné. Première vérification navigateur : discussion et refus Ultimate fonctionnels ; axe détecte que l’historique défilant doit recevoir le focus clavier. Correctif tabIndex/focus visible, sans désactiver de règle ; reprise des quatre parcours.
- Réalisation terminée : bouton « Je n’ai pas compris » sous le lecteur de chaque chapitre ; cinq suggestions et saisie libre, historique visible sans plafond de tours, contexte limité aux 19 derniers messages, clé compte/chapitre et annulation des demandes à la sortie. Réponses privées non enregistrées dans la progression, ni utilisées pour attribuer des XP/notes.
- Dernière validation : 383 tests unitaires réussis, compilation 0b7128ed08 réussie, quatre parcours navigateur réussis (chat, contexte tronqué, changement de chapitre, contrôle axe, refus Ultimate et conservation des notes). Les règles axe sont inchangées.
- Fonction examen-blanc v17 déployée, accès Ultimate vérifié côté serveur, protection horaire distincte ; GET réel 200 ready et POST anonyme 401. Aucun abonnement activé, aucune migration, donnée NAH ou fichier personnel utilisé en test. PR #84 ; publication automatique à suivre après fusion. #83 : chaîne complète main réussie, compilation 30d975b, Pages en cours au dernier contrôle.

### MOBILE-20261023-CODEX-08 — ergonomie téléphone
- Demande : croix trop haute dans le lecteur agrandi et refonte de l’espace mobile.
- Périmètre : Course, Layout (fichier commun annoncé), MobileMenu si nécessaire, CSS mobile dédié/import, styles des pages principales, tests mobiles et README. Branche feat/mobile-confort-navigation. Aucun cours, compte ou Supabase modifié.
- Objectifs : fermeture du lecteur accessible en bas avec zones sûres, hauteur dynamique, navigation stable, cibles tactiles, formulaires sans zoom forcé, grilles et espacements adaptés aux petits écrans et au paysage. Design vert/crème/doré conservé.
- État : réservé avant code ; PR #41/#46 ouvertes sur le référencement uniquement, pas de conflit de périmètre identifié.
- Première vérification : fermeture accessible aux trois dimensions et pagination conservée. Axe détecte l’absence de focus sur la zone de lecture défilante des petits écrans : zone rendue accessible. La navigation masquée sur simple focus masquait aussi les pages avec recherche autofocus : remplacé par une détection de la réduction effective du viewport par le clavier, avec retour à l’orientation normale. Aucun contrôle retiré.
- Extension de périmètre : BandeauCookies, ajustement mobile du bandeau informatif afin qu’il ne recouvre pas la barre de navigation ; son bouton garde une cible tactile suffisante et le bandeau s’efface temporairement pendant la saisie au clavier. Aucun texte ou comportement de consentement modifié.
- Validation intermédiaire complète : 383 tests unitaires, compilation, puis 17 parcours navigateur réussis (accessibilité globale clair/sombre, fenêtres/jeux, clavier, dix pages en deux thèmes, trois tailles de lecteur, ordinateur et impression TVA sur deux pages maximum). Captures lecteur/menu et pages accueil/révision/bac blanc inspectées.
- Finitions en vérification finale : conserver la référence de hauteur lors du passage entre champs avec clavier Android ouvert ; ne pas appliquer la taille du logo au compteur de concentration ; respecter les zones sûres physiques en interface RTL. Les contrôles restent tous présents.
- Dernière validation applicative : 383 tests unitaires réussis, compilation a639f66102 réussie, dix parcours ciblés réussis après finitions (clavier Android simulé lors du passage entre champs, navigation non recouverte, menu, ordinateur, impression). Captures du lecteur et du menu vérifiées. Chemins de capture placés dans les artefacts Playwright pour être portables sur GitHub Actions.
- Réalisation terminée : CSS mobile dédié, commandes de fermeture en bas, menus/bandeau accessibles, champs et cibles tactiles adaptés, prise en compte des barres système et du clavier. Branche/PR #85 ; validation GitHub et publication automatique à suivre. Aucun changement de cours, données utilisateur ou Supabase.

### CONTROLE-20261023-CODEX-09 — questions rédigées et accès IA
- Demandes : outils IA accessibles pendant le développement, toutes les options prévues dans la future offre Ultimate ; nouvelle catégorie Questions type de contrôle par chapitre, rédaction et correction sur 5 fondée sur ses notions clés.
- Branche feat/questions-controle-acces-ouvert. Périmètre : Chapter, composants contrôle/tuteur/notes, contrats et handler examen-blanc (couloir Claude annoncé), traductions, tests, README. Aucune migration, activation d’abonnement, donnée utilisateur ou NAH.
- Barème explicite de cinq critères ancrés dans le seul cours ; points recomptés par le serveur, note indicative sans attribution d’XP. Connexion et protections contre les abus conservées. Réservation avant code.
- Réalisé : accès sans abonnement pour study/tutor (Auth non anonyme conservée), mention future Ultimate ; carte de rédaction et raccourci sous le cours, barème 5 × 1, citations validées, somme côté serveur, reprise de réponse et nouvelle question. Réponses temporaires, aucune sauvegarde/XP annoncée. PR #86.
- Première passe de tests : une traduction de la boutique manquait après modification du texte ; ajoutée aux quatre dictionnaires, sans supprimer de contrôle. Validation finale en cours.
- Compilation 77f9aa6b16 réussie ; six parcours navigateur réussis (rédaction/correction/reprise, erreur sans perte de réponse, isolation du chapitre, tuteur et notes). Contrôle axe du nouveau bloc réussi. Fonction examen-blanc v18 active avec JWT ; GET public 200 ready et POST anonyme 401. Aucune copie personnelle ni abonnement réel utilisé en test. Suite unitaire finale en cours après ajout de la traduction de boutique.
- Confirmation séparée de #85 : chaîne main 39877456292 et Pages 39878124974 réussies, compilation adbedb2 ; entrée JavaScript publique identique à Git et styles de fermeture lecteur/menu présents.
- Validation finale : 385 tests unitaires réussis (41 fichiers), compilation 77f9aa6b16 réussie, six parcours navigateur réussis et git diff --check propre. Les tests des anciennes restrictions payantes ont été adaptés à l’ouverture expressément demandée ; les contrôles d’authentification, formats, contexte et erreurs restent présents. Aucun contenu de cours ni empreinte modifié. Réalisation da45dc3, intégration de la compilation précédente par merge 22e9574 ; publication automatique de #86 à suivre.

### CONTROLE-20261023-CODEX-10 — correction qui reste en attente
- Retour : création des questions correcte, correction sans réponse visible.
- Branche fix/correction-controle-attente. Périmètre : ChapterControl, attente réseau bornée incluant Auth et lecture de réponse, tests et handler examen-blanc si diagnostic nécessaire (couloir Claude annoncé). Pas de migration ni donnée personnelle.
- Réservation avant code ; journaux consultés uniquement pour catégories techniques.
- Diagnostic : journal technique réel exam_request_failure / timeout, le 23 octobre à 11 h 02 (Paris). L’ancien timer n’annulait que fetch ; une attente Auth non annulable pouvait garder busy actif. Correction de l’attente globale via Promise.race, bouton Annuler, saisie conservée. Correction Gemini concise, raisonnement LOW documenté, plafond 3 500 jetons et délai fournisseur 60 s ; création et autres actions préservées. Tests en cours.
- Retour du propriétaire après v19 : erreur générique encore présente. Les journaux disponibles ne contiennent pas encore cette nouvelle tentative (pas d’invocation authentifiée v19 visible à ce contrôle). Ajout de diagnostics sans contenu ni identité pour distinguer requête invalide, JSON invalide et contrat invalide. Schéma de sortie Gemini imposé à la seule correction : cinq entrées, index 0–4 et valeurs numériques. Validation finale du barème inchangée ; aucun résultat factice ni assouplissement des points.
- Vérifications applicatives : compilation 2fdd20f7bb et trois parcours navigateur réussis, incluant un fournisseur qui ne répond jamais, annulation, expiration des 75 s, conservation de la saisie et nouvelle tentative réussie. Huit tests ciblés serveur/attente réussis. Fonction v20 active avec schéma de sortie de correction et diagnostics contrôlés ; Auth/JWT préservés. Suite complète finale en cours, sans modification de cours ni empreinte.
- Limite de validation : réponses IA simulées dans les tests ; le retour réel du propriétaire après v19 reste en échec, donc la résolution réelle de sa correction n’est pas encore confirmée. Ne pas annoncer une réussite de cette tentative. Il faudra une nouvelle tentative sur la version publiée et lire son code technique si nécessaire.
- Validation finale du code : 390 tests unitaires réussis (42 fichiers), compilation et trois parcours navigateur réussis ; contrôle git diff --check propre. Nouveau schéma et diagnostics vérifiés dans la suite complète et les huit tests ciblés. Réalisation 875785a / PR #87 ; publication de l’interface à suivre. Retour réel du propriétaire non confirmé comme résolu, à vérifier après mise à jour.

### REVISER-20261023-CODEX-11 — simplifier la page Réviser
- Demande : retirer les trois indicateurs À revoir aujourd’hui / À renforcer / Bien acquis, supprimer le bloc Carnet d’erreurs et garder uniquement les flashcards dans Les bons outils à portée de main.
- Branche fix/reviser-epure. Périmètre : Revise, styles si nécessaire, adaptation des parcours existants et README. Préserver les trois parcours par matière, les flashcards et les données de progression/erreurs ; aucune suppression de données ou modification Supabase.
- Réservation avant code. Correction #87 confirmée ensuite par le propriétaire (« parfait »), après sa nouvelle tentative sur la version publique.
- Réalisé : suppression du trio d’indicateurs, du carnet autonome, de la grille de matières et de l’objectif hebdomadaire de la bibliothèque ; seuls les flashcards et leurs actions restent dans les outils. Les trois méthodes sont conservées ; l’action du parcours erreurs est renommée Retravailler mes erreurs dans les cinq langues, sans carnet ni perte de données.
- Tests adaptés aux nouveaux chemins (pas supprimés) : anciennes questions toujours retravaillables par matière, lien Pourquoi vers le cours et espacement effectif à trois jours vérifiés ; flashcards/import, filtres matière/chapitre, acquis et reprise conservés. Assertions sur l’absence du carnet et des indicateurs, bibliothèque limitée aux flashcards.
- Validation : 390 tests unitaires réussis (42 fichiers), compilation f050aed006 réussie et huit parcours navigateur réussis, dont accessibilité et affichage 393/1280 px clair/sombre. Capture mobile inspectée, git diff --check propre. Aucun cours, empreinte, stockage ou Supabase modifié. PR #88 ; publication automatique à suivre.

### ACCUEIL-20261023-CODEX-12 — donner envie de réviser
- Demande : accueil sans doublon des matières de Cours ; reprise du dernier cours, séance, progrès/objectifs, accès Voir tous les cours et présentation très soignée.
- Branche feat/accueil-envie-reviser. Périmètre : Home et CSS dédié, traductions, parcours existants et README. Style vert/crème/doré et cartes de progression/communauté conservés. Accueil professeur et données inchangés ; aucune modification Supabase.
- Réservation avant code. Priorité mobile, actions immédiatement identifiables, reprise au repère réellement enregistré, accueil débutant explicite.
- Réalisé : grand accueil éditorial personnalisé, illustration de fiches en CSS, carte de reprise/commencement, séance et accès à tous les cours. Suppression de la grille de matières. Habitudes/objectifs, progression et communauté hiérarchisés ; outils conseillés en fin de page. Traductions dans les quatre langues et maintien de l’accueil professeur.
- Première vérification : 390 tests unitaires et compilation réussis ; reprise exacte à la fiche et six parcours de séance réussis. Quatre tests accueil ont rencontré des sélecteurs devenus ambigus (deux liens Programme et deux kicker), corrigés en ciblant la fonction vérifiée sans retirer les assertions. Ajustement pour écrans 320 × 568 : séance accessible dès le premier écran. Vérification finale en cours.
- Demande ajoutée pendant le chantier : Google renvoie vers une 404 NAH après sélection du compte. Code Auth lu : redirect_to correspond à l’origine et au chemin de RévizSTMG. Aucune fonction disponible dans le connecteur pour modifier Auth URL Configuration et aucun identifiant Management configuré localement. Le propriétaire est dirigé vers Supabase Authentication / URL Configuration pour ajouter l’URL exacte https://revizstmg.github.io/ aux Redirect URLs. Aucune modification de configuration ou de données effectuée ; retour du propriétaire attendu. Le jeton visible dans la capture n’a été ni copié ni utilisé.
- Validation finale : 390 tests unitaires réussis (42 fichiers), compilation et 11 parcours navigateur réussis, dont 320 × 568, reprise exacte, accueil professeur et arabe sombre avec bannière claire personnalisée. Contrôles axe conservés et réussis ; captures ordinateur et petit téléphone inspectées. PR #89, publication automatique à suivre. Aucun cours, donnée, empreinte ou réglage Supabase modifié.

### OAUTH-20261023-CODEX-13 — retour Google vers l’accueil
- Demande : supprimer la 404 affichée après connexion Google et ouvrir l’accueil.
- Périmètre : Welcome (fichier partagé annoncé), parcours OAuth et documentation. Branche fix/retour-google-accueil. Aucune modification Supabase, données ou NAH.
- Diagnostic : consumeOAuthRedirect nettoie le fragment par replaceState, sans notifier HashRouter ; le chemin OAuth reste en mémoire et finish ne redirige que depuis /. Navigation explicite vers /accueil après consommation prévue ; vrais liens inexistants conservés en 404.
- Correction : Welcome navigue explicitement vers /accueil après consommation du retour OAuth, avant restauration du profil ou finalisation du nouveau compte. Tests de connexion existante, inscription, conservation de session et rechargement, et vraie 404 ; tous les appels Supabase sont simulés. PR #90. Le propriétaire confirme par ailleurs que l’URL autorisée avec barre finale résout le retour vers NAH.
- Publication précédente #89 : chaîne principale réussie, compilation 07756ec et Pages 39936522255 réussie ; vérification publique séparée avant annonce finale.
- Validation finale : 390 tests unitaires, compilation et trois parcours OAuth/404 réussis. Le nouveau compte garde la complétion du profil (email Google conservé) et, sans filière, l’écran de choix après rechargement ; le compte configuré arrive et reste sur l’accueil. Un premier sélecteur de test cherchait l’email sans son préfixe ✓ ; corrigé sans retirer la vérification. Aucun appel à la base réelle. Accueil #89 vérifié publiquement : entrée assets/index-C3jTr2-8.js identique à Git.

### LANGUES-20261023-CODEX-14 — guides pratiques PDF et ressources
- Demande : remplacer tous les cours de langues par des PDF complets pour apprendre à parler, vidéos et conseils.
- Périmètre : nouvel espace Langues/ressources et guides originaux anglais, espagnol, italien, arabe ; routes App (partagé annoncé), catalogue Cours, subjectsForTrack et tests. Anciennes routes redirigées ; anciens contenus conservés en archive technique pour ne pas détruire les historiques, retirés du catalogue et des parcours proposés. Aucune base ni donnée personnelle modifiée.
- Branche feat/guides-langues ; réservation avant code. Liens vers éditeurs reconnus, guides téléchargeables avec sources et limites (arabe standard/dialectes). Design vert/crème/doré, mobile et choix de langue direct.
- Extension annoncée : recherche globale (data/index.js) pour ne plus proposer les anciens chapitres de langues ; le lien vers la matière reste. Les jeux archivés gardent leur intégrité technique, mais les parcours et routes actuels utilisent les guides.
- Réalisé : atelier en quatre langues (choix direct, langue étudiée présélectionnée), PDF originaux de 18 fiches chacun, vidéos/liens, routine et conseils. Routes anciennes renvoyées à l’atelier ; offre langues sans chapitres dans subjectsForTrack et recherche sans anciennes fiches. Archives et résultats préservés. Guides A4 de 11–12 pages et arabe connecté vérifiés visuellement ; source et générateur local versionnés.
- Première validation : dix parcours réussis, deux contrôles axe ont révélé un contraste insuffisant des boutons non sélectionnés en sombre ; couleur corrigée sans retirer le contrôle. La traduction du nouveau libellé catalogue a été ajoutée aux quatre dictionnaires. Deux ressources externes en 404/maintenance remplacées ; YouTube inaccessible au réseau de test remplacé par le site BBC Learning English accessible.
- Validation finale : 396 tests unitaires réussis (43 fichiers), compilation 6aea7dcba9 et 12 parcours ciblés réussis. Derniers PDF A4 et noms des langues traduits recompilés : deux parcours guides supplémentaires réussis et 15 tests ciblés guides/traductions réussis. Vérifications axe clair/sombre, fichiers PDF réellement servis, téléchargement, anciennes routes, choix d’inscription conservé, absence d’anciens cours dans Réviser, et captures mobile/ordinateur inspectées. Aucun contrôle supprimé ; anciens tests de cours adaptés au remplacement expressément demandé. PR #91, publication automatique à suivre.

### LANGUES-20261023-CODEX-15 — finaliser la publication des guides
- Suite #91 : première installation Ubuntu très lente, relance réussie. Contrôles complets : 187 parcours réussis, trois réussis à la reprise ; trois échecs bloquent la publication, dont deux anciens parcours dynamiques qui attendent les cours supprimés et un contraste du bouton PDF influencé par les styles globaux/transition.
- Périmètre : spécificité/transition du bouton PDF dans Languages.css et adaptation du parcours dynamique themes.spec.js aux ressources pour toutes les anciennes routes de langues. Contrôles axe conservés et attente de fin des animations avant mesure dans le parcours Langues. Branche fix/validation-guides-langues, aucun contenu ni Supabase modifié.
- Validation de la finalisation : compilation et quatre parcours réussis, couvrant les 29 anciens thèmes des deux niveaux, leurs 58 adresses thème/fiche, quatre PDF servis et axe clair/sombre. Quinze tests unitaires guides/traductions réussis. Spécificité du bouton PDF renforcée et transition de couleur supprimée ; aucune règle axe désactivée. Les deux anciens parcours dynamiques conservent toutes leurs adresses vérifiées avec le nouveau comportement. PR #92.

### CI-20261023-CODEX-16 — téléchargement Ubuntu de publication
- Publication des guides : le miroir azure.archive.ubuntu.com télécharge très lentement les dépendances Playwright (confirmé dans les journaux du run 39940928830). Une nouvelle machine permettait l’installation, mais le run 39943002603 rencontre de nouveau la même lenteur.
- Périmètre annoncé : .github/workflows/deploy.yml, remplacement du seul miroir Azure Ubuntu par archive.ubuntu.com avant l’installation existante. Même version Ubuntu/Playwright, mêmes tests, compilation et publication ; aucun contrôle retiré ni donnée/secret modifié. Branche fix/miroir-ubuntu-publication.
- Vérification : YAML analysé, shell bash -n valide, remplacement testé sur une source fictive ; dépôt security.ubuntu.com préservé. Comparaison structurée avec HEAD : seule la commande d’installation du navigateur change, toutes les autres étapes sont identiques. Validation réelle par la chaîne GitHub complète à suivre, sans tests locaux répétés pour ce seul changement de workflow.

### CI-20261023-CODEX-17 — liste réelle des miroirs APT
- Journaux de la tentative 1 du run 39943852884 récupérés par l’archive API : APT utilise file:/etc/apt/apt-mirrors.txt, qui contient encore Azure. La correction #93 ne couvrait que sources.list et *.sources/*.list ; elle était donc insuffisante sur cette image.
- Périmètre annoncé : inclure uniquement /etc/apt/apt-mirrors.txt dans le remplacement déjà prévu ; tests, paquets et versions identiques, security.ubuntu.com préservé. Branche fix/liste-miroirs-apt, workflow et journal uniquement.
- Vérifié sur une arborescence APT temporaire reproduisant mirror+file et apt-mirrors.txt : script réel exécuté, miroir standard substitué, source sécurité conservée. YAML et shell valides ; comparaison structurée confirme que seule cette étape change. Validation GitHub complète à suivre.

### LANGUES-20261023-CODEX-18 — vrais manuels PDF, exercices corrigés et vidéos
- Retour : guides trop peu remplis. Demande de vrais cours détaillés, nombreux mini-exercices avec correction et beaucoup de vidéos.
- Périmètre : sources des quatre guides dans app/resources/langues, générateur PDF, présentation Languages et tests associés. Exploiter les cours existants vérifiés en les organisant en leçons, enrichir les explications et les activités ; corrigés séparés avec justification, liens vidéo réels ou recherches explicitement nommées, jamais de faux identifiant vidéo. Pages plus denses et navigation cliquable.
- Branche feat/manuels-langues-complets, réservation avant code. Aucune modification de base, compte ou ancien historique. Publication #91–94 confirmée : 56c1615, Pages 39987074093, quatre PDF publics vérifiés, 193 parcours réussis.
- Réalisé : manuels de 50 pages anglais / 52 espagnol / 46 italien / 46 arabe, avec respectivement 24/25/26/26 leçons, 110/122/86/86 mini-exercices et 50/32/48/46 liens directs vers des pages avec lecteur vidéo (176 au total). Leçons détaillées issues du contenu RévizSTMG, exemples et vocabulaire, exercices complémentaires originaux, documents joints quand nécessaires, corrigés expliqués distincts, productions modèles non présentées comme uniques.
- Corrections éditoriales propres aux nouveaux manuels : cash flow distingué du solde de trésorerie ; ser/estar nuancé en contexte ; formulations génériques de correction remplacées par des explications. Choix de QCM mélangés avec suivi de la bonne réponse. Sommaire, signets et aller-retour énoncé/corrigé cliquables ; exercice numérotés dans l’ordre de lecture, supports répétés évités et mise en page plus dense. Le catalogue léger évite de charger le texte complet dans la page ; vidéothèque repliée et filtrable par niveau.
- Vérifications : 396 tests unitaires réussis (43 fichiers), compilation, quatre parcours langues/inscription réussis, puis deux parcours finaux des guides et 15 tests ciblés guides/traductions réussis. Les 252/277/204/203 liens internes des PDF sont résolus, tous les exercices apparaissent dans l’ordre et tous les liens vidéo sont présents ; signets et pages de cours/corrigés inspectés, dont l’arabe. Corrigés et contextes contrôlés ; dernière retouche de mise en page arabe vérifiée dans les PDF définitifs. Publication complète à suivre via PR #95 ; aucun historique ni Supabase modifié.

### LANGUES-20261023-CODEX-19 — allemand étudié et interface
- Demande : ajouter l’allemand, y compris aux traductions. Branche feat/allemand-traductions, réservation avant code.
- Périmètre : sélection des langues étudiées, manuel allemand complet et ressources, catalogue Langues, dictionnaires et sélecteur de langue d’affichage ; tests associés. Fichiers partagés i18n/translate et normalisation de langue concernés ; aucune modification Supabase, authentification ou données NAH.
- Réalisé : allemand ajouté aux langues étudiées (inscription/réglages, sauvegarde existante) et aux six langues d’interface. Dictionnaires allemands locaux : interface générale, boutique, révision, examens et correction de copies, avec conservation des variables ; choix mobile et lecture vocale de-DE. Les descriptions, conseils et routines de la page Langues, ainsi que les libellés connus du fil d’Ariane, utilisent le catalogue hors ligne.
- Manuel allemand original : 25 leçons (prononciation, cas, conjugaisons, syntaxe, communication et STMG), 100 exercices corrigés, 28 pages vidéo DW Nicos Weg vérifiées avec sources vidéo présentes. PDF A4 de 44 pages, 230 liens internes résolus et 193 signets ; toutes les vidéos figurent dans le PDF, caractères ä/ö/ü/ß préservés. Les quatre anciens PDF sont conservés.
- Contrôles locaux : première suite complète de 398 tests réussie ; 22 tests ciblés réussis après ajout du contrôle de couverture des messages IA. Compilation et six parcours navigateur réussis : deux niveaux de langues, inscription/sauvegarde de l’allemand, réglages persistants, interface allemande mobile et boutique complète sans traduction externe. Contrastes axe clair/sombre conservés. Premier scénario allemand adapté au menu mobile (le sélecteur desktop est caché sur téléphone), puis réussi. Dernière retouche des libellés/fil d’Ariane : compilation et recontrôle allemand en cours ; publication PR #96 à suivre. Aucun changement Supabase ni ancien contenu/historique.
- Validation finale locale : compilation 0036eba816 réussie ; deux parcours allemands supplémentaires réussis après retouche du fil d’Ariane et des libellés des guides, avec boutique sans accès au service de traduction. Les six parcours ciblés précédents et les 22 tests ciblés restent référencés ci-dessus. Prêt pour fusion/publication #96 et contrôles complets GitHub.

### LANGUES-20261024-CODEX-20 — double relecture des cinq PDF
- Demande explicite : lancer deux agents pour examiner chaque PDF de langues en détail, identifier fautes et améliorations. Agent 1 : anglais/espagnol/italien ; agent 2 : arabe/allemand. Lecture des sources et des PDF, rapports précis hors dépôt ; corrections confirmées intégrées par Codex.
- Périmètre : app/resources/langues, générateur/tests si un défaut de rendu est établi, rapport de relecture dans docs. Branche fix/relecture-cinq-manuels ; aucune modification de base, compte ou historique. Réservation avant correction.
- Double relecture terminée : agent 1, 75 leçons et 318 exercices EN/ES/IT ; agent 2, 51 leçons et 186 exercices AR/DE. Rapports et addenda dans docs/relectures-langues, synthèse docs/RELECTURE-MANUELS-LANGUES-20261024.md. Dix-sept familles de constats EN/ES/IT et six AR/DE intégrées.
- Corrections : 12 consignes conjugaison/traduction incohérentes, règles EN/ES trop absolues, article an STMG, run classé hors famille i-a-u, cash flow, questions de compréhension limitées aux faits du document, comparaison italienne, prérequis EN/IT/AR/DE ajoutés aux leçons associées, duel arabe, faux amis et consignes allemandes. En arabe et italien, les bases précèdent désormais les six axes culturels de Première ; liens et IDs conservés. Bandeau de leçon maintenu avec son titre.
- Vérifications : 219 URL externes HTTP200, dont 204 pages avec marqueur vidéo ; 1 166 liens internes résolus, absence de texte hors A4/page quasi vide/astérisques de Markdown parasites après régénération. PDF définitifs : 51/52/47/47/44 pages (EN/ES/IT/AR/DE). Deux agents ont recontrôlé les correctifs dans les PDF.
- Validation locale : 399 tests unitaires réussis (43 fichiers), compilation et trois parcours réussis ; après dernier ajustement de pagination, sept tests de guides réussis et recompilation en cours. Publication par PR #97, aucune modification d’anciens cours archivés, de comptes ou de Supabase.
- Derniers contrôles : compilation 58e904979d et deux parcours guides supplémentaires réussis après correction de pagination. Vérification effective des 126 bandeaux : chacun se trouve sur la même page que son titre. Aucun contrôle supprimé. Prêt pour fusion #97 et vérification complète de la publication.

### MISSIONS-20261024-CODEX-01 — missions et défis de chapitre
- Demande : mettre en place les mécaniques proposées, en commençant par missions courtes et défis de chapitre ; progression par compétences et accès simple depuis l’accueil. Branche feat/missions-defis-chapitres, réservation avant code. Aucune PR active ne recouvre ces fichiers (PR SEO #41 et diagnostic #46 ouvertes).
- Périmètre : nouveaux moteur/progression de missions, page et carte d’accueil, liens de chapitre/révision, routes App, GameHost et traductions. Extension indispensable annoncée au propriétaire : store.jsx et progression.js pour sauvegarder/fusionner les étapes entre appareils ; aucune modification d’authentification, de schéma ou de donnée Supabase. App.jsx commun réservé dans cette tâche.
- Parcours : reconnaître, appliquer, défi final en deux manches, indices explicites, bilan et reprise des étapes ; réussite autonome puis espacée pour renforcer la maîtrise. Exercices strictement du chapitre choisi, supports existants et apprentissages préservés. Objectifs collectifs existants continuent de recevoir les activités ordinaires ; aucun nouveau gain commercial ni dépendance IA ajouté.

- Intégration complémentaire de cette tâche : onglet Réviser actif et fil d’Ariane, reconnaissance des liens directs dans app/pwa/404.html, mesure.js classe les missions sous le nom existant revision (aucun schéma modifié).
- Réalisé : moteur de missions limité au chapitre, carte accueil et accès Réviser/Exercices, trois compétences à 80 %, défi en deux manches avec seuil par manche, indices et maîtrise autonome puis espacée. Fusion monotone et séparation des comptes ; apparence crème/vert/doré, mobile 320 px, six langues. Documentation : docs/MISSIONS-CHAPITRES.md.
- Validation locale : 407 tests unitaires réussis (TZ=Europe/Paris), compilation réussie. 17 parcours distincts vérifiés entre accueil, séance et missions, dont lancement/fin des deux manches, reprise, sélecteurs, traduction arabe/allemande, absence de débordement et audit axe WCAG AA clair/sombre sur 320 px. Les XP ordinaires ont également été vérifiés dans le navigateur. Aucun contrôle ni empreinte de contenu supprimé ou mis à jour. PR #98 ; publication automatique à vérifier après fusion.

### COURS-20261024-CODEX-02 — interface cours, définitions et exercices
- Demande : harmoniser ces trois espaces avec les interfaces appréciées du site. Branche feat/interface-cours-editoriale, réservation avant code.
- Périmètre : Chapter, lecteur Course, Theme/Subject et catalogue des cours si utile, styles dédiés et traductions nécessaires. En-tête vert profond, lecture crème, définitions mieux structurées et cartes d’exercices ; accès mobile et impression préservés. Aucun contenu pédagogique, moteur de questions, sauvegarde ou Supabase modifié. Pas de chevauchement avec les PR #41 et #46.
- Réalisé : bibliothèque sous forme de volumes, thèmes/chapitres en cartes, en-tête vert et onglets contrastés, lecteur papier et encadrés harmonisés, définitions numérotées en grille, défi final mis en avant et grille des jeux avec les questions rédigées à la suite. Fenêtre d’exercice harmonisée ; titres longs et commandes mobiles ajustés. Textes/traductions existants réutilisés. Les styles décoratifs ne s’appliquent qu’à l’écran ; contenu et pagination fonctionnelle inchangés.
- Validation locale : 407 tests unitaires réussis, compilation réussie, 14 parcours ciblés réussis ; après ajustement final des titres et de la structure sémantique des définitions, recompilation et 8 parcours de confirmation réussis. Axe AA sur les trois onglets en clair/sombre à 320/390/1280 px, bibliothèque/matière/thème accessibles, fermeture du lecteur à 320/390/844 px, navigation clavier et retour fiche 1. TVA imprimée complète sur au plus deux pages A4. Aucun snapshot pédagogique modifié, aucun contrôle retiré. PR #99 ; publication automatique à vérifier après fusion.

### COURS-20261024-CODEX-03 — contraste du retour au chapitre précédent
- Le contrôle complet de la PR #99 relève un contraste de 4,45:1 sur le petit texte « Précédent » du lecteur droit-t5/1, face au nouveau fond papier. Publication bloquée ; version précédente conservée.
- Périmètre : CourseStudio.css, couleur explicite var(--c-ink) du paragraphe secondaire du lecteur. Aucun contrôle retiré. Branche fix/contraste-pagination-cours ; reprise du contrôle axe complet et de la publication.

- Second constat du même run : le nouveau parcours bibliothèque mesurait le bouton Enregistrer pendant le fondu d’arrivée (couleurs intermédiaires). Le test attend désormais la fin des animations finies, comme le contrôle accessibilite.spec.js existant, puis exécute toutes les mêmes règles axe. Aucun contrôle désactivé ni seuil abaissé.
- Validation de la correction : 407 tests unitaires réussis, compilation et trois parcours d’accessibilité complets réussis (21 pages en clair/sombre, fenêtre et exercice), puis les quatre parcours de la refonte réussis. PR #100 ; aucune assertion ni règle d’accessibilité retirée. Relance de la publication automatique de #99 après fusion.

### ACCUEIL-20261024-CODEX-04 — flèche sans action dans la progression
- Retour : la flèche de « Chaque séance compte. » semble utilisable mais n’a aucune action. Périmètre : suppression du seul span décoratif dans Home.jsx ; lien Badges conservé. Branche fix/fleche-decoration-accueil. Aucun changement de donnée ou de contenu pédagogique.

- Réalisé et publié (#101, source 93c8266, compilé e1d07db) : 407 tests unitaires, compilation et cinq parcours accueil locaux réussis ; 205 parcours GitHub réussis, Pages 40094785595 réussi. Module public Home-BLU0nCXz.js vérifié octet pour octet, flèche absente du titre.

### CLASSE-20261024-CODEX-05 — refonte complète de l’espace classe et nom libre
- Demande explicite : permettre au professeur de nommer sa classe (ex. Droit Mme… 1STMG04), moderniser et simplifier l’ensemble de l’espace classe.
- Périmètre indispensable annoncé au propriétaire : Classe.jsx, classroom.js (couloir Claude), composants dédiés, CSS, traductions et tests. Réservation exclusive de ces fichiers ; aucune tâche active concurrente ne les recouvre. Branche feat/espace-classe-complet. Lecture préalable du schéma et des droits existants ; privilégier les champs label et métadonnées déjà prévus, sans toucher aux tables NAH.
- Parcours visé : création avec nom, renommage et intitulé partagé avec les élèves ; vue d’ensemble lisible, travail/quiz, échanges, membres et suivi, réglages professeur séparés. Conserver et rendre accessibles les fonctions de groupe, objectif, direct et résultats existantes ; erreurs visibles, mobile et six langues. La publication de la flèche de l’accueil (#101) se poursuit indépendamment ; ses 407 tests unitaires et cinq parcours accueil locaux sont déjà réussis.
- Réalisé : nom libre à la création et renommage persistant (label, 60 caractères), intitulés partagés avec les élèves, actualisation ; vue d’ensemble et raccourcis selon le rôle, quatre entrées principales et espaces complémentaires regroupés. Suivi professeur, groupes, annonces, réglages et création de quiz harmonisés. Formulaires conservés sur erreur ; retours d’échec explicites. Présentation mobile, six langues locales et contrastes clair/sombre.
- Contrôles : 415 tests unitaires réussis à l’heure de Paris, compilation réussie. Parcours ciblés de création/bascule/rechargement, nom partagé et renommage, erreurs réseau, groupes, annonces, quiz, allemand/arabe hors ligne et axe AA à 320 px. Dernier défaut détecté et corrigé : deux frères React partageaient la même clé, ce qui dupliquait la barre professeur lors de la création ; clés distinctes et parcours de création/renommage revalidés. Aucun contrôle supprimé.
- Aucun schéma, RLS, réglage d’authentification ni donnée NAH modifié. Tests REST simulés, sans écriture sur des comptes réels ; accès MCP Supabase indisponible sans link_id, non contourné. Documentation : docs/ESPACE-CLASSE.md. Livraison par PR #102, publication conditionnée aux contrôles complets GitHub.

### CLASSE-20261024-CODEX-06 — actualiser le parcours de renvoi des résultats
- Le contrôle complet #102 a réussi 213 parcours sur 214 ; seul le test historique points-10-28 cherche encore le bouton QCM renommé Quiz et travail. Périmètre : uniquement le sélecteur de navigation de ce test et ce journal. Aucune assertion de sauvegarde/renvoi ni règle retirée. Publication de la refonte bloquée tant que la suite n’est pas verte. Branche fix/parcours-quiz-classe, réservation avant code.
- Correction : bouton recherché par son nom actuel Quiz et travail. Quatre parcours points-10-28 réussis localement, dont résultat conservé après HTTP503/rechargement puis renvoyé une seule fois avec score et identité vérifiés. Aucun changement applicatif ni assertion retirée. PR #103 ; relance complète et publication de #102 après fusion.

### CLASSE-20261024-CODEX-07 — menu burger mobile de l’espace classe
- Demande : regrouper toutes les rubriques de classe dans un beau menu burger sur téléphone. Branche feat/menu-burger-classe-mobile. Périmètre : Classe.jsx/CSS (couloir Claude, extension indispensable annoncée au propriétaire), nouveau composant de navigation, dictionnaire classes et parcours navigateur concernés. Aucun chevauchement avec les PR ouvertes #41/#46.
- Prévu : panneau mobile vert/crème/doré, toutes les rubriques et accès directs aux groupes/réglages professeur, état actif, fermeture après choix, Échap, focus et défilement accessibles. Onglets ordinateur conservés. Aucun contenu pédagogique, Supabase, authentification ou sauvegarde modifié. Réservation avant code.
- Livraison précédente confirmée : #102/#103, compilé 6050b02, suite complète 40117204581 réussie (214 parcours) et Pages 40117676929 réussi ; module/CSS publics vérifiés. La présente tâche reprend cette version publiée.
- Extension explicite du propriétaire pendant le travail : rendre Ma classe, Amis, Boutique et Classements faciles à trouver sur ordinateur. Ajout réservé : insertion d’un composant dédié dans Layout.jsx (fichier partagé), styles propres et parcours desktop ; liens directs visibles, état actif et traductions existantes. Annoncé au propriétaire avant code ; aucun changement de menus/configuration personnels sauvegardés.
- Réalisé : bouton Menu de la classe sous 768 px, panneau natif isolant le fond et bloquant son défilement, toutes les rubriques avec état actif ; accès directs professeur aux groupes/réglages. En-tête et fermeture restent visibles pendant le défilement. Échap, croix, clic extérieur, fermeture après choix et au passage desktop ; cycle clavier via le crochet commun. Onglets desktop conservés. Quatre accès permanents dans Layout à partir de 1024 px : Ma classe, Amis, Boutique, Classement, avec état actif et traductions existantes. Six langues pour le panneau ; aucune préférence sauvegardée modifiée.
- Validation locale finale : 415 tests unitaires réussis (Europe/Paris), compilation et 26 parcours navigateur réussis. Contrôles : pages principales et fenêtre/exercice axe AA clair/sombre, menus et retour du focus, défilement/fermeture visible à 320 px, changement de largeur, groupes/réglages accessibles, allemand/arabe, liens desktop à 1024/1440 px, renvoi unique des résultats après HTTP503/rechargement. Le premier essai a relevé un arrêt natif sur la racine du dialogue : corrigé en réutilisant le crochet clavier, mêmes assertions conservées. Documentation docs/ESPACE-CLASSE.md, PR #104 ; publication complète à vérifier après fusion. Aucun changement de contenu, base ou historique.

### NAV-20261024-CODEX-08 — menu principal mobile à gauche et choix des onglets
- Retour du propriétaire : menu mobile peu satisfaisant, à placer en haut à gauche et mieux organiser pour choisir les onglets. Clarification obtenue : concerne tout le site. Périmètre réservé : Layout.jsx (partagé), nouveau menu et styles dédiés, choix d’onglets avec les préférences existantes, dictionnaire local et tests navigateur concernés ; extraction possible de l’éditeur existant de Customizer.jsx pour le réutiliser sans dupliquer les règles. Aucun changement de store, sauvegarde, authentification ou Supabase. Branche feat/menu-principal-mobile-gauche ; pas de chevauchement avec #41/#46.
- Menu prévu : navigation essentielle, communauté, outils secondaires regroupés, réglages rapides ; choix des 2 à 5 onglets et ordre depuis le menu. Panneau latéral gauche, fermeture toujours visible, clavier, mobile et six langues. Accès desktop #104 conservés. Réservation avant code.
- #104 est publié : b5df112 / compilé 6bb2935, CI 40119065109 réussi (216 premiers passages réussis, un réussi à la relance, un ignoré par une condition de tirage préexistante), Pages 40119546060 réussi et fichiers publics vérifiés.
- Réalisé : menu principal placé en haut à gauche sur téléphone (portrait/paysage et RTL), panneau latéral gauche vert/crème/doré avec fermeture fixe, navigation essentielle et communauté visibles, outils secondaires repliés, réglages et langues regroupés. Éditeur d’onglets directement dans le menu : ajout par liste, retrait, ordre, limites 2–5 et retour par défaut ; composant NavigationTabs partagé avec Customizer, préférences existantes conservées. Les liens desktop et le menu spécifique à la classe sont conservés.
- Validation : compilation réussie, 415 tests unitaires réussis à l’heure de Paris. 16 parcours clavier/mobile/langue réussis au premier lot ; étiquetage explicite du sélecteur d’ajout corrigé après le test de l’éditeur. Parcours complet de l’éditeur revalidé, puis huit parcours finaux de navigation réussis : 320/390 px, paysage 844×390, axe AA clair/sombre, allemand/arabe, position à gauche, ordre et persistance, limites et réinitialisation, liens desktop 1024/1440 px. Aucune assertion supprimée ; tests historiques adaptés au nouveau défilement et au choix de langue. Documentation docs/NAVIGATION-MOBILE.md ; PR #105, publication complète à vérifier après fusion.

### UI-20261024-CODEX-09 — charte sobre et informations vérifiables
- Demande : aucun faux avis/faux chiffre ; retirer dégradés et boutons pilule, remplacer les émojis par des icônes, supprimer tirets longs et raccourcir les titres, au maximum une animation par session, retirer les tags IA.
- Périmètre réservé : présentation globale, CSS, composants/UI, textes des pages et dictionnaires, traduction publique et transformation JSX à la compilation si nécessaire ; Layout/Customizer et autres pages partagées (extension indispensable explicitement annoncée au propriétaire). Vite/scripts de présentation concernés. Ne modifier ni cours/exercices/scores, ni sauvegarde/authentification/Supabase. Pas de chevauchement avec les PR #41/#46.
- Audit préalable des avis et statistiques : conserver uniquement les données réelles/calculées ou les exemples clairement identifiés. Retirer les badges IA promotionnels sans présenter les productions automatiques comme un travail humain vérifié. Validation clair/sombre, mobile/desktop, textes et icônes accessibles ; publication conditionnée à la suite complète.
- Les consignes visuelles et d’honnêteté sont aussi consignées dans CLAUDE.md pour les prochaines interventions. Les tirets courts concernent le rendu, pas une réécriture des données de cours. Pas de témoignage ni compteur de popularité fictif trouvé dans l’audit des sources ; progression, pièces, conditions de récompenses et chiffres de classe conservés car calculés ou définis explicitement.
- Périmètre complémentaire indispensable : titres d’onglet, métadonnées de partage et nom du manifeste PWA (app/index.html, Layout, Introuvable et app/pwa/manifest.webmanifest), pour que les tirets longs et titres trop longs ne restent pas dans le navigateur ou l’app installée. Aucun changement de cache/service worker manuel.
- Contrôle de chevauchement complémentaire : l’ancienne PR SEO #41 (dernière activité le 20 octobre) contient aussi Layout, app/index.html et des catalogues. La demande globale plus récente du propriétaire est appliquée sur main dans #106, sans modifier cette branche ; note de coordination déposée dans #41 pour conserver ces nouvelles consignes lors de sa reprise. Les changements SEO ne sont pas repris dans cette tâche.

- Réalisé dans #106 : couche de présentation JSX/CSS commune, surfaces unies et boutons à rayon de 8 px, pictogrammes SVG, titres courts et tirets courts affichés, suppression des tags IA promotionnels et des confettis. Une seule apparition du logo par session, aucune en mouvement réduit. Métadonnées raccourcies ; provenance/consentements et statistiques réelles conservés. Contrastes du logo et des badges verrouillés corrigés après axe. Données pédagogiques, empreintes, sauvegarde et Supabase inchangés.
- Validation locale : 422 tests unitaires réussis, puis 19 ciblés réussis sur la version finale ; compilation réussie. Suite navigateur : 203 parcours réussis initialement, 24 écarts d’assertions liés aux nouveaux textes/icônes ou à une attente de rechargement ; aucun contrôle retiré. Revalidation de 36 parcours concernés : 35 réussis, dernière attente de texte d’export restaurée car les données exportées ne sont pas réécrites ; les deux parcours d’étude de gestion passent ensuite (2/2). Les contrôles de charte clair/sombre, menu, dix pages et mouvement réduit passent. Publication seulement après contrôle GitHub complet.

### ESPACE-20261025-CODEX-01 - réseau social, révision, boutique et paramètres
- Demande du propriétaire : corriger les erreurs classes/classements/espaces sociaux ; remplacer À réviser par un choix de toutes les matières ; boutique avec récompenses motivantes et réelles ; réordonner les onglets au doigt par appui prolongé ; nouvel espace Paramètres complet (mot de passe, accessibilité, profil/photo…).
- Branche feat/parametres-recompenses-navigation. Périmètre réservé et extension aux fichiers communs/couloir Claude annoncée : auth/reseau/classroom/friends/leaderboard si nécessaire, Profile, nouveaux paramètres, App/Layout/navTabs/NavigationTabs, Revise, Shop/catalogue/store pour récompenses réellement activables, traductions et tests. Aucun travail concurrent actif sur ces fichiers ; #41 SEO reste distincte sauf liens de navigation à préserver.
- Diagnostic Supabase en lecture autorisée ; aucun changement de schéma/donnée/réglage sans nécessité démontrée et autorisation applicable. Ne pas toucher aux données NAH. Aucun lot externe payant promis sans budget validé ; question au propriétaire en cours. Validation locale et CI avant publication.

- Instruction complémentaire explicite : rétablir les émojis d’origine partout. La couche de présentation conserve les autres règles et cesse de convertir les émojis en SVG ; adapter les contrôles à ce choix.

- Complément découvert en contrôle mobile : le bandeau de sauvegarde se comprimait en une colonne de quelques caractères à 320 px. Son message peut passer sur une ligne dédiée ; son bouton de reconnexion ouvre aussi le bon formulaire. Fichier partagé EtatSauvegarde.jsx inclus dans le périmètre. Aucun changement de persistance.

- Réalisé : garde des espaces sociaux fondée sur la session et son identité, arrêt des requêtes anonymes, signalement des sessions invalides et reconnexion réellement ouvrable. Accès Paramètres à la place de Moi, profil/photo enregistrés sur le compte, changement de mot de passe, préférences/accessibilité/navigation et fonctions données existantes regroupées. Onglets déplaçables par appui prolongé (capture sur liste stable), annulation et clavier. Réviser propose Toutes les matières. Boutique recentrée sur quatre lots immédiatement attribuables : trois kits PDF personnalisés, gels et collection complète ; réservations Premium/Ultimate futures préservées. Retour des émojis partout à la demande complémentaire. Documentation : docs/ESPACE-PARAMETRES-RECOMPENSES.md.
- Diagnostic réel Supabase : ACTIVE_HEALTHY ; logs 42501 pour rôle anonyme, droits authenticated et RLS présents, revizstmg_ligue réservée aux comptes. Contrôle des métadonnées et advisors en lecture ; aucun changement de base, rôle ou données NAH.
- Validation locale : compilation réussie ; 426 tests unitaires réussis à l’heure de Paris, puis 30 ciblés sur la version finale. Trente-six parcours concernés vérifiés : 35 réussis puis le dernier réussit après attente explicite de la deuxième création de classe (ancienne lecture prématurée de classes[1]). Neuf parcours finaux réussis : profil/photo/mot de passe en clair/sombre à 320 px et axe AA, reconnexion sans appel social anonyme, glissement tactile puis annulation/rechargement/clavier, collecte unique et téléchargement PDF, choix de matière, boutique et réservations historiques. Pas de contrôle supprimé ; compilation et derniers contrôles de sauvegarde relancés après ajustement mobile du bandeau. Publication conditionnée au contrôle complet GitHub.

### SEO-20261025-CODEX-01 - cours publics et référencement sans refonte visuelle
- Demande : contenu HTML lisible sans JavaScript, hiérarchie matière/thème/chapitre, maillage pertinent, titres/descriptions répondant aux recherches, À propos honnête et sources officielles, supports partageables. Conserver les interfaces et parcours actuels.
- Branche feat/cours-publics-referencement ; reprise et adaptation des nouveaux générateurs de Claude #41 (source inspectée, branche non modifiée) à main et aux cours actuels. Réservation : app/scripts/pages-cours**, publication/build/PWA pour pages statiques/sitemap, app/index.html (fallback HTML et métadonnées), liens discrets Landing/Welcome/Layout/Cours, page À propos, dictionnaires et tests. Fichiers partagés/couloir Claude nécessaires annoncés au propriétaire. Pas de réécriture des cours ni d’authentification/Supabase.
- revisionstmg.fr, cité dans le texte de demande, est un autre site (éditeur Florentin Choureau) : les URL canoniques restent https://revizstmg.github.io/ tant qu’un domaine propre n’est pas configuré. Ne pas attribuer une certification professorale aux créateurs, ni inventer de backlinks/volumes de recherche/avis. Préparer des ressources de partage ; pas de publication dans des communautés sans cible autorisée.
- #107 (paramètres, social, boutique et émojis) est fusionnée, ses derniers 11 parcours locaux passent ; validation GitHub 40141135787 encore en cours, publication à vérifier avant de conclure cette session.

- Documentation et partage : ajout de la section Cours publics du README, guide de diffusion avec messages à adapter et page /partager/ ; aucun contact ni publication dans une communauté réalisé. Sources Éduscol (canonical actuelle vérifiée) et Légifrance contrôlées HTTP200. Génération initiale réussie : 866 pages HTML ; 21 tests ciblés (structure des pages, liens, sources, sitemap, traductions) réussis. Les anciennes copies fixes de sitemap sont retirées du dossier PWA pour ne plus écraser les fichiers générés.

- Vérifications complètes locales : 431 tests unitaires réussis sous Europe/Paris et neuf parcours réussis (cinq dédiés aux pages publiques, trois de charte et inscription). Test de publication supplémentaire réussi : les anciennes pages générées sont retirées, les sources/docs et assets de la version précédente sont conservés. Le hash PWA tient aussi compte de la feuille statique pour renouveler son cache si elle change. Aucune empreinte pédagogique modifiée.

### TESTS-20261025-CODEX-01 - revalidation de la livraison #107
- CI #107 : 426 tests unitaires UTC/Paris réussis, 231 parcours sur 233 réussis. Deux attentes de tests à corriger : la fixture commune se recrée après effacement complet du navigateur ; une citation de source est attendue avec le trombone réservé à un autre emplacement. Aucun défaut de droits ou effacement réel constaté.
- Branche fix/initialisation-tests-compte dans un worktree isolé ; réservation des seuls tests/parcours/eleve.js et etude-gestion.spec.js, aucune modification de produit. Garder toutes les assertions de suppression et de citation, rendre l’initialisation unique via window.name qui survit à la suppression des stockages. Vérifications ciblées puis CI complète avant publication. SEO #108 continue indépendamment.

- Réalisé : marqueur d’initialisation ajouté à window.name (conservé après effacement de localStorage/sessionStorage) ; citation de la fiche source attendue sans trombone, citation d’argument conservée avec trombone. Compilation réussie et trois parcours concernés réussis, dont effacement du compte/session et absence de retour des données. Aucun contrôle retiré. Prêt pour revalidation complète de #107.

- #107/#109 : revalidation GitHub 40142028521 réussie (426 unitaires UTC/Paris et 233 parcours), publication compilée 8d52f4d intégrée dans la branche SEO avec les deux ajustements de tests. Résolution du seul conflit de journal en conservant les deux tâches. Les interfaces de #107 restent conservées.

### CONTRASTE-20261025-CODEX-01 - contrôle final SEO
- CI #108 : tests unitaires UTC/Paris réussis, 237 parcours sur 238 réussis ; seul écart sur le texte ambre de l’indicateur de sauvegarde dans la fenêtre d’exercice (4,45 au lieu de 4,5 sur fond crème).
- Branche fix/contraste-indicateur-sauvegarde ; réservation de components/EtatSauvegarde.jsx (fichier partagé déjà ajusté dans #107) pour renforcer uniquement la teinte du texte. Conserver les contrôles axe et tous les parcours. Aucun changement de disposition, données, moteur ni base. Validation ciblée puis revalidation complète et publication du SEO #108.

- Réalisé : texte d’échec de l’indicateur passé d’ambre 700 à ambre 800 en clair, variante sombre conservée. Dix-huit tests ciblés réussis, compilation des 866 pages réussie et parcours exact fenêtre/exercice axe réussi (1/1). Aucune règle d’accessibilité ni assertion supprimée. Prêt pour la revalidation finale de publication.

### PERF-20261025-CODEX-02 - chargement initial sans changement visuel
- Demande : réduire les temps de chargement au maximum. Branche perf/chargement-polices-panneaux ; réservation Layout.jsx (partagé), scripts/pages-cours.mjs, tests de chargement et documentation de mesure. Différer dictionnaire/accessibilité fermés et découvrir les deux polices locales dès le HTML, pour l’application et les pages publiques. Aucun contenu, fonctionnement de compte, Supabase ou apparence modifié.
- Mesures avant/après dans les mêmes conditions navigateur mobile à cache froid ; distinguer temps de réponse réseau GitHub Pages et rendu du navigateur. Pas de promesse de délai fixe ni de classement Google. Réservation avant code, contrôles existants conservés.
- Réalisé : préchargement des deux polices locales dans le HTML des 866 pages publiques et de l’application ; panneau Accessibilité différé, précache hors ligne conservé. Le dictionnaire reste immédiat après vérification du focus. Test de chargement ajouté dans un fichier distinct, tests historiques conservés.
- Mesures : trois passages alternés Pixel 7, 4 Mbit/s, 100 ms, CPU ×4, cache froid. Polices de l’accueil prêtes en médiane 696 ms contre 2 823 ms ; page Droit 478 contre 818 ms. Aucun gain LCP démontré (940/1 060 ms et 536/572 ms) ; limites et données complètes dans docs/performance/2026-10-25-chargement.*. Script initial réduit de 2 212 octets. Aucun temps serveur fixe promis.
- Validation locale : compilation réussie, 432 tests unitaires lors du premier lot, neuf parcours pages publiques/clavier puis quatre parcours finaux chargement/hors ligne/Accessibilité réussis. Nouvelle exécution unitaire complète en cours avant fusion ; publication et contrôle public à suivre dans la PR #111.
- Revalidation unitaire finale : 432 tests réussis sur 49 fichiers. PR #111 prête ; contrôles complets GitHub et publication automatique avant clôture.

### BILAN-20261025-CODEX-03 - promesse claire et démonstration du parcours contrôle
- Demande explicite : appliquer la proposition « Comprends tes erreurs. Prépare ton prochain contrôle », exemple gratuit complet, parcours en trois étapes, répartition Gratuit/Premium/Ultimate et fiabilité du dépôt/correction.
- Branche feat/bilan-promesse-controle ; réservation Home.jsx, Landing.jsx, Welcome.jsx/App.jsx/Layout.jsx (partagés), nouveau comparatif et exemple public, NoteRevision.jsx/MesNotes.jsx (extension indispensable au parcours existant annoncée au propriétaire), helpers client, traductions et tests. Cgu.jsx et Shop.jsx : seules descriptions des offres pour cohérence. Pas de chevauchement avec les PR ouvertes #41/#46.
- Conserver les outils accessibles aux comptes connectés pendant le développement ; pas de paiement, tarifs inventés ou nouvelle restriction. Exemple fictif explicitement signalé, notions et source du cours courant, aucune note future garantie. Améliorer fichiers/lisibilité, annulation/délai borné, conservation des questions et résultats, liens vers le cours ; aucune modification du backend/Supabase ou donnée NAH prévue. Contrôles réseau simulés, sans envoi de copies réelles.
- Complément de routage indispensable : app/pwa/404.html (adresses directes des deux pages), app/src/mesure.js (regroupement des pages explicatives dans l’écran guide existant, sans nouveau compteur ni migration). Dictionnaires hors ligne alignés sur les nouveaux textes ; contenus de démonstration en français explicitement identifiés.
- Réalisé : promesse et deux accès sur l’accueil/entrée, exemple fictif TVA complet sans compte (barème illustratif 2/5, source du cours et trois exercices corrigés), comparatif des offres prévues et descriptions boutique/CGU alignées. Aucune vente ni nouveau verrou ; outils de développement accessibles aux comptes connectés. Interfaces vert/crème/doré, sans nouveau dégradé ou animation ; CTA reste visible à 320×568.
- Fiabilité : chargement limité à la matière/thème choisi, validation des réponses conservée, erreurs et résultats illisibles explicites, lien vers les notions du cours ; contrôle des fichiers avant envoi, consentement, limite de deux minutes couvrant les étapes préparatoires et annulation. Brouillon texte/bilan limité à l’onglet, séparé par compte, sans fichiers/photos/jetons, restauré après rechargement ; échec de stockage signalé. Résultats sauvegardés par l’ajout de note existant. Aucun backend ou schéma modifié.
- Validation intermédiaire : compilation réussie et 437 tests unitaires sur 50 fichiers ; cinq tests unitaires du nouveau parcours puis contrôle supplémentaire de traduction ajouté. Quinze parcours historiques/nouveaux réussis au premier lot ; petit écran ajusté pour garder le CTA au-dessus de la barre, sélecteur de démonstration précisé dans le dialogue. Treize parcours suivants réussis, dont exemple/offres axe AA clair/sombre 320 px, annulation/reprise, quota, illisible, fichiers/consentement, délai maximal, allemand hors ligne, accueil et inscription. Dernière compilation et suite unitaire/navigateur de livraison en cours ; documentation docs/PARCOURS-BILAN.md.
- Validation finale locale : 438 tests unitaires sur 50 fichiers réussis, compilation réussie. Seize parcours finaux réussis (huit nouveaux + notes de classe et révision historiques), après les treize contrôles accueil/exemple/offres/inscription précédents. Annulation et délai simulé vérifiés, fichiers/consentement et brouillon sans nom de fichier/PDF contrôlés, allemand sans requête MyMemory ; aucun contrôle retiré, aucune empreinte pédagogique changée. PR #112 prête ; validation complète GitHub et publication publique à confirmer.

### BILAN-20261025-CODEX-04 - provenance des bilans historiques
- Relecture de #112 : les anciens bilans ne stockent pas origin. Ne pas les présenter à tort comme des difficultés déclarées (ils peuvent provenir d’une copie). Réservation NoteRevision.jsx et parcours bilan-parcours : message neutre pour ces seuls résultats historiques, indicateurs explicites conservés pour les nouveaux. Branche fix/provenance-anciens-bilans, aucune donnée réécrite.
- Réalisé : provenance inconnue explicitement signalée pour les seuls anciens bilans sans origin. Aucun résultat, point, note ou donnée sauvegardée réécrit. Validation : 438 tests unitaires, compilation et 11 parcours bilan/notes réussis, dont comparaison exacte des données historiques avant/après affichage. PR #113 prête ; #112 reste en validation GitHub.

### NAV-20261025-CODEX-05 - menu burger sur ordinateur
- Demande : menu burger desktop comme sur mobile. Branche feat/menu-burger-ordinateur ; réservation Layout.jsx (partagé), SiteMobileMenu.jsx/CSS, parcours navigation mobile/desktop et documentation. Même panneau et rubriques sur tous les écrans, bouton en haut à gauche, largeur adaptée à l’ordinateur ; fermeture clavier/croix/fond/lien et focus préservés. Le redimensionnement ne doit plus fermer un menu désormais valable partout. Raccourcis desktop existants conservés ; aucune donnée, préférence, contenu, authentification ou Supabase modifié. Réservation avant code, pas de conflit avec les PR ouvertes #41/#46.
- Extension explicite du propriétaire pendant la tâche : refonte de Paramètres en grandes rubriques puis sous-réglages, sans tous les formulaires affichés ensemble. Réservation Settings.jsx/CSS, i18n/settings.js, Profile.jsx (couloir Claude : réemploi filtré des réglages existants, indispensable et annoncé au propriétaire), parcours paramètres et documentation. Réutiliser sauvegarde, sécurité, rappels, langues, partage parent, export/suppression et PWA existants ; aucun changement de backend ou données. Même PR #114 pour les deux demandes de navigation ; titre/description réécrits selon le résultat final.
- Menu : 438 tests unitaires, compilation et 14 parcours navigation mobile/desktop/clavier réussis (1024/1440 px, clair/sombre, arabe/allemand, onglets, redimensionnement, focus, croix/fond/Échap/liens).
- Paramètres : sept entrées puis sous-réglages, sans formulaires sur l’index ; rendu filtré des panneaux existants dans Profile, lien Réglages depuis les progrès vers la nouvelle structure. Profil/photo, sécurité, apparence/onglets, révision, notifications, accessibilité, données/partage/suppression et PWA conservés. Liens directs/rechargement/historique, mots de passe effacés à la sortie de Sécurité et formulaires séparés par compte. Thème système normalisé au null attendu par le magasin existant. Six langues et documentation docs/PARAMETRES-RUBRIQUES.md.
- Vérifications des paramètres : 438 tests unitaires et compilation réussis. Quatorze parcours sur quinze réussis dans deux lots ; le geste tactile historique n’atteignait qu’une position sur deux attendues dans la nouvelle disposition. Geste de test recentré et progressif après chargement des polices, attentes d’ordre et d’annulation conservées ; dernier lot de livraison en cours. Aucun contrôle ni assertion métier supprimé, aucun backend modifié.
- Validation finale locale : 438 tests unitaires sur 50 fichiers, compilation et 16 parcours paramètres/récompenses/points-10-28 réussis, après les 14 parcours navigation/clavier réussis. Rubriques sans champs à l’index, profil/photo/mot de passe, accès directs/rechargement/focus, export séparé de suppression, annulation de suppression, langues/date, mode système, tactile progressif/annulation/clavier, allemand/arabe, axe AA clair/sombre 320/1280 px et limites d’écran contrôlés. Captures de la nouvelle liste inspectées. Aucun contrôle ni assertion métier supprimé, aucun contenu ou backend changé. PR #114 prête ; contrôles complets et publication publique à confirmer.

### NAV-20261025-CODEX-06 - attente historique du menu desktop
- CI #114 : 438 tests unitaires UTC/Paris réussis et 255 parcours sur 256 réussis. Le seul échec est mobile-confort.spec.js, qui exige encore de cacher le menu principal sur ordinateur. C’est précisément l’ancien comportement remplacé par la demande du propriétaire.
- Branche test/menu-ordinateur-visible ; réservation du seul parcours mobile-confort.spec.js et journal. Remplacer l’attente cachée par visible ; conserver les contrôles des outils desktop et de fermeture du lecteur. Aucune modification produit ou contrôle retiré. Publication de #114 bloquée en attendant la revalidation complète.
- Attente corrigée : menu principal visible sur ordinateur. Parcours exact réussi (1/1), outils du haut et lecteur toujours vérifiés. Aucun changement applicatif. Suite unitaire relancée en parallèle ; #115 prête pour la revalidation complète et la publication de #114.

### EXCELLENCE-20261025-CODEX-07 - questions de contrôle et concours économique
- Demande : corriger l’échec de création des questions et ajouter les anciens sujets du Prix de l’excellence économique, copie rédigée à côté des documents défilants puis correction complète indicative.
- Branche feat/excellence-et-questions ; réservation ChapterControl.jsx, controlRequest.js, supabase/functions/examen-blanc (diagnostic et extension de correction indispensables, couloir Claude annoncé au propriétaire), nouvelles page/données/styles du concours, BacBlanc.jsx, App.jsx (partagé), traductions, tests et documentation. Aucun chevauchement avec les PR ouvertes #41/#46. Aucun schéma, table NAH ou réglage de compte modifié. Vérifier les sources académiques, séparer les copies par compte, borner/annuler les appels, ne jamais inventer de corrigé officiel.
- Diagnostic initial : journal serveur du 25 octobre à 13:26 UTC, exam_provider_failure 503 provider_unavailable. Cause fournisseur confirmée pour cet appel ; vérifier les autres échecs avant correctif. Menu/paramètres #114/#115 : compilation 4d25a45 publiée, CI finale 438 unitaires UTC/Paris et 256 parcours réussis, fichiers publics identiques à la compilation. Vérification navigateur publique complémentaire en cours.

- Compléments de navigation annoncés : Layout.jsx (fil d’Ariane), navTabs.js (rubrique Bac blanc active), mesure.js (regroupement dans bac-blanc sans nouveau compteur), app/pwa/404.html (adresse directe). Les documents sont servis localement avec aperçu image et texte accessible, sans dépendance nouvelle ni préchargement des quatre dossiers au lancement.
- Publication indispensable : app/scripts/publier.mjs (couloir Claude annoncé) doit copier aussi le dossier statique excellence ; son test conservera les contrôles de suppression des anciennes pages et préservation des sources. Les PDF ne sont pas ajoutés au précache initial et ne ralentissent pas l’entrée sur le site.
- Vérifications intermédiaires : 46 tests unitaires ciblés et dix parcours contrôle/concours réussis, dont correction/erreur/délai/annulation, documents défilants, copie/reprise/téléchargement, sessions distinctes et axe AA 320 px clair / 1280 px sombre. Aucun accès réel à une copie ni compte élève pendant les tests.
- Relecture visuelle des panneaux ordinateur/téléphone effectuée. Traductions hors ligne ajoutées et contrôle historique étendu à la page concours. La suite complète a signalé trois textes nouveaux de Bac blanc manquants dans les dictionnaires : ajoutés sans changer les traductions existantes, contrôle traduction/excellence réussi (18/18). Premier lot élargi : 18 parcours réussis, un ancien parcours manuel a dépassé ses 90 s sous charge locale ; trace sans erreur produit, catalogue chargé tardivement. Réexécuté seul sans modifier ses assertions ni sa limite : réussi en 15,4 s. Revalidation finale complète en cours ; aucune vérification supprimée.
- Validation finale locale : 447 tests unitaires sur 51 fichiers, compilation réussie ; 15 contrôles ciblés serveur/publication puis 18 tests traduction/excellence réussis. Dix parcours initiaux puis 18 parcours élargis réussis ; le seul dépassement de temps a été contrôlé séparément avec succès sans changement de test (1/1). Allemand hors ligne, AA clair/sombre et documents complets vérifiés. Aucun contrôle retiré ni empreinte pédagogique modifiée.
- Serveur déployé : examen-blanc v21, JWT conservé ; les neuf fichiers déployés sont identiques au dépôt. GET réel 200 ready:true, POST visiteur 401 login_required ; sonde des métadonnées Gemini 200 ready:true. Aucun appel de génération avec une vraie copie effectué pendant les tests. Publication front et contrôles publics après CI complète suivis dans la PR #116.

### EXOS-20261025-CODEX-09 - raisonner au-delà des définitions et retour des animations
- Demande : exercices originaux couvrant l’ensemble des notions du chapitre, moins de répétitions entre formats et parties ; rétablir les animations, notamment l’accueil Bienvenue. La nouvelle demande du propriétaire remplace la restriction précédente à une seule animation décorative ; mouvement réduit conservé.
- Branche feat/exercices-raisonnement-animations ; réservation moteur/index et sélection de questions, page Chapter et jeux/présentation, Welcome.jsx/Layout.jsx (partagés), charte/session, traductions, tests et documentation. Extension de la fonction examen-blanc pour séries originales ancrées dans le cours (couloir Claude annoncé au propriétaire), sans schéma ni table NAH. Génération seulement sur action explicite, sans données personnelles ; quotas/délais, cours exclusif et repli local honnête conservés. Activités de mémorisation regroupées, aucun résultat existant supprimé. Réservation avant code, PR brouillon ; #41/#46 préservées.
- Extension explicite : refaire l’espace flashcards et rétablir le retournement sans superposition. Réservation PileCartes.jsx/CSS, Flashcards.jsx et FlashcardsPage.jsx (composants partagés annoncés), parcours cartes. Recto/verso opaques, dos masqué au lecteur d’écran, pile décorative sans texte et lisibilité des longues réponses. Boutons, gestes, clavier et séries à revoir conservés.
- Réalisé : séries originales créées à la demande depuis tout le texte du chapitre, rotation des passages (formules courtes comprises), schéma/citations/couverture/genres et questions trop proches contrôlés. Jusqu’à 60 précédentes questions, cache par compte/chapitre/texte, erreur/annulation sans perte, résultats via mécanismes existants. Anciennes activités regroupées sans suppression d’ID ni résultat ; ouverture du groupe persistée pour le retour au clavier.
- Flashcards : faces opaques, pile sans texte, vrai retournement, contenu long défilant/focalisable et faces inactives inertes ; paquets plein écran vert/crème, bouton/clavier/gestes conservés. Animations d’accueil, jeu et confettis rétablies selon la nouvelle instruction ; mouvement réduit sans animation, textes visibles. Bienvenue une fois par compte/onglet avec focus et sortie au clic/clavier.
- Vérifications intermédiaires : 452 tests unitaires complets réussis avant le dernier contrôle de couverture ; 23 ciblés puis sept contrôles de génération/couverture réussis. Premier lot navigateur a révélé deux contrastes et une zone défilante non focalisable sur flashcards, corrigés en conservant l’audit axe. Neuf parcours finaux flashcards/génération/variété réussis, dont 320/390/1280 px clair/sombre/mouvement réduit, images inspectées. Navigation complète et validation finale en cours ; aucun cours ou empreinte pédagogique changé.
- Navigation et charte : 11 parcours supplémentaires réussis (cours/définitions/exercices, AA, clavier, accueil et mouvement réduit). Serveur examen-blanc v22 déployé avec JWT : dix fichiers contrôlés identiques au dépôt, GET 200 ready:true et POST visiteur 401 login_required. Aucun appel réel de génération ni copie d’élève envoyé pendant les contrôles.
- Validation locale finale : 454 tests unitaires / 52 fichiers et compilation réussis (866 pages publiques). La première CI a passé les tests et la compilation mais bloqué à la collecte Playwright : Node 22 traitait le module Deno hors paquet comme CommonJS, contrairement au Node 24 local. Chargement ESM explicite du module dans la fixture, sans changer les assertions ni le produit ; reprise des parcours et de la CI.

### EXOS-20261025-CODEX-10 - finir les parcours de publication
- Suite de #118 (source a131a0d) : première validation main : 454 tests UTC/Paris, compilation, 266 parcours réussis ; quatre échecs de sélecteurs historiques (trois accueils avant la fin du Bienvenue et bouton Retry ambigu entre traduction et synchronisation hors ligne). Réservation tests/parcours/accueil.spec.js, traductions.spec.js, eleve.js, flashcards-studio.spec.js et charte-sobre.spec.js si nécessaire. Aucun changement produit ni assertion supprimée.
- Les parcours sans rapport avec Bienvenue prépareront une session ayant déjà vu cet écran ; ses contrôles explicites restent dans flashcards-studio et sont complétés par le mouvement réduit. Cela évite d’attendre la même décoration dans chaque test, sans changer la durée de l’écran public ni les minuteries.
- Nouvelle demande du propriétaire : Bac blanc Première avec annales droit/management identiques à Terminale, 03 Mathématiques et 04 Créer ton examen ; Terminale 03 Prix de l’excellence économique et 04 Créer ton examen. Prix réservé au niveau Terminale et documents agrandis. Extension réservée BacBlanc.jsx/CSS, AnnalesBac.jsx, CreateExam si nécessaire, Excellence.jsx/CSS, traductions et parcours correspondants. Aucun sujet officiel modifié.
- Bac blanc réalisé : 01/02 annales accessibles aux deux niveaux, 03 mathématiques en Première ou Prix en Terminale, 04 créateur. Mention claire du programme de Terminale pour les annales en Première. Prix redirigé hors du parcours Première ; espace documents plus large sur ordinateur et lecteur PDF plein écran avec lien natif, sans réécriture des fichiers officiels. Traductions hors ligne ajoutées.
- Validation locale : première suite complète 453/454, seul manque de dictionnaire (« 2 heures ») corrigé ; onze contrôles de traduction réussis ensuite. Compilation unique finale réussie, 866 pages. Premier lot navigateur : 38/41 réussis ; restauration de la mention session 2028, sélecteur du lien adapté au libellé sans flèche décorative, en-tête du dialogue PDF corrigé. Audit HTML du lecteur limité à son hôte (le cadre du lecteur PDF natif n’est pas un document HTML), titre du cadre contrôlé séparément. Parcours téléphone ajusté pour ouvrir Documents avant le lecteur ; vérification finale ciblée en cours. Aucun contrôle historique supprimé.
- Lecture finale : le lecteur natif intégré a été remplacé par les pages originales agrandies avec zoom 75–250 %, pour éviter les différences de rendu PDF selon le navigateur. Zoom initial 200 % sur téléphone, 100 % sur ordinateur ; défilement interne, fermeture et retour de focus, lien vers le PDF original conservés. Audit axe intégral du lecteur HTML, sans exclusion de cadre. La copie demeure séparée. Cinq parcours ciblés précédents réussis (maths, correction et niveaux) ; nouveau lecteur en validation finale.
- Livraison terminée : PR #118 (a131a0d) et #119 (54d53f2) fusionnées ; version compilée 49b770e5. CI main 40226275784 réussie : 454 tests sur 52 fichiers en UTC et Europe/Paris, compilation et 274 parcours navigateur. Pages 40227063096 réussie. Aucun contrôle supprimé ; contrôles explicites Bienvenue/mouvement réduit maintenus malgré la préparation accélérée des autres sessions de test.
- Vérification publique sur revizstmg.github.io : index, service worker et cinq fichiers des exercices/cartes/Bac blanc/lecteur récupérés en HTTP 200 et identiques aux fichiers publiés (SHA-256 contrôlés). Navigateur réel : Première et Terminale avec 01/02/03/04, deux annales par niveau, lecteur agrandi rempli et PDF original accessible ; flashcard opaque retournée sans texte parasite, séries présentes et création visiteur bloquée. Aucune exception JavaScript. Source et fichiers officiels conservés. Serveur examen-blanc v22 de #118 inchangé ; pas de génération ni correction réelle d’une copie d’élève pendant ces vérifications.

### EXCELLENCE-20261025-CODEX-11 - correction Gemini indisponible
- Demande : corriger l’erreur du service Gemini lors de la remise d’une copie du Prix. Journal réel du 25/10 à 19:46 UTC : exam_provider_failure, status 503 provider_unavailable. Réservation supabase/functions/examen-blanc/handler.js et dépendances/tests nécessaires (couloir Claude annoncé), page Excellence si message requis. Vérifier les modèles réellement accessibles, conserver authentification, limites et copie ; aucune donnée ni schéma NAH, aucun secret modifié.
- Demande complémentaire : retirer les raccourcis Ma classe/Amis/Boutique/Classement du haut de l’accueil, en conservant le menu. Réservation Layout.jsx/DesktopQuickLinks.jsx et contrôles d’accueil/navigation. Diagnostic et correctif sur cette branche, PR avant livraison.
- Diagnostic lecture seule déployé v23 : catalogue réel Google confirmé (notamment Gemini 2.5 Flash, 3.5, 3.6, 3.7 et 3.8 Flash). Endpoint de métadonnées seulement, mutualisé 60 s et filtré, aucune génération publique ni clé exposée. Après 503 répété sur les modèles précédents, le Prix utilise 2.5 Flash en priorité ; budget de réflexion compatible 1024, schéma et PDF intacts, reprise 503/404 bornée et même délai global, sans repli pour quota/permissions.
- Serveur v24 déployé et vérifié : dix fichiers identiques, JWT conservé, catalogue réel 200 ready:true et visiteur POST 401. 42 contrôles ciblés réussis, dont correction/PDF/source/grille, repli transitoire et refus quota/permissions. Validation réelle de la note demandée au propriétaire (aucune session/copie élève accessible aux tests). Journaux d’échec enrichis uniquement avec action/modèle/statut contrôlés, sans copie ni réponse brute du fournisseur.
- Accueil : bandeau de raccourcis masqué sur / et /accueil, liens conservés dans le menu et sur les autres pages. Test ordinateur déplacé sur Cours après vérification de l’absence sur l’accueil ; toutes ses assertions de liens/focus/AA restent présentes. Validation finale en cours.
- Retour réel du propriétaire : même erreur après v24. Nouvelle trace : 2.5 Flash répond 404 malgré sa présence dans le catalogue. La présence dans models.list n’est donc pas une preuve d’inférence disponible. Changement d’approche : diagnostic temporaire dans index.ts, protégé par capacité aléatoire 256 bits (empreinte seulement dans le module), JWT conservé, expiration absolue et nombre d’appels borné ; uniquement prompts/copie synthétiques et dossier public fixe, aucune copie ni session réelle. Retrait intégral du diagnostic après vérification. Objectif : vérifier réellement le fournisseur au lieu de demander des essais répétés au propriétaire.
- Preuves d’inférence réelle : texte simple accepté par 3.5/3.6 Flash mais 3.7 a dépassé 25 s ; correction du dossier complet sur 3.5 Flash : 503 avec message de forte demande. Deux vraies corrections du même dossier public et d’une rédaction synthétique ont ensuite réussi : 3.5 Flash Lite (200, cinq critères validés) et 3.1 Flash Lite (200, cinq critères validés). Aucun accès à une copie réelle. Le code final privilégie 3.5 Flash Lite avec 3.1 Flash Lite en repli, sortie 4500 tokens, sans configuration de réflexion incompatible. Autres actions inchangées.
- Déploiement final v27 : index.ts de production restauré, diagnostic par capacité supprimé ; dix modules identiques au dépôt, JWT conservé. Aucun secret, table ou donnée NAH modifié. 50 tests ciblés réussis (Prix, examens et questions de contrôle), 16 parcours accueil/menu/correction réussis, compilation réussie. PR #121 ; correctif principal af4c666c complété par cette reprise vérifiée. Dernière suite complète et publication de l’accueil en cours.
- Validation finale et livraison : PR #121 fusionnée, source bb44c8eb, compilation 12449202. CI 40229096739 réussie : 457 tests UTC/Europe-Paris sur 52 fichiers, compilation et 274 parcours navigateur. Pages 40229716544 réussie. Serveur v27 déjà contrôlé identique aux dix modules sources, diagnostic temporaire retiré ; correction réelle d’exemple validée avec chacun des deux modèles Lite.
- Limite du dernier contrôle : environnement de travail déconnecté en fin de publication. Contrôle GitHub poursuivi via connecteur (jobs, journaux et publication Pages tous réussis) ; le contrôle navigateur public complémentaire n’a pas pu être relancé. Aucun contrôle de CI supprimé ni fichier compilé modifié manuellement. La copie réelle du propriétaire n’a pas été lue ; seuls le dossier officiel public et la rédaction synthétique ont servi aux appels réels de diagnostic.

### EXCELLENCE-20261025-CODEX-12 - maxima de la grille affichée
- Demande : corriger la grille d’entraînement qui affiche chaque maximum avec un dénominateur /20. Réservation app/src/pages/Excellence.jsx et contrôle existant app/tests/parcours/excellence.spec.js. Les maxima restent 5/5/5/3/2, total sur 20 ; seul le libellé des maxima devient « points », comme dans la grille de remise. Aucun changement de calcul, Gemini, barème serveur ou sauvegarde. Source et journal sur branche fix/grille-excellence-points avant modification.
- Réalisé : maxima affichés en points dans la grille permanente, identiques à la grille de remise ; résultats obtenus toujours rapportés à leur maximum propre, total toujours /20. Référence source 065955d6, PR #123. Vérifications locales : 457 tests sur 52 fichiers, compilation (866 pages) et parcours complet de correction réussis avec vérification explicite des cinq maxima affichés puis de la note totale /20. Aucun contrôle supprimé. Publication CI/Pages et contrôle public consignés dans https://github.com/revizstmg/revizstmg.github.io/pull/123.
- CI #123 : 457 tests UTC/Paris et grille corrigée réussis ; publication bloquée par deux parcours historiques sans lien avec le libellé. Le parcours QCM s’arrête dès qu’il gagne des XP, même si une série parfaite ne produit aucune erreur ; l’audit de langues bascule directement la classe dark puis mesure pendant le changement de couleur. Réservation tests/parcours/parcours.spec.js et langues-inscription.spec.js, uniquement pour rendre ces scénarios cohérents et reproductibles, sans retirer les assertions d’erreurs ni l’audit AA. Branche fix/parcours-contraste-et-resultats ; aucune modification de produit ou de barème.
- Stabilisation validée localement : deux parcours réussis, assertions conservées. QCM avec tirage reproductible et poursuite jusqu’à observer à la fois XP et erreurs ; changement de thème par le menu réel, état attendu et fin des transitions avant audit AA. PR #124, complément de #123 sans modification de produit. La grille corrigée, le barème et les comptes restent identiques ; CI/Pages et contrôle public final suivis dans ces PR.

### CORRECTIONS-20261026-CLAUDE-01 - corrections issues de la vérification du contenu
- Demande : appliquer dans l'ordre les corrections proposées après la vérification des cours, exercices et doublons. Branche claude/corrections-contenu.
- Réalisé : choix des duels et tests de thème mélangés ; correcteur de saisie tolérant (dates, euros, %, accents, sigles) ; dates d'histoire-géographie sans distracteur compatible ; textes à trous sans fuite de la réponse ; 29 jeux rattachés au bon chapitre ; plages de 21 formules de l'atelier réalistes ; cinq erreurs de cours corrigées après vérification (DICP, burgers par jour ouvré, régimes de responsabilité civile, espaces ruraux, loi sur la Banque de France) ; tests anti-régression pour chacune.
- Non traité : les 18 chapitres d'arabe et d'italien de Terminale identiques à ceux de Première (réécriture à confier à un auteur qui lit ces langues, liste figée par tests/langues-clones.test.js), les 35 chapitres sans exercice et le texte « L'essentiel » qui annonce des notions absentes de certains chapitres. Un minimum de 3 questions par partie contredit tests/variete-chapitre.test.js : non appliqué.

### LANGUES-20261026-CLAUDE-02 - exercices des manuels de langues jouables sur le site
- Demande : proposer sur le site, dans son style, les exercices des guides PDF de langues (traductions, mots à compléter, etc.), identiques au PDF.
- Réalisé : composant ExercicesManuel sur la page Langues, alimenté par resources/langues/<langue>.json. Mêmes exercices, même numérotation et mêmes corrigés que le PDF (scripts/guides-langues.mjs). QCM, mots à compléter et classements corrigés automatiquement ; traductions et productions comparées au corrigé puis auto-évaluées, car plusieurs formulations sont justes. Filtre par leçon. Aucun changement de base de données ni de progression.
### SEO-20261026-CLAUDE-03 - titres et descriptions des pages de cours publiques
- Demande : corriger les titres trop longs (836 pages à plus de 65 caractères) et les descriptions coupées au milieu d'une phrase (806 pages) relevés par l'audit local.
- Réalisé dans app/scripts/pages-cours/generer.mjs : titre limité à 60 caractères environ (suffixe matière/niveau conservé, titre du chapitre raccourci, collisions rallongées pour rester uniques) ; description faite de phrases entières du cours puis d'un rappel de la matière. Après correction : 2 titres au-dessus de 65 caractères, 198 descriptions finissant par « … » (phrase unique trop longue). Tests de pages-cours resserrés.

### PERF-20261026-CLAUDE-04 - décalage de mise en page de l'accueil
- Constat (audit local, mobile émulé en 4G lente) : décalage cumulé de 0,42 sur l'accueil, seuil « bon » à 0,1. Cause : pendant le chargement de la page, le pied de page s'affichait sous un indicateur court puis était repoussé hors de la zone visible à l'arrivée du contenu.
- Réalisé : app/src/editorial.css réserve au contenu principal au moins la hauteur d'un écran, le pied de page reste sous la première fenêtre. Mesure après correction : 0,033 sur l'accueil et sur /#/accueil. Une première piste (indicateur de chargement plein écran) a été abandonnée : elle aggravait /#/accueil (1,10). Test stabilite-accueil.spec.js, vérifié rouge sans la règle et vert avec.
- Reste un décalage de 0,03 au remplacement de l'accueil statique par l'application, sous le seuil, non traité.

### SEO-20261026-CLAUDE-05 - titres complets des pages d'ensemble
- Constat sur le site en ligne : l'index /cours/ et les pages de matière avaient un titre coupé par « … » en milieu de phrase (« …toutes les… », « …cours et… »).
- Réalisé dans app/scripts/pages-cours/generer.mjs : titreChoisi() prend le premier titre candidat qui tient en 62 caractères sans coupure. Index : « Cours du bac STMG, Première et Terminale | RévizSTMG ». Pages de matière et de thème : variantes de plus en plus courtes. Deux titres de thème restent coupés (noms de thème de plus de 60 caractères). Test ajouté.

### PARCOURS-20261026-CLAUDE-06 - parcours pédagogique personnalisé
- Demande : un parcours vraiment personnalisé (objectifs + test de positionnement, plan semaine par semaine, calcul le plus performant). Choix du propriétaire : questionnaire d'objectifs et test, plan hebdomadaire, calcul local.
- Réalisé : app/src/data/parcours.js (moteur : maîtrise estimée, échéances par épreuve, séances courtes alternant les matières, faisabilité), app/src/pages/Parcours.jsx (/#/parcours), état `parcours` synchronisé (progression.js, store.jsx), carte sur l'accueil, onglet « Mon parcours », traductions hors ligne en cinq langues. Documentation : docs/PARCOURS-PERSONNALISE.md.
- Non fait : conseil rédigé par IA (coût et données à valider), mesure réelle des durées de travail par chapitre.

### VACANCES-20261027-CODEX-01 - parcours de vacances guidé et bilan
- Demande : réaliser les cinq éléments discutés (parcours de deux semaines, bilan initial gratuit, séances adaptées, bilan final comparable, présentation parent claire). Responsable Codex ; branche feat/parcours-vacances-stmg. Réservation avant code : nouveaux moteur/page/styles/traductions Vacances, entrées Home/Revise/Parcours et route App.jsx (partagé), tests et documentation. Extension indispensable annoncée au propriétaire : sauvegarde dans le dossier parcours existant, progression.js/store.jsx et parent.js/Parent.jsx si nécessaire pour partager uniquement un résumé agrégé avec le consentement existant. Aucun schéma ni réglage Supabase, aucun paiement ni restriction commerciale ajoutés.
- Point de départ : main e73db73b, parcours personnalisé de Claude #129 déjà intégré ; réutiliser sa sauvegarde et compléter son rôle, sans dupliquer le plan jusqu’au bac. Aucun chevauchement avec la seule PR ouverte #46 (documentation sitemap).
- Prévu : sélection courte de matière et chapitres, positionnement et bilan final avec questions disjointes dans le même périmètre, programme de huit séances avec reprise, explications et exercices tirés exclusivement des chapitres choisis. Résultats pédagogiques indicatifs et couverture mesurée honnêtement, pas de durée ni note inventée. Résumé parent révocable sans réponses privées. Validation unitaire, navigateur mobile/desktop et accessibilité avant fusion/publication.

- Réalisé sur la branche #130 : programme court sauvegardé dans parcours.vacances, choix par menus (un à trois chapitres), deux QCM disjoints, démonstration exclue des bilans, séances adaptatives et questions limitées à deux passages. Résumé parental agrégé borné dans le JSON subjects existant ; publication conditionnée au partage volontaire, aucune réponse privée. Aucun changement Supabase ou paiement.
- Premier contrôle local ciblé : neuf tests métier réussis (périmètre réel des deux niveaux, séparation des questions, reprise, adaptation, fin de parcours, consentement, fusion entre appareils et six langues). Le chargement de contenu dans la fixture a nécessité un délai explicite de 120 s ; assertions conservées. Compilation initiale réussie, 866 pages générées. Contrôles navigateur et validation complète de la version finale en cours ; pas encore publié.
- La CI a confirmé 568 contrôles réussis et relevé deux oublis d’intégration de la nouvelle route : redirection dans app/pwa/404.html et nom d’écran dans app/src/mesure.js. Extension de ces deux fichiers réservée avant correction, sans modifier la liste des écrans SQL : /vacances rejoint le compteur revision existant. Aucun contrôle retiré. Les fichiers compilés racine restent exclusivement générés par le workflow.
- Navigateur compilé : quatre parcours réussis (huit séances complètes avec reprise et bilans, AA à 320 px en allemand clair/sombre, partage activé/révoqué, navigation/remplacement). Le cinquième révèle le formulaire d’inscription global sur la présentation publique, pourtant lisible derrière. Extension réservée avant correction : Welcome.jsx (commun), ajouter /vacances aux pages publiques déjà exemptées, sans modifier la connexion ni l’onboarding sur les autres routes. Assertions de la visite sans compte conservées ; contrôle du rendu parent ajouté.
- Livraison source : PR #130 fusionnée, commit a4bf260d8c35158bd268c4a9c14b10b8e37f9288 (branche finale 0a2e939b). CI de branche 40512713981 réussie : 570 tests sur 62 fichiers en UTC et Europe/Paris, compilation et 286 parcours navigateur. Aucun contrôle supprimé ni empreinte pédagogique modifiée.
- Validation locale de la compilation finale : six parcours Vacances réussis, dont huit séances complètes, rechargement, bilans disjoints, partage/retrait et résumé parent, présentation sans compte et allemand 320 px clair/sombre. Inspection supplémentaire 390/1280 px en essai sans compte, création d’un programme de huit séances et audit AA du formulaire configuré en clair/sombre : réussis, aucune exception JavaScript. Requêtes Supabase et toute destination extérieure bloquées ; aucun compte réel ni copie d’élève utilisés.
- Publication : workflow main 40515284835 en suivi après fusion. Les fichiers compilés sont exclusivement produits par le workflow ; aucun schéma, secret, réglage Supabase, paiement ou donnée NAH modifié.
- Mise en ligne confirmée : compilation automatique 8f05d1f674ba61d82db19f1087286d4010fba4f2 (source a4bf260d). Étapes de tests de main réussies ; index HTTP public identique à celui de cette compilation (SHA-256 contrôlé). Vérification navigateur sur https://revizstmg.github.io/#/vacances : présentation anonyme sur téléphone sans formulaire d’inscription, essai synthétique sans compte sur ordinateur, création de huit séances et de six questions initiales, bilans disjoints, aucune exception JavaScript ni ressource publique en erreur. Appels Supabase bloqués, aucune écriture sur un compte réel. Captures locales inspectées.
- Les rapports GitHub restent asynchrones au moment de cette confirmation : Pages 40517470028 est encore indiqué en attente après un premier déploiement du même commit ; le contenu réellement servi et le parcours public ont été contrôlés indépendamment. Aucun échec connu de validation sur la version livrée. Livraison source #130 terminée ; ce complément de journal ne modifie aucun fichier applicatif.
### AUDIT-20261027-CLAUDE-07 - sept constats graves de l'audit d'utilisation
- Origine : audit « utilisateur novice » (agent B), constats B-01 à B-07 de gravité grave. Textes et affichage uniquement, aucune table ni migration.
- B-01 bilan IA : l'aveu « prévu dans Premium » passe avant la promesse dans Mes notes ; dans Bac blanc, l'indisponibilité de l'IA s'affiche sous la description, avant le formulaire. Le slogan de l'accueil est inchangé (choix éditorial du propriétaire).
- B-02 verrou « appli » : l'écran de verrouillage décrit d'abord la fonction (Coach, Personnalisation) avec des textes déjà traduits.
- B-03 : le bouton principal de l'accueil devient « Lancer ma séance du jour », avec une ligne sur les trois étapes.
- B-04 : un visiteur sans compte voit « Cet espace est réservé aux comptes » et un bouton de création de compte, plus « Ta session a expiré ». Non traité : les liens directs vers des pages de l'app (#/cours…) ouvrent toujours l'écran de connexion.
- B-05 : « générateur » et « série précédente » disparaissent ; le service d'IA est expliqué (Gemini, de Google) au lieu d'être seulement nommé.
- B-06 : en Première, le titre dit « Tes épreuves anticipées : juin 2027 (bac session 2028) », cohérent avec le bac blanc.
- B-07 : parcours : « Ton temps de révision ne suffit pas », heures écrites « 130 h 42 », valeurs courantes signalées, semaine entamée expliquée.
- Tests : tests/parcours/corrections-graves.spec.js, tests/textes-trompeurs.test.js. Traductions hors ligne en cinq langues.

### AUDIT-20261027-CLAUDE-08 - constats moyens et mineurs de l'audit technique (agent A)
- A-01 : les 56 badges (111 textes) et quelques textes isolés (matières, fiches photo, exemple de code de classe, sujet PDF) sont traduits hors ligne en cinq langues ; la page des badges n'appelle plus aucun service externe. Les pages longues (FAQ, guide, CGU, confidentialité, catalogue de formules) restent traduites automatiquement en ligne : non traitées.
- A-02 : la page de confidentialité dit, hors français, que seule la version française fait foi.
- A-03 / A-06 : lien d'aide du Coach IA, rose des erreurs et libellé actif de la barre du bas plus contrastés (le test de la barre du bas ne distingue pas l'ancienne version : garde-fou seulement).
- A-04 : le solde de pièces ne devient jamais négatif après la fusion de deux appareils.
- A-05 / A-09 : une horloge qui recule ne casse plus la série ; chaque gel couvre un jour manqué, tout ou rien (choix à valider par le propriétaire).
- A-07 / A-08 / A-10 : étoiles lisibles par un lecteur d'écran, message pour un paquet inconnu, minuterie du jeu Association nettoyée et état exposé.
- Tests : tests/audit-agent-a.test.js, tests/parcours/audit-agent-a.spec.js, tests/parcours/serie-et-gels.spec.js, test de solde dans tests/fusion.test.js.

### AUDIT-20261027-CLAUDE-09 - constats moyens et mineurs restants de l'audit (agent B)
- Corrigé : B-11 (casse de Mon espace), B-12 (carte parcours à 320 px), B-14 (consigne du texte à trous), B-15/B-16 (FAQ : gratuité « aujourd'hui », e-mail supprimé avec le compte, menu du profil), B-19 (phrase de la médaille), B-21/B-22 (libellés de la révision, « Minuteur de révision », phrase du coach à la 2e personne), B-23 (« 1 flashcard »), B-25 (« Ton niveau », langues alphabétiques, message sous le bouton grisé), B-26 (Allemand dans Mes notes), B-28 (date du bac proposée), B-29 (dates en minuscules), B-30 (progression : titre sans doublon, « Pas encore fait »), B-32 (pluriels de l'atelier), B-33 (outil d'un autre niveau masqué derrière un message), B-09 (prochain palier de série en une phrase), B-24 (introduction de la page Classe au vouvoiement).
- Non reproduit : B-13 (le tri affiche déjà un compteur et un retour juste/faux), B-27 (le format des milliers suit la langue de l'interface), A-11 à A-13 (à confirmer par l'agent A, sans défaut constaté).
- Reste à décider ou à faire : B-08 (glossaire séance/mission/défi/parcours), B-10 (allemand : « du » partout), B-17/B-18 (numérotation et chapitres qui se recoupent en Droit), B-20 (filtre de l'atelier par niveau), B-24 (masquer XP et badges côté professeur), B-31 (infobulles de l'en-tête).
- Tests : tests/audit-b-restant.test.js. Traductions hors ligne en cinq langues. Aucune table ni migration.

### AUDIT-20261027-CODEX-02 - neuf défauts fonctionnels et reprise maths
- Demande : « corrige tout » après audit de trois agents. Branche fix/audit-fonctionnel-20261027, base4786b1e1. Réservation : LiveMode.jsx, classroom.js, friends.js, Friends.jsx (périmètre Claude indispensable signalé au propriétaire), Vacances.jsx, PileCartes.jsx/FlashcardsPage.jsx, ExercicesManuel.jsx, SujetMaths.jsx et tests/traductions nécessaires.
- Objectif : résultat conservé à la révélation, envoi vérifié/reprise sans double score, exclusion vérifiée avec erreur, invitation refusée renouvelable, identité courante des duels, confirmation du remplacement Vacances entre filières, cartes identifiées séparément, brouillons de langues indépendants du filtre, erreur de chargement récupérable et reprise du sujet math. Aucun schéma/réglage Supabase, donnée réelle ou fichier compilé racine modifié à la main. Validation et publication à suivre.

- Réalisé : neuf défauts corrigés côté application, brouillon maths par compte dans l’onglet, messages traduits en six langues et détails dans docs/AUDIT-FONCTIONNEL-20261027.md. Les erreurs réseau ne sont plus assimilées à un succès ; réponses du Direct indexées par question et reprise idempotente, exclusion confirmée avant retrait, refus d’amitié renouvelable sans modifier le statut du destinataire.
- Validation locale : 596 tests unitaires sur66 fichiers réussis, compilation réussie (866 pages). Quatre parcours navigateur déjà réussis (cartes au même recto/XP, panne et filtres des langues, reprise maths sans nouveaux XP, remplacement Vacances entre filières annulé/confirmé) ; dernières vérifications Direct et changement de compte en cours. Aucun compte réel ni appel Gemini, aucune table/règle/secret Supabase ou donnée NAH modifié. PR #136 ; publication automatique après validation complète.

### AUDIT-20261027-CLAUDE-10 - constats de la deuxième vérification (agent B)
- B2-01 : « Fiche par photo » dit désormais que « Lecture classique (hors ligne) » reste sur l'appareil et que « Analyser la photo » envoie la photo à un service d'IA externe.
- B2-02 : confidentialité et CGU citent les aides générées par IA des chapitres (« Créer ma série », « Questions type de contrôle », tuteur de cours) et ce qui est envoyé.
- B2-03 : badge « Sommet » au niveau 31 (le vrai maximum). B2-04 : le bloc de jeux dit « Les N jeux du chapitre ». B2-05 : un jeu ouvert remonte la page. B2-06 : la notification de badge passe en haut de l'écran et ne bloque plus les clics.
- B2-07/B2-08 : FAQ et guide indiquent que le Coach et la personnalisation demandent l'appli installée, et un seul chemin pour rejoindre une classe (Mon espace).
- B2-09 : Mon espace d'un professeur remplace « Mes notes de classe » et « Rejoindre une classe » par « Mes classes ». B2-10 : l'en-tête du chapitre compte comme la liste du thème (cours, méthodes, études de cas). B2-11 : dates en calendrier grégorien et chiffres latins en arabe.
- B2-12 : FAQ et guide traduits d'un bloc (composant TexteRiche) dans les cinq langues, hors ligne. Les tests de panne de traduction utilisent maintenant les CGU.
- Tests : tests/audit-b2.test.js, tests/parcours/audit-b2.spec.js. Aucune table ni migration.
- Non traités : B2-13 à B2-15 et les constats mineurs B2-16 et suivants.

- Vérification navigateur terminée : les six scénarios ciblés passent, y compris Direct (panne, révélation, reprise, rechargement et vue hôte) et changement réel de compte dans l’interface sans rechargement (adversaire du duel correct). Tests réseau synthétiques seulement. Les premiers essais ont corrigé les sélecteurs des scénarios et leurs réponses de serveur simulé ; aucune assertion de résultat retirée.
- Intégration de main e9948496 (#135 de Claude) sans chevauchement de code ; les deux sections du journal ont été conservées. Suite locale de596 tests et compilation de notre correctif réussies avant cette intégration ; la CI de livraison validera aussi les nouveaux contrôles de Claude en UTC/Paris et tous les parcours avant publication.

- Validation finale de la version regroupée : compilation locale et huit parcours d’intégration réussis (six scénarios de l’audit et deux contrôles historiques du sujet de maths, dont AA). Sur GitHub, exécution 40558390555 réussie : 605 tests sur 67 fichiers en UTC et Europe/Paris, compilation de 866 pages et 310 parcours navigateur réussis. Aucun contrôle retiré. Les exécutions redondantes de branche et la version précédente de main ont été arrêtées au profit de cette validation complète de la version regroupée.
- Livraison : PR #136 fusionnée, source 34c5ce26056de703742d9289f270ad4edfc51d3e, compilation automatique f2ee5d65d0bdd8d78530998a29e8d20d6485b999. Reconstruction Pages 40561444060 réussie (build, report-build-status et deploy). Aucun fichier compilé modifié à la main, aucune écriture dans les comptes réels.

- Contrôle public final : index HTTP identique à la compilation publiée (SHA-256 bd076ebd96f5648f80745eb4c9bfaf23dc2ee58026c496fdc65f79e9281b647a). Navigateur Chromium à 390 px : deux cartes au même recto donnent bien 2/2, le brouillon du manuel est retrouvé après changement de filtre, aucune exception JavaScript. Captures inspectées. Requêtes Supabase et services externes bloqués pendant ce contrôle public ; aucune écriture réelle. Livraison terminée, détails et références dans la PR #136.

### AUDIT-20261027-CLAUDE-11 - mineurs restants des deux vérifications
- A2-03 / B2-17 : un seul format de nombre pour l'XP (« 12 345 »), helper `src/format.js`. A2-10 / B2-22 : pluriels réels dans la synthèse parent, « à l'instant », « Retirer ce compte », « Cartes acquises : 3 sur 4 ».
- A2-02 / A2-07 / B2-24 : heures du parcours avec virgule (« 9,5 h »), « Semaine entamée » cohérent avec le chiffre prévu. A2-01 : libellé actif de la barre du bas lisible en thème sombre (`--nav-actif`).
- B2-16 : « Pas tout à fait. » à la place de « Presque… » (six langues) et plus de doublon « Le mot manquant ». B2-18/B2-19 : badges « Endurant », « Collectionneur de favoris », « Expert Gestion & Finance ». B2-20/A2-09 : registre unique (vouvoiement côté professeur). B2-21 : « Mon espace », aide des langues sans « dans les réglages » dans les réglages.
- B2-23 : CGU (espace manquant, « mur », « rappel téléphone fermé »). B2-26 : message sous « Créer mon compte ». B2-27 : note sur les thèmes des épreuves anticipées. B2-30 : FAQ (Parent, essai sans compte, sauvegarde). B2-32 : phrase de la médaille.
- A2-08 : titres des domaines de l'atelier de formules traduits hors ligne.
- Non traités : noms et notes des 242 formules (traduction en ligne), B2-25, B2-28 (leçons de langues), B2-29 (débords à 320 px et en arabe), B2-31 (tirets des titres générés), A2-06 (cas pratiques : décision produit), A2-11 (minuteur au rechargement).

### AUDIT-20261027-CODEX-03 - liste B3/A3 et constats antérieurs
- Demande explicite : corriger l’ensemble du rapport collé (B3/A3 et restes B/B2). Base301be38a, branche fix/audit-b3-complet. Vérifier les corrections déjà livrées dans #137 avant toute reprise. Réservation : pages/composants cités par le rapport (MesNotes/NoteRevision, Home, CreateExam, Chapter/SignalerErreur, PhotoFiche, jeux VraiFaux/Calcul/Trou, badges/Shop/Parcours/Parent/Programme/GrandOral/Methodo/Coach/Profile/Welcome/Layout/StudyJourney/RevisionPath, formules, langues, traductions, manifeste source et tests nécessaires). Intervention indispensable dans les fichiers Claude et partagés annoncée au propriétaire ; aucune donnée, migration, règle, secret ou configuration Supabase/NAH modifié.
- Suivi détaillé par identifiant dans docs/AUDIT-B3-20261027.md. Les points relevant de comptes externes (Search Console, paiement, formalités légales) ne seront pas présentés comme réalisés sans preuve. Aucun chiffre pédagogique ou date officielle inventé ; vérification des sources pour le calendrier et le Grand Oral.

- Corrections B3/A3 réalisées sur la branche réservée : consentement visible, bouton d’examen et explications, affichage local/compte, badges de filière et historique, Vacances à capacité adaptée avec vérification préalable, synthèse de séance, filtre de formules par niveau, minuteur navigateur conservé en pause dans l’onglet par compte, statistiques élèves masquées pour les professeurs, XP de classe formaté et corrections de petits écrans/RTL. Traductions publiques intégrées aux cinq catalogues, paragraphes juridiques complets, terminologie et principales commandes allemandes revues. Sources officielles du calendrier et du Grand Oral lues et confirmées. Détail par identifiant et limites externes dans docs/AUDIT-B3-20261027.md.
- Validation intermédiaire : compilation de866 pages réussie,29 contrôles ciblés et15 parcours navigateur réussis. Les empreintes de sept thèmes changent intentionnellement (mots génériques exclus des trous et consigne SIG clarifiée), sans suppression de contrôles. Validation générale, derniers contrôles professeur/consentement et publication à suivre dans #139. Aucune migration, donnée réelle, configuration ou secret modifié ; aucun appel de génération facturé.
- Complément de validation :614 tests unitaires sur68 fichiers réussis localement ;17 contrôles navigateur ciblés déjà réussis sur les parcours et le consentement/professeur (15 initiaux, puis7 dédiés dont2 nouveaux). Captures de révision à320 px inspectées en français et arabe : aucun débord ni exception. Le test réseau du Grand Oral a révélé une double traduction de titres déjà traduits par le compilateur ; suppression de cette seconde traduction, sans renoncer au contrôle d’absence de transfert des brouillons. Les tests de panne/reprise restent exercés sur un contenu de cours non intégré, les pages légales étant désormais hors ligne.
- B3-20 renforcé côté client : un essai sans compte ne déclenche jamais la suppression distante même si une ancienne session reste dans le navigateur ; un compte doit avoir la session correspondante avant et après la désactivation du rappel. Aucun appel réel de suppression effectué. Documentation Supabase des sessions et changelog consultés pour ce contrôle ; aucune modification du service. Les libellés partagés du dossier Grand Oral sont aussi intégrés au catalogue hors ligne.
- Dernier contrôle local :18 parcours réussis sur traductions et B3 (dont Grand Oral sans aucune requête MyMemory, brouillon conservé et effacement local avec ancienne session sans suppression distante), puis26 tests ciblés de logique/auth/catalogues réussis. La suite complète locale a614 tests réussis sur68 fichiers. Le nom canonique de Gestion et finance est centralisé dans le rendu, y compris pour les libellés non traduits. Aucun contrôle retiré ; les tests de panne du traducteur ont changé de page parce que les textes juridiques sont maintenant intégrés hors ligne. Exécutions précédentes de branche remplacées par la validation de la dernière version.
- La validation complète de branche a relevé huit échecs avant publication : deux contrastes insuffisants sur les contrôles nouvellement exposés (minuteur et filtre de niveau), cinq attentes historiques devenues obsolètes (nom canonique de Gestion et finance, catalogue de filière par défaut, bouton d’examen visible mais désactivé) et un scénario de QCM qui choisissait toujours A et obtenait légitimement zéro bonne réponse. Contrastes corrigés, attentes mises à jour sans retirer les assertions métier ; le QCM vérifie toujours gain réel d’XP et erreurs avec des positions variées. Diagnostic indépendant : réponses toutes fausses =0 XP, réponses partiellement justes =gain effectif, aucune exception. Le scénario « Refaire mes erreurs » est rendu déterministe et ne saute plus son contrôle avant le bouton de résultat.
- Le parcours d’inscription, une fois le libellé canonique pris en compte, a révélé une régression de la reprise du minuteur : une clé de composant liée au compte remontait toute l’application et perdait l’étape de personnalisation. Le fournisseur du minuteur reste désormais monté ; seul son état est restauré, avant affichage, avec garde de propriétaire pour la persistance et l’échéance. Contrôle ajouté au parcours élève/professeur : le professeur ne récupère pas le minuteur de l’élève ; l’élève retrouve sa durée en pause au retour. Aucun compte réel utilisé.

- Après reprise :20 parcours inscription/comptes/Direct/langues/B3 réussis, dont l’isolation du minuteur et la fin d’inscription.86 tests de logique et badges réussis. B3-08 complété : la progression globale ne dépend plus des autres spécialités et des guides de langues non notés ; le nouveau test atteint100 % dans la Première et chacune des quatre spécialités de Terminale. Aucune notion ni contrôle supprimé. Validation générale de cette dernière correction à suivre.

### TRADUCTION-20261027-CLAUDE-12 - traduction hors ligne et cadre commun de l'IA
- Traduction : 688 phrases du code (formules et notes, Programme, Grand Oral, Méthodo, espace parent, CGU, confidentialité, Offres, FAQ…) traduites hors ligne en anglais, espagnol, italien, allemand et arabe, ajoutées à `src/localisation/public.*.json`. Les clés sont normalisées comme `publicKey` (espaces ramenés à un seul, sans espace aux extrémités) : `tests/traductions-cles.test.js` le vérifie. Piège rencontré : le service en ligne coupe les longs textes en morceaux de 450 octets, donc une clé relevée par réseau peut n'être qu'un morceau ; il faut la clé du texte complet.
- Garde-fou : `tests/parcours/hors-ligne-complet.spec.js` parcourt 23 pages en allemand avec trois profils et exige zéro requête vers MyMemory. Les cours (759 chapitres) et les exercices générés restent hors du périmètre : ils ne sont pas traduits hors ligne.
- IA : `src/data/ia.js` liste les sept fonctions qui envoient des données à un fournisseur d'IA, fixe un plafond local de 60 demandes par jour et par appareil (`reserverIA`, appelé avant chaque requête) et une phrase unique d'indisponibilité. `tests/ia.test.js` échoue si un appel d'IA est ajouté sans figurer dans la liste ni dans les pages légales. Confidentialité et CGU citent maintenant aussi « Excellence économique » et « Demande de révision ».
- Textes : « Lecture classique (sur ton appareil) » (le module de lecture est téléchargé une première fois), message d'IA indisponible identique dans le Bac blanc et la fiche par photo, plus de « voir la doc » montré aux élèves.
- Non modifié : aucune table, migration ni fonction Supabase ; l'IA payante n'est ni activée ni désactivée par ce changement (le serveur décide), le budget et le fournisseur restent à valider par le propriétaire.
- Garde-fou statique : `tests/traductions-code.test.js` fait passer le plugin de traduction sur tous les composants et exige que chaque phrase écrite dans le code (89 de plus que la collecte réseau : dossier de projet, Grand Oral rempli, infographies) existe dans les cinq livres. `tests/parcours/traductions.spec.js` simule maintenant un texte non catalogué en retirant « Foire aux questions » du livre anglais, puisque plus aucune page ne passe par le service.

- Intégration Codex de main691197b5 (#140) : cadre commun de l’IA, garde-fous et traductions de Claude conservés ; fusion à trois voies des catalogues avec normalisation des clés, paragraphes juridiques complets incluant les deux usages ajoutés, consentement et avertissement de premier chargement conservés. Tests de panne/reprise par suppression explicite d’une clé, contrôles hors ligne et confidentialité des brouillons conservés. Validation de l’ensemble regroupé à suivre.

### LIVRAISON-20261028-CODEX-B3
- Audit B3/A3 livré par #139, source `0612b4a3caf631297befb5108013696d654b2b22`, compilation automatique `8c377d79907b34f942955c3ac1cf6dff524d6338`. Intégration de #140 de Claude conservée. Aucun fichier compilé modifié à la main.
- Validation main 40609128021 réussie : 634 tests unitaires sur 71 fichiers en UTC et Europe/Paris, compilation de 866 pages et 322 parcours navigateur réussis, sans contrôle supprimé ni parcours ignoré. Publication Pages 40610317245 réussie ; publication ultérieure des statistiques 40676243034 également réussie.
- Accueil public identique au fichier compilé (SHA-256 `faf838cfcd48e4d117da8a5a72414e12fee72fda3f2d3227dc2d803ac109888a`). Réviser et CGU vérifiés publiquement à 320 px en français/arabe/allemand : aucun débordement, exception, échec de ressource du site ou appel de traduction externe. Coach accessible sans installation ; certains textes pédagogiques du Coach/cours restent traduits en ligne, hors périmètre du catalogue local.
- Contrôles synthétiques uniquement, services externes bloqués lors des vérifications publiques. Aucune donnée réelle, configuration Supabase/NAH ni génération facturée modifiée ou déclenchée. Bilan par identifiant et réserves explicites : docs/AUDIT-B3-20261027.md (Search Console, lancement commercial, décision de conseil supplémentaire, relecture linguistique humaine). Cette livraison documentaire n’altère pas l’application et ne nécessite pas de nouvelle compilation.

### BAC-20261028-CODEX-04
- Demande : combler l’espace sous la carte 03 dans Bac blanc. Périmètre : BacBlanc.jsx/CSS, traductions du bloc de conseils, contrôles visuels. Ajout d’un bloc utile de méthode avant/pendant/après l’épreuve, sans modifier les sujets ni les services externes.
- Réalisé : bloc « Une copie solide » sous la carte 03, conseils avant/pendant/après, lien vers Réviser ; colonne conservée sur ordinateur et empilement mobile. Textes ajoutés aux cinq catalogues. Compilation réussie (866 pages). Contrôle Chromium à 1280 px/français, 390 px/sombre et 320 px/arabe : aucun débordement ni exception, lien fonctionnel ; captures inspectées. Suite unitaire et validation GitHub à suivre dans la PR de livraison. Aucune modification des sujets ou de Supabase.

### PAIEMENTS-20261028-CLAUDE-13 - abonnements Stripe en mode test
- Décisions du propriétaire : mode test d'abord, offres Premium et Ultimate, prix TTC 9,99 €/mois et 90 €/an (Premium), 14,99 €/mois et 130 €/an (Ultimate), paiement par le compte avec case « 18 ans ou accord du représentant légal ».
- Stripe (compte de test) : produits, quatre prix par `lookup_key`, portail client, point d'entrée webhook. Dépôt : fonction `revizstmg-paiement`, migration `revizstmg_abonnements`, page Offres, section « Abonnements payants (version de test) » des CGU, traductions des cinq langues, `docs/PAIEMENTS.md`.
- Rien n'est appliqué ni déployé sur Supabase : migration, déploiement de la fonction et secrets Stripe attendent l'accord explicite du propriétaire (règle du projet). Sans cela le site affiche « Les paiements ne sont pas encore ouverts ».
- Tests : `tests/paiement.test.js` (prix, clés, session Checkout, signature du webhook, absence de clé dans le dépôt) et `tests/parcours/paiement.spec.js` (fonction absente, case obligatoire, paiement, abonnement actif, accessibilité à 320 px).


### BIENVENUE-20261028-CODEX-05
- Demande : retirer le carré autour du message de bienvenue. Périmètre : style welcome-hello dans index.css. Retrait du cadre de focus sur le grand bouton ; indication clavier reportée sur « Touchez pour entrer », sans changer la fermeture ni les textes.
- Vérification Chromium à 1280 et 390 px : aucune bordure/ombre/outline sur le message ; indication de focus soulignée sur le texte d’entrée ; touche Entrée ferme correctement l’accueil, aucune exception. Capture inspectée. Suite npm test lancée ; validation complète et compilation automatiques suivies dans la PR de livraison. Aucun contenu pédagogique ni Supabase modifié.

### ACCUEIL-20261028-CODEX-06
- Carte blanche du propriétaire pour rendre l’accueil plus esthétique et engageant. Périmètre : Home.jsx/CSS et traductions des nouveaux titres. Hiérarchie de séance, méthode et projets, progression et communauté ; aucune statistique inventée, aucun changement de logique pédagogique, de paiement ou de Supabase.
- Réalisé : nouveau titre court, bandeau uni conservant la personnalisation, mission sur papier crème, méthode sur fond crème en trois étapes, parcours/vacances côte à côte sur ordinateur, progression sauge et communauté vert profond. Explication du calcul rangée dans un volet accessible. Textes ajoutés aux cinq catalogues ; liens et logique conservés. Sept parcours accueil/stabilité réussis sur serveur de développement : 320/390/1280 px, Première/Terminale, arabe/sombre, accessibilité AA, reprise de fiche et absence de décalage au chargement. Captures ordinateur et arabe/sombre inspectées. Suite unitaire en cours ; compilation et validation complète conditionnent la publication automatique.

### ACCUEIL-20261029-CODEX-07
- Demande : simplifier fortement l’accueil autour des cours, de l’entraînement, de la classe et de la progression. Retrait des blocs commerciaux, méthode, missions, vacances, objectifs et trousse de cet écran ; les fonctions restent accessibles via leurs pages/menu. Périmètre Home.jsx/CSS, traductions et parcours adaptés à la nouvelle navigation.
- Réalisé : accueil limité au bandeau de reprise, trois destinations Cours/Entraînement/Ma classe et une synthèse de progression. Suppression des composants secondaires de cet écran, sans suppression de leurs pages. Ajout de Mon parcours et Vacances dans Plus d’outils du menu. CSS remplacée et réduite, nouveaux libellés traduits dans les cinq catalogues. Huit parcours accueil/stabilité/menu réussis à 320/390/1280 px (dont arabe/sombre et AA) ; reprise du dernier cours vérifiée. Deux contrôles de non-régression parcours/séance réussis ; contrôle final de la séance via Entraînement et suite unitaire en cours. Captures inspectées. Aucun changement de données réelles, de paiement ou de service externe.
- PR #148, source initiale 340dcdc5 : contrôle final réussi, l’élève atteint la première question depuis Accueil → Entraînement → Séance. Dix scénarios distincts réussis au total (le scénario séance a été rejoué après adaptation du chemin). La validation générale de GitHub reste obligatoire avant la publication.

### ACCUEIL-20261029-CODEX-08
- Retour propriétaire : ancien accueil toujours visible. Diagnostic : version source #148 fusionnée mais publication conditionnée aux parcours encore en cours ; site public encore ancien. 643 tests unitaires locaux réussis. Trois scénarios historiques recherchent des éléments volontairement retirés (trousse et bouton de séance sur l’accueil). Périmètre : adaptation de leur chemin de navigation, sans retirer leurs vérifications métier ni changer l’interface. Suivre jusqu’à confirmation publique de la publication.
- Trois parcours adaptés réussis (17,8 s) : bouton principal ouvre bien les cours ; étude de gestion complète via le menu (source, analyse, argument, évaluation, téléchargement) ; atelier de formules via le menu (validation, correction, bilan, maîtrise inchangée). Aucune assertion métier supprimée. Relance de la validation complète nécessaire pour publier l’interface déjà fusionnée.

### LIVRAISON-20261029-CODEX-ACCUEIL
- Accueil simplifié #148 (`f56790ae6e2c99ede3808dfa155a084792bc799e`) livré avec adaptation des trois anciens chemins navigateur #149 (`01ca1c87f319cb72d11e66937773ce69bcee6e8d`). Le premier suivi de livraison avait été annoncé avant publication ; le retour du propriétaire a confirmé que l’ancienne interface était encore servie. Exécution obsolète arrêtée, contrôles adaptés sans suppression des assertions métier, validation complète relancée.
- Exécution GitHub 40858828317 réussie : 643 tests unitaires sur 72 fichiers en UTC et Europe/Paris, compilation réussie et 328 parcours navigateur réussis (11 minutes), sans parcours ignoré. Trois scénarios ciblés de navigation également réussis localement.
- Compilation automatique `a92f308c4ba6c92901192666101c7db86fcd73b7`, publication Pages 40861043569 réussie. Accueil public identique à la compilation publiée, SHA-256 `07867d727a7235b06425c25d00a5b2b317d98c0b86d91f591a6116149e4a8fcb`.
- Contrôle réel de https://revizstmg.github.io/#/accueil dans trois contextes Chromium neufs : 1280 px/français/clair, 390 px/français/sombre et 320 px/arabe/sombre. Exactement trois destinations vers Cours/Révision/Classe, anciens blocs méthode/parcours/habitudes/mission absents, zéro débordement et exception. Services externes bloqués et données synthétiques ; aucune écriture dans un compte réel ou dans Supabase. Le rechargement de l’application existante peut être nécessaire pour afficher cette version.

### AUDIT-FONCTIONS-20261029-CODEX-09
- Demande explicite : deux agents pour vérifier toutes les fonctionnalités. Audit réparti entre apprentissage et comptes/navigation/social, worktrees isolées, base origin/main 8764de54. Inventaire de 44 routes et référence de validation complète récente (643 tests unitaires UTC/Paris et 328 parcours, exécution 40858828317). Relecture et explorations complémentaires ciblées ; aucun changement fonctionnel autorisé par cet audit. Rapports distingueront bugs reproduits, risques de code et intégrations réelles non vérifiées. Aucune donnée personnelle ni secret à publier.
- Deux rapports terminés : cinq constats apprentissage et cinq comptes/navigation, synthèse et preuves dans docs/audits/2026-10-29/README.md. Micro/formules/codes en priorité ; audio, filière et abonnements complètent les dix constats. Le coordinateur a rejoué les collisions de codes et le plantage des formules. Cinquante scénarios ciblés côté comptes, deux écarts StrictMode rejoués avec succès sur compilation ; six annales et cinq guides PDF contrôlés structurellement. Les appels réels IA/Stripe et contraintes Supabase appliquées restent non certifiés ; aucune modification fonctionnelle ni donnée réelle. Documentation et pièces synthétiques uniquement.
- Livraison documentaire : PR #151, commit initial c7ef6427 (deux rapports, synthèse, inventaire et preuves synthétiques). Validation documentaire : git diff --check ; aucun fichier de l’application ou de sa compilation modifié. Les dix constats restent à corriger dans un travail distinct.

### CORRECTIONS-20261029-CODEX-10
- Demande : corriger les dix constats de l’audit #151. Périmètre : cycle micro, audio/modal, atelier/reprise, filtre de séance, codes parent/ami isolés par compte, abonnements/requêtes et tests de régression. Branche fix/audit-dix-defauts, base 496f3997. Pas de changement de données réelles ou de configuration Supabase ; isolation client et réponses tardives traitées sans migration. Vérifier séparément l’état historique des codes côté serveur, que l’audit n’a pas certifié.
- Reprise du 30 octobre : neuf nouveaux scénarios navigateur réussis et six contrôles paiement historiques réussis en développement ; l’unique écart restant est le double appel d’état propre à StrictMode, à vérifier sur compilation. 651/652 tests unitaires passaient : contrat du stockage indisponible restauré (aucun code affiché si lecture impossible). Intégration de #147 de Claude (offres et droits d’accès) avant validation finale, sans retrait de ses protections. Après livraison publique des dix corrections, cinq agents indépendants seront lancés selon la nouvelle demande.
### ACCES-20261028-CLAUDE-14 - accès par abonnement
- Décision du propriétaire : gratuit = cours et exercices de base ; Premium = tout le reste et chaque fonction d'IA une fois par mois ; Ultimate = IA presque illimitée.
- Code : `src/data/acces.js`, `src/components/Reserve.jsx` (enveloppe les routes), `reserverIA(id)` avec quotas, messages d'accès dans les écrans d'IA, offres et CGU mises à jour, traductions des cinq langues. Détail et limites dans `docs/PAIEMENTS.md`.
- Limite : contrôle côté navigateur ; le quota d'IA doit être appliqué côté serveur avant d'activer l'IA payante. Aucune modification de Supabase dans ce changement.
- Tests : `tests/acces.test.js`, `tests/parcours/acces.spec.js` ; l'élève de test des parcours est Premium par défaut.
- Suite (29/10/2026) : blocage de l'IA côté serveur. Migration `20261029100000_revizstmg_ia_usage.sql` (table `revizstmg_ia_usage`, fonctions `revizstmg_ia_reserver` et `revizstmg_ia_rendre` réservées à la clé de service), `supabase/functions/examen-blanc/acces.js` branché dans `handler.js` (copie dans `fiche-vision`, qui exige désormais un compte). Migration appliquée et `examen-blanc` redéployée (version 30) le 29/10/2026 avec l'accord explicite du propriétaire, après vérification de l'état réel de la base et comparaison de la version en ligne avec le dépôt. Tests : `tests/acces-serveur.test.js` (base simulée) et scénarios SQL ajoutés à `supabase/tests/regles-acces.sql`.
- Période de grâce : comptes créés avant le 30/10/2026 = niveau Ultimate sans abonnement jusqu'au 30/11/2026 (site et serveur), bandeau d'information, tests `acces.test.js`, `acces-serveur.test.js`, `acces.spec.js`.

### ACCES-20261029-CLAUDE-15 - relecture par trois agents et finitions
- Trois relecteurs indépendants (sécurité, produit et textes, régressions) ont audité l'accès par abonnement ; chaque constat a été vérifié dans le code avant correction. Détail des corrections et des décisions restantes dans `docs/PAIEMENTS.md` (section « Après la relecture »).
- Code : `acces.js` (serveur et site), `revizstmg-paiement/index.ts`, `fiche-vision/index.ts`, `Reserve.jsx`, `PastillePremium.jsx`, offres, FAQ, CGU, confidentialité, traductions des cinq langues. **Non appliqué sur Supabase** : le redéploiement d'`examen-blanc`, de `revizstmg-paiement` et le réglage du secret `ACCES_REFUSE_TEST` attendent l'accord explicite du propriétaire.
- Correction d'une erreur de documentation de #147 : les sections « Passage en réel » et « Limites connues » de `docs/PAIEMENTS.md` avaient été supprimées par erreur ; elles sont rétablies et mises à jour.


### CORRECTIONS-20261030-CODEX-10 - intégration finale
- Version regroupée : 16 tests ciblés de stockage/session/séance réussis et 22 parcours sur compilation réussis (neuf régressions nouvelles, renouvellement parent, paiements et droits d’accès). Écart StrictMode disparu sur compilation, assertion exacte conservée. Garde d’identité ajoutée aussi avant les mises à jour de cache d’abonnement et toute navigation externe. Validation générale et publication à suivre ; les cinq agents ne seront démarrés qu’après confirmation publique.
- Intégration de #152 : création de compte depuis Offres, résiliation avant suppression, prix et règles de grâce conservés ; délai de paiement de huit secondes étendu au corps de réponse, gardes d’identité conservées. Documentation de Claude et restrictions non déployées restent intactes.
- Validation locale de la version intégrant #152 : compilation réussie, 28 parcours compilés réussis (régressions des dix défauts, codes parent, paiements et accès), 682 tests unitaires réussis sur le passage précédant cette dernière intégration. Aucune assertion retirée. La CI de #153 valide l’ensemble final dans les deux fuseaux avant publication. Références source : 25931f33, intégrations 968bbdce/6da0e293.

### LIVRAISON-20261030-CODEX-10 et cinq contre-audits
- Dix correctifs livrés par #153 (`cbfda015`), compilation automatique `a0ba33ca`. CI 41021772448 : 688 tests unitaires UTC/Paris et 349 parcours navigateur réussis, aucun ignoré. Pages 41023616609 réussie ; index public identique à la compilation (SHA-256 ee4c4c3cd58b4b6bbe47a9c14ebb4ee6a2583f0d4283c32f714703a0b2360ebb). Vérification publique du flux micro tardif réussie, et repro des codes désormais distincts dans la simulation. Détail dans docs/CORRECTIONS-AUDIT-20261030.md. Historique des codes en base non certifié et non modifié.
- Seulement après confirmation publique, lancement des cinq agents explicitement demandés : Première, Terminale, identités/social, examens/productions, transversal/mobile/accès. Chacun fait aussi un passage sur les grandes familles ; worktrees isolées a0ba33ca, serveurs distincts, pas d’échange de conclusions avant remise des rapports, aucune correction pendant cette campagne. Résultats à consolider avec preuves, couverture et limites des simulations.

### CONTRE-AUDITS-20261031-CODEX
- Consolidation documentaire après les dix corrections publiées #153 (cbfda015, compilation a0ba33ca). Cinq agents indépendants lancés ; deux rapports finaux et trois rédactions interrompues par limite d’utilisation. Journaux terminés récupérés, sans prétendre cinq audits exhaustifs.
- Trois nouveaux constats simulés : demande d’ami après changement d’identité, retrait de partage parent pendant POST, disponibilité du créateur d’examen sans délai. Pas de correction applicative pendant cette campagne. Résultats Terminale encore non conclusifs conservés. Rapports et scénarios synthétiques dans docs/audits/2026-10-30/README.md. Aucun accès/modification de données réelles. Documentation uniquement ; validation générale source déjà passée (688 unitaires UTC/Paris, 349 parcours).
### CORRECTIONS-20261031-CODEX-SOCIAL
- Demande : corriger les trois constats du contre-audit et ouvrir Amis/Boutique/Classe sans abonnement. Périmètre : gardes d’identité, séquencement parent, délai examen, accès et tests. Aucun changement de base ou données réelles.
- Réalisé : contrôles d’identité après lecture des corps REST/RPC et dans l’envoi d’ami ; publications et suppressions parent ordonnées par compte, ancien marqueur global ignoré ; disponibilité examen limitée à dix secondes avec réessai existant et conservation du prompt ; Amis/Boutique retirés des pages payantes, Classe déjà gratuite. Connexion et règles de propriété conservées.
- Validation locale : compilation, 39 tests unitaires ciblés et 16 parcours compilés réussis (dont les quatre nouvelles régressions). Ancienne assertion « /AMIS payant » adaptée à la demande, contrôles des autres pages payantes et normalisation conservés. Validation générale GitHub et publication restent à suivre avant annonce de livraison. Aucune modification Supabase.
- Complément après suite complète : une publication mise en file avant un changement de compte est annulée silencieusement (aucune requête sous le nouveau compte), comme le vérifie la régression account-code existante. 44 tests unitaires ciblés réussis et dix parcours supplémentaires de non-régression réussis (26 parcours locaux au total). La suite initiale avait encore chargé l’ancienne assertion /AMIS et relevé cette annulation ; les deux cas sont corrigés, sans suppression de contrôle. #156 fusionnée c20e5b0a ; publication suspendue jusqu’à validation de ce complément.

### LIVRAISON-20261031-CODEX-SOCIAL
- #156 (c20e5b0a) et #157 (b4a27b34) livrées. Validation finale 41198050177 réussie : 688 tests unitaires UTC puis Paris, 353 parcours navigateur réussis (11,3 min), sans parcours ignoré. Compilation automatique 52334f12 ; Pages 41199176704 réussie.
- Index public identique à la compilation : SHA-256 f396a12c41d50a4bfe36ccf5c7030ba42fb00033c727a0b58ac164bcbf21efe1. Quatre contrôles supplémentaires sur https://revizstmg.github.io/ réussis : compte gratuit Amis/Boutique/Classe, demande d’ami après changement de compte, retrait du partage pendant une publication, délai et reprise de disponibilité examen. Les réponses externes sont simulées ; aucun compte réel, paiement ni donnée Supabase touchés. Le correctif parent ordonne les requêtes de ce client ; l’état historique et la concurrence entre appareils ne sont pas certifiés par ces simulations.
- Documentation des cinq contre-audits regroupée dans #155 avec leur interruption explicitée. Documentation des offres actualisée pour les trois espaces gratuits.

### AUDIT-20261031-CODEX-DEUX-AGENTS
- Demande explicite : nouvelle vérification des options avec deux agents indépendants, après livraison #156/#157. Base a85d8102, compilation publiée 52334f12. Deux worktrees et serveurs distincts : apprentissage/examens et comptes/social/navigation, chacun avec passage transversal. Aucun partage de conclusions avant remise des rapports, pas de correction pendant l’audit. Réponses et comptes synthétiques ; services réels, paiements, messages et mutations Supabase exclus.
- Référence générale fraîche : CI 41198050177, 688 tests UTC/Paris et 353 parcours réussis. Les agents sélectionnent les parcours pertinents et ajoutent des sondes aux limites, sans imposer un nombre de défauts. Résultats et limites à consigner avant remise.
- Audit terminé : deux rapports finalisés, quatre nouveaux défauts reproduits puis contre-vérifiés par le coordinateur : profil A tardif écrasant le profil local B (C2-02), retrait parent bloqué après en-têtes/corps JSON suspendu (C2-01), photos 5 à 8 ignorées silencieusement (APP2-01), adresse matière/thème incohérente acceptée (APP2-02, URL modifiée requise). Aucune correction produit pendant ce travail.
- Comptes : 81 parcours ciblés distincts +60 unitaires réussis, deux sondes de défaut séparées. Apprentissage :77 exécutions,73 réussites, deux défauts et deux écarts de test explicités ; titre réussi à la reprise, capture géante non assimilée à une panne. Gratuité Amis/Boutique/Classe confirmée. Couvertures se recoupant, pas de total artificiel de fonctions uniques.
- Contrôles supplémentaires : index public identique à 52334f12 (SHA-256 f396a12c41d50a4bfe36ccf5c7030ba42fb00033c727a0b58ac164bcbf21efe1),867 URLs uniques avec fichiers présents, GET public examen HTTP200 ready=true sans génération. Services privés/IA/Stripe/RLS réels non certifiés. Rapports, sondes et preuves compactes : docs/audits/2026-10-31/README.md. Documentation uniquement, git diff --check ; référence générale CI41198050177 conservée sans relance inutile.
- Livraison documentaire : PR #158, commit initial 47cdc75b. Aucun fichier applicatif ou compilé modifié ; preuves JSON valides et contrôle git diff --check réussi. Les quatre constats restent à corriger.

### CORRECTIONS-20261031-CODEX-QUATRE
- Demande : corriger les quatre constats de #158. Périmètre : délai de lecture des réponses parent, identité après sauvegarde de profil, contrat de sélection photo et validation matière/thème. L’analyse photo sera limitée explicitement à quatre pages, conformément à la capacité serveur actuelle, sans sélection partielle silencieuse. Aucun changement de données ou configuration Supabase. Tests des quatre sondes et non-régressions, puis suivi jusqu’à publication publique.
- Réalisé : lecture JSON parent bornée à15s pour libérer la suppression ; garde d’identité après lecture du profil et avant mutation globale ; sélection photo limitée à4, refus intégral des lots trop grands, validation du client sans troncature ni omission d’image illisible ; limite et message traduits dans les cinq catalogues. Thème/chapitre vérifient l’appartenance à la matière, sans enregistrer une reprise invalide.
- Validation locale : compilation réussie,19 unitaires ciblés réussis,15 parcours distincts réussis (4 nouvelles régressions et11 non-régressions paramètres/codes/social). Le premier essai de route attendait un titre sans son émoji ; sélecteur adapté au titre réel, vérifications de refus et de reprise intactes. Suite générale et publication à suivre sur GitHub, avant annonce de livraison. Aucune modification Supabase.
- Validation générale 41204134848 :689 unitaires UTC/Paris réussis ;355 parcours réussis, un échec de temps de thème utilisant l’adresse invalide /subject/gf (la matière réelle est gestion-finance) et une instabilité de contraste du pied de page du lecteur agrandi (4,49:1 pendant l’animation). Périmètre complémentaire : corriger le chemin du test en vérifiant le titre du véritable cours, sans retirer les assertions temporelles ; utiliser la couleur de texte principale pour le pied de page. Nouveau passage ciblé puis CI complète nécessaire ; publication toujours bloquée par les tests.
- Complément compilé :12 parcours réussis, dont les4 nouvelles régressions, le lecteur agrandi sur320×568/390×844/844×390 avec contrôle AA conservé, le confort mobile/desktop et les deux contrôles de temps. Aucune assertion temporelle ou de contraste retirée.

### CORRECTIONS-20261102-CLAUDE-TESTEURS
- Demande : « Règle les… » après les six agents testeurs (rapports reçus : cours, paiements, IA ; trois agents interrompus par la limite d'usage). Choix du propriétaire : grâce = meilleur niveau, outils de thème réservés aux abonnés, liens adaptés, suites prouvées.
- Réalisé : acces.js (grâce, preuve des suites, ordre des plafonds), revizstmg-paiement (second abonnement, résiliation complète, session 30 min, export), pastilles/liens payants, tableau « Repères » en double supprimé (histoire Terminale), test de contenu durci. Détail : docs/PAIEMENTS.md.
- Déploiement des deux fonctions Supabase à faire après fusion (accord du propriétaire requis pour chaque déploiement).

### FINALISATION-20261102-CODEX-QUATRE
- Reprise après #161 de Claude : intégrer origin/main en conservant ses corrections et ses limites de déploiement Supabase. #159 est déjà dans la compilation 227bcef5 ; finaliser #160 (contraste et assertion de vrai cours), confirmer la publication, puis lancer les dix agents demandés sur une version gelée, par vagues de six maximum. Aucun changement des fonctions Supabase dans cette finalisation.

### LIVRAISON-20261102-CODEX-QUATRE
- #160 fusionnée05bd1531 après intégration complète de #161 sans écraser Claude. CI41503625386 réussie :691 unitaires UTC/Paris et359 parcours navigateur, sans parcours ignoré. Compilation f0f70220, Pages41506196286 réussie ; index public identique, SHA-256 c0cb4337d48b30af6dd6e3fe3556fea854d8b8a7f5e2ae60e7f2089c4d8ea309.
- Quatre contrôles publics supplémentaires réussis avec identités/réponses synthétiques : retrait parent au corps suspendu, profil tardif entre comptes, quatre photos et refus de tout lot supérieur, routes matière/thème et reprise. La sélection photo est explicitement limitée à4 ; aucune fonction Supabase redéployée par Codex. Les déploiements de fonctions mentionnés par Claude dans #161 restent hors de cette finalisation.

### AUDIT-DIX-20261102-CODEX
- Demande explicite après livraison : dix agents distincts et indépendants. Version gelée f0f70220, source05bd1531, compilation publique confirmée. Dix périmètres complémentaires avec passage transversal, worktrees et ports distincts, par vagues de six maximum. Aucun échange de conclusions entre agents, pas de correction produit pendant la campagne. Aucune donnée réelle ni appel fournisseur facturé. Couverture, preuves, erreurs d’outillage et intégrations non certifiées seront consignées sans imposer de quota de bugs.

### AUDIT-DIX-20261103-CODEX-CLOTURE
- Dix rapports terminés après reprise des quatre agents interrompus ; aucun lot achevé relancé. Sept constats distincts sur f0f70220 : OAuth% ; erreur duel cachée ; index de chapitre invalide modifiant le marqueur (doublon04/05 regroupé) ; résultat photo après reset ; attente photo ; Focus hors écran ; boucle de lecture parent. Les autres écarts d’outillage sont séparés. Rapports et preuves : docs/audits/2026-11-02/README.md.
- #162 de Claude publiée pendant la fin de campagne : délai90s photo ajouté après la version auditée. Ne pas présenter ce constat ancien comme une panne certifiée de la nouvelle publication ; intégrer ses corrections sans les écraser. Aucun changement produit pendant ces audits, aucune mutation réelle. Documentation validée par git diff --check.

### EPS-20261103-CODEX
- Nouvelle demande : activités du bac, barèmes et entraînements adaptés. Académie/lycée demandés ; en attendant, cadre national français sourcé dans la note du20février2026 BO9, annexes CCF/ponctuel et programme national2019 toujours référencé par Éduscol2026.26 activités/familles nationales ; barèmes locaux CCF explicitement distincts des grilles ponctuelles, aucune note locale inventée. Périmètre prévu : espace EPS depuis Cours/menu, références PDF, critères et repères nationaux, séances adaptées aux choix de l’élève, validation dédiée après les audits gelés. Aucun déploiement Supabase nécessaire.
### CORRECTIONS-20261103-CLAUDE-DIX-VERIFICATEURS
- Demande : « Corrige tout » après dix agents vérificateurs (contenu, exercices, accès, IA, paiements, outils, social, comptes, traductions, accessibilité). Quatre branches (code, SQL, traductions, contenu) fusionnées dans claude/corrections-verif10.
- Déploiements à faire après fusion, avec accord : examen-blanc, fiche-vision, revizstmg-paiement ; migration SQL après le site (voir docs/PAIEMENTS.md).

### SPORT-BAC-20261104-CLAUDE
- Même demande que EPS-20261103-CODEX (activités du bac, barèmes, entraînements adaptés), traitée par Claude sur la branche claude/sport-bac car aucune branche EPS n’était publiée. Codex : ne pas refaire en double ; relire avant d’ajouter ou de remplacer.
- Source : Annexe 1 (référentiel CCF EPS, bac général et technologique), BO n° 9 du 26 février 2026. Données dans app/content/commun/eps-bac.json (5 champs, AFL1/2/3 par degré, seuils nationaux du champ 1 seulement : les établissements construisent les autres barèmes — rien d’inventé) et eps-entrainements.json (21 familles d’activités, plans non officiels). Logique : app/src/data/epsBac.js ; page /sport-bac (Premium via PAGES_PAYANTES, texte français, data-no-translate sur chaque bloc).
- Câblage : App.jsx, navTabs.js, SiteMobileMenu.jsx, contenu.js (exclusion de l’import automatique), i18n sportBacTitle ×6, mesure.js (compté comme « guide », aucune migration), pwa/404.html (route). Tests : tests/eps-bac.test.js (24) et tests/parcours/sport-bac.spec.js (3). Aucun déploiement Supabase, aucune migration.
- À faire par un humain : relecture par un professeur d’EPS ; coefficient 6 issu d’une source secondaire (marqué comme tel dans le JSON) ; décision Premium ou gratuit.

### SITEMAP-ECHEC-20261020-RETOUR
- Retour après publication (consigné le 4 novembre 2026, d’après #46 du 20 octobre) : le propriétaire confirme que **les deux** entrées, sitemap.xml et sitemap.txt, restent en échec ; aucune action manuelle détectée. Le contournement texte n’a pas résolu le statut Google. Contrôle HTTP répété : les deux restent accessibles avec 200 et types MIME corrects. Rapport de diagnostic actualisé (docs/audits/2026-10-20/DIAGNOSTIC-SITEMAP.md) ; état du rapport robots.txt de Google demandé au propriétaire. Aucune nouvelle modification applicative justifiée à ce stade.
### RETRAIT-NOM-20261104-CLAUDE
- Demande du propriétaire : retirer « Matys DONAT » de partout. Fait dans les sources : pied de page (Layout), mentions légales (Cgu), politique de confidentialité (responsable du traitement au singulier), pages publiques générées (à propos, partager, texte de secours, llms.txt, fiches), livres de traduction ×5, docs/DIFFUSION-RESSOURCES.md, tests associés. Les fichiers compilés à la racine se régénèrent au prochain déploiement ; les captures d’audit historiques (docs/audits/…) ne sont pas réécrites. Le texte juridique est maintenant au singulier : à faire relire.
### AFFICHAGE-ENTREE-20261104-CLAUDE
- Demande : l’arrivée sur le site s’affiche mal (« Bienvenue » coupé en deux, texte parasite quelques millisecondes). Causes trouvées : (1) le texte de secours du HTML (pour les moteurs de recherche et sans JavaScript) s’affichait sans mise en forme avant l’app ; (2) le titre « Bienvenue » partait de 0,5 em d’espacement des lettres pendant l’animation, et pouvait donc se couper (césure) sur petit écran.
- Corrections : app/index.html (texte de secours masqué tant que l’app charge, montré après 8 s si elle ne démarre pas ; fond uni dès la première image), index.css (titre sur une ligne, plus d’animation d’espacement), Welcome.jsx (plus de césure). Test : tests/parcours/premier-affichage.spec.js. Aucun changement Supabase.

### EPS-20261104-CODEX-COMPLEMENTS
- Reprise après redémarrage : #164 de Claude déjà livrée, intégrée avec #165–167 sans écraser leurs changements. Un seul espace /sport-bac et même règle d’accès Premium conservée. Ajouts dans une vue complémentaire : 26 activités/familles du programme, distinction CCF/ponctuel, annexe 2 avec tableau exact du 800 m et trois PDF officiels inchangés, préparation de quatre semaines adaptée au niveau/durée/conditions. Les grilles locales CCF ne sont pas inventées. Référentiel détaillé, estimation et plans existants de Claude conservés dans la vue initiale. Validation en cours ; aucune mutation Supabase.
- Validation locale complémentaire : compilation réussie ;7 parcours EPS (dont les3 existants de Claude) réussis, contraste clair/sombre et320px, impression A4 de l’exemple sur3pages contrôlée.10 unitaires ciblés réussis (EPS et liens). Le contrôleur de liens accepte maintenant les ressources réellement présentes dans public/ sans ignorer les liens cassés. Le premier parcours du tableau800m utilisait getByLabel exact sur un label contenant les options ; remplacé par le rôle combobox et son nom accessible, assertions de score conservées. La suite générale et la publication restent à confirmer sur GitHub.
- #168 fusionnée0a72059c. Contrôle général local :747/753 réussites ; six échecs dans liens et traductions. Liens déjà repris dans #168 ; les cinq derniers échecs identifient onze textes littéraux absents des catalogues. Traductions ajoutées dans les cinq langues, aucun contrôle désactivé. Reprise ciblée :15/15 réussites (EPS, liens, traductions du code) ; nouvelle compilation et4/4 parcours complémentaires réussis, avec préparation à sec exclusivement dans les blocs autonomes. CI41859984510 en échec avant publication, ancien site conservé ; nouvelle suite générale nécessaire après le complément de traductions.

### EPS-20261104-CODEX-REMISE
- Livré dans le dépôt : #168 (0a72059c) et #169 (553a9221), compilation automatique d1ab982c. Un seul espace /sport-bac, compléments depuis le bouton « Les 26 activités et l’examen ponctuel », accès aussi depuis Cours. Référentiel et plans de Claude conservés, accès Premium inchangé. Sources et limites : docs/EPS.md.
- Étapes GitHub de la version finale41860538203 : tests unitaires UTC et Paris, compilation et parcours navigateur marqués success ;368 parcours recensés. Le statut global du workflow reste queued et ne doit pas être présenté comme une publication terminée. Local :15 contrôles ciblés réussis,7 parcours EPS réussis puis4 reprises sur la dernière préparation à sec, exemple PDF A4 de3pages contrôlé.
- Diffusion non confirmée au contrôle du4novembre,16:07UTC : Pages41862912742/41862910928 en attente, dernier build d1ab982c « building », sans erreur déclarée. Empreinte attendue de l’index a501574700371f8e028e44a24435d8d8ef1552e57591cd48bd65f70a344e2484 ; index encore servi b8a5210c1287bc1159057de21024f90cd260d9ab1e80e54b734d81bbb5f4031b, y compris en revalidation. Ne pas annoncer les compléments visibles en ligne tant que cette propagation n’est pas vérifiée.
- Une seule relance manuelle de Pages tentée après l’attente : refus HTTP403 « Resource not accessible by integration ». Aucun contournement ni changement de permissions. Le build automatique déjà demandé poursuit sa file. Contrôle navigateur public préparé mais non déclaré réussi sur l’ancienne publication. Aucun déploiement ou changement Supabase.

### EPS-20261104-CODEX-DIFFUSION
- Demande explicite : mettre en ligne. Les tentatives Pages d1ab982c sont déclarées errored dans l’historique, alors que les tâches restent actives/queued et que les relances Actions sont refusées « already running ». Annulations demandées ; aucun changement applicatif ou Supabase.
- Périmètre complémentaire : une commande manuelle Actions de reconstruction Pages avec les mêmes droits contents:read/pages:write que le circuit existant, sans changement de réglage d’hébergement. Garde SHA-256 de l’index compilé testé avant la demande de build. Aucun test supprimé ou désactivé ; validation du workflow puis suivi public.
- #171 fusionnéec2904f87 ; le workflow manuel seul n’est pas enregistré par GitHub (liste Actions absente, dispatch404). Activation sur modification de son propre fichier sur main uniquement, avec garde d’empreinte identique ; aucune exécution de diffusion sur branche de travail. Les tests applicatifs du circuit général restent inchangés.
- Journal natif du build126689410720 récupéré : checkout, archive et upload github-pages réussis ; le job de déploiement126689553668 n’a pas de journal (BlobNotFound). Le problème se situe après l’archivage, pas dans les fichiers EPS. Le simple POST de reconstruction via #171/#172 a réussi (job126702822697) mais n’a pas débloqué la diffusion.
- Passage de la commande ciblée aux actions officielles upload-pages-artifact@v3/deploy-pages@v4, sur ubuntu24.04, environnement github-pages/main existant et empreinte compilée obligatoire. Seul droit supplémentaire : id-token:write, requis pour l’attestation OIDC de deploy-pages ; aucun secret personnel ni réglage Pages changé. Les sources et les contrôles applicatifs restent inchangés.
- Publication directe #173 réussie : run41867656327, action deploy-pages « Reported success », index public a5015747 identique à la compilation. Le contrôle public révèle cependant les PDF EPS absents (404). Cause confirmée : scripts/publier.mjs copie seulement cours/a-propos/partager/excellence et ignore le dossier eps de dist. Périmètre : ajouter eps aux dossiers générés, tester copie et retrait des anciens PDF ; compléter la diffusion ciblée avec copie des trois PDF sources vérifiés par leur SHA-256. Aucun fichier compilé modifié manuellement.

### EPS-20261104-CODEX-EN-LIGNE
- Mise en ligne vérifiée : #173 (70556d9f) a publié l’interface par les actions officielles ; #174 (825ff7aa) corrige la copie des PDF ignorés par publier.mjs et complète l’archive Pages avec les trois PDF contrôlés par SHA-256. Six tests ciblés publication/EPS réussis, YAML et script de contrôle validés ; contrôles applicatifs généraux antérieurs conservés et suite du correctif de copie en cours41868662684.
- Diffusion complète : run manuel41869256324, job126711519614, deploy-pages « Reported success ». Empreinte publique de l’index a501574700371f8e028e44a24435d8d8ef1552e57591cd48bd65f70a344e2484 identique à la compilation vérifiée. Aucun réglage d’hébergement ni Supabase modifié ; environnement github-pages/main et attestation OIDC standard.
- Sonde publique réussie avec compte et abonnement synthétiques, services privés bloqués :26 activités, palier800m10/10 distinct de la note finale,8séances à sec ; zéro erreur JavaScript ;3PDF en HTTP200 et empreintes originales exactes. Preuve compacte : docs/audits/2026-11-04/eps-public.json. Une première sonde comptait avant le chargement différé ; attente DOM ajoutée. Le404 initial des PDF était réel et a conduit au correctif #174.
- L’annulation d’une ancienne reconstruction native a également annulé la première diffusion PDF (41868662255), car les demandes partagent la version de build. La relance manuelle seule41869256324 a réussi ; ne pas annuler une reconstruction associée pendant une diffusion directe. Fallback futur : workflow relancer-pages.yml, entrée empreinte_index de la compilation déjà testée.
- Cette note est préparée sur branche : attendre que la compilation automatique de #174 ait ajouté eps/ à la racine Git avant de la fusionner, afin que la reconstruction native déclenchée par une nouvelle modification de main contienne aussi les PDF. La diffusion directe actuelle les sert déjà et a été vérifiée.

### EPS-TRIO-20261104-CODEX
- Demande : simplifier autour de trois sports, catégorie homme/femme du référentiel, AFL1/2/3, performances actuelles/visées et fiche de préparation personnalisée. Périmètre : parcours unique en trois étapes, repères nationaux réutilisés sans barème local inventé, choix de trois champs distincts, fiche imprimable et choix conservés localement par compte. Références complètes existantes accessibles séparément. Aucun changement d’abonnement ou de Supabase. Tests de calcul, isolation des brouillons, parcours mobile et publication à vérifier.
- Réalisé : parcours unique sport/catégorie, objectifs puis fiche ; saisies strictes temps/distance/réussites, valeurs de référence associées au sexe du barème, AFL1/2/3 et répartition personnalisable, écarts et étapes intermédiaires, préparation adaptée aux26activités. Brouillon local isolé par compte, reprise après actualisation ; référentiel détaillé antérieur conservé séparément.
- Vérifié localement :760unitaires réussis ;36ciblés réussis ;11parcours EPS distincts réussis dont4nouveaux (fiche, validation, mobile/traduction/contraste, changement de compte). Première sonde interrompue pour séparer correctement les libellés des listes ; la reprise du bouton Retour cible le formulaire, sans retirer les contrôles. PDF d’exemple de3pages A4 inspecté. Derniers ajouts : masses/haies précisés, sous-points AFL1 conservés. Suite GitHub et contrôle public à confirmer avant annonce en ligne. Documentation : docs/EPS-TRIO.md.

### AUDIT-UX-20261104
- Audit indépendant demandé : parcours, clarté et ergonomie mobile/ordinateur sur source90c6a463. Comptes synthétiques, services externes bloqués ; aucune modification produit ni donnée réelle. Rapport et preuves dans le worktree audit/ux-complet-20261104.

- Deux défauts UX documentés et prouvés : partage flashcards hors écran/clavier et Focus plein écran (constat antérieur encore présent). Quatre propositions ergonomiques séparées. Contrôles synthétiques et interruption de l’environnement explicités dans docs/audits/2026-11-04/UX-INDEPENDANT.md ; aucune correction applicative.

- Complément après retour de l’environnement :68vues supplémentaires (34bureau sombre/français,34mobile sombre/arabe) sans débordement ni exception, contrôles légers uniquement. Preuves scan-resume.json ; suites interrompues non présentées comme réussies.
### AUDIT-FONCTIONS-20261104
- Audit indépendant des fonctionnalités et de la fiabilité, base90c6a463. Lecture du code et tests synthétiques uniquement ; aucune correction produit, mutation Supabase ou appel fournisseur réel. Résultats reproductibles et limites consignés séparément.
- Audit fonctions terminé : six défauts reproduits sur90c6a463, dont cinq anciens encore présents (boucle parent, photo après reset, erreur duel masquée, OAuth%, marqueur après index invalide) et un nouveau double envoi de création de duel de classe. Rapport et preuves : docs/audits/2026-11-04/01-fonctions.md. Trente-quatre unitaires et deux reprises navigateur légères réussis après incident d’environnement. Séries générales interrompues explicitement non revendiquées complètes. Aucun changement produit ou Supabase ; git diff --check.
### EPS-TRIO-DIFFUSION
- CI41903668644 réussie :760 unitaires UTC et Paris,372parcours navigateur, compilation72abb457. Index attendu c924cef174de0f546e68bd3d6d483732b7d3e00058655f324836eef8997be5a9. Diffusion41906553944 refusée car ancien déploiement90c6a463 encore actif malgré timeout natif. Ajout facultatif d’annulation du SHA ancien explicitement désigné dans le workflow Pages existant, mêmes permissions ; compilation contrôlée avant annulation. Aucun changement produit/Supabase.

### EPS-TRIO-ET-AUDITS-BILAN
- Deux audits indépendants réunis : huit défauts reproduits (six déjà signalés, deux nouveaux), alternatives et limites détaillées ; rapports 01-fonctions.md et UX-INDEPENDANT.md. Contrôles externes simulés ; aucune correction produit dans les rapports.
- EPS simplifiée livrée en source #176, compilation72abb457 ; CI41903668644 intégralement réussie :760unitaires UTC,760Paris,372parcours navigateur. Publication publique NON confirmée : index public reste a5015747 contre c924cef1 attendu.
- Pages indique un déploiement90c6a463 encore actif malgré timeout/annulation native. #178 ajoute une annulation ciblée dans le workflow existant, sans nouveau droit. Annulation manuelle acceptée par le job126844569062, mais publication toujours refusée «in progress deployment». Reprise séparée41907331023/job126845393854 même refus. Pas de nouvelle relance aveugle ni de changement de configuration d’hébergement ; blocage externe à signaler. Aucun changement Supabase.

### CORRECTIONS-HUIT-20261105-CODEX
- Demande : corriger les huit constats des audits du4novembre et publier le site. Périmètre : parent, fiche photo, messages de duel, OAuth, marqueur de chapitre, double envoi de duel et fenêtres partage/Focus ; régressions synthétiques puis validation et diffusion. Aucune modification de base, de données réelles ou de configuration Supabase prévue.
- Réalisé : huit corrections, annulation/invalidation vision et OCR, traducteur stable et requêtes parent protégées, alerte sociale commune, décodage OAuth unique, reprise/temps réservés au chapitre valide, verrou/transmission/réessai de duel avec UUID stable sur la clé primaire existante, portails body pour partage et Focus avec clavier et affichage paysage. Aucun changement Supabase réel.
- Validation ciblée : compilation réussie ;27unitaires ciblés réussis ;20parcours distincts couvrant huit régressions et non-régressions réussis (19 initiaux puis2duels, dont1nouveau réessai). Sélecteur du réessai précisé à main après ambiguïté avec le bandeau de synchronisation ; assertions conservées. Suite générale locale et GitHub/publication à suivre. Documentation : docs/CORRECTIONS-HUIT-20261105.md.

### LIVRAISON-HUIT-20261105-CODEX
- #179 fusionnée523c4ebb, compilation79d4fa01. CI42098945973 réussie :764unitaires UTC et Paris,391parcours directs et1réussi à la reprise. Les huit correctifs sont publiés : index public HTTP200 SHA2564b4a47454744f0daa35ca924c4c26e90f34ff28ad39e1fc65dd3388219b0ec1b identique à la compilation.
- Vingt parcours distincts sur les fichiers publics réels avec API/comptes synthétiques : dix-neuf réussis directement, puis la reprise du changement de compte après correction de sa sonde. Ce test lisait profile.firstName pendant la remise à zéro normale du profil ; profile?.firstName attend bien Bob sans exception prématurée. Trois répétitions locales et une publique réussies, aucune assertion supprimée, aucun changement produit supplémentaire. Preuve : docs/audits/2026-11-05/huit-public.json.
- Après cette confirmation publique seulement, lancement des cinq agents explicitement demandés : comptes, apprentissage, examens/outils, social/récompenses, ergonomie. Source figée79d4fa01, worktrees et ports4301à4305, compilation partagée en lecture seule et un worker chacun. Aucun échange de conclusions avant remise ni correction produit pendant les audits. Chaque amélioration sera notée1à10 avec preuves, solutions et limites.

### FINALISATION-CINQ-AUDITS-20261106
- Reprise après interruption des cinq agents par limite d’usage : résultats et preuves du5novembre conservés, reprise de la rédaction et des seules sondes sans verdict. Aucun lot déjà terminé relancé ; source étudiée79d4fa01, aucun changement applicatif. Consolidation des améliorations notées1à10 et de leurs limites, documentation seulement.
- Vérification de la livraison conservée : CI42102058237 réussie après fiabilisation du test de profil,764unitaires UTC/Paris et392parcours réussis sans reprise annoncée. Compilation8968dcbe sans changement de code applicatif par rapport à79d4fa01 ; index public toujours HTTP200 et empreinte4b4a4745 identique. Cette campagne ne modifie que la documentation d’audit.
### AUDIT5-COMPTES-20261105
- Audit indépendant comptes, auth, paramètres, parent, offres et sauvegarde sur79d4fa01. Lecture et simulations ciblées seulement, aucune modification produit ni service réel. Rapport noté1à10, preuves et limites à consigner.
- Reprise6novembre après limite d’usage : aucun parcours terminé relancé. Rapport comptes final :10améliorations notées4à9, dont export tardif après changement de session, code parent non confirmé et liens Privacy reproduits ; export incomplet et interprétation «non évalué» distingués.21parcours ciblés réussis,4microsondes réussies initialement et1reprise parent réussie après correction de casse du test. Aucun changement produit/service réel ; documentation et preuves compactes seulement.
### AUDIT-CINQ-OUTILS-20261105
- Audit indépendant documentaire des examens, outils IA/notes/copies/photo/OCR, Grand Oral/étude, Prix excellence, EPS et impression sur version gelée79d4fa01. Simulations ciblées uniquement, port4303, un worker ; aucune correction produit ni intégration réelle.
- Reprise du6novembre : finaliser les preuves et le rapport interrompus par limite d’usage, sans refaire les dix scénarios déjà réussis. Une reprise isolée du scénario de création est lancée ; aucun changement produit ou service réel.
- Audit outils finalisé le6novembre :9améliorations notées4à7, un bug d’impression de copie longue reproduit et une perte de préparation avant génération observée, autres propositions séparées. Lot initial10/12réussites ; création reprise seule réussie22,7s, quota non repris/non certifié. Rapport03-examens-outils.md et preuves PDF/JSON/sondes. Aucune correction produit ni intégration réelle, git diff --check.
### AUDIT-CINQ-APPRENTISSAGE-20261105
- Audit indépendant sur79d4fa01 : cours/exercices/révisions/formules/flashcards/langues et passage transversal, sans modification produit. Comptes synthétiques, réseau externe bloqué ; compilation partagée en lecture seule, contrôles ciblés un worker. Notes de priorité1à10 et limites à documenter.
- Finalisation le6novembre après limite d’usage : rapport02-apprentissage.md terminé, sept améliorations notées5à8, dont une collision d’identification des erreurs prouvée et deux mesures de reprise/longueur des langues. Quinze contrôles ciblés distincts réussis après reprise isolée des acquis ; capture géante et compteur sous charge explicités comme écarts non retenus. Aucun changement produit. Preuves synthétiques compactes et instructions de reproduction jointes.
### AUDIT-CINQ-UX-20261105
- Audit indépendant ergonomie/accessibilité/navigation/performance et lisibilité, base publiée79d4fa01. Compilation partagée en lecture seule, port4305, un worker et réseau simulé ; aucun changement produit ni fournisseur réel. Rapport noté1à10 à venir.
- Finalisation le6novembre après limite d’utilisation : lot18achevé17réussites+1timeout accueil allemand, reprise isolée réussie ; une microsonde de mesure/suppression réussie. Sept propositions UX notées3à7, aucun nouveau bug bloquant attesté. Précache réel12,68MiB non compressés/148assets, dont5PDF ; ne pas confondre avec transfert ou LCP. Rapport docs/audits/2026-11-05/05-ergonomie.md et preuves, aucune correction produit ni donnée réelle.
### AUDIT-SOCIAL-20261105
- Audit indépendant sur79d4fa01 : classes, amis, duels, classements, boutique et récompenses. Documentation seulement, comptes et réponses synthétiques, aucune donnée réelle ni mutation Supabase. Reproductions ciblées àunworker et lecture du code, sans compilation ni suite générale.
- Reprise du6novembre : série22parcours du5nov confirmée terminée/réussie, sans relance. Trois micro-sondes terminées sur comptes/réponses synthétiques : faux succès presse-papiers, semaine ancienne/diagnostic nouvel élève, différence de version de quiz sous réponseAPI remplacée. Rapport04-social-recompenses.md :10améliorations notées4à8, types/preuves/solutions/limites séparés. La modification de quiz côtéinterface n’est pas attestée ; pointpréventif, pas panne du parcours normal. Aucune modification produit/Supabase.
- Consolidation terminée : cinq rapports finalisés,43constats regroupés en40axes notés3à9/10. Trois regroupements explicites (non-évalué parent/professeur, reprise Réviser, copie des codes), sans perdre les références. Synthèse et priorités structurées : docs/audits/2026-11-05/README.md et priorites.json. Les prérequis commerciaux sont séparés des bugs reproduits ; scénarios API préventifs, limites de quota et incidents de test sont explicités. Contrôles documentaires JSON/liens/diff réussis ; aucun code produit ni données réelles modifiés.

### CORRECTIONS-ECONOMIE-20261106
- Demande : corriger toutes les fautes économiques relevées par deux audits indépendants. Branche dédiée depuis origin/main6538d65d, distincte des autres travaux en cours. Vérification des sources officielles, cours/exercices/corrigés et empreintes intentionnelles, tests puis diffusion. Aucune mutation Supabase ni modification du design.
- Corrections source104c7e66, PR182 :13axes harmonisés dans15fichiers économiques, deux relectures de diffs sans nouvelle erreur de fond.17contrôles ciblés réussis ; première suite générale770/772, deux index pédagogiques dérivés à actualiser. Régénération via npm run chapitres et MAJ_MISSIONS=1 ; aucun contrôle retiré. Validation finale à suivre.

### LIVRAISON-ECONOMIE-20261106
- PR #182 fusionnée : source 87fa6e6dbdb66145e10d7b489a69cb1c5892152e, compilation 2a42f9524dd9dae1af16ae6eb31708b154020fee. Treize axes économiques corrigés, déclinaisons harmonisées et deux index dérivés régénérés. Les rapports indépendants décrivent les constats avant correction ; le bilan est dans docs/CORRECTIONS-ECONOMIE-20261106.md.
- Validation finale locale : 82 fichiers, 772 tests réussis. CI 42223595260 réussie : 772 tests UTC, 772 à Paris, compilation et 392 parcours navigateur réussis sans reprise signalée. Les deux échecs initiaux d’index ont été corrigés ; aucun contrôle supprimé. Les services externes des parcours sont simulés, aucune mutation Supabase ni correction IA réelle.
- Pages 42225289684 réussie : huit pages publiques distinctes et l’index HTTP 200 vérifiés le 6 novembre à 13 h 28 UTC, empreintes identiques au commit compilé ; index SHA256 daf36858fb08b031c7edee296befc460fe8d58f0b990de3773a1432bdede77b7. Preuves dans docs/audits/2026-11-06/economie-public.json. Design et PDF officiels conservés. Le nouveau sujet 2025-2026 sur l’épargne appartient au chantier distinct encore non activé côté correction serveur.

### SECONDE-RELECTURE-ECONOMIE-20261106
- Demande : relancer deux agents indépendants sur la version économique corrigée et publiée. Base partagée 51a260055f654c01d1175437e7de41fe2fe327cc, produit inchangé depuis la livraison. Un agent cours et un agent exercices/sujets, chacun dans son worktree, sans échange de conclusions avant remise. Lecture et contrôles ciblés seulement ; aucun changement produit, Supabase ou appel de correction réel. Consolidation des preuves et limites à venir.
- Deux rapports terminés : quatre fautes cours, cinq fautes/exercices incluant une régression ; doublon obligations regroupé, soit huit points confirmés et quatre nuances séparées.94chapitres sondés par un agent, trois pages publiques vérifiées par l’autre ; quatre PDF historiques intacts. Rapports, synthèse et extraits de sonde dans docs/audits/2026-11-06/economie-seconde-*. Aucun changement produit ni suite générale, source51a260055 conservée.

### CORRECTIONS-SECONDE-ECONOMIE-20261107
- Demande : corriger les huit points confirmés et les quatre nuances des deux nouveaux rapports. Périmètre : contenu économique Première/Terminale, rattachement du tri, extraction du texte à trous, harmonisation des définitions/corrigés et index dérivés. Tests ciblés, suites requises et publication vérifiée ; aucun changement de design, de PDF officiel ou de Supabase.
- Réalisé : huit points et quatre nuances harmonisés dans les cours/définitions/corrigés, tri déplacé vers sa section couvrant les trois modes de financement, critère BIT autonome et marqueur anaphorique retiré. Deux index régénérés ; 39 contrôles ciblés réussis, dont plusieurs tirages des réponses générées et vérification des rattachements. Empreintes modifiées uniquement pour les thèmes économiques concernés. Suite générale et diffusion à suivre.

### LIVRAISON-SECONDE-ECONOMIE-20261107
- PR #185 fusionnée : source 3dff085822a9fd806315f61e4717b5f15f964ad1, compilation fa094850583268fd7a7b3bccf4a0c55b11bbf5de. Les huit points et les quatre nuances du second audit sont corrigés ; les rapports historiques décrivent l’état avant correction. Bilan et sources : docs/CORRECTIONS-SECONDE-ECONOMIE-20261107.md.
- Validation : 39 contrôles ciblés réussis, puis 779 tests locaux dans 83 fichiers. CI 42351443674 réussie : 779 tests UTC, 779 à Paris, compilation et 392 parcours navigateur réussis directement. Index régénérés avec les commandes du dépôt ; aucun contrôle supprimé. La génération MAJ_MISSIONS écrit le nouveau fichier avant que son premier processus ne compare l’ancien import en cache ; seul le contrôle dans un processus neuf est annoncé réussi.
- Publication Pages 42352316875 réussie. Le 7 novembre à 08 h 42 (Paris), index et 12 contrôles publics sur 11 URLs distinctes vérifiés HTTP 200 et empreintes identiques au commit compilé. Index SHA256 429261b18c6fc51dea88c198f184bb71c13c30f322bfa6bc94203115e4717242. Contrôles incluant les deux fichiers de contenu actifs du service worker, rattachement du tri à la section 7 et absence du marqueur «cet exemple». Preuves : docs/audits/2026-11-06/economie-seconde-public-corrige.json.
- Aucune modification de Supabase, de PDF officiel ou de design. Les services externes des parcours sont simulés, aucune correction IA réelle. Le chantier du nouveau sujet 2025-2026 sur l’épargne reste distinct de ce lot.

### AUDIT-EXERCICES-PROGRAMMES-20261107
- Demande : vérifier minutieusement tous les exercices et chaque notion par rapport aux programmes. Base edc03a2cb0daf0021e07539ff1cca06405647bbe. Inventaire de chaque matière/niveau, contrôle des banques et générateurs, réponses/corrigés/rattachements, relevé des définitions avec références primaires. Les contrôles mécaniques et les relectures sémantiques sont distingués ; aucune certification globale ni définition officielle unique inventée. Audit documentaire et sondes locales, aucune mutation du produit ou de Supabase, aucun appel de correction IA.
- Résultat documentaire : PR #187. Rapport `docs/AUDIT-EXERCICES-PROGRAMMES-20261107.md`, 26 constats et 4 précisions, sources applicables en 2026-2027. Catalogue de 1 818 couples terme/définition distincts par matière sur 751 sections actives ; 504 exercices de manuels, 169 formules. Les 29 thèmes hérités de langues sont séparés de la navigation actuelle.
- Contrôles : 158 tests pédagogiques existants réussis dans 9 fichiers ; cinq réalisations semées par section. Les 79 372 inspections incluent des répétitions, ce n’est pas un nombre d’exercices distincts. Quinze divergences de correction de langues, trois tolérances de calcul excessives et trois contre-exemples SQL reproduits ; ces derniers confirmés dans SQLite en mémoire. Les 15 alertes de banques héritées ont été triées et écartées du bilan actif ; aucune erreur du produit n’est déduite du seul scan.
- Livrable d’audit uniquement : aucune correction de cours n’a été appliquée dans ce lot, aucune publication Pages requise. Aucune mutation Supabase/NAH, aucune copie d’élève ni appel payant. La concordance officielle individuelle de toutes les notions, tous les distracteurs, les documents de compréhension et les productions IA futures n’est pas certifiée ; cette limite figure dans le rapport. Prochaine action documentée : corriger les constats, puis compléter cette concordance et recontrôler les exercices émis.

### CORRECTIONS-EXERCICES-PROGRAMMES-20261107
- Codex : demande explicite de corriger EX01–EX26 et NU01–NU04 du rapport #187. Branche fix/exercices-programmes-20261107, cours et banques, générateurs/correcteurs, programmes de maths 2026-2027, tests et index dérivés. Publication après validations. Aucune mutation Supabase ou de données élèves ; design conservé.
- Corrections intégrées pour les 26 constats et quatre précisions ; cinq manuels PDF régénérés. Contrôles ciblés : 28/28 ; index des missions : 10/10 dans un processus neuf ; empreintes intentionnelles et logique : 94/94 ; compilation complète réussie (857 pages publiques). Suite générale finale et parcours navigateur en cours, résultats définitifs à consigner. Bilan : docs/CORRECTIONS-EXERCICES-PROGRAMMES-20261107.md ; PR #188. Aucun contrôle retiré.

### COMPLEMENT-EXERCICES-PROGRAMMES-20261107
- La CI de la PR188 a validé les deux suites unitaires mais détecté quatre échecs navigateur : compteur figé à169 formules/845 questions au lieu du catalogue volontairement ramené à161/805, et nouveaux libellés sans traduction hors ligne. Publication main interrompue avant toute livraison. Complément : dictionnaires des cinq langues, attente navigateur actualisée sans suppression de contrôle, revalidation des scénarios concernés puis suites de publication.


### LIVRAISON-EXERCICES-PROGRAMMES-20261107
- PR #188 et complément #189 fusionnés : source finale 8fff5f15ac8a7c8949773b26623e04a3fbcbafe9, compilation 2a623b2b8920beb1c7876cbcd6136b25ebd3abff. Les 26 constats et quatre précisions de l’audit sont corrigés ; cinq manuels PDF régénérés, programmes/mathématiques et correcteurs harmonisés. Bilan : docs/CORRECTIONS-EXERCICES-PROGRAMMES-20261107.md.
- Validation finale locale : 792 tests dans 84 fichiers ; 28 contrôles pédagogiques ciblés, 27 contrôles de traduction et six parcours de reprise Formules/Hors ligne réussis. La première CI avait signalé quatre échecs (ancien compteur et traductions manquantes) ; ils ont été corrigés, sans retrait de contrôle. CI main 42380729414 réussie : 792 tests UTC, 792 à Paris, compilation et 392 parcours navigateur réussis directement. Les services externes des parcours sont simulés ; aucun appel de correction réel.
- Pages 42381922251 réussi ; 18 URLs publiques vérifiées HTTP 200, empreintes identiques à la compilation, dont cinq PDF et cinq dictionnaires. Preuves et script : docs/audits/2026-11-07/corrections-public.json et verifier-public-corrige.py. Aucune mutation Supabase/NAH ni donnée réelle d’élève ; design conservé. La correction des constats ne certifie pas individuellement toute sortie automatique future.

### TARIFS-20261107
- Décision du propriétaire : grille de lancement gratuite, Premium 9,99 €/mois, Ultimate 19,99 €/mois, Go exclusivement lycée à 20 €/élève/an + 500 €/établissement/an. Mise à jour des prix affichés, textes légaux, traductions, documentation de paiement et cohérence Stripe. Offres individuelles sans nouvelle formule annuelle ; conserver la reconnaissance des abonnements historiques. Quotas IA et accès aux fonctionnalités hors périmètre de cette modification de prix. Branche feat/tarifs-20261107 ; tests et publication après vérification.

- Réalisation tarifs : source f5e1997f9, contrôle navigateur précisé edc3f2875 ; PR #191. Offres, FAQ, CGU et cinq langues alignées. Go uniquement sur devis ; anciens abonnements reconnus, aucun quota ni droit modifié. Nouveau prix Stripe Ultimate créé à la première souscription authentifiée si nécessaire, avec vérification montant/devise/période, sans migration des abonnements existants.
- Validation locale : 798 tests dans 85 fichiers, compilation complète et 25 parcours paiement/accès/hors-ligne réussis. Un sélecteur de test ambigu entre 9,99 et 19,99 a été rendu exact, sans retrait de contrôle. Les parcours simulent Stripe et les données élèves.
- Fonction paiement déployée v9, verify_jwt=false conservé ; les trois fichiers relus identiques au dépôt. Contrôle public GET ?check=tarifs réussi : mode test, mensuel seulement, Premium999/Ultimate1999 centimes, Go2000+50000 annuels. Aucun prélèvement réel activé, aucune mutation de schéma ni données NAH. Publication frontend soumise aux contrôles automatiques ; preuve publique à consigner après livraison.

### LIVRAISON-TARIFS-20261107
- PR #191 fusionnée : source 4de56ff554a8158294fda73cf4daddab2314e19e ; compilation baea9934294c21aaa3dac6b0a8f46eb3853c33fe. CI main 42406451794 réussie : 798 tests UTC, 798 à Paris, compilation et 394 parcours navigateur. Vérification publique réussie : index.html, assets/index-BtV_2m_g.js et assets/Offers-CoBln7f4.js identiques octet par octet à la compilation ; grille Ultimate1999 et Go présente. Fonction paiement v9 contrôlée : tarifs alignés, toujours en mode test. Aucun paiement réel effectué pendant la validation.

### CREATION-EXAMEN-503-20261107
- Codex : diagnostiquer et corriger la création d’examen qui échoue après l’analyse. Journaux du 7 novembre : action generate, Gemini3.6/3.8 répondent503 ; aucune erreur de contrat relevée dans cette tentative. Vérifier les modèles accessibles, la stratégie de reprise et la conservation demande/quota. Branche fix/creation-examen-503-20261107 ; aucun changement de schéma ni de NAH.

- PR #193, correctif final b9f7bfb7f : incident complémentaire confirmé sur essai utilisateur (Flash2.5 génère404 malgré ses métadonnées ; appel suivant bloqué, worker WallClockTime/HTTP546). La v34 n’a donc pas résolu l’incident. V35 déployée : Flash3.5Lite en priorité, réflexion LOW,35s par tentative/90s global, passage au modèle suivant sur timeout, autres actions inchangées. Onze fichiers relus identiques, JWT requis conservé. Essai utilisateur final demandé, résultat encore attendu ; ne pas présenter les simulations comme une génération réelle réussie.
- Contrôles :61 tests ciblés de génération/accès réussis, puis801 tests dans85 fichiers au second passage général. Un faux positif de l’ancien contrôle de QCM temporel a été corrigé (4b339f1be) : vérifier l’équivalence avec la bonne réponse, dans les deux sens, plutôt que rejeter deux distracteurs tous deux faux. Ses10 tests repassent seuls ; aucun exercice ni contrôle supprimé. Première suite799/800 et CI800/801 avaient révélé ce faux positif. Pas de changement de schéma, secret ni de données NAH ; demande élève et contrats de qualité conservés.

### SUJETS-PRETS-20261107
- Codex : créer un catalogue de sujets préconçus pour demandes classiques, directement téléchargeables avec corrigés et barèmes, adaptés Première/Terminale et rattachés aux cours. Conserver le créateur personnalisé, aucun appel IA pour ouvrir ces sujets. Vérifications pédagogiques, calculs, contrats et navigation, puis publication. Branche feat/sujets-prets-20261107. L’utilisateur a confirmé entre-temps que la génération réelle fonctionne avec le correctif v35.

- Réalisation PR #194 :11 sujets (5 Première,6 Terminale), huit formats60min et trois120min,22 PDF séparant sujets/corrigés. Sources a75c9a437, relecture responsabilité6b8566181, publication/contraste3a9b55a7d. Catalogue léger3ko ; dossiers complets uniquement à la compilation. Aucun appel IA ni quota consommé à l’ouverture, aucun changement d’accès ou Supabase. Catalogue détaillé :docs/sujets/CATALOGUE-20261107.md.
- Vérifications locales :33 tests ciblés puis805 tests dans86 fichiers ; compilation et22 PDF réussis. Parcours :15/16 au premier passage (contraste du sélecteur sombre4,42 insuffisant), corrigé sans retirer de contrôle ;5/5 parcours finaux Sujets prêts réussis, notamment PDF quand génération indisponible et quota inchangé. Les trois profils de traduction hors ligne et les huit parcours de génération/correction personnalisées sont passés. Publication des nouveaux PDF ajoutée au script et vérifiée par5 tests ciblés. Inspection visuelle mobile/ordinateur et PDF de gestion-finance effectuée. Attendre la CI et vérifier les22 PDF publics avant de déclarer la livraison.

### PAGINATION-SUJETS-PRETS-20261107
- Complément à la même demande, branche fix/pagination-sujets-prets-20261107 : la relecture PDF a repéré un corrigé de gestion-finance sur4 pages, dont la dernière ne contenait que deux références aux cours. Les références des sujets prêts sont déplacées vers leur couverture et compactées ; le corrigé tient désormais sur3 pages sans retirer de contenu. Les examens personnalisés conservent leur mise en page. Contrôle PDF ciblé ajouté ; publier la version corrigée du catalogue.

### LIVRAISON-SUJETS-PRETS-20261107
- PR #194 et #195 fusionnées. Source finale ba746af33dad0a9e55e9382af1a076b3aa3f9b81 ; compilation24e5c642b60e1ffe97f9cb2077bb45ee1f6f4a41. CI42410854997 réussie :806 tests UTC,806 à Paris, compilation et399 parcours navigateur. L’exécution antérieure du catalogue avant pagination a été arrêtée au profit de cette version complète, sans suppression de contrôle.
- Pages42411947206 réussi. Les22 PDF publics répondent et sont identiques octet par octet à la compilation ; preuve :docs/audits/2026-11-07/sujets-prets-public.json. L’interface Bac blanc publique est aussi identique au fichier compilé et contient le catalogue. Onze sujets prêts disponibles, avec corrigés séparés, sans appel IA pour les ouvrir. Aucun changement Supabase, abonnement, quota ou données NAH. Références compactées sur la couverture des sujets prêts ; les PDF courts font3 pages et les versions deux heures5 pages.

### DEUX-SUJETS-MATIERE-20261107
- Codex : demande de deux sujets par matière et présentation esthétique sur le site (« film » interprété comme une coquille, conformément au contexte). Périmètre : catalogue existant de Bac blanc, deux choix par matière/niveau, cartes dans le style des annales, corrigés séparés et PDF immédiats. Ajout des sujets manquants avec cas distincts, références de cours et barèmes vérifiés ; ne pas modifier les annales, le créateur personnalisé ni Supabase. Branche feat/deux-sujets-matiere-20261107.

- Réalisation1e397da0c :20 sujets (10 par niveau), exactement deux par matière du catalogue ; sept nouveaux dossiers60min et deux nouveaux combinés120min,40 PDF séparés. Les cartes affichent une couverture dans le style des annales, les notions, la durée et les téléchargements ; deux colonnes sur ordinateur, une sur téléphone. Documentation :docs/sujets/CATALOGUE-20261107.md. Anciennes URL conservées.
- Validation locale :35 tests ciblés,807 tests dans86 fichiers, compilation des40 PDF et8 parcours navigateur réussis (sélection des cinq matières/deux cartes, téléchargement sans fournisseur/quota, contraste à320px clair/sombre, colonnes ordinateur et trois profils de traduction hors ligne). Rendu ordinateur inspecté. Contrats, références de cours et calculs vérifiés, aucun contrôle retiré. Aucune modification Supabase, NAH ou abonnements. Publication et preuves publiques à consigner après CI.

### LIVRAISON-DEUX-SUJETS-MATIERE-20261107
- PR #197 fusionnée. Source a035d7ab89708fcc21d0363d8cc0aa2c3dcbfa17 ; compilation5a0d573dd80a7fa70b4efc7cccd398370de6f7ed. CI42413452026 réussie :807 tests dans les deux fuseaux, compilation et399 parcours navigateur. Pages42414512886 réussi.
-40 PDF publics contrôlés, tous identiques octet par octet à la compilation :docs/audits/2026-11-07/deux-sujets-public.json. Interface publique assets/BacBlanc-BEEzGahX.js identique à la compilation, contenant les cartes et le nouveau catalogue. Deux sujets par matière et niveau du catalogue,20 sujets au total, présentation en deux cartes et sélection de matière. Aucun changement Supabase, quotas, abonnements ou NAH.

### REVISIONS-PREMIERE-TERMINALE-20261107
- Clarification du propriétaire : conserver les deux sujets déjà présents et ajouter deux sujets nouveaux « Révision Première-Terminale » dans chacune des deux matières du bac, Management et Droit-économie. Création de quatre dossiers inédits mélangeant explicitement les chapitres des deux années. Présentation séparant les sujets par niveau des deux révisions transversales ; celles-ci visibles avec une mention des contenus de Terminale pour éviter toute confusion. Les autres matières et anciens PDF sont conservés. Branche feat/revisions-premiere-terminale-20261107 ; validation, publication et contrôle public.

- Réalisation4986bcdd3, PR #199 :quatre dossiers inédits transversaux120min (deux Management, deux Droit-économie), chacun10 questions/8 documents/20 points. Répartition vérifiée5 questions Première/5 Terminale ; en Droit-économie5 questions par discipline. Anciennes20 entrées comparées à origin/main, strictement identiques. Banque24 sujets et48 PDF ; quatre choix dans les deux matières ciblées, autres matières inchangées. Les révisions sont visibles dans les deux vues avec mention explicite des notions de Terminale.
- Validation locale :36 contrôles ciblés puis809 tests dans86 fichiers, compilation48 PDF et8 parcours navigateur réussis (quatre cartes dans les matières ciblées, deux ailleurs, téléchargements, quota inchangé, mise en page320px et ordinateur, trois profils hors ligne). Les quatre nouveaux sujets tiennent sur5 pages et leurs références figurent sur la couverture ; PDF de management et rendu des quatre cartes inspectés. Pas de mutation Supabase/NAH, accès ou quota ; publication et contrôle des fichiers publics à consigner après CI.

- Livraison : PR #199 fusionnée, source9a84a339cd38e5b567d7336656277309a2783278 ; compilation408355ee27faaed5af90296ee79efd9bad6560d5. CI42416038283 réussie :809 tests UTC et Paris,48 PDF et399 parcours navigateur. Pages42417578935 réussi. Les48 PDF publics sont identiques à la compilation (docs/audits/2026-11-07/revisions-premiere-terminale-public.json) ; interface publique assets/BacBlanc-CN-EFdDc.js également identique, avec les nouveaux sujets. Aucun changement Supabase ou NAH.

### CORRECTIONS-PDF-20261108
- Codex : corriger les défauts des audits PDF examens et cours : caractères et calculs, pagination, répétitions et documents trop guidés ; rechercher le dossier officiel épargne manquant. Préserver les URL et barèmes, vérifier les PDF et publier. Aucun changement de base de données ; catalogue du Prix actualisé côté serveur.
- Réalisation : normalisation des comparateurs PDF, pagination des sujets prêts (Rivage4 pages), cinq annexes moins guidées, compilations signalées avec leurs sources ; police Unicode locale et sept activités distinctes/liens de cours pour les kits. Guides vidéo compactés : allemand44→43 pages, espagnol52→51, autres guides inchangés en nombre de pages. Session2025-2026 officielle « Le rôle de l’épargne » ajoutée (11 pages), original Banque de France et empreinte vérifiés. Rapports et décisions : docs/audits/2026-11-08/corrections-pdf.md.
- Serveur : examen-blanc v36 déployé ; comparaison avec v35 confirme que seul excellence-subjects.js change, JWT conservé à true, aucun schéma/donnée/secret ni NAH modifié. Relecture après déploiement confirmée. Les16 parcours ciblés sujets prêts/Prix/boutique réussissent, dont téléchargement d’un kit avec prénom arabe. Contrôles généraux et publication en cours ; ne pas annoncer la livraison publique avant vérification.

- Validation finale locale :814 tests/86 fichiers réussis ; compilation réussie (48 PDF). Les48 PDF ne présentent ni caractères NUL ni débordement latéral, aucun fichier/page vide. Les liens externes et le nombre d’exercices des cinq guides sont conservés après recomposition. Contrôles visuels : arabe/formules, chômage et bibliothèque vidéo espagnole. PR #201, réalisation224f3e42e. Suite initiale redondante interrompue ; la suite814 a terminé entièrement sans retirer de contrôle. Vérification publique après CI encore à consigner.

### CONTROLE-PRIX-ONZE-PAGES-20261108
- CI42464086413 :814 tests UTC et Paris et compilation réussis ;398 parcours réussis, deux échecs du contrôle Bac par niveau qui attendait10 pages pour le premier sujet. Le sujet2025-2026 en a11. Actualisation de cette attente à11, avec contrôle ajouté du titre et de l’URL2025, sans suppression de contrôle ni changement produit. Branche fix/controle-prix-onze-pages-20261108 ; vérifier les trois parcours concernés et relancer la publication.
- Les trois parcours Bac par niveau repassent après actualisation (Première, Terminale ordinateur et téléphone), titre2025 et onze pages contrôlés. Le reste du produit reste strictement celui de PR #201 ; seule cette attente navigateur change. Relance complète requise pour débloquer le workflow automatique.

### LIVRAISON-PDF-CORRIGES-20261108
- PR #201 et #202 fusionnées. Source finale08ccd7c4b4346c9c4d57b35b6f29e9cafad4431e ; compilationb2105fcfed50d03ba121ffea16a768bee36856e6. CI42465319988 réussie :814 tests UTC et814 à Paris, compilation,400 parcours navigateur. Pages42466709221 réussi. Nouvelle passe locale814 réussie également, plus les16 parcours ciblés et les3 parcours Bac actualisés.
- Les61 PDF internes publics sont identiques à la compilation, contrôlés en HTTP et par extraction (docs/audits/2026-11-08/pdf-corriges-public.json). Calculs sans NUL dans les48 sujets/corrigés, Rivage4 pages, guides allemand43/espagnol51 pages, dossier2025 onze pages. Les11 images et le texte du nouveau dossier sont publics et identiques ; police DejaVu et module de kits disponibles, interfaces Bac/Prix/PDF comparées à la compilation. Serveur examen-blanc v36 vérifié après déploiement, seule la liste des sujets diffère de v35, JWT conservé. Aucune mutation de base, donnée élève ou NAH ; aucun contrôle retiré.

### BOUTIQUE-SANS-SUIVI-ET-AUDIT-PDF-20261108
- Demande du propriétaire : relancer un agent sur tous les PDF, langues comprises, et un second sur la boutique. Les suivis personnalisés doivent rester réservés à Ultimate et ne plus être offerts dans les récompenses. Remplacer ces lots par des avantages du site réellement disponibles, sans promesse commerciale fictive ; préserver les lots déjà réclamés et la navigation. Audit PDF indépendant en lecture seule, compte rendu des limites et défauts confirmé. Branche fix/boutique-sans-suivi-20261108 ; pas de mutation Supabase.
- Réalisation : les anciens kits deviennent Envol (avatar/titre), Astral (avatar/bannière/titre et3 gels), Prestige (avatar/ambiance/titre et5 gels). Objets réellement équipables, IDs historiques conservés ; récupération explicite pour anciens reçus, sans gels/pièces recrédités ni abonnement activé. Textes et traductions adaptés, anciens téléchargements retirés de la boutique, description des avatars corrigée. Aucun changement des quotas/abonnements ni Supabase.
- Vérifications :27 tests ciblés de l’agent réussis,815 tests généraux réussis, compilation et16 parcours boutique/traduction puis6 parcours paramètres/récompenses réussis. Ancien parcours de téléchargement remplacé par collecte/équipement/persistance et contrôle d’absence de kit, sans retirer les contrôles de conservation des objets/gels. Dernier libellé avatar en cours de recompilation/contrôle navigateur.
- Contre-audit repris après interruption de l’agent par limite d’utilisation :61 PDF internes/503 pages comparés à la publication,19 URL de références PDF accessibles (original Besançon confirmé après reprise),219 liens de langues HTTP200. √ restait corrompu dans les PDF à la demande : reproduction47 NUL avant,0 après correction ; π/∞/≠ également normalisés et testés. Rapport et limites linguistiques :docs/audits/2026-11-08/pdf-contre-audit-complet.md. Pas de validation payante IA ni donnée élève.
- Validation locale finale de eedcade0b :815 tests généraux,33 contrôles ciblés finaux, compilation finale,16 parcours boutique/traductions et6 parcours paramètres/récompenses réussis. Rendu mobile inspecté ; aucun suivi PDF offert par les nouvelles collections. PR #204. L’audit couvre61 PDF internes conformes,19 URL de références PDF et219 liens des langues accessibles ; relecture linguistique non certifiée et exports dynamiques non exhaustifs signalés dans le rapport. Publication et preuve publique à consigner après CI.

### LIVRAISON-BOUTIQUE-SANS-SUIVI-20261108
- PR #204 fusionnée. Source dc920f32f1151c25d4283e3932eb6e8137fd221e ; compilationca73f78d82947c562f71074e0e8f1b43144f7efe. CI42487102257 réussie :815 tests UTC et815 Paris, compilation et401 parcours navigateur. Pages42488690977 réussi.
- Index public, entrée active assets/index-DnSpZfYy.js, boutique assets/Shop-CyzXJtjq.js et générateur PDF actif comparés octet par octet à la compilation. La boutique active contient les objets de remplacement, sans bouton de kit PDF ; le générateur actif inclut la racine carrée normalisée. Les61 PDF publics sont également conformes à la compilation. Preuve : docs/audits/2026-11-08/boutique-public.json.
- Aucun suivi pédagogique personnalisé n’est accordé par les lots ; Envol/Astral/Prestige sont des collections de profil. Récupération des anciens reçus, absence de double gel/pièce et équipement/persistance vérifiés. Réservations de mois Premium/Ultimate conservées aux anciens seuils, sans activation automatique. Audit PDF et limites linguistiques dans pdf-contre-audit-complet.md. Aucune modification Supabase/NAH, aucun appel IA réel ni contrôle supprimé.

### SIX-DEFAUTS-SITE-20261108
- Codex : demande de corriger les six constats des audits comptes/apprentissage et l’incohérence des suivis Ultimate. Périmètre : police PDF adaptée aux notations, délai Auth, CTA XP gratuit, niveau de formule, accueil petit écran, langue audio et restriction des parcours personnalisés Ultimate cohérente avec les offres. Préserver les données et les fonctionnalités existantes ; tests de régression, compilation, publication et vérification publique. Pas de mutation de base Supabase.
- Implémentation terminée : police Unicode PDF, Auth borné et erreurs annoncées, XP vers cours gratuits, f33 Terminale, CTA petit écran, voix par paquet conservée, parcours/vacances Ultimate avec données préservées et textes cohérents. Local : suite complète 819 tests réussis avant le dernier test de partage, puis 32 tests ciblés réussis dont le partage ; compilation réussie ; 19 scénarios navigateur contrôlés (16 initiaux réussis, 3 repris après correction/accessibilité et sans contention), et les 8 scénarios parcours/nouveaux contrôlés avec reprise Auth validée sur le dernier build. Aucun contrôle supprimé. Publication et contre-vérification publique à suivre.

### LIVRAISON-SIX-DEFAUTS-SITE-20261108
- PR #206 fusionnée. Source `88facf8f5d6ca16511da3b6fd6bd8c58ee746ee2`, fusion `07e26a7b4acaeb993c722819695ad3d34626603e`, compilation publiée `c0b7632c501048ea31866879f8a0028af8e89584`.
- CI `42519630540` réussie : 820 tests UTC, 820 tests Paris, compilation et 406 parcours navigateur. Pages `42521268912` réussi.
- Index public, entrée active, Home et son CSS compact, Revise/audio, Boutique, Bac blanc/PDF, Vacances et Offres comparés octet par octet à la compilation. Police Unicode embarquée confirmée dans le module PDF actif ; les 61 PDF publics correspondent également à la compilation. Preuves : `docs/audits/2026-11-08/six-corrections-public.json` et `six-corrections-pdf-preuve.json`.
- Les six défauts reproduits sont corrigés ; les parcours/programmes personnalisés sont cohérents avec leur réservation à Ultimate, sans effacement des objectifs. Aucune mutation Supabase, donnée NAH, IA réelle ni contrôle supprimé. Les tests réseau/abonnement sont simulés ; ils ne remplacent pas une recette des politiques RLS ou OAuth avec de vrais comptes.

### AUDIT-CINQ-AGENTS-SITE-20261108
- Codex : demande explicite de lancer cinq agents indépendants pour vérifier tout le site. Audit en lecture seule du produit : comptes/navigation/accessibilité, classes/social/récompenses/boutique, cours/exercices par niveau, révisions/progression/outils, examens/PDF/productions. Chercher des reproductions nouvelles au-delà des tests existants ; produire preuves, priorités et limites. Aucun changement produit, aucune mutation Supabase/NAH, aucun envoi ni achat réel. Rapports séparés dans docs/audits/2026-11-08/cinq-agents/ ; synthèse et références à consigner.
- Reprise le 9 novembre : les cinq agents initiaux ont été interrompus par une limite d’utilisation. Cinq volets relancés pour exploiter les preuves déjà produites et terminer les sondes ciblées. Ne pas comptabiliser les tentatives interrompues comme des audits complets. Rapports finaux dans docs/audits/2026-11-09/cinq-agents/ ; produit toujours inchangé.
- Bilan terminé le9novembre : cinq rapports et une synthèse dans `docs/audits/2026-11-09/cinq-agents/README.md`. Neuf familles de défauts confirmées : rattachements manuels hors chapitre ; OAuth/profil/motdepasse sans délai complet ; départ de classe non cohérent avec le profil ; corpsPOSTgroupe non borné ; audio long sur petit écran ; faux succès presse-papiers ; préparation catalogue examen non bornée. Les quatre cas pédagogiques sont regroupés en une seule famille. Deux formulations supplémentaires à clarifier.
- Couverture :32 tests contenu récupérés,15 tests boutique de reprise,14 parcours révision (11+3),7 sondes/contrôles comptes,2 interactions et2 sondes sociales,34 parcours examens (20+14). Contenu :110thèmes/861sections/4320jeux/5332QCM pour un tirage, fauxpositifs antérieurs écartés.61PDF/503pages contrôlés,10modules/styles publics et61PDF conformes à main ; sitemapXMLvalide858URL. Les pannes sont simulées, les limitesOAuth/IA/RLSréels sont explicites. Pas de correction produit appliquée ; audit seulement.
- Rapports et preuves partagés dans la PR #208 (`audit/cinq-agents-site-20261108`), documentation uniquement. La synthèse sépare les neuf défauts, deux clarifications et les contrôles externes non exécutés. Pas de nouvelle compilation nécessaire : aucun fichier produit ou test suivi modifié.

### CORRECTIONS-NEUF-DEFAUTS-20261109
- Codex : demande de corriger les neuf constats de l’audit cinq agents et ses deux clarifications. Périmètre : rattachements pédagogiques manuels ; échéances complètes Auth, profil et corps POST sociaux ; sortie de classe cohérente ; copie du code ami ; dialogue audio mobile défilant ; préparation du catalogue d’examen bornée. Préserver données, droits et questions valides ; reproductions et contrôles ciblés puis publication et vérification publique. Pas de mutation de base Supabase/NAH ni appel IA réel.
- Réalisation : questions manuelles GF/mercatique/RH/SIG recentrées sur le cours, identifiants conservés ; une seule affectation SIG corrigée. Délais complets OAuth/profil/mot de passe/POST sociaux, fragment OAuth nettoyé immédiatement et contrôle du compte, catalogue d’examen borné à30s. « Changer de classe » ouvre désormais sa gestion sans suppression implicite ; copie ami confirmée après succès réel ; dialogue audio borné et texte défilant. Deux formulations corrigées dans les six langues. Aucun schéma, secret, donnée réelle ni droit d’abonnement modifié.
- Contrôles locaux :12 nouveaux tests ciblés réussis et33 contrôles Auth/classes initiaux réussis ; empreinte actualisée uniquement pour4thèmes voulus, compilation réussie ;11parcours de codes de classe réussis et7nouveaux scénarios réussis après correction de trois attentes de test (pas de suppression de contrôle). Suite complète en cours, puis CI/publication. Détails : `docs/audits/2026-11-09/corrections-neuf-defauts.md`.
- Reprise de finalisation : la suite complète a terminé avec831contrôles réussis et1écart d’index léger SIG (832exécutés). Régénération par `npm run chapitres` : seule la valeur du chapitre SIG déplacé change, de2à1 exercice compté. Reprise des contrôles chargement/contenu et de la compilation ; ne pas supprimer ni assouplir le contrôle d’index.
- Les18contrôles repris (chargement, empreinte et jeux ciblés) passent après régénération ; seules quatre empreintes thématiques et une valeur de l’index SIG sont modifiées. Les7nouveaux parcours navigateur passent, ainsi que les11contrôles de codes de classe. Compilation finale puis CI complète et vérification publique avant annonce de livraison.

- Livraison finale : PR #209 fusionnée, source `39927b595`, fusion `6cccaaed1`. CI [42629978126](https://github.com/revizstmg/revizstmg.github.io/actions/runs/42629978126) réussie :832 tests UTC,832 Paris et413 parcours navigateur. Compilation publiée `fa47c17f0`, Pages [42632573165](https://github.com/revizstmg/revizstmg.github.io/actions/runs/42632573165) réussie. Index public,15 modules/styles actifs et61 PDF identiques à cette compilation ; preuves `docs/audits/2026-11-09/corrections-publication.json`. Les neuf défauts et les deux formulations sont corrigés. Contrôles réseau/IA simulés ; aucune mutation Supabase/NAH.

### PARCOURS-AVENIR-20261109
- Codex : création demandée d’une rubrique d’orientation avec questionnaire précis. Périmètre : 48 questions d’intérêt et 8 questions de contexte, bilan explicable, études après STMG, liens officiels et prochaines démarches ; navigation mobile/desktop, reprise via sauvegarde existante. Aucun diagnostic psychologique, score d’admission, appel IA ou changement Supabase. Préserver l’accès Ultimate au parcours de révision existant.
- Réalisation : route gratuite `/parcours-avenir`, huit domaines d’intérêts et huit critères de contexte, neuf étapes, reprise/effacement et bilan imprimable. Pistes expliquées et formations/métiers illustratifs, règles du calcul visibles, inconnues distinctes des refus, aucune note d’admission. Données dans le dossier existant avec date propre, sans effacer les objectifs de révision ni modifier les droits Ultimate. Menu desktop/mobile et onglets personnalisables ; libellé du menu dans les six langues, textes via `TextePublic`. Sources Onisep, Avenir(s), Parcoursup et CROUS accessibles (HTTP200).
- Local :6 nouveaux tests unitaires réussis et3 nouveaux parcours navigateur réussis après correction d’un conflit de traduction JSX ; rendu mobile et desktop inspecté, compilation réussie. La suite complète a détecté deux omissions de route404/mesure, corrigées sans changer la base ;11 tests intégration/règles repris réussis. Suite complète et compilation finale en cours ; publication et vérification publique à suivre. Détails `docs/PARCOURS-AVENIR.md`.
- Complément avant livraison : la première suite complète a terminé à831 réussites sur838, avec les2 oublis de route déjà corrigés et5 contrôles de catalogues de traduction manquants. Complément des cinq catalogues avec les textes, questions, options, conseils et métiers publics (environ190 entrées nouvelles par langue), retouches de formulations et calcul explicitant les deux réponses positives. Traductions de départ automatiques, contrôle de couverture et retouches ciblées ; pas de certification par des locuteurs. Ajout de5 contrôles hors ligne et d’un parcours anglais sans accès externe. Les21 contrôles repris réussissent. La CI précédente est arrêtée avant publication ; nouvelle validation complète après ce complément.
- Livraison terminée : PR #211 et #212 fusionnées ; sources `27e966da6` puis `62d40d90c`, fusion finale `80a06ba75`. CI [42647628856](https://github.com/revizstmg/revizstmg.github.io/actions/runs/42647628856) réussie :843 tests UTC,843 Paris,417 parcours navigateur, compilation et publication. Version compilée `57d1227eb2fd8b761408354ef323e9eab8c29e7a`, Pages [42650886162](https://github.com/revizstmg/revizstmg.github.io/actions/runs/42650886162) réussi. Modèle404/index/entrée active/AvenirJS/CSS/cinq catalogues publics conformes octet par octet. Contrôle public mobile sans compte après accueil d’essai : questionnaire, réponse et reprise vérifiés sans accès aux services externes ; aucun débordement ni exception. Preuves `docs/avenir-publication.json`. Aucun contrôle supprimé ni changement Supabase/NAH.

### AVENIR-NOTES-PDF-INTERACTIFS-20261109
- Codex : intégrer les notes dans Parcours Avenir avec un poids limité, intérêts prioritaires, saisie facultative et choix d’utiliser les notes ; rendre les cinq PDF de langues remplissables (réponses, choix, repères de reprise), en conservant cours, vidéos et corrigés cliquables. Contrôles des règles, sauvegarde et formulaires PDF, publication après validation. Aucun appel de génération ni changement Supabase.
- Implémentation : notes importées (cinq plus récentes par matière du niveau courant), moyennes manuelles facultatives, activation réversible ; effet limité à ±0,2 sur le score d’intérêt, aucune piste créée/supprimée par les notes. Données de classe conservées. Cinq PDF régénérés :504 champs de réponse et504 cases de suivi, sans scripts ni réponses préremplies ; liens corrigés/vidéos conservés. Instructions de lecteur compatible et sauvegarde dans le PDF et sur la page.
- Contrôles ciblés :30 tests réussis (règles, formulaires PDF, traductions et liens), dont2 nouveaux cas notes/pondération. Vérification des5PDF :texte antérieur et destinations conservés, saisie/enregistrement/relecture des champs, lettres et cases, accents et arabe ; rendu arabe rempli inspecté. Preuves `docs/audits/2026-11-09/pdf-langues-interactifs.json`. Compilation réussie et5parcours Avenir réussis, dont le nouveau cas notes/sauvegarde. Suite générale et parcours des langues en cours. Aucune mutation de base ni appel de génération.
- Reprise locale : les deux scénarios Langues atteignaient90s lors de captures complètes de plus de100000pixels de haut en émulation mobile haute densité, y compris sans suite unitaire concurrente. Captures toujours complètes, désormais à l’échelle CSS (`scale:'css'`) ; aucun contrôle fonctionnel, WCAG ou de navigation retiré. Les3scénarios repris réussissent (notes/restauration, Langues Première et Terminale), en plus des4autres scénarios Avenir réussis initialement. Les30tests ciblés finaux et la compilation finale réussissent. La suite unitaire locale générale a été interrompue pour libérer les ressources ; elle sera exécutée intégralement en UTC et Paris par la CI, sans contrôle supprimé.
- Livraison terminée : PR #214 fusionnée (`c5ff38191`, fusion `a30f17692`). CI [42686789652](https://github.com/revizstmg/revizstmg.github.io/actions/runs/42686789652) réussie :845 tests UTC,845 Paris,418 parcours navigateur. Compilation publiée `30019d7b87d8139a0fb2a9a59bad5e7dec0d2a98`. Pages final [42689803165](https://github.com/revizstmg/revizstmg.github.io/actions/runs/42689803165) réussi (une tentative du commit source avait expiré côté synchronisation Pages). Modules actifs Avenir/Langues, styles, cinq catalogues et cinq PDF publics identiques à la compilation ;504 réponses et504 cases présentes dans les fichiers réellement servis. Contrôle public mobile avec profil fictif/services bloqués : import des notes, changement de classement, retour aux notes du site, préférence conservée au rechargement et annonce des PDF interactifs vérifiés. Preuves `docs/audits/2026-11-09/notes-pdf-publication.json`. Aucun compte réel ni donnée de base modifié.

### AVENIR-GLOBAL-AUDIT-TROIS-AGENTS-20261109
- Codex : approfondir Parcours Avenir avec un questionnaire structuré et un bilan global lisible (intérêts, méthodes, notes, projets et conditions d’études), reprise des réponses existantes, explication des pistes et démarches. En parallèle, demande explicite de trois agents pour un nouvel audit du site entier : trois volets complémentaires sur une référence isolée, rapports et preuves, sans modifier le produit ni les données réelles. Contrôles et publication après validation ; aucune intervention Supabase/NAH.
- Reprise : aucun développement ni rapport des trois agents n’avait été conservé au-delà de l’annonce et des worktrees. Origin/main actualisé ; seules les statistiques ont changé depuis la référence produit9eea90627. Reprise effective du questionnaire et lancement des trois audits complémentaires ; ne pas présenter les tentatives interrompues comme des audits terminés.
- Réalisation :80questions/12étapes ; migration56préservée, navigation directe avec garde complétude, édition rapide. Bilan global (intérêts/appuis déclarés/besoins/notes/projet/4voies/démarches/suivi), réponses détaillées ; projet libre privé jamais transmis à une génération ou traduction. Notes facultatives conservées.30tests ciblés et6parcours navigateur réussis, compilation réussie. Contrelecture agent3 : règles validées, défaut d’impression corrigé par copie statique ; PDF réel contient les24questions/réponses complémentaires.
- Trois audits terminés sur produit isolé9eea90627 : cinq défauts reproduits encore présents (profil silencieux, corps de sauvegarde silencieux, migration de score duel entre comptes, filtres atelier, panne audio). Aucun de ces cinq n’est présenté comme corrigé par cette refonte. Rapports/priorités/preuves/limites regroupés dans `docs/audits/2026-11-14/trois-agents/README.md`. Aucun achat, compte réel, fournisseur IA réel ni modification Supabase/NAH. Publication soumise à la CI complète puis vérification publique.
- Livraison terminée : PR #216 fusionnée, source `8873892bd`, fusion `57b59b6ad`. CI [43657180997](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43657180997) réussie :852 tests UTC,852 Paris et419 parcours navigateur. Compilation `69580a749bf2cb696dca11e551142520246cca6b`, Pages [43658736710](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43658736710) réussi. Index, entrée active, module/style Avenir et cinq catalogues publics identiques à la compilation. Contrôle mobile public avec profil fictif : bilan global, import des notes, classement réversible, préférence au rechargement et suivi des démarches conservés ; aucune exception ni débordement. Preuves `docs/audits/2026-11-14/avenir-global-publication.json` et `avenir-global-public-smoke.json`. Les cinq défauts des trois audits restent ouverts ; aucun contrôle supprimé ni mutation Supabase/NAH.

### AVENIR-FINANCE-COMMERCE-20261115
- Codex : compléter les pistes finance, banque, assurance, audit, prépa ECT, écoles de commerce et expertise comptable. Conserver les réponses et le poids limité des notes, expliquer les voies post-bac et admissions parallèles, les diplômes et frais à vérifier. Sources officielles, traductions et contrôles avant publication. Aucun changement Supabase/NAH.
- Réalisation : six voies d’études avec DCG et école post-bac ; six domaines finance et quatre accès aux écoles/poursuites (ECT, post-bac, parallèle, université/IAE), sources officielles et vérification du diplôme/frais. Formations et métiers finance/commerce enrichis, sans toucher aux80questions, aux réponses ou à la pondération des notes. Traductions hors ligne complétées avec retouches des diplômes. Compilation et6parcours Avenir réussis ; contrôle mobile sans débordement ni exception ; PDF réel contient les dix rubriques ajoutées même fermées à l’écran. Suite unitaire générale puis CI/publication en cours ; pas encore annoncé comme publié.
- Livraison terminée : PR #218 fusionnée (source `1aae6fcce`, fusion `77673ed0d`). CI [43714780618](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43714780618) réussie :858 tests UTC,858 Paris et419 parcours navigateur. Compilation `ac129e243a153f5c6de484bab5ce021e77c89a60`, Pages [43716385031](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43716385031) réussi. Index/entrée/Avenir/style/cinq catalogues publics identiques à la compilation ; contrôle public mobile avec profil fictif : six voies, détail ECT, bilan, notes et suivi conservés, sans exception ni débordement. Preuves `docs/audits/2026-11-15/avenir-finance/`. Local :854 tests ont réussi avant un délai interne RPC du worker missions ; reprise41 contrôles réussis (missions, Avenir et traductions), aucun contrôle retiré. Les858 contrôles ont ensuite entièrement passé dans chaque fuseau sur CI. Aucun changement Supabase/NAH, paiement ou génération réelle.

### FIABILITE-CINQ-DEFAUTS-20261115
- Codex : corriger les cinq défauts confirmés par les trois audits : profil silencieux après connexion, corps de sauvegarde silencieux, migration de score duel sans propriétaire, filtres de l’atelier au rechargement, panne de synthèse vocale. Reproductions ciblées et non-régression, publication puis contrôle public ; aucun changement de base, compte réel, RLS, NAH ou appel IA réel. Périmètre technique distinct de la relecture pédagogique par les enseignants.
- Réalisation : échéances complètes15s profil/sauvegarde/renouvellement, gardes des réponses tardives et reprise de file après changement d’identité ; scores propres au compte sans migration globale ; filtres atelier conservés et ancienne sélection récupérée ; erreurs audio expliquées avec reprise, annulations ignorées. Messages traduits hors ligne.34tests ciblés réussis, compilation,26parcours existants et8nouveaux validés après correction de deux sélecteurs de test atelier ; aucun contrôle retiré. Suite générale en cours. Rapport `docs/audits/2026-11-15/cinq-defauts-fiabilite.md`. Publication et preuve publique à suivre.
- Livraison terminée : PR #220 fusionnée (source `6e6b09b8d`, fusion `0cf69cc459`).866tests locaux réussis. CI [43728688183](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43728688183) réussie :866 tests UTC,866 Paris et427parcours navigateur. Compilation `8347153108807c4f81068e669ad123a245345875`, Pages [43730163922](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43730163922) réussi. Index/entrée active/Friends/FormulaWorkshop/Revise/styles/cinq catalogues publics identiques à la compilation. Les8nouveaux scénarios sont rejoués sur l’interface publique et réussissent (profils fictifs/services bloqués ou simulés). Preuves `docs/audits/2026-11-15/fiabilite-public/`. Les cinq défauts techniques sont livrés ; le rapport historique renvoie désormais vers les corrections. Aucun contrôle supprimé, cours ou offre modifié, changement Supabase/NAH, paiement ou appel IA réel.

### AUDIT-TROIS-AGENTS-COMPLET-20261115
- Codex : demande explicite de trois agents indépendants pour vérifier site, Supabase, GitHub, README et services. Référence commune `08f6a79c6401b3dcb7369252aa809eb9c437fce7`, compilation `834715310`. Trois copies isolées, audit en lecture seule du produit et de Supabase ; profils/services simulés pour les parcours, aucun compte réel, achat, appel IA facturable, e-mail ou mutation de la base partagée NAH. Distinguer défaut reproduit, risque documenté, amélioration et contrôle non exécuté. Rapports et synthèse à partager sur GitHub, sans présenter l’audit comme une certification exhaustive.

### CORRECTIONS-SEPT-DEFAUTS-20261116
- Codex : demande « Corrige tout cela » après les sept défauts confirmés. Reprise des preuves conservées ; lot précédent terminé à422parcours réussis/5échecs et866tests unitaires réussis, sans annoncer une suite navigateur verte. Corrections prévues : retrait parent confirmé avec reprise réseau, délai suppression compte, permission annonce du mur par migration ciblée Supabase autorisée, supervision publication et délai statistiques, README/consignes/CGU. Reprise isolée des cinq parcours échoués et contrôles de non-régression. Aucun compte réel, paiement ou génération facturable, aucune table NAH modifiée. Tarifs et accès inchangés ; risques conditionnels hors des sept distingués des corrections.

- Réalisation : les sept corrections sont écrites ; garde de rôle du mur seule appliquée via migration `20261116065015_revizstmg_mur_annonces_professeur`, enregistrée et vérifiée avec le vrai trigger sur table temporaire puis rollback (quatre refus, deux opérations légitimes). Aucun compte réel ni table métier modifiée par les essais.61tests ciblés réussis, compilation réussie. Reprises navigateur : retrait parent et suppression silencieuse réussis ; reprise des cinq anciens échecs en cours. Ralentissement Parcours identifié et corrigé sans toucher au contenu ; QCM de contrôle rendu déterministe. La suite unitaire générale locale a été interrompue pour éviter la contention avec le navigateur ; validation générale fraîche prévue sur CI.
- Première CI PR#222 :871contrôles réussis puis échec d’initialisation de5contrôles de pages publiques, causé par une comparaison de deux identités absentes dans le nouvel état de retrait. Corrigé avant toute publication ; aucun contrôle retiré ni empreinte pédagogique changée. Les huit scénarios ciblés sont validés ; reprise complète après correction de cette garde sans compte.

### COMPLEMENT-QCM-AUDIT-20261116
- Codex : reprise ciblée du score de duel ayant échoué dans l’audit. Défaut supplémentaire reproduit avec un quiz synthétique et une mise à jour de progression pendant la réponse : le parent recrée l’objet game, ce qui remélange les propositions dans Qcm alors que le choix est déjà enregistré. Le texte/retour visuel peut alors contredire le choix effectué. Corriger la dépendance de mémorisation sur la véritable liste de questions, conserver le tirage tant que cette liste ne change pas. Test navigateur déterministe ajouté ; aucune question ni réponse pédagogique changée. Le workflow de publication précédent est encore aux tests, aucune version de ce lot publiée.

### COMPLEMENT-CGU-HORS-LIGNE-20261116
- Codex : la validation générale finale43823068412 a réussi876tests UTC et876Paris, puis425parcours immédiatement et1après reprise ;5échecs concernent tous les deux nouveaux paragraphes des CGU, absents des catalogues locaux. Publication bloquée, aucune version de ce lot publiée. Intégrer les traductions dans les cinq langues et ajouter une couverture unitaire explicite des littéraux TexteRiche des CGU. Conserver les contrôles hors ligne existants et reprendre les cinq cas concernés avant relance générale. Le parcours de temps a réussi sa reprise ; sa sensibilité aux timers reste documentée, pas transformée en réussite au premier passage.

- Livraison finale du lot terminée : PR #222 (source128d65265, fusionff5066cb4), #223 (source29b03b407, fusione2b436e3d) et #224 (sourcea53f08e46, fusion114084137) fusionnées. CI [43825562430](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43825562430) réussie :877tests UTC,877Paris,431parcours, aucun échec/reprise/ignoré dans ce dernier lot. Compilation `725f5e1a8a619e07ec09990a147a054c5d06e2a3`, Pages [43827306424](https://github.com/revizstmg/revizstmg.github.io/actions/runs/43827306424) réussi.15fichiers publics identiques à Git, six contrôles de l’interface publique réussis (profils fictifs, tiers bloqués/simulés). Preuves et chronologie dans `docs/audits/2026-11-16/sept-correctifs/`. Migration du mur active et vérifiée sur table temporaire annulée ; aucune donnée métier/NAH, compte réel, paiement ou génération facturable utilisé par les essais. Aucun contrôle ni empreinte pédagogique supprimé. Les sept défauts, le ralentissement Parcours et le remélange des propositions QCM sont livrés ; les risques conditionnels, préparation commerciale et relecture pédagogique restent séparés.

### CONTRE-VERIFICATION-TROIS-AGENTS-20261116
- Codex : nouvelle demande explicite de trois agents après livraison PR#222–225. Référence commune `810b80e7963117200cd954ce8d6d8be9a12f6727`, compilation publiée `725f5e1a8a619e07ec09990a147a054c5d06e2a3`. Trois copies isolées : site/parcours, Supabase/services, dépôt/GitHub/documentation. Lecture seule du produit et des services ; aucun compte réel, paiement, génération facturable, e-mail ou modification Supabase/NAH. Vérifier les corrections sans les signaler à nouveau comme ouvertes, puis chercher des défauts distincts avec reproductions ciblées et preuves. La CI877UTC/877Paris/431parcours vient de réussir sur cette même version produit ; ne pas en dupliquer inutilement les longues suites. Rapports distinguant confirmé, conditionnel, amélioration et non testé. Synthèse et journal à livrer après les trois retours.
- Interruption : les trois agents ont échoué sur la limite d’utilisation avant de livrer un rapport. Seuls un index de changelog et un journal de serveur vide sont conservés ; aucun résultat d’audit indépendant exploitable, aucun nouveau défaut confirmé. Ne pas présenter cette passe comme terminée ni extrapoler la validation précédente. La livraison déjà vérifiée conserve ses877tests par fuseau et431parcours, mais ces preuves ne remplacent pas le nouvel audit demandé. Aucun changement du produit ou de Supabase effectué pendant cette tentative.

### RECHERCHE-CIBLEE-BUGS-20261116
- Codex : nouvelle demande de recherche de bugs. Lecture seule du produit et des services sur référence `60e6f519f3183fa40b50ca03c23bb488751b7e11`, compilation725f5e1a8 ; recherche ciblée des pannes, changements de compte et stabilité des exercices, avec reproductions isolées. Pas de nouvelle délégation demandée ; les trois agents précédents ont échoué sur quota, ne pas présenter leurs travaux comme terminés. Ne pas répéter la suite877/431 déjà validée sans nouvelle raison. Aucun compte réel, paiement, génération facturable, e-mail ou changement Supabase/NAH. Rapport et preuves à livrer ; pas de correction du produit demandée à ce stade.
- Recherche terminée : trois nouveaux défauts reproduits sur l’interface publique avec services simulés : résultat Ordre retardé crédité au compte B (B10→60XP et100% sur l’exercice de A ; confirmé deux fois, dont horloge suspendue), question de reprise Vrai/Faux remélangée après réponse lors d’une mise à jour de progression, suppression suspendue avant le RPC si getSubscription ou unsubscribe ne répond pas (deux sondes,65s,bouton occupé,0RPC). Protocole, captures et limites dans `docs/audits/2026-11-16/recherche-ciblee/README.md`. Aucun nouveau bug annoncé pour Memory/Trou/Saisie/déconnexion sans reproduction. Aucun correctif produit ni mutation réelle ; les trois défauts restent à corriger. Pas de nouvelle suite générale dupliquée.

### CORRECTIONS-TROIS-BUGS-CIBLES-20261116
- Codex : correction autorisée des trois bugs reproduits dans la recherche ciblée. Périmètre : résultat différé et identité du joueur (Ordre/GameHost), stabilité des reprises d’erreurs, attente des API de notifications avant suppression. Prévoir contrôles négatifs et positifs, compilation, CI et publication puis vérification publique. Aucun contenu pédagogique, tarif ou droit changé ; aucun compte réel, paiement, génération facturable ni mutation Supabase/NAH.

### CORRECTIONS-TROIS-BUGS-CIBLES-20261116 : livraison
- PR 228 fusionnée dans `402402c313d90ba6f62fb50939ef697a8458615d` : fin Ordre invalidée à la fermeture/changement d’identité, objet de reprise stable, désactivation push bornée globalement avec contrôle d’identité et de réponse tardive.
- Validation : huit nouveaux tests unitaires ; sept parcours ciblés téléphone et sept ordinateur, quatre parcours précédents. CI 43891276463 : 885 tests UTC, 885 Paris, compilation et 438 parcours réussis. Aucun contrôle supprimé.
- Publication automatique `6592783c46731d93f9f973841d7d8e90a07e232a` ; Pages 43893910668 réussi. Bilan et preuves : `docs/audits/2026-11-16/trois-bugs-corriges/README.md`. Aucun changement de schéma/configuration/données Supabase ou NAH.
- Après Pages : 15 fichiers publics conformes à Git et sept parcours publics ciblés réussis avec comptes fictifs et services simulés. Les trois entrées du rapport de recherche sont désormais historiques et reliées au bilan de correction.

### RECHERCHE-NOUVEAUX-BUGS-20261116-B
- Codex : nouvelle recherche demandée après livraison PR228–229. Référence origin/main63558b9e7, compilation6592783c4. Audit ciblé en lecture seule du produit, essais sur profils fictifs et services simulés : rappels, flashcards et changements d’état/identité. Aucune délégation supplémentaire demandée, aucune mutation Supabase/NAH, aucun compte réel, paiement ou génération facturable. Ne pas recompter les trois défauts déjà corrigés. Rapport uniquement, avec preuves et limites.
- Recherche terminée : trois scénarios reproduits autour d’une même absence d’invalidation de l’activation push : inscription tardive après arrêt (interface sur arrêt mais confirmation activée), RPC lancé sous B pour une activation commencée sous A, ancien horaire envoyé après le nouveau (1200 puis1080minutes, interface20h). Trois sondes publiques avec profils/services fictifs confirment en11,2s ; aucun envoi ni persistance réelle testés. Priorités7/6/5, pas trois causes indépendantes. Rapport `docs/audits/2026-11-16/rappels-activation/README.md`. Aucun changement produit ni nouvelle suite885/438 dupliquée ; pas de défaut supplémentaire annoncé pour les flashcards sans preuve.

### CORRECTIONS-RAPPELS-20261117
- Codex : correction autorisée des trois scénarios de la PR230. Périmètre : invalidation des activations après arrêt/changement de compte/horaire, ordre des enregistrements et confirmations à l’écran. Tests ciblés avec services fictifs, compilation, CI complète et publication puis vérification publique. Aucun changement de contenu, tarification, schéma/configuration/données Supabase ou NAH ; aucun compte réel ni notification envoyée.
- Complément demandé pendant le chantier : réécriture précise du README à partir des routes, gardes, prix/quotas partagés, scripts/workflows et inventaire daté. Distinguer code/état distant, fonctions gratuites réellement accessibles, archives, tests datés et contrôles non exécutés. Aucun changement commercial implicite.
- Complément avant publication : conserver le message expliquant le repli vers le rappel local lorsqu’une activation courante échoue (les réponses obsolètes restent ignorées). Ajout d’un parcours navigateur d’échec explicite. CI44032753272 arrêtée avant publication pour valider la source finale complète ; pas de contrôle supprimé ni d’échec transformé en succès.
- Livraison terminée : PR231 (source99d976c42, fusionbadfe2a62) et PR232 (sourcee7550fa36, fusion3d414b1d1) fusionnées. CI finale44033487110 :896tests UTC,896Paris,442parcours, compilation et publication réussis. Compilation6e3b71fdf939cc2b1fb2cf4aef34a401cdc162b5, Pages44035454002 réussi ;15fichiers publics conformes et4parcours publics réussis avec profils/services fictifs. Bilan `docs/audits/2026-11-17/rappels-corriges/README.md`. README réécrit et liens locaux contrôlés ; dernier total validé daté et référencé. Trois scénarios corrigés ; aucun changement d’offre/contenu, mutation Supabase/NAH, paiement, notification ou génération réels. Aucun contrôle supprimé.

### RECHERCHE-PARCOURS-20261117
- Codex : nouvelle recherche de défauts distincts après PR231–233 ; référenceceaa5e8a7, compilation6e3b71fdf. Lecture seule du produit, reproductions ciblées avec profils/services fictifs ; pas de nouvelle délégation, de mutation Supabase/NAH, compte réel, paiement ou génération facturable. Ne pas recompter les rappels ou corrections précédentes. Livrer uniquement des défauts confirmés et leurs limites.
- Recherche terminée : deux défauts distincts confirmés au Grand Oral. (1) Quand la copie locale de B est déjà présente au traitement du changement de session et l’accès maintenu, micro/réécoute de A restent ouverts sous B ; deux contrôles sans copie B confirment le nettoyage normal, portée explicitement limitée. (2) Erreur MediaRecorder suivie de stop : moteur inactif mais bouton/compteur d’enregistrement continuent,65s simulées ; piste bien arrêtée, pas de fuite micro annoncée dans ce second cas. Trois reproductions et deux contrôles dans5sondes publiques réussies en17,9s, profils/audio/services fictifs. Rapport `docs/audits/2026-11-17/grand-oral/README.md`. Aucun correctif ni mutation réelle, pas de nouvelle suite896/442 dupliquée.

- Codex : erreur de numéro lors de la fusion : PR234 documentaire fusionnée à la place de la PR235 d’audit. Diff relu ensuite : uniquement README/journal, aucune modification produit ou Supabase ; corrections documentaires conservées. Résolution du conflit de journal en préservant les deux comptes rendus. Notre rapport reste la PR235.

### README-ECARTS-20261117-CLAUDE
- Demande du propriétaire : relire le README et corriger les écarts. Corrigé : « Mathis » retiré de la ligne de présentation (même demande que le retrait du nom du second créateur) ; `fiche-vision` déployée en v1 (ancien `acces.js`) signalée ; migration `20261102120000` non appliquée en production signalée. Constat par lecture seule de Supabase (liste des fonctions et des migrations, existence de `revizstmg_mur`) ; aucune modification de la base ni des fonctions.

### CORRECTIONS-GRAND-ORAL-AUDIO-20261117
- Codex : correction autorisée des deux défauts de la PR235. Périmètre : isolation de la page/enregistreur par compte, arrêt et révocation à la transition ; fin native et panne MediaRecorder répercutées sur l’interface, le minuteur et le flux, avec reprise. Reproductions devenant non-régressions, contrôles d’enregistrement normal/permission tardive et traduction du message ajouté. Aucun contenu, prix, donnée/configuration Supabase/NAH, microphone réel ou service facturable utilisé. Publication après validation complète et vérification publique ; vérifier le numéro réel de chaque PR avant fusion.
- Livraison terminée : PR236 fusionnée (sources34a6ce284, a5c43de09 et07b7e2694, fusion79f570456). Page Grand Oral isolée par compte ; flux/URL/minuteur nettoyés ; fins/erreurs natives et arrêt exceptionnel rendus cohérents, reprise possible ; message dans les cinq catalogues et README précisé.16tests ciblés,16parcours locaux initiaux,7ordinateur puis4transitions téléphone finales réussis ; fixtures indépendantes de la grâce. CI44064761338 :897tests UTC,897Paris,449parcours, compilation/publication réussies. Compilation67bfcbc120c1e216a2d8e6f3f68b813a20a48d1f, Pages44067118887 réussi ;16fichiers publics identiques à Git et7parcours publics réussis (audio/comptes/services fictifs). Bilan `docs/audits/2026-11-17/grand-oral-corrige/README.md`. Aucun contrôle supprimé, contenu/offre/droit changé, microphone réel, mutation Supabase/NAH ou service facturable utilisé. Rapport initial désormais historique. Numéro et branche de PR236 vérifiés avant fusion ; aucune PR d’un tiers fusionnée pendant ce correctif.

### RECHERCHE-FICHES-NOTES-20261117
- Codex : recherche demandée de nouveaux défauts après la correction audio PR236–237. Référence5a160b0bb, compilation67bfcbc12. Lecture seule du produit/services, profils et réponses simulés ; cibler fiches-photo, notes et parcours distincts des bugs déjà livrés. Pas de délégation supplémentaire, compte réel, mutation Supabase/NAH, paiement ou génération facturée. Rapport avec reproductions, portée et contrôles comparatifs.
- Recherche terminée : deux défauts distincts confirmés dans PhotoFiche. Copie locale B disponible et accès maintenu : titre/texte/photo/résultat A restent visibles sous B et le clic Enregistrer ajoute le texte exact de A à la progression locale B ; contrôle sans copie B vide correctement la page. Après trois visites avec images, trois blob URLs restent lisibles sans révocation ; Retirer/Tout recommencer révoquent normalement. Deux reproductions et trois contrôles,5sondes publiques réussies en18,4s, services/identités/images fictifs et structuration locale sans IA. Pas de mesure de RAM ni persistance serveur réelle annoncée. Rapport `docs/audits/2026-11-17/fiches-photo/README.md`. Aucun changement produit, compte réel, mutation Supabase/NAH ou suite générale dupliquée.

### CORRECTIONS-FICHES-PHOTO-20261117
- Codex : correction autorisée des deux défauts de la PR238. Isoler la page et ses états de travail par compte, refuser les sauvegardes d’une ancienne identité, gérer la propriété des blob URLs et leur révocation au retrait/réinitialisation/démontage sans invalider les images conservées. Préserver l’annulation des réponses OCR/vision tardives. Contrôles positifs et négatifs avec fichiers/services fictifs, compilation, CI complète et publication puis vérification publique. Aucun contenu/offre/droit, compte réel, mutation Supabase/NAH ou génération facturable.
- Livraison terminée : PR239 fusionnée (source2b590a05f, fusiond551c312b). Page de travail isolée par compte, gardes d’identité sur les actions/retours, collection d’URL propres révoquées au retrait/reset/démontage ; README précisé.3tests unitaires ciblés,11parcours téléphone et8ordinateur réussis. CI44126280705 :897tests UTC,897Paris,457parcours, compilation/publication réussies. Compilation86b86bb29953dd4879006c708da24822a5e70b44, Pages44129356069 réussi ;17fichiers publics conformes et8parcours publics réussis avec images/identités/services fictifs. Bilan `docs/audits/2026-11-17/fiches-photo-corrigees/README.md`. Aucun contrôle supprimé, donnée réelle Supabase/NAH, contenu/offre/droit ou service facturable modifié/utilisé. Rapport initial désormais historique ; numéro et branche de PR239 vérifiés avant fusion.

### CORRECTIFS-LANGUES-ETUDE-20261117-CLAUDE
- Demande du propriétaire : corriger les défauts trouvés lors de la recherche de bugs du 17 novembre. Corrigé : 35 textes du Coach (méthodes, quiz) et du calendrier des épreuves (`epreuves.json`) absents des cinq catalogues hors ligne ; trois valeurs anglaises recopiées du français ; titre de page (h1) pour un outil d’un autre niveau (étude de gestion, Grand Oral) via `LevelToolNotice`. Tests : `tests/traductions-donnees.test.js` (nouveau garde-fou sur les textes issus de données), `tests/parcours/outils-niveau-et-langues.spec.js`. 908 tests unitaires verts en local.
- Les sujets prêts (`Compilation : reprend…`) restent en français : volontaire (`translate="no"`, « Entraînements non officiels, en français »).
- Supabase (avec l’accord du propriétaire, « Corrige tout cela ») : `fiche-vision` redéployée en v2 à partir des fichiers du dépôt (`index.ts` inchangé, `acces.js` identique à celui d’`examen-blanc`) ; avant : v1 avec l’ancien `acces.js` (sans plafonds journaliers série/contrôle). Aucune migration, aucune autre fonction touchée.

### TERMES-CLIQUABLES-20261119-CLAUDE
- Demande du propriétaire : rendre cliquables les mots en gras des cours pour donner une définition des termes un peu techniques. Fait : composant `Terme` (bouton à soulignement pointillé, fenêtre de définition accessible : Échap, clic ailleurs, bouton Fermer, reste dans l’écran, placée dans le lecteur de cours modal), contexte `TermesProvider` posé par `Chapter.jsx`, recherche `src/data/termes.js` (clé sans accents, casse, articles ni parenthèses ; singulier/pluriel), nouvelle couche de contenu `termes` (`app/content/<matière>/termes.json`, forme `{ "<matière>": { "terme|autre forme": "définition" } }`).
- Contenu : 1 216 définitions rédigées par Claude pour 17 matières, en plus des définitions clés existantes. Elles couvrent environ 40 à 50 % des occurrences en gras des matières à vocabulaire technique (droit, économie, management, gestion et finance, mercatique, RH, SIG, SGN). Le reste du gras est de l’emphase. Rédigées d’après le programme et le contenu des cours ; non relues par un enseignant : à faire relire avant diffusion large. Langues vivantes volontairement non traitées.
- Limites : français seulement (en autre langue, le cours est traduit sans gras) ; pages publiques `/cours/...` inchangées. Outil : `npm run termes [-- matière nombre]` liste les gras fréquents sans définition. Garde-fous : `tests/termes.test.js`, `tests/parcours/termes-cliquables.spec.js`. Aucun changement Supabase.

### TERMES-TOUS-GRAS-20261119-CLAUDE
- Demande du propriétaire : rendre cliquables tous les mots en gras. Fait : glossaire étendu de 1 216 à 2 237 entrées (toutes les matières, langues vivantes comprises : grammaire, connecteurs et vocabulaire avec la traduction française). Couverture mesurée : 9 209 gras sur 14 885 ont maintenant une définition (62 %, contre 37 % avant).
- Reste non cliquable (38 %) : nombres, dates, formules, montants, intitulés d’étapes de méthode et gras d’emphase (« pas », « les deux », « automatiquement »…), qui n’ont pas de définition utile. Les dates et événements isolés d’histoire n’ont pas été définis un par un hors des repères principaux.
- Définitions rédigées par Claude, non relues par un enseignant. Aucun changement Supabase, aucun changement de code (contenu seulement).

### LANGUES-MODES-20261120-CLAUDE
- Demande du propriétaire : dix façons ludiques, pour des lycéens de 18 ans, de réviser les langues sans PDF. Fait : composant `LanguesModes.jsx` sous la page de chaque langue, avec les dix modes (test du pote par code ou lien `?defi=`, Snap, faux amis, sous-titres de série, « j’ai 3 minutes », survie à l’étranger, mise en jeu, classement de la semaine, texto, entretien vexant). Questions : QCM des manuels (`resources/langues/*.json`) et scénarios écrits pour l’occasion (`src/data/languesScenarios/{en,es,it,de}.json`, contenu rédigé par Claude, non relu par un natif). Chaque bonne réponse donne de l’XP via `addXp` et des points de la semaine.
- Limites : l’arabe n’a que les modes à base de manuel (test du pote, 3 minutes, mise, classement) ; les scénarios demandent un relecteur arabophone. Points de la semaine, banque de la mise et records restent dans `localStorage` (par appareil, `stmg_langues_modes_v1`) : pas de classement de classe, qui demanderait une table Supabase (non créée sans accord du propriétaire). Le défi du pote est un code partagé par lien, sans serveur. Interface en français seulement (`data-no-translate`).
- Garde-fous : `tests/langues-modes.test.js`, `tests/parcours/langues-modes.spec.js`. Aucun changement Supabase.
### PDF-VISUELS-20261120-CLAUDE
- Demande du propriétaire : rendre les PDF le plus visuels possible, style ludique, tout généré par le code (pas d'illustration à la main).
- Fait : fiche de révision d'un chapitre (« Enregistrer la fiche ») commence par une page visuelle `FicheVisuelle.jsx` (bandeau coloré, idées en 1 minute, carte mentale SVG, formules, mots à connaître tirés du glossaire, pièges, astuces, cas réels, auto-test), construite par `src/data/ficheVisuelle.js` à partir du cours ; encadrés du cours en couleurs franches à l'impression ; masquée à l'écran et hors français. PDF d'examen (`examPdf.js`) : bandeau de couverture bleu (sujet) ou vert (corrigé), pastilles de durée et de barème, barres de titre, coches ✓ des critères, pagination en pastille ; limites de pages inchangées. Kit de récompense (`rewardKit.js`) : bandeau et jours en couleurs. Impressions du bilan Avenir et des plans de sport au bac : aplats colorés.
- Garde-fous : `tests/fiche-visuelle.test.js`, `tests/parcours/fiche-visuelle.spec.js`, tests PDF existants. Aucun changement Supabase. Guides PDF de langues : voir l’entrée suivante.

### PDF-LANGUES-VISUELS-20261120-CLAUDE
- Demande du propriétaire : changer les PDF de langues (style visuel et ludique). Fait dans `app/scripts/guides-langues.mjs` : une couleur par langue (anglais bleu, espagnol rouge, italien vert, arabe violet, allemand ambre), couverture en aplat avec drapeau, pastille de numéro et bandeau pour chaque leçon, vocabulaire en cartes colorées, exercices en cartes numérotées avec pastille de type (mini-exercice, choisir et justifier, expression guidée), zones de réponse jaune pâle, corrigés en cartes vertes, titres de parties avec icône, cadre « Mode flemmard ». Textes et liens d’origine conservés ; les cinq PDF régénérés (`app/resources/langues/guide-*.pdf`), catalogue inchangé.
- Vérifications : `verifier-guides-interactifs.py` passe pour les cinq langues (champs, liens, texte antérieur conservé). Le contrôle du texte antérieur recolle désormais les césures de fin de ligne (trait d’union suivi d’un retour) des deux côtés, car la mise en page change les retours à la ligne. Pour régénérer en local : polices Noto (arabe) et PyMuPDF 1.26.6 ; avec cette version, une mise en page peut faire planter l’extraction de texte de l’arabe (marge de la carte d’exercice ajustée à 6pt pour l’éviter).

### CORRECTIONS-ELEVES-20261120-CLAUDE
- Origine : deux élèves testeurs simulés (Terminale Premium, Première gratuit) ont parcouru le site et rendu des retours ; le propriétaire a demandé de tout corriger et de viser 8/10 de motivation partout.
- Corrigé : mot en gras (la définition ouvrait aussi le lecteur plein écran, `Terme.jsx`) ; jeu « Remise en ordre » (astérisques bruts) ; un jeu ouvert vit dans l’adresse (`?jeu=`) : rechargement et bouton Retour fonctionnent ; jeux du chapitre ouverts par défaut + bouton « Jouer maintenant » ; QCM « de quoi parle-t-on ? » fabriqué avec le glossaire quand un chapitre n’a aucun QCM (`jeuxAffiches`, `qcmDesTermes` ; `jeuxDuChapitre` inchangé pour les missions) ; contraste de l’onglet inactif en sombre ; défi du jour (haut de page, bouton vers les cours) ; message du parcours (part du programme couverte au lieu de « il manque 262 h ») ; favoris (« page de thème ») ; badge qui attend la lecture des cookies et se traduit ; accueil : cartes Défi du jour et Langues ; atelier de formules : « 5 exercices au hasard » ; bac blanc : lien vers la séance express ; langues : modes en haut de page, exercices du manuel repliés, numéros de leçons non doublés, faute « Prétérit », devise de la survie, code d’exemple par langue, bonne réponse qui n’est plus toujours la plus longue (test).
- Décision produit à relire : le défi du jour et les badges deviennent gratuits (`PAGES_PAYANTES`, `src/data/acces.js`) ; la page Offres, `studyJourney.js`, détaille maintenant ce que chaque offre contient (séance, minuteur, méthodo, sport au bac, fiches photo). Pour revenir en arrière : remettre `/defi` et `/badges` dans `PAGES_PAYANTES`.
- Non traité : langue et thème en 3 niveaux dans les réglages (la page d’accueil des réglages n’a volontairement aucun champ, voir `parametres-rubriques.spec.js`) ; « Je savais » sans retourner la carte (comportement voulu pour l’instant) ; bandeau cookies qui masque le bas ; fonctionnalités IA et sauvegarde cloud non testées par les élèves simulés.

- Deuxième tour après les retests des élèves simulés : « Jouer maintenant » lance la première question sans écran de choix du mode (`?jeu=…&mode=train`) ; libellé « Le jeu du chapitre » au singulier ; fil d’Ariane masqué sur téléphone ; Vacances citées dans l’offre Ultimate ; exercices du manuel : première leçon affichée par défaut (liste « Toutes les leçons » conservée) et leçons sans exercice listées en grisé ; survie : « Tu es à découvert de X € » au lieu d’un solde négatif ; bonnes réponses des scénarios (Snap, texto, entretien) rééquilibrées, test à 50 % de « bonne = la plus longue » au plus ; parcours : message recentré sur l’essentiel.
- Notes de motivation mesurées par les deux élèves simulés après le premier tour (ancienne, nouvelle) : langues 8,5 puis 9 ; cours 4 puis 5,5 et 6 puis 7 ; exercices 5 puis 6,5 et 7 puis 8 ; offres 6 puis 8 ; navigation 5 puis 7 et 6 puis 7 ; bac blanc 3 puis 5 ; outils 5 puis 6. Pas encore à 8 partout : voir les restes (bac blanc jouable à l’écran, parcours qui respecte 1 h par semaine, reprise d’un jeu à la question, test du thème de 22 éléments).

### AUDIT-CINQ-AGENTS-20261121-CLAUDE
- Origine : cinq élèves testeurs simulés (Terminale Ultimate, Première gratuit, langues, réglages et accessibilité, outils et suivi) ont parcouru le site en ligne ; le propriétaire a demandé de tout corriger « de manière ludique ». Les rapports complets sont dans le dossier de travail de la session (non versionnés).
- Corrigé : changement de niveau accessible (menu, accueil) et écran rassurant ; menu téléphone selon le niveau et le rôle (`outils()` dans `SiteMobileMenu.jsx`) ; recherche sans accents et limitée au niveau ; langue du hub mémorisée ; titre honnête quand une langue a moins de dix modes ; énoncés du manuel sans renvoi à un support absent ; code du test du pote accepté dans le message complet, score borné ; ✓ et meilleur choix en Survie et Entretien ; plus de questions de scénarios (anglais, espagnol, italien, allemand : 3 par mode, **non relues par un natif**) ; fautes de texte relevées ; glossaire « BIT » ; catégorie « Association ou ONG » du jeu de tri ; fiche PDF (idées autonomes, carte mentale terme → définition) ; parcours : le plan remplit le temps annoncé (séances coupées par chapitres entiers) et la barre « faites » ne se remplit plus à vide ; date perso distinguée des épreuves officielles ; messages de blocage qui disent ce que la page contient ; lien « Aller au contenu » ; texte agrandi à 20 px ; libellés de la barre du bas sans coupure de mot.
- Non traité : réponses des QCM trop souvent les plus longues (à réécrire à la main), arabe (scénarios à écrire avec un arabophone), documents manquants de certains exercices d'allemand, import de données, confirmation plus forte à la suppression de compte (tests existants en dépendent), boutique (confirmation d'achat), chapitres sans exercice (philo, histoire-géo), kits imprimables (`rewardKit.js` non branché).
- Garde-fous : `tests/corrections-audit.test.js`, `tests/langues-modes.test.js`, `tests/parcours.test.js` (le plan remplit le temps annoncé). Aucun changement Supabase.

### AUDIT-CINQ-AGENTS-SUITE-20261123-CLAUDE
- Demande du propriétaire : « corrige tout le reste » et beaucoup plus d'exercices en management.
- Exercices : `completerParGlossaire` (`src/data/index.js`) complète les notions d'un chapitre avec ses mots en gras qui ont une définition au glossaire de la matière (jusqu'à 12). Effet dans **toutes** les matières : en management, 2 à 4 jeux par chapitre avant, souvent 7 à 14 après ; 10 à 35 questions de plus par chapitre. Recalculé : `npm run chapitres` (`nombre-chapitres.json`), `MAJ_MISSIONS=1 npx vitest run tests/missions.test.js`, instantané `contenu.test.js`.
- Réponses devinables : 143 QCM écrits à la main (droit, éco, philo, gestion, management, maths…) avaient une bonne réponse nettement plus longue que les autres ; les mauvaises réponses ont été réécrites (plausibles mais fausses). Garde-fou : `tests/qcm-longueur.test.js`. Les QCM générés par le code ne sont pas concernés.
- Langues : scénarios d'arabe écrits (snap, pièges de lecture, série, texto, survie, entretien) : **à faire relire par un arabophone** ; contexte ajouté aux exercices d'allemand qui renvoyaient à un document absent ; « Dans cette fiche, » retiré des énoncés d'italien et d'arabe.
- Profil : une seconde confirmation avant la suppression d'un compte avec abonnement payant. Boutique : message « Mes objets » tenant compte des gels.
- Non traité : doublons entre `matiere.json` et `etudes-documents.json` (non gênants à l'usage), import de données, confirmation d'achat en boutique, kits imprimables (`rewardKit.js` non branché), relecture par un enseignant et par des natifs.

### MENU-ADMIN-20261123-CLAUDE
- Demande du propriétaire : un menu admin que seuls deux comptes voient. Fait : page `/#/admin` (`src/pages/Admin.jsx`, `src/admin.js`) avec aperçu (comptes, inscriptions, visites), liste des comptes et détail d'un compte (temps par thème, XP par jour, chapitres et exercices), abonnements et IA, signalements, classes, vie sociale. Lien « Administration » dans le menu, visible seulement pour ces deux adresses.
- Sécurité : la protection est dans la base, pas dans le bouton. Migration `20261123110000_revizstmg_admin_lecture.sql` (appliquée le 23/11/2026, additive, lecture seule, aucune table modifiée) : les fonctions refusent (42501) tout compte autre que ces deux e-mails confirmés et l'accès anonyme. E-mails masqués ; notes, Grand Oral, étude de gestion et fiches jamais renvoyés. Tests : `supabase/tests/admin.sql` (base locale jetable), `tests/admin.test.js`, `tests/parcours/admin.spec.js`.
- Limites : la base ne garde que la dernière synchronisation de chaque compte, pas un journal des actions ; aucune table NAH touchée.

### CORRECTIONS-PROFS-20261124-CLAUDE
- Origine : cinq professeurs exigeants simulés (droit-éco, gestion-management-SIG, mercatique-RH-SGN, maths-philo, histoire-géo-français-langues) ont relu le contenu source et quatre élèves flemmards ont cherché des informations ; rapports non versionnés (dossier de travail de la session).
- Constat : le fond des cours et tous les calculs refaits sont justes (aucun QCM à mauvaise réponse parmi plus de 360 vérifiés en gestion). Les erreurs viennent surtout du **glossaire** : une clé « mot|alias » mal rattachée affiche au clic d'un mot en gras la définition d'une autre notion.
- Corrigé : définitions de SCP, alignement, apprentissage, taux de pénétration, prix psychologique (mercatique) ; cohésion excessive, implication, arbitrage, ordre des modes de résolution, CSE à la place du délégué du personnel, tri du ton de la voix (RH) ; rentabilité, part de marché, maturité, VAE, équité, cycle de vie (SGN) ; point mort, DICP, profitabilité (gestion) ; styles de Likert, trois stratégies de Porter, France Travail, mission de service public (management) ; SQL avec apostrophes, « mémoriser » accepté (SIG) ; politiques passives, dette publique, âge de travailler, chômeur au sens du BIT, union douanière, taux de la banque centrale (éco) ; prud'hommes, subordination, régimes spéciaux, article 1103 (droit) ; autoritaire, Versailles, Ire République, brutalisation, purges, 80 % du commerce en volume, Suez, BRICS, Debré (histoire-géo) ; désobéissance civile, art pour l'art, Spinoza, neutralité de la technique (philo) ; taux moyen 22,1 %, arrondi 1,0844, effectif entier, sommet d'une parabole (maths).
- À vérifier avec le BO (confiance faible des relecteurs) : variance de la loi binomiale en Terminale, ratio d'indépendance financière, formule du revenu disponible, McGregor et droit social en RH-communication, algorithmique en maths de Terminale, manuels de langues (en, es, de, it, ar non relus intégralement).
- Non traité : ajouts de contenu (Maslow détaillé, exemples par P du marketing, bloc de droit social), recherche par chapitre et par terme, liens vers « Programme » et « Mon parcours ».


## NAVIGATION-ADMIN-ABONNEMENTS (24/11/2026)
- Recherche : mots multiples, « 4 P », pages du site (programme, parcours, bac blanc, offres…) ; « Dictionnaire » devient « Traducteur » ; phrase sur l'accès gratuit jusqu'au 30/11/2026 sur /offres.
- Menu admin : onglets Aperçu / Comptes (filtres rôle, niveau, offre, tri) / Abonnements et IA / Signalements / Classes ; changement d'offre d'un compte.
- Migration `20261124100000_revizstmg_admin_abonnements.sql` : NON APPLIQUÉE, en attente de l'accord explicite du propriétaire (l'interface fonctionne sans, l'aperçu enrichi et le changement d'offre attendent la migration).

## VERIF-3-AGENTS (24/11/2026)
- Retours de 2 élèves et 1 prof : ~35 corrections de contenu (glossaire, formules, rotation des stocks, compte courant d'associé…), Traducteur lisible sur téléphone, loupe de recherche visible sur mobile, spécialité non présélectionnée, phrase des offres corrigée (comptes créés avant le 30/10).
- Reste (src/) : onglet Définitions vide, « 1 cas pratiques », arrondis de calc.js, récompense du Défi du jour à 0 bonne réponse, vérifier le calendrier bac 2027.

## MODE-SCROLL (24/11/2026)
- Nouveau « Mode Scroll » (`/scroll`, `/scroll/:sid/:tid`) : cours en cartes, flashcards à retourner et questions éclair, une par écran (snap vertical), gratuit pour tous. Cartes construites depuis le cours par `src/data/scroll.js` (rien d'inventé). Entrées : accueil (trousse), menu mobile, recherche.
- Page rendue dans un portail (`document.body`) : `.page-enter` a un transform qui casse `position: fixed`.
- Mode Scroll, formats ludiques : « À compléter » (terme de vocabulaire du cours à replacer, 4 propositions), « A ou B ? » (tri), « Remets dans l'ordre », « Associe » (3 paires), « Mot mélangé » (lettres + définition), série de bonnes réponses 🔥, score final, passage automatique à la carte suivante. Répartition d'un thème de ~100 cartes : cours 42 %, à compléter 14 %, jeux 14 %, flashcards 10 %, questions 20 %.

## ADMIN-LISIBLE (26/11/2026)
- Tableau de bord administrateur refait pour la lisibilité : fond blanc, texte noir, chiffres sans empattement (le serif ancien affichait « ɪ8 »), contraste élevé quel que soit le thème. Chaque chiffre de l'aperçu est un bouton qui ouvre la liste des comptes filtrée (rôle, niveau, période, offre, spécialité) ; filtres repliables avec puces de filtres actifs ; signalements filtrables (à traiter) ; fiches en liste « libellé / valeur ».
## SCROLL-EXERCICES (25/11/2026)
- Le Scroll ne contient plus de cours : uniquement des exercices (à compléter, mot mélangé, A ou B, ordre, associer, questions éclair, vrai/faux, flashcards), jusqu'à 100 par chapitre. L'élève choisit matière → thème → chapitre (`/scroll`, `/scroll/:sid/:tid`, `/scroll/:sid/:tid/:cidx`).
- Barre du bas par défaut : Accueil, Cours, Réviser, Scroll, Paramètres (le Bac blanc y est remplacé ; il reste dans le menu et sur l'accueil). Les élèves qui ont personnalisé leurs onglets gardent les leurs.
- En-tête mobile : menu burger et recherche descendus (22 px du haut au lieu de ~9) et agrandis à 48 px, plus faciles à toucher d'une main.
- Scroll, retours de 2 élèves flemmards et du prof : cartes de calcul (générateurs « Calcul express », saisie chiffrée corrigée), phrases à trous plus propres (une par phrase source, abréviations « ex. » protégées, pas de formules), termes du glossaire refusés (verbes, fragments), compteur N/N exact, boutons A/B qui se replient. Reste : volume (médiane ~35 exercices par chapitre), variété (questions ~54 %), « Réviser » verrouillé dans la barre du bas, reprise du chapitre après fermeture.

## COURS-LUDIQUES (25/11/2026) — pilote mercatique
- Nouvelle couche `content/<matière>/cours-ludiques.json` : `{ "<thème>": { "intro", "sections": [ … ] } }`. Elle remplace le texte du cours SECTION PAR SECTION (même nombre, même ordre : les exercices écrits à la main sont rattachés à la section par son numéro) ; ignorée si le nombre de sections ne correspond plus. `group`, `essentiel` d'origine conservés.
- Nouveaux blocs : `accroche` (début de section, situation concrète) et `defi` (mini-défi à ouvrir ; `kind` : question | vf | erreur | calcul).
- Règles de rédaction : accroche en tête, defi en dernier, tableau seulement juste avant le defi, mots en gras de l'original conservés, ≤ 170 % de la longueur d'origine, aucun fait inventé.
- Mercatique (38 sections) réécrite en deux passes avec relecture d'un agent prof (1re : 14/20 justesse, 13/20 ludique). Autres matières : à faire après validation du style.
## AMELIORATIONS-2 (26/11/2026)
- Professeur : bouton « Je suis professeur » sur l'écran de connexion et dans « Essayer sans compte » ; accueil prof charge les classes à froid ; tuiles « Tableau de bord » / « Quiz et direct » ouvrent `/classe?vue=suivi|quiz` ; menu et page Cours sans éléments d'élève (revision, bac blanc, classement, boutique, changer de niveau, espace parent, Sport au bac, barres de progression).
- Recherche : trouve aussi les sections de cours des matières chargées (« Maslow »). Série 🔥 de l'en-tête touchable (mène au défi du jour). Scroll : calcul accepte l'unité écrite (« 100,7 points »). Admin : légende des visites, confirmation avec date de fin, onglets plus compacts.

## Offre gratuite resserrée (novembre 2026)
- Gratuit : les cours, **2 exercices par chapitre** (`LIMITE_EXOS_GRATUIT`, `app/src/data/acces.js`, appliqué dans `pages/Chapter.jsx`) et un **mode Scroll très limité** (`LIMITE_SCROLL_GRATUIT` = 6 cartes par chapitre, `pages/ModeScroll.jsx`).
- Désormais réservés aux abonnés : les missions (`/missions` ajouté à `PAGES_PAYANTES`), le test du thème, le téléchargement des paquets de flashcards.
- Le contrôle est côté navigateur (le contenu statique est public) ; les quotas IA restent refaits côté serveur.

## Jeu de maths (novembre 2026)
- Les maths s'apprennent aussi en **jouant** : une seule entreprise (nom, caisse, niveaux) que l'élève fait grandir de thème en thème. Chaque thème est une « mission » = suite de scènes (dialogue, choix, calcul) écrite dans `app/src/data/jeuMaths.js` (objet `JEUX`) ; moteur et interface dans `components/JeuMaths.jsx`, page `pages/JeuMathsPage.jsx`, route `/jeu-maths/:tid`, carte d'entrée en tête de la page du thème (`pages/Theme.jsx`).
- Un seul geste par scène ; les calculs se tapent en clair (« 92000/80000-1 » est évalué par `evalExpr`, jamais d'`eval`) ; le cours n'est qu'une fiche d'aide (ampoule) puis une fiche de révision.
- Sauvegarde sur l'appareil par compte (`stmg_jeu_maths:<compte>`). Pilote : `math-c1` (taux d'évolution). Pour un nouveau thème, ajouter une entrée dans `JEUX` : le test `tests/jeu-maths.test.js` vérifie que chaque corrigé est juste.


## Jeu de maths : un chapitre = un métier
- Une mission par chapitre de maths dans `app/src/data/jeux/<id>.js` (14 chapitres : Terminale `math-c1..c6,c8`, Première `p1-math-c1..c7`), assemblées dans `data/jeuMaths.js`.
- Chaque mission a un `metier` (personnage de `PERSOS` + poste, outil de maths, enjeu, bilan, badge), affiché sur une carte « Nouveau poste » avant le jeu, dans la fiche d’aide/révision (`fiche.metier`) et au bilan (badge sauvegardé dans `jeu.badges`).
- Les saisies portent un `verif` (expression de contrôle) vérifié par `tests/jeu-maths.test.js`. `tests/parcours/jeu-maths.spec.js` joue toutes les missions.

## VERIFICATEUR-INTERNE-20261202-CLAUDE
- Demande du propriétaire : un vérificateur pédagogique pour `/#/admin`, **sans IA externe** (moteur interne uniquement, budget ~10 €/mois non utilisé).
- Fait : moteur de règles `src/data/verificateur.js` (calculs « a op b = c » recalculés, QCM sans bonne réponse, gras non fermé, doublons, niveau Première/Terminale, section trop courte, notion annoncée absente du cours, glossaire, rédaction courante), rapport (note /100, critique/important/mineur, explication, correction proposée), comparaison de deux analyses. Onglet « Vérificateur » (`src/pages/AdminVerificateur.jsx`) : analyser un cours / une matière / tout le site, historique et comparaison gardés sur l'appareil. Aucune modification automatique d'un cours.
- Tests : `tests/verificateur.test.js` (règles, et aucun problème critique sur tout le site), `tests/parcours/admin.spec.js`.
- Limites : ne juge pas le sens d'une explication ; programme officiel non fourni, donc contrôle de niveau par une courte liste de notions de Terminale. Historique local (pas de table) : aucune migration appliquée. Tables d'historique en ligne et assistant élève étendu : à faire, la migration sera présentée avant application.
- Suite (02/12/2026) : le propriétaire veut que le vérificateur « relise les cours, vérifie les bugs et les remonte à Claude ». Fait : bouton « Copier le rapport pour Claude » (onglet Vérificateur) et `npm run verifier` (écrit `verificateur-rapport.md`, ou `RAPPORT_VERIF=<fichier>`). Claude lance ce rapport en début de session, corrige ce qui est certain et signale le reste. Règles affinées après un premier passage (faux positifs : listes 1) 2), gabarits de langues, formules alignées, notation mathématique). État : 0 critique, remarques mineures restantes = rappels volontaires et phrases longues.

## LABO-PLATEFORME (03/12/2026)
- Tâche : transformer le Labo de Gestion-Finance en plateforme (un Labo par chapitre du programme, toutes matières hors langues et EPS), pour que des agents de contenu écrivent ensuite des Labos riches sans se gêner. Branche `claude/labo-plateforme`.
- Fichiers : moteur piloté par les données (`app/src/labo/Labo.jsx`, `index.js`, `calcul.js`, `xp.js`, `modules/Classer.jsx`, `Cas.jsx`, `CalculGuide.jsx` généralisé) ; registre par matière (`labo/registre/<matière>.js`) ; générateurs par matière (`labo/generateurs/<matière>.js`, `gestion-finance.js` = ancien `generateurs.js`) ; chapitres du programme par matière (`data/chapitresProgramme/<matière>.js`, remplace `chapitresProgramme.js`) ; Labo léger automatique (`labo/auto.js`, `LaboAuto.jsx`, route `/labo/auto/:themeId/:idx[/:onglet]`) ; cartes dans `pages/Chapter.jsx` et `pages/Theme.jsx`.
- Référence des agents de contenu : `docs/LABO.md` (schémas JSON de chaque module, contrat des générateurs, enregistrement, tests). Un agent ne touche qu'aux fichiers de SA matière (registre, data, generateurs, chapitresProgramme) ; jamais à `app/content/`.
- Vérifications : `tests/labo-contenu.test.js` (qualité de tout Labo du registre + Labo de test `tests/fixtures/labo-test.js`), `tests/labo-auto.test.js` (Labo léger sur tous les chapitres, taux de couverture), `tests/labo.test.js` et `tests/chapitres-programme.test.js` (adaptés), parcours `tests/parcours/labo.spec.js` (carte du chapitre 6 : Labo léger) et `labo-plateforme.spec.js` (Labo léger, modules classer/cas/calcul génériques sur un Labo de test, 360 px, clair/sombre, clavier, stockage bloqué, accès gratuit verrouillé).
- Limites : aucun Labo riche de production hors `gf-sig-caf` ; le Labo léger n'a pas d'indice de QCM ni de module « à compléter » (les textes à trous existants ne sont pas repris) ; langues et EPS exclues ; hook de test `window.__LABOS_TEST__` lu seulement sur localhost.

## LABO-ESPACE (07/12/2026)
- Tâche : faire du Labo un espace à part (`/labo`, `/labo/m/<matière>`), avec sa propre progression, utilisable sans passer par un cours. Branche `claude/labo-espace`.
- Fichiers : `app/src/labo/LaboEspace.jsx` (accueil et page matière), `espace.js` (lignes d'une matière), `progression.js` (modules faits, meilleurs scores, règle de maîtrise, série, dernier Labo), `Labo.jsx` et `modules/*` (envoi des résultats, fil d'Ariane Labo > Matière > Chapitre), `App.jsx` (routes), `navTabs.js` + `i18n/*` (onglet « Labo » activable, pas par défaut), `SiteMobileMenu.jsx`, `pages/Home.jsx` (carte), `Layout.jsx` (titre), `docs/LABO.md` §10.
- Vérifications : `tests/labo-progression.test.js` ; parcours `tests/parcours/labo-espace.spec.js` ; `labo.spec.js` adapté (`/labo` n'est plus une redirection).
- Limites : XP et titres inchangés (`stmg_labo_v1`) ; progression locale à l'appareil, non synchronisée avec le compte ; l'accueil du Labo charge les matières de la filière pour compter les chapitres ; pas d'aperçu verrouillé des matières pour un compte gratuit (écran « Réservé aux abonnés »).


## LABO-ÉPREUVE (08/12/2026)
- Tâche : moteur d'épreuves interactives notées sur 20 pour tous les Labos (module `epreuve`), sans contenu. Branche `claude/labo-epreuve`.
- Fichiers : `app/src/labo/epreuve/` (expr, ensembles, courbe, corriger, epreuve, Courbe/Saisies/Question/Riche), `modules/Epreuve.jsx`, intégration dans `index.js`, `Labo.jsx`, `progression.js` (étape « Épreuve », critère ≥ 14/20 = 70 %), `suivi.js` (type d'erreur `epreuve`), `xp.js` (badge), `modules/Erreurs.jsx`, `CarteLabo.jsx`, `pages/Chapter.jsx`, `App.jsx` (route `/labo/:id/:onglet/:version`), `labo.css`. Schéma et exemples : `docs/LABO.md` § 13.
- Vérifications : `tests/labo-epreuve.test.js`, `labo-epreuve-contenu.test.js`, parcours `tests/parcours/labo-epreuve.spec.js` (Labo de test `tests/fixtures/epreuve-test.js`).
- Limites : aucune épreuve de production (à écrire par matière) ; le mode guidé ne compte pas pour la maîtrise ; chrono non compté hors page ; tableau de signes à plus de 5 colonnes : défilement interne.

## SCÈNE-3D (28/12/2026)
- Tâche : motion design 3D de la page d'arrivée (visiteur sans compte). Branche `claude/scene-3d`.
- Fichiers : `app/src/vitrine/` (`Vitrine.jsx` récit et connexion, `scene3d.js` moteur, `livre.js`, `objets.js`, `textures.js`, `partition.js` positions par étape, `capacites.js` choix image fixe ou 3D), `components/Welcome.jsx` (la carte de connexion est inchangée, placée dans la vitrine pour un visiteur inconnu), `pages/Home.*` (image du livre, aucun code 3D), `scripts/images-scene.mjs` (refait les images fixes après un changement de scène), `pwa-postbuild.mjs` (`scene3d-*` hors du cache d'installation).
- Choix : three.js seul, sans React Three Fiber, GSAP ni Motion ; fichier séparé chargé après l'affichage. Image fixe si mouvement réduit, économie de données, contraste renforcé, 2G, 2 cœurs ou moins, ou absence de carte graphique. La qualité baisse d'elle-même si l'appareil peine.
- Vérifications : `tests/vitrine.test.js`, parcours `vitrine.spec.js` et `vitrine-scene.spec.js` (hook `window.__SCENE_TEST__`, lu seulement sur localhost).
- 29/12/2026, branche `claude/scene-3d-envie`, à la demande du propriétaire (« qui donne un peu plus envie aux élèves ») : couleurs des matières, toque et flamme, arrivée avec rebond, objets qui bondissent au toucher, mini-quiz de trois questions (`quiz.js`) relié à la scène. Rien n'est enregistré.
- Limites : les textes dessinés dans la scène sont en français (décor masqué aux lecteurs d'écran) ; fluidité non mesurée sur un vrai téléphone.
