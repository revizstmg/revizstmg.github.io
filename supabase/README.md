# Base de données (Supabase)

RévizSTMG utilise le projet Supabase `wyydagcjkbivtbuhbzon`, qu'il partage avec le
site NAH (dépôt `Gabriel-Merlin/NAH`). Ce dossier contient ce qui concerne
RévizSTMG uniquement.

```
migrations/        migrations versionnées de RévizSTMG (dont historique manuel)
functions/         examen-blanc, revizstmg-paiement, revizstmg-rappels, fiche-vision (déployées)
```

## État au 24 décembre 2026

| Fonction Edge | Version en ligne | JWT vérifié par Supabase |
|---|---:|---|
| `examen-blanc` | 36 | oui |
| `fiche-vision` | 2 | non (contrôle dans la fonction) |
| `revizstmg-paiement` | 12 | non (compte vérifié dans la fonction, signature Stripe pour le webhook) |
| `revizstmg-rappels` | 6 | non (secret gardé en base) |

`cleanup-account`, `accept-member` et `notify-email` appartiennent à NAH : ne pas y toucher.

Le 26 décembre, avec l'accord du propriétaire, `migrations/20261226204047_revizstmg_donnees_protegees.sql` a été
appliquée : photos intégrées seulement, forme et taille des données vérifiées, noms uniques dans une classe, message
d'un élève modifiable par lui seul, duel terminé par la base, QCM accepté gardé (sans auteur) quand son auteur supprime
son compte, essais de codes limités. Aucune ligne existante n'a été modifiée. Le 27 décembre, `functions/revizstmg-rappels`
a été redéployée (version 7) : une adresse invalide n'arrête plus l'envoi aux autres élèves.

Le 25 décembre, avec l'accord du propriétaire, `migrations/20261225090000_revizstmg_protections.sql`
a été appliquée (version `20261225203945` dans l'historique de Supabase) : exclusion et départ d'une classe,
inscription par code, contenu d'une classe supprimée, réactions du mur comptées par la base, duels et demandes
d'ami, dates fixées par le serveur, tailles. Le même jour, `functions/revizstmg-paiement` a été redéployée
(version 12) : remboursement d'un abonnement en double, client Stripe supprimé, compte supprimé.

Le 23 décembre, avec l'accord du propriétaire, `migrations/20261223120000_revizstmg_corrections_relecture.sql`
a été appliquée (version `20261223220141` dans l'historique de Supabase) :

- mur : un nouveau message part sans réponse, non résolu, sans réaction, à l'heure du serveur ;
- classement : on n'écrit que dans une classe dont on est membre ;
- offre donnée par un administrateur : les identifiants d'un ancien abonnement Stripe de test sont oubliés ;
- exclusion : le nom de l'élève est gardé, pour que le professeur sache qui réintégrer.

Le 24 décembre, `revizstmg-paiement` et `revizstmg-rappels` ont été redéployées : une offre donnée puis terminée
n'empêche plus de s'abonner, et un service de notification qui ne répond pas ne bloque plus les autres rappels.
Réponses vérifiées sans compte ni secret (401, 400, 403) ; aucun paiement ni envoi réel n'a été testé.

## Règles d'accès des tables sociales (appliquées le 20 octobre 2026)

Le propriétaire les a appliquées depuis Supabase → SQL Editor (l'outil de Claude
attendait une confirmation qui ne s'affichait pas) ; elles ne figurent donc pas
dans l'historique des migrations de Supabase, seulement ici :

1. `migrations/20261020151400_revizstmg_securite_0_nettoyage.sql` : a retiré les
   9 lignes de test d'avant les comptes (identifiants d'appareil qui ne
   correspondaient à aucun compte).
2. `migrations/20261020151401_revizstmg_securite_2_regles.sql` : remplace les
   règles « ouvertes à tous » des 16 tables sociales (voir « Règles d'accès » plus
   bas).

Vérifié sur la vraie base juste après : 64 règles, toutes réservées aux comptes
connectés, aucune ouverte à tous ; la clé publique seule ne lit plus aucune de ces
tables (réponse 401) ; le parent lit toujours son enfant par le code
(`revizstmg_stats_enfant`).

## Mur : garde de rôle corrigée le 16 novembre 2026

La migration `20261116065015_revizstmg_mur_annonces_professeur.sql` est appliquée et enregistrée sous ce nom/version. Elle rétablit uniquement la garde de genre, nom et anonymat prévue par la migration historique du 2 novembre, absente de la fonction réellement active lors de l’audit. Aucun autre volet de cette ancienne migration n’est implicitement déclaré appliqué.

Les changements de genre, nom et anonymat d’un message sont réservés au professeur propriétaire de la classe. L’auteur peut modifier son texte ; les réactions des membres restent possibles. Essais exécutés sur une table temporaire avec le vrai déclencheur, puis transaction annulée ; aucune donnée réelle modifiée.

## Menu administrateur (appliqué le 23 novembre 2026)

`migrations/20261123110000_revizstmg_admin_lecture.sql` : fonctions de **lecture seule**
`revizstmg_admin_apercu`, `_comptes`, `_compte(id)` et `_divers`, réservées aux deux comptes
administrateurs (adresse confirmée, liste dans la table privée `revizstmg_prive.administrateurs`). Tout autre compte, et l'accès anonyme, reçoit l'erreur 42501. Les e-mails sont
masqués et les notes de classe, le Grand Oral, l'étude de gestion et les fiches ne sont jamais renvoyés.
Aucune table n'est modifiée. Le lien « Administration » du site (`src/admin.js`, `src/pages/Admin.jsx`,
route `/admin`) n'est qu'un confort : la protection est dans la base. Test : `supabase/tests/admin.sql`.
Pour changer les administrateurs, ajouter ou retirer l'identifiant du compte dans cette table (éditeur SQL de
Supabase) ; aucune adresse n'est écrite dans le code. Le site relit la réponse de la base une fois par jour.

