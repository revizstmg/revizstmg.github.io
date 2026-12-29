// Mini-quiz de la page d'arrivée. Les trois notions sont celles des cours (gestion-finance, droit, maths).
// couleur : celle de la matière sur le site. recto et verso : ce qui est écrit sur la carte 3D.
export const QUIZ = [
  { matiere: 'Gestion', couleur: '#047857', recto: 'Le seuil de rentabilité', verso: 'Résultat nul : ni bénéfice, ni perte',
    question: 'Au seuil de rentabilité, le résultat est…', choix: ['négatif', 'nul', 'positif'], bon: 1, retour: 'Ni bénéfice ni perte : les charges sont tout juste couvertes.' },
  { matiere: 'Droit', couleur: '#b45309', recto: 'Qu’est-ce qu’un contrat\u00a0?', verso: 'Un accord de volontés',
    question: 'Un contrat, c’est d’abord…', choix: ['une facture', 'une loi', 'un accord de volontés'], bon: 2, retour: 'Un contrat crée des obligations entre les personnes qui l’ont voulu.' },
  { matiere: 'Maths', couleur: '#2563eb', recto: 'De 50\u00a0€ à 60\u00a0€', verso: '(60 − 50) ÷ 50 = 20\u00a0%',
    question: 'Un prix passe de 50 € à 60 €. Il augmente de…', choix: ['10 %', '20 %', '60 %'], bon: 1, retour: 'On divise la hausse par le prix de départ : 10 ÷ 50 = 20 %.' },
]
