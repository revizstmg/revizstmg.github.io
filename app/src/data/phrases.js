// Découpe un texte en phrases. Sans « (?<=…) » : ces expressions font échouer Safari avant iOS 16.4.
export const phrasesDe = (texte, fins = '.!?', suite = '') => String(texte).replace(new RegExp(`([${fins}])\\s+${suite}`, 'g'), '$1\u0000').split('\u0000')