## Suppression complète du compte (appliquée le 19 octobre 2026)

`migrations/20261019075848_revizstmg_suppression_compte.sql` :
`revizstmg_supprimer_compte()`, appelée par « Supprimer mon compte » (élève
connecté, pour son seul compte). Elle efface tout ce que l'élève a publié ou
envoyé : classe (membre, résultats, mur, duels lancés ou reçus, exclusions), direct,
classement, amis et défis, suivi parent, signalements d'erreurs, abonnements aux
rappels, jetons de connexion ; pour un professeur, ses sessions en direct et ses
classes avec tout leur contenu (version du 28 décembre 2026,
`20261228175646_revizstmg_admins_signalements_suppression.sql`, qui remplace les précédentes). Un QCM accepté
dans la classe d'un autre professeur y reste, sans nom. Puis le profil (progression comprise) et le compte de connexion, e-mail
compris. NAH étant supprimé, ce compte n'est plus partagé. L'application vide
ensuite tout le stockage du navigateur et redémarre.


**Cartes de Scroll envoyées entre amis** (`20270101210000_revizstmg_partages.sql`) : table
`revizstmg_partages` (de, a, carte, lu, le). Seule la référence d'une carte du site est gardée, jamais
de texte libre. On n'écrit qu'à un ami accepté (`est_ami`), 40 envois par heure au plus ; l'expéditeur et la date
viennent du serveur ; le destinataire ne peut changer que `lu`. Les lignes partent avec le compte
(cascade sur `auth.users`), et après 60 jours au prochain envoi reçu.

**Fiche d'un compte, côté administrateur** (`20270102120000_revizstmg_admin_compte_liste.sql`) : `revizstmg_admin_compte` ne renvoie que les
champs de progression affichés par la page (liste fermée). Un nouveau champ de la progression n'y apparaît donc jamais tout seul.

**Compteurs de Scroll** (`20270102000000_revizstmg_reactions.sql`) : `revizstmg_reactions` garde une ligne par compte,
carte et genre (`like`, `garde`, `partage`), donc personne ne compte deux fois. Chacun ne lit, n'ajoute et ne retire que
ses lignes (300 ajouts par heure). Les totaux passent par `revizstmg_compteurs(cartes)`, réservée aux comptes connectés :
elle rend un nombre, jamais qui a réagi. Les notes personnelles sur une carte restent dans la progression de l'élève.

**Mur de classe et codes parent** (`20270102130000_revizstmg_mur_et_codes.sql`) : `revizstmg_mur_avant` rend les messages au-delà des
100 derniers avec les mêmes règles que `revizstmg_mur` (auteur montré, sauf anonymat). `revizstmg_mes_messages` ne rend que les
messages du compte connecté, pour « Télécharger mes données ». Les anciens codes parent courts ne sont plus acceptés.

## Rappels sur le téléphone (appliqué le 13 octobre 2026)

`migrations/20261013175723_revizstmg_notifications.sql` et `functions/revizstmg-rappels/` :
abonnements « push » (schéma `revizstmg_prive`, accessibles seulement par les
fonctions `revizstmg_push_*`), clés VAPID créées par la fonction Edge et gardées en
base, tâche pg_cron toutes les 10 minutes qui appelle la fonction avec un secret
gardé en base. Le rappel ne contient aucune donnée et n'est envoyé que si l'élève
n'a pas encore révisé ce jour-là.

## Tester les règles d'accès

