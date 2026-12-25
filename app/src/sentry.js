// Suivi des plantages (Sentry, serveurs en Allemagne). Quand le site plante chez un élève, un rapport
// technique part : type d'erreur, ligne de code, écran, navigateur, version du site. Jamais de nom, d'e-mail,
// d'identifiant de compte, de code de classe, de note ni de texte saisi : `evenementPropre` ne garde qu'une
// liste fermée de champs. Aucun cookie, aucun enregistrement d'écran, aucun historique de clics.
//
// La bibliothèque n'est téléchargée qu'au premier plantage : elle ne ralentit pas le site.
// Rien ne part en développement, pendant les tests, hors ligne, ni si le navigateur demande à ne pas être suivi.
// SUIVI_ERREURS = false coupe tout. Le DSN est public par conception (il permet seulement d'envoyer).
import { neRienSuivre } from './mesure.js'

export const SUIVI_ERREURS = true
const DSN = 'https://1d8dd76dd969f112e4d9880ff08dcc7a@o4512656903176192.ingest.de.sentry.io/4512656911237200'
const SITE = 'https://revizstmg.github.io'
const MAX_PAR_VISITE = 5

// Bruit connu : coupures réseau, actions annulées, avertissements sans effet pour l'élève.
const IGNOREES = /ResizeObserver loop|^Script error|^Failed to fetch$|^NetworkError|^Load failed$|network connection was lost|AbortError|aborted|NotAllowedError|Le serveur ne répond pas|Pas de connexion|La requête a expiré|La session a changé|Object Not Found Matching Id/i
const MODULE_ABSENT = /dynamically imported module|Importing a module script failed|Unable to preload/i

