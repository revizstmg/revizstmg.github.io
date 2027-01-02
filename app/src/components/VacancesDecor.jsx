// Décor des vacances : montagne et neige de novembre à mars, mer et soleil le reste de l'année. Purement décoratif.
export const saisonVacances = (d = new Date()) => ([10, 11, 0, 1, 2].includes(d.getMonth()) ? 'hiver' : 'ete')
const FLOCONS = [[6, 0, 9], [17, 3, 12], [28, 6, 10], [39, 1, 13], [51, 5, 9], [62, 2, 11], [73, 7, 12], [84, 4, 10], [94, 1, 14]]
export default function VacancesDecor() {
  const hiver = saisonVacances() === 'hiver'
  return (
    <div className="vacances-decor" data-saison={hiver ? 'hiver' : 'ete'} aria-hidden="true">
      <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice">
        <circle className="vacances-soleil" cx="318" cy="52" r="24" fill="#ffd98a" />
        {hiver ? <>
          <path d="M0 130 70 46l38 44 52-66 74 92 40-44 56 58z" fill="#5b7fa6" />
          <path d="m70 46 20 23-12-2-9 8-9-7-10 3zM160 24l25 31-14-4-11 10-11-9-14 4z" fill="#fff" />
          <path d="M0 130v-20q60-26 130-8t140-10 130 6v32z" fill="#dce9f5" />
          <path d="m40 108 9-26 9 26zm20 6 7-20 7 20zm286-10 9-26 9 26zm-22 8 7-20 7 20z" fill="#1f5a4c" />
        </> : <>
          <path d="M0 84h400v46H0z" fill="#1c8a9c" />
          <path className="vacances-vague" d="M-40 96q20-9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0v34H-40z" fill="#5cc0c7" />
          <path d="M0 130v-10q110-20 210-4t190-4v18z" fill="#f4d9a4" />
          <path d="M92 118V74" stroke="#7b4a2a" strokeWidth="3" />
          <path d="M58 82q34-38 68 0z" fill="#ef6f53" /><path d="M80 82q12-34 24 0z" fill="#fff3dc" />
        </>}
      </svg>
      {hiver && FLOCONS.map(([x, retard, duree]) => <i key={x} style={{ left: `${x}%`, '--y': `${20 + retard * 18}px`, animationDelay: `-${retard}s`, animationDuration: `${duree}s` }} />)}
    </div>
  )
}
