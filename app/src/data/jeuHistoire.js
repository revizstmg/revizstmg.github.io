// Le fil de l'histoire : 14 épisodes (une mission par chapitre), du premier stand de marché à la chaîne nationale.
// Le début de chaque épisode dépend de la réussite de l'épisode précédent : l'histoire réagit à ce que l'élève a fait.

export const EPISODES = [
  { tid: 'p1-math-c1', titre: 'Jour 1 au marché', evenement: 'Tu ouvres ton stand avec 2 000 € en caisse. Premiers clients, premières remises, premières hausses de prix : tout se joue en pourcentages.' },
  { tid: 'p1-math-c2', titre: 'Ça se vend… et ça se vide', evenement: 'Les box partent comme des petits pains. Chaque semaine, le stock change : il faut savoir à quelle date il sera vide ou plein.' },
  { tid: 'p1-math-c3', titre: 'Une vraie boutique', evenement: 'Tu loues un local en ville. Reste à l’aménager : combien de place pour la zone de retrait, pour le comptoir, pour les clients ?' },
  { tid: 'p1-math-c4', titre: 'La cuisine tourne', evenement: 'Produire plus coûte plus cher… mais jusqu’où ? Il faut trouver la quantité qui rapporte le plus.' },
  { tid: 'p1-math-c5', titre: 'On passe à la pub', evenement: 'Tu as dépensé en publicité. Les ventes ont monté : est-ce grâce à la pub ? Et que peut-on prévoir pour le mois prochain ?' },
  { tid: 'p1-math-c6', titre: 'Les imprévus', evenement: 'Retards de livraison, clients qui annulent, colis abîmés : les risques s’accumulent. Il faut les mesurer avant qu’ils ne coûtent cher.' },
  { tid: 'p1-math-c7', titre: 'Le site de commande', evenement: 'Les clients veulent commander en ligne. Le site doit calculer les prix tout seul, sans se tromper : place au code.' },
  { tid: 'math-c1', titre: 'L’audit', evenement: 'Deuxième année. Des investisseurs veulent entrer au capital, mais ils exigent un audit de tous tes chiffres : chaque pourcentage sera vérifié.' },
  { tid: 'math-c2', titre: 'Plusieurs entrepôts', evenement: 'Tu ouvres un deuxième entrepôt. Les stocks évoluent mois après mois : il faut prévoir très loin, avec des suites.' },
  { tid: 'math-c3', titre: 'La grande usine', evenement: 'Tu construis une usine. Le bénéfice dépend de la quantité produite, et il faut trouver le sommet de la courbe.' },
  { tid: 'math-c4', titre: 'Prévoir pour décider', evenement: 'Les campagnes de pub coûtent cher. Il faut prévoir leur effet sur les ventes avant de signer le prochain gros budget.' },
  { tid: 'math-c5', titre: 'La chasse aux fraudes', evenement: 'Des paiements douteux apparaissent. Parmi les alertes, lesquelles sont de vraies fraudes ? Les probabilités vont trancher.' },
  { tid: 'math-c6', titre: 'Contrôle qualité', evenement: 'Un client prestigieux commande 1 000 box. Un seul lot défectueux et il part : il faut contrôler au bon niveau.' },
  { tid: 'math-c8', titre: 'Vers la chaîne nationale', evenement: 'Dernière étape : un gros prêt pour devenir une chaîne nationale. La banquière veut des calculs de croissance solides.' },
]

// L'élève ne joue que les épisodes de SON niveau (Première ou Terminale) : ceux dont le chapitre appartient à ses matières.
export const episodesPour = (idsMatieres, getChapterFn) => EPISODES.filter((e) => idsMatieres.includes(getChapterFn(e.tid)?.subjectId))
export const prochainEpisode = (episodes, missions) => (episodes.find((e) => !missions?.[e.tid]?.fini) || null)?.tid || null

export const indexEpisode = (tid) => EPISODES.findIndex((e) => e.tid === tid)
export const episodeSuivant = (tid) => EPISODES[indexEpisode(tid) + 1] || null

// Texte de liaison entre l'épisode précédent et celui-ci, selon les étoiles obtenues.
export function liaison(tid, missions, jeux, persos) {
  const i = indexEpisode(tid)
  if (i <= 0) return 'Ton aventure commence. À toi de faire grandir la boutique, chapitre après chapitre.'
  const prec = EPISODES[i - 1].tid
  const m = missions?.[prec]
  if (!m?.fini && prec.startsWith('p1-') !== tid.startsWith('p1-')) return 'Ton entreprise a déjà bien grandi depuis ses débuts au marché. Place à la suite !'
  const mission = jeux[prec]
  const prenom = persos[mission?.metier?.perso]?.nom || 'ton équipe'
  if (!m?.fini) return `Tu n’as pas encore joué l’épisode « ${EPISODES[i - 1].titre } » avec ${prenom} : pas grave, on avance et tu pourras y revenir.`
  if (m.etoiles >= 3) return `Super épisode précédent ! ${mission.metier.bilan} Toute l’équipe te fait confiance.`
  if (m.etoiles === 2) return `Épisode précédent réussi. ${mission.metier.bilan}`
  return `L’épisode précédent a été difficile : ${prenom} a eu du mal avec les calculs et l’équipe a un peu douté. On s’accroche, et cette fois on vérifie tout !`
}
