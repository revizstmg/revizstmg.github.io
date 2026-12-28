# CLAUDE.md

## Coordination avec Codex et le propriétaire

Avant de commencer une tâche, lire `docs/COORDINATION.md` et y annoncer son
périmètre. Avant de passer la main, y noter les changements, les vérifications et
les références Git. Ne jamais annoncer une action au nom d'un autre participant.

RévizSTMG : application de révision du bac STMG, en ligne sur
https://revizstmg.github.io. Documentation complète : `README.md`.

## Où est quoi

- `app/` : le code source (React, Vite, Tailwind).
- La racine (`index.html`, `sw.js`, `manifest.webmanifest`, icônes) : la version
  compilée que sert GitHub Pages. Elle est générée par le workflow
  `.github/workflows/deploy.yml` : ne la modifiez jamais à la main.
- `supabase/migrations/` : migrations versionnées de la base ; `supabase/functions/` :
  examen blanc et accompagnement, paiement, rappels et fiche par photo.

## Commandes

```bash
cd app
npm install
npm run dev      # http://localhost:5173, routes sous /#/
npm run build    # compile dans app/dist/ (un fichier par page et par matière)
npm test         # logique + empreinte du contenu (secondes)
npm run test:parcours   # parcours navigateur, après un build (~3 min)
```

- Lancez `npm test` après chaque modification. Une empreinte de contenu qui change
  alors que vous n'avez touché qu'au code signifie que l'élève verra autre chose :
  ne mettez à jour les empreintes (`npm run test:maj`) que pour un changement de
  contenu voulu.
- Les parcours ne doivent jamais toucher la vraie base : ils bloquent tout accès
  extérieur (voir `tests/parcours/eleve.js`).
- La mise en ligne est automatique : quand `app/` change sur `main`, le workflow
  teste puis publie, seulement si tout est vert. Travaillez sur une branche, puis
  fusionnez dans `main`. L'architecture est décrite dans `docs/ARCHITECTURE.md`.

## Contenu

- Le contenu est en JSON dans `app/content/<matière>/` (voir README, section
  « Le contenu »). On le corrige là, jamais dans le code.
- `src/data/index.js` assemble les matières, applique les couches et génère les
  exercices et les flashcards à partir du texte des cours.
- Les exercices, leurs distracteurs et les flashcards d’un chapitre doivent
  porter exclusivement sur sa section de cours. Aucun complément depuis les autres
  chapitres ou les banques du thème/de la matière. Un jeu rédigé à la main nécessite
  un rattachement explicite valide ; aucun placement arbitraire.
- Le contenu d'une matière est chargé à la demande : au démarrage, `SUBJECTS` et
  `ALL_CHAPTERS` n'ont que l'index léger (pas de `cours`, exercices réduits à leur
  `id`). Toute page qui lit le contenu doit passer par `<ContenuMatiere>` ou
  `<ContenuFiliere>` (`src/content/Contenu.jsx`), ou appeler `chargerMatiere`.
- Les cours de Terminale ne contiennent que des notions de Terminale. Les notions de
  Première servent seulement à formuler des exercices.
- N'inventez aucune notion : tout doit correspondre au programme officiel de STMG.
- Un cours est rédigé en texte, sans tableau au milieu : seul un tableau
  « Notions et définitions » peut terminer un chapitre (docs/ARCHITECTURE.md).
- L'interface et le contenu sont en français.

## Interface

Consignes du propriétaire (24 octobre 2026) :
- Aucun avis ni chiffre inventé. Les statistiques affichées doivent venir des données réelles ou être clairement présentées comme des exemples.
- Aplats de couleur, sans dégradé ; boutons rectangulaires à coins discrets, sans forme de pilule ; émojis d’origine conservés (nouvelle instruction du 25 octobre).
- Titres courts et aucun tiret long dans le texte affiché. Ne pas altérer les données pédagogiques pour un changement de présentation.
- Au maximum une animation décorative par session ; respecter le mouvement réduit. Les minuteries fonctionnelles restent opérationnelles.
- Exception demandée par le propriétaire le 28 décembre 2026 : la scène 3D de la page d’arrivée (`app/src/vitrine/`) est animée en continu et utilise lumière et dégradés, uniquement dans le canevas. Le reste du site garde les règles ci-dessus.
- Aucun badge IA promotionnel. Conserver une information honnête sur les contenus automatiques, leurs limites et l’envoi de données.


- Contraste AA : texte en couleur d'accent → `var(--c-accent-texte)`, fond sous du
  texte blanc → `var(--c-accent-fort)`, texte dans la couleur d'une matière →
  classe `texte-matiere` + `style={{ '--mc': couleur }}` (README, « Règles de
  l'interface »).
- Validation des formulaires et anti-spam : `src/formulaires.js`. Mesure
  d'audience sans cookie : `src/mesure.js` (active depuis le 12 octobre 2026).

## Supabase

- Lecture libre, mais aucune modification de la base (migration, donnée, réglage)
  sans l'accord explicite du propriétaire du projet.
- Le projet `wyydagcjkbivtbuhbzon` est partagé avec le site NAH (dépôt
  `Gabriel-Merlin/NAH`). Ne touchez pas aux tables de NAH (`candidatures`,
  `signalements`, `questions_anonymes`, `sondages`…).
- La clé « anon » est publique : chaque table doit avoir des règles RLS.
- Le schéma est dans `supabase/migrations/`. Toute modification de la base passe par
  un nouveau fichier de migration, appliqué sur Supabase sous le même nom
  (`supabase/README.md`).
- Les règles sociales ouvertes décrites dans les anciennes notes ont été remplacées.
  L’audit réel du15novembre2026 a vérifié RLS sur21tables ciblées. Vérifier les
  règles actives et `supabase/README.md` avant toute modification : certaines
  migrations historiques ont été appliquées manuellement.


## Rapport du matin

- Chaque matin, la routine claude.ai « Vérification quotidienne de RévizSTMG et
  rapport par mail » vérifie le site et envoie un rapport à revizstmg@gmail.com :
  objet « Rapport du JJ/MM/AAAA », rangé sous le libellé Gmail « Rapports Claude ».
- Le mail est produit par `app/scripts/rapport-mail.mjs` (rendu :
  `app/scripts/rapport.js`) à partir de `statistiques/dernier.json` et
  `statistiques/historique.json`, écrits par le workflow « Statistiques »
  (`.github/workflows/statistiques.yml`, lançable à la main).
- La routine lance uniquement des scripts npm (`npm ci`, `npm run build`,
  `npm test`, `npm run test:parcours`, `npm run test:detail`, `npm run preview`,
  `npm run rapport -- --verif … --sortie …`). Ils sont autorisés sans demande dans
  `.claude/settings.json` : sans cette liste, le mode automatique refuse `npm ci`.
  Gardez les deux en accord si vous changez une commande.
