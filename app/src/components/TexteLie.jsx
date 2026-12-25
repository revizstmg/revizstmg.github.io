// Texte écrit par un élève ou un professeur : retours à la ligne gardés, sens de lecture deviné, adresses https cliquables.
const ADRESSE = /(https?:\/\/[^\s<>"]+)/g
export default function TexteLie({ texte, className = '' }) {
  return (
    <span dir="auto" className={`block whitespace-pre-wrap break-words ${className}`}>
      {String(texte || '').split(ADRESSE).map((bout, i) => {
        if (i % 2 === 0) return bout
        let url = bout.replace(/[.,;:!?)\]»]+$/, '')
        // Une parenthèse finale fait partie de l'adresse si elle y a été ouverte : …/Management_(gestion)
        if (bout[url.length] === ')' && url.split('(').length > url.split(')').length) url += ')'
        return <span key={i}><a href={url} target="_blank" rel="noopener noreferrer nofollow" className="underline">{url}</a>{bout.slice(url.length)}</span>
      })}
    </span>
  )
}
