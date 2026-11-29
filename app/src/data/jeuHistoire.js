// Le fil de l'histoire : 14 épisodes (une mission par chapitre), du premier stand de marché à la chaîne nationale.
// Le début de chaque épisode dépend de la réussite de l'épisode précédent : l'histoire réagit à ce que l'élève a fait.

export const EPISODES = [
  { tid: 'p1-math-c1', probleme: 'Les remises et la TVA mangent nos marges !', titre: 'Jour 1 au marché', evenement: 'Tu ouvres ton stand avec 2 000 € en caisse. Premiers clients, premières remises, premières hausses de prix : tout se joue en pourcentages.' },
  { tid: 'p1-math-c2', probleme: 'Le stock se vide… ou déborde ?', titre: 'Ça se vend… et ça se vide', evenement: 'Les box partent comme des petits pains. Chaque semaine, le stock change : il faut savoir à quelle date il sera vide ou plein.' },
  { tid: 'p1-math-c3', probleme: 'Comment aménager la boutique ?', titre: 'Une vraie boutique', evenement: 'Tu loues un local en ville. Reste à l’aménager : combien de place pour la zone de retrait, pour le comptoir, pour les clients ?' },
  { tid: 'p1-math-c4', probleme: 'Jusqu’où produire sans perdre d’argent ?', titre: 'La cuisine tourne', evenement: 'Produire plus coûte plus cher… mais jusqu’où ? Il faut trouver la quantité qui rapporte le plus.' },
  { tid: 'p1-math-c5', probleme: 'La pub marche-t-elle vraiment ?', titre: 'On passe à la pub', evenement: 'Tu as dépensé en publicité. Les ventes ont monté : est-ce grâce à la pub ? Et que peut-on prévoir pour le mois prochain ?' },
  { tid: 'p1-math-c6', probleme: 'Retards et annulations : quel risque ?', titre: 'Les imprévus', evenement: 'Retards de livraison, clients qui annulent, colis abîmés : les risques s’accumulent. Il faut les mesurer avant qu’ils ne coûtent cher.' },
  { tid: 'p1-math-c7', probleme: 'Le site de commande doit calculer juste', titre: 'Le site de commande', evenement: 'Les clients veulent commander en ligne. Le site doit calculer les prix tout seul, sans se tromper : place au code.' },
  { tid: 'math-c1', probleme: 'L’audit : tous nos pourcentages sont-ils justes ?', titre: 'L’audit', evenement: 'Deuxième année. Des investisseurs veulent entrer au capital, mais ils exigent un audit de tous tes chiffres : chaque pourcentage sera vérifié.' },
  { tid: 'math-c2', probleme: 'Prévoir les stocks des entrepôts', titre: 'Plusieurs entrepôts', evenement: 'Tu ouvres un deuxième entrepôt. Les stocks évoluent mois après mois : il faut prévoir très loin, avec des suites.' },
  { tid: 'math-c3', probleme: 'Quelle production rapporte le plus ?', titre: 'La grande usine', evenement: 'Tu construis une usine. Le bénéfice dépend de la quantité produite, et il faut trouver le sommet de la courbe.' },
  { tid: 'math-c4', probleme: 'Quel effet aura le prochain budget pub ?', titre: 'Prévoir pour décider', evenement: 'Les campagnes de pub coûtent cher. Il faut prévoir leur effet sur les ventes avant de signer le prochain gros budget.' },
  { tid: 'math-c5', probleme: 'Quels paiements sont vraiment frauduleux ?', titre: 'La chasse aux fraudes', evenement: 'Des paiements douteux apparaissent. Parmi les alertes, lesquelles sont de vraies fraudes ? Les probabilités vont trancher.' },
  { tid: 'math-c6', probleme: 'Un lot défectueux et le client part', titre: 'Contrôle qualité', evenement: 'Un client prestigieux commande 1 000 box. Un seul lot défectueux et il part : il faut contrôler au bon niveau.' },
  { tid: 'math-c8', probleme: 'Le prêt pour devenir chaîne nationale', titre: 'Vers la chaîne nationale', evenement: 'Dernière étape : un gros prêt pour devenir une chaîne nationale. La banquière veut des calculs de croissance solides.' },
]

// L'élève ne joue que les épisodes de SON niveau (Première ou Terminale) : ceux dont le chapitre appartient à ses matières.
export const episodesPour = (idsMatieres, getChapterFn) => EPISODES.filter((e) => idsMatieres.includes(getChapterFn(e.tid)?.subjectId))

export const indexEpisode = (tid) => EPISODES.findIndex((e) => e.tid === tid)