`supabase/tests/lancer.sh [fichier.sql…]` monte une base
PostgreSQL locale et jetable, imite Supabase (`imitation-supabase.sql`), applique
toutes les migrations et joue `regles-acces.sql` : un élève, un autre élève hors de
la classe, le professeur, un parent sans compte et la suppression du compte (une
ligne « t » par vérification réussie, « f » si elle échoue). Rien ne touche la
vraie base.

## Comptage et mesure d'audience (appliqué le 12 octobre 2026)

`migrations/20261012173929_revizstmg_statistiques.sql`, appliqué avec l'accord du
propriétaire du projet :

- `revizstmg_visites` : un compteur de vues et de visites par jour et par écran,
  sans aucun identifiant. RLS activée sans règle : personne ne la lit ni ne
  l'écrit directement.
- `revizstmg_compter_vue(page, visite)` : ajoute 1 au compteur du jour (l'app,
  `app/src/mesure.js`, avec `MESURE_ACTIVE = true`).
- `revizstmg_statistiques()` : des comptages déjà agrégés (aucun nom, aucune
  adresse), lus chaque matin par le workflow « Statistiques ».

Les deux fonctions sont `security definer` et appelables avec la clé publique :
c'est voulu, et l'Advisor le signale (« anon security definer function
executable »). Quelqu'un pourrait gonfler les compteurs de visites ou lire les
totaux, pas lire ni modifier autre chose.

## Les migrations

Les fichiers de `migrations/` sont la copie des migrations de RévizSTMG. Les 13 premiers (septembre 2026) ont été
comparés au serveur par empreinte md5 le 5 octobre 2026. Trois particularités :

- `20261020151400` et `20261020151401` ont été appliquées à la main (SQL Editor) : absentes de l'historique de Supabase.
- `20261102120000_revizstmg_securite_4_classe_mur_duels.sql` est aussi absente de l'historique et n'est appliquée
  qu'**en partie** : au 24 décembre 2026, `revizstmg_mur` existe, mais pas les déclencheurs qui retirent du classement un
  élève exclu ou parti. Les ajouter demande l'accord du propriétaire.
- Plusieurs fichiers ont une version différente dans l'historique (l'heure de l'application) : comparer par le nom.

**Tables de RévizSTMG (21) :** `profiles`, `leaderboard`, `friend_user`,
`friend_request`, `friend_duel`, `class_quiz`, `class_quiz_result`, `class_member`,
`class_group`, `class_meta`, `class_wall`, `class_duel`, `class_ban`,
`live_session`, `live_player`, `teacher_class`, `child_stats`, `revizstmg_visites`,
`revizstmg_signalements`, `revizstmg_abonnements`, `revizstmg_ia_usage`. S'y ajoutent les tables du schéma
`revizstmg_prive`, que l'API n'expose pas.

**Ce qui n'est pas ici :** l'historique commun contient aussi les migrations de NAH
(avant septembre 2026), plus deux migrations de septembre qui ne concernent que
NAH : `20260905070023_secure_exposed_tables_rls` (tables `config`, `admin_invites`,
`messages_equipe`, `idees_equipe`) et `20260914081334_harden_function_search_path`
(les fonctions du schéma `public`, toutes à NAH).

### Modifier la base

1. Écrire la modification dans un nouveau fichier
   `migrations/<AAAAMMJJHHMMSS>_<nom>.sql`.
2. L'appliquer sur Supabase **sous le même nom** (outil `apply_migration`, ou
   `supabase db push` avec la CLI), pour que l'historique du serveur et ce dossier
   restent identiques.
3. Ne jamais toucher aux tables de NAH.

## Audit de sécurité (5 octobre 2026, historique)

> Les constats ci-dessous décrivent la situation du 5 octobre, avant le durcissement du 20 octobre. Ils ne décrivent pas les règles actives aujourd’hui. Voir les sections à jour en tête du document et le bilan du 16 novembre.

Les recommandations de Supabase (« Security Advisor ») ne signalent **rien** sur les
tables de RévizSTMG : leurs 123 constats concernent les fonctions et tables de NAH,
plus un réglage commun (ci-dessous). Mais l'Advisor ne vérifie pas ce que les
règles autorisent. En les relisant :

**Bien protégé.** `profiles` : chacun ne lit, ne modifie et ne supprime que sa
propre ligne (`auth.uid() = id`). C'est là qu'est la progression synchronisée.

**Ouvert à tous.** Les 16 autres tables autorisent la lecture, l'écriture et
souvent la suppression de **toutes** les lignes par n'importe qui (`using (true)`
pour le rôle `anon`). La clé « anon » est dans le code du site, donc toute personne
qui la copie peut, sans passer par l'application :

