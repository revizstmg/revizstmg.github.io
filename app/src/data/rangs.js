// Rangs d'un classement déjà trié : les ex æquo partagent la même place (1, 2, 2, 4) et une valeur nulle ne
// donne pas de médaille.
export function rangs(valeurs) {
  let rang = 0
  return valeurs.map((v, i) => { if (i === 0 || v !== valeurs[i - 1]) rang = i + 1; return rang })
}
export const medaille = (rang, valeur = 1) => (Number(valeur) > 0 ? ['🥇', '🥈', '🥉'][rang - 1] : undefined) ?? `${rang}`

// Nom montré hors de la classe (amis, classement) : prénom et initiale du nom.
export function nomPublic(profil) {
  const prenom = String(profil?.firstName || '').trim()
  const nom = String(profil?.lastName || '').trim()
  return [prenom, prenom && nom ? `${[...nom][0].toUpperCase()}.` : nom].filter(Boolean).join(' ')
}
