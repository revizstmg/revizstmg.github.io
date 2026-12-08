// Labos de compréhension écrite de TEST (jamais dans le registre de production) : un en anglais (texte A2 écrit à la main, qui sert
// aux parcours : un exemple de chaque type de question) et un en arabe (sens d'écriture droite à gauche). Ils respectent le contrat
// de docs/LABO.md (« Compréhension écrite ») : 3 niveaux, 6 textes par niveau, longueurs, 6 à 8 questions. Les textes de remplissage
// sont fabriqués par phrases numérotées (aucun texte protégé). Ce fichier n'importe rien de src/ : il sert aussi à Playwright.
const entree = (id, langue, theme, nom) => ({
  id,
  titre: `Labo : compréhension écrite, ${nom} (test)`,
  emoji: '📖',
  resume: 'Labo de test : des textes à lire à ton niveau, puis des questions.',
  matiere: 'langues',
  langue,
  theme,
  themes: [theme],
  sections: [0, 1, 2],
  chapitre: `Compréhension écrite · ${nom}`,
  modules: ['lecture'],
  cours: [{ libelle: 'Voir le thème de compréhension', idx: 0 }],
})
export const ENTREE_LECTURE_TEST = entree('fixture-lecture', 'en', 'lng-en-comp', 'anglais')
export const ENTREE_LECTURE_AR_TEST = entree('fixture-lecture-ar', 'ar', 'lng-ar-comp', 'arabe')

const AXES = ['Espace privé et espace public', 'Territoire et mémoire', 'Fictions et réalités', 'Enjeux et formes de la communication', 'Citoyenneté et mondes virtuels', 'De la République à l’Europe']
const MOTS_CIBLE = { A2: 150, B1: 260, B2: 380 }
const PHRASE = {
  en: (k) => `On day ${k} the ${['cat', 'dog', 'bird', 'fox'][k % 4]} walks to the old ${['bridge', 'market', 'station', 'garden'][k % 4]} with a new friend called ${['Ana', 'Ben', 'Cleo', 'Dan'][k % 4]}.`,
  ar: (k) => `في اليوم ${k} يذهب الولد الصغير إلى السوق القديم مع صديقه ${['أحمد', 'ليلى', 'سامي', 'نور'][k % 4]}.`,
}
const SENS = { en: 'texte', ar: 'نص' }
const compter = (paragraphes) => paragraphes.join(' ').split(/\s+/).filter(Boolean).length

// Un texte de remplissage : phrases numérotées groupées par quatre jusqu'à la longueur visée.
function texteGenere(langue, niveau, n) {
  const phrases = []
  let k = n * 100
  while (compter(phrases) < MOTS_CIBLE[niveau]) { phrases.push(PHRASE[langue](k)); k += 1 }
  const paragraphes = []
  for (let i = 0; i < phrases.length; i += 4) paragraphes.push(phrases.slice(i, i + 4).join(' '))
  const premiere = phrases[0]
  const mot = langue === 'ar' ? 'الولد' : 'walks'
  const id = `${langue}-${niveau.toLowerCase()}-${n}`
  const choix = (a, b, c, d) => [a, b, c, d]
  return {
    id,
    titre: `${SENS[langue]} ${niveau} ${n}`,
    axe: AXES[(n - 1) % AXES.length],
    texte: paragraphes,
    glossaire: [mot, ...(langue === 'ar' ? ['السوق', 'صديقه'] : ['friend', 'called'])].map((m, k) => ({ mot: m, sens: `mot ${k + 1} du texte (test)` })),
    questions: [
      { type: 'qcm', q: `Question 1 du texte ${id} ?`, choix: choix('Bonne', 'Piège A', 'Piège B', 'Piège C'), bonne: 0, explication: `La première phrase le dit : « ${premiere} »`, niveau: 1 },
      { type: 'vf', affirmation: `Affirmation fausse du texte ${id}.`, vrai: false, justification: premiere, explication: 'La première phrase montre que c’est faux.' },
      { type: 'vf', affirmation: `Affirmation vraie du texte ${id}.`, vrai: true, justification: phrases[1], explication: 'La deuxième phrase le dit.' },
      { type: 'vocab', mot, q: `Que signifie « ${mot} » dans le texte ?`, choix: choix('Sens juste', 'Sens faux A', 'Sens faux B', 'Sens faux C'), bonne: 0, explication: 'Le mot est employé dans la première phrase.' },
      { type: 'inference', q: `Que peut-on déduire du texte ${id} ?`, choix: choix('Déduction juste', 'Déduction fausse A', 'Déduction fausse B', 'Déduction fausse C'), bonne: 0, explication: 'Les phrases du texte le laissent comprendre.' },
      { type: 'ordre', q: 'Remets les événements dans l’ordre', elements: ['Premier événement', 'Deuxième événement', 'Troisième événement', 'Quatrième événement'], explication: 'Le texte suit cet ordre.' },
    ],
  }
}