// Adresse sans rien de personnel : les adresses de cours sont publiques, les autres sont réduites à leur
// premier mot (un code de classe ou de paquet peut suivre).
export function ecranSansCode(hash) {
  const p = String(hash || '').replace(/^#/, '').split(/[?&]/)[0].split('/').filter((x) => /^[\w-]{1,60}$/.test(x))
  if (!p.length) return '/'
  return `/${(['subject', 'labo', 'missions'].includes(p[0]) ? p.slice(0, 6) : p.slice(0, 1)).join('/')}`
}

// Un message d'erreur peut citer un morceau de texte (JSON illisible, par exemple) : on le masque.
export function messagePropre(message) {
  return String(message || '')
    .replace(/https?:\/\/[^\s"')]+/g, (u) => u.split(/[?#]/)[0])
    .replace(/[^\s"'<>]+@[^\s"'<>]+/g, '[e-mail]')
    .replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, '[id]')
    .replace(/[\w-]{24,}(\.[\w-]+)*/g, '[code]')
    .replace(/stmg-[a-z0-9]+/gi, '[code]')
    .replace(/\+?\d[\d .-]{6,}\d/g, '[numéro]')
    .replace(/"[^"]*"|«[^»]*»|“[^”]*”/g, '"…"')
    .slice(0, 300)
}

// JSON.parse recopie dans son message un morceau du texte lu : on n'en garde rien.
const messageErreur = (v) => (v.type === 'SyntaxError' && /JSON|unexpected|unterminated|expected/i.test(v.value || '') ? 'JSON illisible' : messagePropre(v.value))

const versionDuSite = () => document.querySelector('meta[name="revizstmg-version"]')?.content || 'inconnue'

// Ne garde que les champs utiles. Renvoie null si l'erreur ne vient pas du site (extension du navigateur).
export function evenementPropre(evenement, { hash = '', agent = '' } = {}) {
  const valeurs = evenement?.exception?.values || []
  if (!valeurs.length) return null
  const cadres = valeurs.flatMap((v) => v.stacktrace?.frames || [])
  // La ligne fautive est la dernière : une extension seulement traversée ne fait pas écarter une erreur du site.
  if (valeurs.some((v) => /-extension:\/\//.test(v.stacktrace?.frames?.at(-1)?.filename || ''))) return null
  const duSite = cadres.some((c) => (c.filename || '').startsWith(SITE))
  if (!duSite && !valeurs.some((v) => MODULE_ABSENT.test(v.value || ''))) return null
  const ecran = evenement.tags?.ecran || ecranSansCode(hash)
  return {
    event_id: evenement.event_id,
    timestamp: evenement.timestamp,
    platform: 'javascript',
    level: 'error',
    user: { geo: {} }, // vide exprès : sinon Sentry déduit le pays de la connexion
    release: evenement.release,
    environment: evenement.environment,
    tags: { ecran, page_plantee: evenement.tags?.page_plantee || 'non' },
    request: { url: `${SITE}/#${ecran}`, headers: { 'User-Agent': agent } },
    exception: {
      values: valeurs.map((v) => ({
        type: messagePropre(v.type),
        value: messageErreur(v),
        mechanism: v.mechanism && { type: v.mechanism.type, handled: v.mechanism.handled },
        stacktrace: { frames: (v.stacktrace?.frames || []).map((c) => ({
          filename: String(c.filename || '').split(/[?#]/)[0], function: c.function, lineno: c.lineno, colno: c.colno, in_app: c.in_app,
        })) },
      })),
    },
  }
}

let client = null
let chargement = 0
let envoyees = 0
const dejaVues = new Set()
const enAttente = []

// Vrai pendant le téléchargement de la bibliothèque : son échec ne doit pas recharger la page (voir main.jsx).
export const sentryEnChargement = () => chargement > 0

async function clientSentry() {
  if (client) return client
  chargement++
  try {
    const { BrowserClient, Scope, defaultStackParser, makeFetchTransport, linkedErrorsIntegration } = await import('./sentryClient.js')
    if (client) return client
    const nouveau = new BrowserClient({
      dsn: DSN,
      environment: 'production',
      release: `revizstmg@${versionDuSite()}`,
      transport: makeFetchTransport,
      stackParser: defaultStackParser,
      integrations: [linkedErrorsIntegration()],
      sendClientReports: false,
      dataCollection: {
        userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false,
        stackFrameVariables: false, frameContextLines: 0,
      },
      beforeSend: (e) => evenementPropre(e, { hash: window.location.hash, agent: navigator.userAgent }),
    })
    nouveau.init()
    client = { envoyer: (erreur, plantee, ecran) => {
      const portee = new Scope()
      portee.setTag('page_plantee', plantee ? 'oui' : 'non')
      portee.setTag('ecran', ecran)
      nouveau.captureException(erreur, { mechanism: { type: plantee ? 'page' : 'global', handled: false } }, portee)
    } }
    return client
  } finally { chargement-- }
}

// Signale une erreur. `plantee` : l'élève voit l'écran de secours. Ne lève jamais d'exception.
export async function signalerPlantage(brut, plantee = false, ecran = ecranSansCode(window.location.hash)) {
  try {
    if (!SUIVI_ERREURS || window.location.origin !== SITE || neRienSuivre()) return
    // Hors ligne : signalée au retour du réseau, si la page est encore ouverte.
    if (navigator.onLine === false) {
      if (enAttente.length < MAX_PAR_VISITE) enAttente.push([brut, plantee, ecran])
      return
    }
    // Rejet sans objet Error (texte, réponse…) : son texte peut citer l'élève, on ne l'envoie pas.
    const erreur = brut instanceof Error ? brut : typeof brut === 'string' || typeof brut?.message === 'string' ? new Error(String(brut?.message || brut)) : null
    if (erreur && !(brut instanceof Error)) { if (IGNOREES.test(erreur.message)) return; erreur.message = 'Rejet sans objet Error' }
    if (!erreur || erreur.name === 'AbortError' || IGNOREES.test(`${erreur.name}: ${erreur.message}`) || IGNOREES.test(erreur.message)) return
    const cle = `${erreur.name}|${erreur.message}|${String(erreur.stack || '').slice(0, 300)}`
    if (dejaVues.has(cle) || envoyees >= MAX_PAR_VISITE) return
    dejaVues.add(cle)
    envoyees++
    const c = await clientSentry()
    c.envoyer(erreur, plantee, ecran)
  } catch { /* le suivi des erreurs ne doit jamais gêner l'élève */ }
}

export function initSuiviErreurs() {
  window.addEventListener('error', (e) => { if (e.error) signalerPlantage(e.error) })
  window.addEventListener('unhandledrejection', (e) => signalerPlantage(e.reason))
  window.addEventListener('online', () => { for (const x of enAttente.splice(0)) signalerPlantage(...x) })
}
