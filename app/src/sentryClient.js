// Seules les parties utiles de Sentry, dans un fichier chargé à la demande (voir sentry.js).
export { BrowserClient, Scope, defaultStackParser, makeFetchTransport, linkedErrorsIntegration } from '@sentry/browser'
