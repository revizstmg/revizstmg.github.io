// Partage d'un paquet de flashcards sans serveur : on encode le paquet en un
// code compact (base64) que l'élève envoie à un ami (message, etc.). L'ami colle
// le code pour l'importer dans son espace « Révision ».
const TAG = 'RSTMG1:'

export function encodeDeck(deck) {
  try {
    const payload = { ...(['fr','en','de','es','it','ar'].includes(deck.language)?{l:deck.language}:{}), t: deck.title || 'Flashcards', c: (deck.cards || []).map((c) => [c.front, c.back]) }
    return TAG + btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
  } catch {
    return ''
  }
}

export function decodeDeck(code) {
  try {
    const s = String(code || '').trim()
    if (!s) return null
    // Code collé avec du texte autour (« Voici mon paquet : RSTMG1:… ») ou coupé en plusieurs lignes par une messagerie :
    // on ajoute les morceaux un à un jusqu'à obtenir un paquet lisible, sans avaler le texte qui suit.
    const suite = s.includes(TAG) ? s.slice(s.indexOf(TAG) + TAG.length) : s
    const morceaux = suite.trim().split(/\s+/)
    let p = null
    for (let n = 1, b = ''; n <= morceaux.length && !p; n++) {
      b += morceaux[n - 1].match(/^[A-Za-z0-9+/=]*/)[0]
      try { p = JSON.parse(decodeURIComponent(escape(atob(b)))) } catch { /* code encore incomplet */ }
    }
    if (!p) return null
    const cards = (p.c || [])
      .map((pair) => ({ front: String(pair?.[0] ?? ''), back: String(pair?.[1] ?? '') }))
      .filter((c) => c.front && c.back)
    if (!cards.length) return null
    return { ...(['fr','en','de','es','it','ar'].includes(p.l)?{language:p.l}:{}), title: String(p.t || 'Flashcards').slice(0, 80), cards: cards.slice(0, 400), ...(cards.length > 400 ? { retirees: cards.length - 400 } : {}) }
  } catch {
    return null
  }
}