| Risque | Tables |
|---|---|
| Lister les prénoms, photos et statistiques de tous les élèves | `class_member`, `friend_user`, `leaderboard`, `live_player`, `child_stats` |
| Lire tout l'espace parent, sans connaître le code | `child_stats` |
| Effacer ou modifier le mur, les QCM, les duels d'une classe | `class_wall`, `class_quiz`, `class_duel`, `class_group`, `class_meta` |
| Changer le propriétaire d'une classe, lever une exclusion ou exclure un élève | `teacher_class`, `class_ban`, `class_member` |

Au 5 octobre 2026, ces tables ne contiennent que quelques lignes de test (10 comptes
dans `profiles`). Le risque est faible aujourd'hui, mais **il faut le corriger avant
d'ouvrir l'application à des classes** : il s'agit de données de mineurs.

### Règles d'accès (13 octobre 2026)

Les corrections ci-dessous sont faites (fichiers `20261013*` et `20261020*`, appliqués) :

- **Compte obligatoire** pour les tables sociales : la clé publique seule (anon)
  n'y a plus aucun droit. L'identifiant public d'un élève (`device_id`,
  `*_device`) est l'identifiant de son compte : chacun n'écrit que ses lignes.
- **Classe** visible de ses seuls membres et de son professeur ; les actions du
  professeur (réglages, groupes, exclusions, QCM approuvés, direct, annonces)
  réservées au propriétaire de la classe (`teacher_class.owner_id`).
- **Codes** : une classe, un ami ou le suivi d'un enfant se trouvent par leur code
  exact via `revizstmg_classe`, `revizstmg_trouver_ami`, `revizstmg_stats_enfant`
  (cette dernière ouverte aux parents sans compte). Les ligues
  (`revizstmg_ligue`, `revizstmg_ligue_classe`) masquent les codes des autres
  classes.
- **Déclencheurs** : un élève ne modifie chez un autre que ce qui lui revient
  (réactions du mur, relever un duel, accepter une demande ou un défi qu'on lui
  adresse) ; codes ami et parent figés ; limites d'envoi (mur : 1 message par
  15 s et 20 par 10 min ; demandes d'ami : 20/h ; défis : 30/h ; QCM : 30/h par
  classe ; classes : 30 par professeur ; signalements : 10/h par compte).
- **Tailles maximales** (textes, photos, questions) par contraintes `check`.
- Les fonctions d'aide sont dans le schéma `revizstmg_prive`, que l'API n'expose
  pas.

### Corrections recommandées le 5 octobre (historique)

1. **Espace parent et codes amis** : retirer la lecture directe de `child_stats` et
   `friend_user`. À la place, une fonction `security definer` qui ne renvoie que la
   ligne du code demandé (`get_child_stats(code)`, `find_friend(code)`).
2. **Actions du professeur** (`teacher_class`, `class_ban`, `class_meta`,
   suppression dans `class_member`, `class_quiz`, `class_wall`) : les réserver au
   professeur connecté, propriétaire de la classe (`auth.uid() = owner_id`).
3. **Données d'un appareil** (scores, duels, demandes d'amis) : ajouter un secret
   par appareil, généré au premier lancement et gardé dans le navigateur, et faire
   passer les écritures par des fonctions qui le vérifient. Aujourd'hui,
   l'identifiant d'appareil suffit, et il est visible par tous.
4. **Photos** : ne pas les copier dans les tables publiques, ou les rendre visibles
   seulement aux membres de la classe.
5. **Réglage commun aux deux sites** : activer la protection contre les mots de passe
   divulgués (Supabase → Authentication → Policies, « Leaked password protection »).

Ces corrections changent le fonctionnement de l'application (classe, amis, parent)
et doivent être testées ensemble. Elles font l'objet d'une tâche à part.

#### Correction des copies d’examen blanc

L’action `grade` de `examen-blanc` utilise Gemini (clé serveur existante), le sujet et son
barème, ainsi que des pièces `inlineData`. Formats : PDF, JPEG, PNG, WebP ; maximum
6 pièces et 6 Mio au total, signatures contrôlées. Le lecteur IA doit refuser les
PDF protégés, les documents sans réponse et les copies de plus de 30 pages.
Les fichiers ne sont stockés ni dans Supabase Storage, ni en base, ni dans le
brouillon local ; seul le bilan est conservé par compte sur l’appareil. L’envoi
requiert l’accord de l’élève. Les journaux ne contiennent ni copie ni réponse brute.
La note est indicative, sans effet sur les notes de classe, XP ou récompenses ;
une réponse illisible n’est pas notée zéro et empêche une note globale.
Déployer ensemble `index.ts`, `handler.js`, `contract.js` et `grading.js`, avec JWT activé.
