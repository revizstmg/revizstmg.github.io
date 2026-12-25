import { describe, it, expect } from 'vitest'
import { ecranSansCode, messagePropre, evenementPropre } from '../src/sentry.js'

const cadre = { filename: 'https://revizstmg.github.io/assets/index-abc.js?x=1', function: 'f', lineno: 1, colno: 20, vars: { nom: 'Léa' }, context_line: 'secret' }
const evenement = (v = {}, cadres = [cadre]) => ({
  event_id: 'e1', timestamp: 1, release: 'revizstmg@1', environment: 'production',
  user: { id: 'u1', email: 'lea@test.fr' }, extra: { note: 12 }, breadcrumbs: [{ message: 'clic' }], contexts: { x: 1 },
  request: { url: 'https://revizstmg.github.io/#/classe?code=ABC123', cookies: 'a=b' },
  exception: { values: [{ type: 'TypeError', value: 'x is undefined', ...v, stacktrace: { frames: cadres } }] },
})

describe('rapports de plantage : aucune donnée personnelle', () => {
  it('réduit les adresses qui peuvent contenir un code', () => {
    expect(ecranSansCode('#/classe?code=ABC123')).toBe('/classe')
    expect(ecranSansCode('#/revision/deck/leacode')).toBe('/revision')
    expect(ecranSansCode('#/subject/droit/theme/droit-t5/chapter/1?jeu=qcm')).toBe('/subject/droit/theme/droit-t5/chapter/1')
    expect(ecranSansCode('#access_token=eyJabc.def&type=recovery')).not.toContain('eyJ')
    expect(ecranSansCode('')).toBe('/')
  })
  it('masque e-mails, identifiants, jetons et textes cités dans le message', () => {
    const m = messagePropre('Unexpected token, "Bonjour je suis Léa" is not valid JSON lea.t@test.fr 00000000-0000-4000-8000-000000000001 eyJhbGciOiJIUzI1NiIsInR5cCI6.eyJzdWIi.abc https://a.fr/p?code=ABC123')
    for (const secret of ['Léa', 'test.fr', '00000000', 'eyJ', 'ABC123']) expect(m).not.toContain(secret)
    expect(messagePropre("Cannot read properties of undefined (reading 'map')")).toContain("'map'")
  })
  it('ne garde qu’une liste fermée de champs', () => {
    const e = evenementPropre(evenement(), { hash: '#/classe?code=ABC123', agent: 'UA' })
    expect(Object.keys(e).sort()).toEqual(['environment', 'event_id', 'exception', 'level', 'platform', 'release', 'request', 'tags', 'timestamp', 'user'])
    expect(e.user).toEqual({ geo: {} })
    const texte = JSON.stringify(e)
    for (const secret of ['Léa', 'lea@', 'ABC123', 'clic', 'secret', 'a=b', 'u1']) expect(texte).not.toContain(secret)
    expect(e.exception.values[0].stacktrace.frames[0]).toMatchObject({ lineno: 1, colno: 20 })
  })
  it('écarte les extensions du navigateur et les erreurs étrangères au site', () => {
    expect(evenementPropre(evenement({}, [cadre, { filename: 'chrome-extension://abc/x.js' }]))).toBe(null)
    expect(evenementPropre(evenement({}, [{ filename: 'https://ailleurs.fr/x.js' }]))).toBe(null)
    expect(evenementPropre(evenement({ value: 'Failed to fetch dynamically imported module: https://revizstmg.github.io/assets/a.js' }, []))).not.toBe(null)
    expect(evenementPropre({ message: 'x' })).toBe(null)
  })
  it('garde une erreur du site quand une extension est seulement traversée', () => {
    expect(evenementPropre(evenement({}, [{ filename: 'chrome-extension://abc/x.js' }, cadre]))).not.toBe(null)
  })
  it('n’envoie rien du texte illisible, ni codes de classe, ni numéros', () => {
    const e = evenementPropre(evenement({ type: 'SyntaxError', value: "Unexpected token 'L', Léa a eu 12 is not valid JSON" }))
    expect(e.exception.values[0].value).toBe('JSON illisible')
    const m = messagePropre('classe STMG-4K7QX introuvable, tel 06 12 34 56 78')
    expect(m).not.toMatch(/4K7QX|12 34/)
  })
})