// Texte A2 anglais écrit à la main : sert aux parcours (un exemple de chaque type de question).
export const TEXTE_A2_MAIN = {
  id: 'en-a2-1',
  titre: 'A day at the market',
  axe: 'Espace privé et espace public',
  texte: [
    'Tom works at the market in his town. The market opens at eight o’clock every morning. Tom sells fruit and vegetables. His stall is next to the bakery. He likes his job very much because he meets many people.',
    'First, Tom puts the apples on the table. Then he writes the prices on small signs. At nine, the customers arrive. Many people buy tomatoes because they are cheap today.',
    'At noon, Tom eats a sandwich with his friend Sara. She works in the bakery. After lunch, he cleans the stall and talks to the neighbours. They often speak about the news and the weather.',
    'He goes home at five o’clock. He is very tired, but he is happy because the day was busy and the weather was nice.',
  ],
  glossaire: [{ mot: 'stall', sens: 'étal' }, { mot: 'customers', sens: 'clients' }, { mot: 'cheap', sens: 'bon marché' }, { mot: 'neighbours', sens: 'voisins' }],
  questions: [
    { type: 'qcm', q: 'Where does Tom work?', choix: ['In a school', 'At the market', 'In a bakery', 'In a bank'], bonne: 1, explication: 'Le texte dit « Tom works at the market in his town ».', retours: ['', '', 'Sara travaille à la boulangerie, pas Tom.', ''], niveau: 1 },
    { type: 'vf', affirmation: 'The market opens at nine o’clock.', vrai: false, justification: 'The market opens at eight o’clock every morning.', explication: 'Le marché ouvre à huit heures : les clients arrivent à neuf heures.' },
    { type: 'vocab', mot: 'stall', q: 'What does « stall » mean in the text?', choix: ['A table in a market', 'A kind of fruit', 'A small bakery', 'A price'], bonne: 0, explication: 'Dans « His stall is next to the bakery », « stall » désigne l’étal de Tom.' },
    { type: 'ordre', q: 'Put Tom’s morning in order.', elements: ['Tom puts the apples on the table.', 'He writes the prices on small signs.', 'The customers arrive.', 'Many people buy tomatoes.'], explication: 'Le texte suit cet ordre : « First… Then… At nine… ».' },
    { type: 'inference', q: 'Why do many people buy tomatoes today?', choix: ['Because they are cheap', 'Because Tom is their friend', 'Because the weather is bad', 'Because the bakery is closed'], bonne: 0, explication: 'Le texte précise « because they are cheap today ».' },
    { type: 'vf', affirmation: 'Sara works in the bakery.', vrai: true, justification: 'She works in the bakery.', explication: 'Sara est la boulangère : « She works in the bakery ».' },
    { type: 'qcm', q: 'When does Tom go home?', choix: ['At noon', 'At five o’clock', 'At nine', 'At eight o’clock'], bonne: 1, explication: 'Le dernier paragraphe dit « He goes home at five o’clock ».', niveau: 2 },
  ],
}

const niveaux = (langue) => Object.fromEntries(['A2', 'B1', 'B2'].map((niv) => [niv, [1, 2, 3, 4, 5, 6].map((n) => (langue === 'en' && niv === 'A2' && n === 1 ? TEXTE_A2_MAIN : texteGenere(langue, niv, n)))]))

export const DONNEES_LECTURE_TEST = { id: 'fixture-lecture', langue: 'en', dir: 'ltr', niveaux: niveaux('en') }
export const DONNEES_LECTURE_AR_TEST = { id: 'fixture-lecture-ar', langue: 'ar', dir: 'rtl', niveaux: niveaux('ar') }
