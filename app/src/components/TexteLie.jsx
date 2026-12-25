// Texte écrit par un élève ou un professeur : retours à la ligne gardés, sens de lecture deviné, adresses https cliquables.
const ADRESSE = /(https?:\/\/[^\s<>"]+)/g
export default function TexteLie({ texte, className = '' }) {
  return (
    <span dir="auto" className={`block whitespace-pre-wrap break-words ${className}`}>
      {String(texte || '').split(ADRESSE).map((bout, i) => {
        if (i % 2 === 0) return bout
        const url = bout.replace(/[.,;:!?)\]»]+$/, '')
        return <span key={i}><a href={url} target="_blank" rel="noopener noreferrer nofollow" className="underline">{url}</a>{bout.slice(url.length)}</span>
      })}
    </span>
  )
}
