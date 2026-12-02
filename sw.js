/* RévizSTMG — Service Worker
 * Stratégie :
 *  - À l'installation : tous les fichiers de l'app sont mis en cache (code,
 *    pages, contenu de chaque matière), pour que l'app entière marche hors
 *    ligne après la première visite. La liste et la version sont écrites par
 *    pwa-postbuild.mjs à chaque compilation.
 *  - Navigations / HTML : network-first (on récupère toujours la dernière
 *    version en ligne, et on retombe sur le cache hors-ligne).
 *  - Autres fichiers même origine : cache-first (leurs noms changent avec
 *    leur contenu, une version en cache n'est donc jamais périmée).
 *  - Requêtes cross-origin (Supabase, Google Fonts…) : jamais interceptées,
 *    elles passent directement au réseau.
 */
const VERSION = 'f388fa0f79'
const PRECACHE = ["./assets/Accessibility-C5c0kA0G.js","./assets/Admin-CQ-B7EuD.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-B77d47e8.js","./assets/Avenir-Bf5pLBkb.js","./assets/Avenir-Dzul4oAQ.css","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-BWz26vAJ.js","./assets/Badges-CoLXYIv7.js","./assets/Calcul-CT-88EZv.js","./assets/Cgu-D5ibX0KJ.js","./assets/Chapter-Ce1IJ48V.css","./assets/Chapter-Dqh6xwtm.js","./assets/ClassCodeForm-DURAA2RK.js","./assets/Classe-B-X3L5aA.css","./assets/Classe-q4uwDDMn.js","./assets/Coach-DrQ6Vhlb.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-mI1heWb1.js","./assets/Cours-DPj6YGQS.js","./assets/Course-CNjGuNeH.js","./assets/Customizer-BHV7ZqCA.js","./assets/DailyChallenge-C5cmQlnt.js","./assets/DeckDownload-ClkqUoZR.js","./assets/DossierProjet-CfRUAeR2.js","./assets/Eps-DhtKqwm3.js","./assets/Eps-d1v-YHaA.css","./assets/EtudeGestion-0GpqpiGi.js","./assets/ExampleStudy-CtQewmyH.js","./assets/Excellence-CvPlSNHz.js","./assets/Excellence-DB6jlBZW.css","./assets/Faq-pw-LM1j0.js","./assets/Favoris-BkOP2ko_.js","./assets/FlashcardsPage-dr38Gxmz.js","./assets/FormulaWorkshop-Cd5KIqvC.js","./assets/Friends-BHpGEmxR.js","./assets/GameHost-CI96AuiO.js","./assets/GrandOral-BUoQQTiq.js","./assets/Guide-CBwJebD0.js","./assets/Home-BriXCVh8.css","./assets/Home-DkDwzjfe.js","./assets/JeuMathsPage-BMhx06c2.js","./assets/LabMaths-CHXzfRl6.js","./assets/Landing-B8o33jQl.js","./assets/Languages-Be2IHY5S.css","./assets/Languages-BjpdWe-M.js","./assets/Leaderboard-BxLBHa_p.js","./assets/LegalContents-DrHlLWvG.js","./assets/MesNotes-BaW4KcVt.js","./assets/Methodo-DnBqoemt.js","./assets/Missions-DeyGwgnl.css","./assets/Missions-w1mLQsTl.js","./assets/ModeScroll-BWZWJq7i.js","./assets/ModeScroll-DJuzvbsl.css","./assets/Offers-BKzFYDKg.js","./assets/Parcours-Bx8e9KWP.js","./assets/Parent-CvTfS2U6.js","./assets/PhotoFiche-D5KsyIhI.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-BucAs8vS.js","./assets/Privacy-Bo2NZHKq.js","./assets/Profile-9pI-DXXZ.js","./assets/Programme-OENVXehY.js","./assets/Qcm-DAHcz8k3.js","./assets/Revise-BCJP7N0p.js","./assets/Revise-FV-8syb1.css","./assets/RevisionMaths-CqAL2iIa.js","./assets/Seance-D3Gm8ruP.js","./assets/Settings-CkBG5O3i.js","./assets/Settings-CoI94QUt.css","./assets/Shop-BpP8bdS-.js","./assets/Shop-CJJyfYdc.css","./assets/SportBac-Bdb1KhuS.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-CqKSMr0e.js","./assets/StatsCharts-dj3jhezw.js","./assets/StudyJourney-BpEvCSFG.js","./assets/StudyJourney-CkFVrR5h.css","./assets/Subject-DONoqXZ9.js","./assets/TexteRiche-kjvQnuX9.js","./assets/Theme-KsEWuK8C.js","./assets/Vacances-Bj-PXVw2.js","./assets/Vacances-Cy-u6qV-.css","./assets/VacancesEntry-D9soF04s.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-CJ56R8Js.js","./assets/common-B8LDHxUY.js","./assets/contenu-droit-BqUBoda1.js","./assets/contenu-economie-DttKRd8j.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-BHkJmY6T.js","./assets/contenu-histoire-geo-BYZsYlI2.js","./assets/contenu-langues-BT4G9kXH.js","./assets/contenu-management-CsEB6e-L.js","./assets/contenu-maths-CIyTTkCl.js","./assets/contenu-mercatique-I_ruByVj.js","./assets/contenu-p1-droit-4Ec5_AEk.js","./assets/contenu-p1-economie-Dyu1tZcv.js","./assets/contenu-p1-francais-DGByrq2m.js","./assets/contenu-p1-histoire-geo-W7BKGxsM.js","./assets/contenu-p1-langues-ZBkpa0Tv.js","./assets/contenu-p1-management-CeZ72_po.js","./assets/contenu-p1-maths-U-AFkkoG.js","./assets/contenu-p1-sgn-BUBBGM56.js","./assets/contenu-philosophie-B_TIXyVm.js","./assets/contenu-rh-communication-DLLWui8J.js","./assets/contenu-sig-B_y9P61g.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-CKxfBbbJ.js","./assets/de-HW_ff1V-.json","./assets/de-irB-wnUU.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/en-BebpvxsU.js","./assets/en-TCwrEnFj.json","./assets/en-uGc21EWU.js","./assets/epreuves-Dx-bExyZ.js","./assets/es-BCQnz-k3.js","./assets/es-D5EuqUSc.js","./assets/es-lIY0dhZl.json","./assets/examPdf-BSGj5kII.js","./assets/examenPersonnalise-DtBNOmf5.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-D5-sY82m.js","./assets/index-BVIrDVbI.js","./assets/index-DskchsUH.css","./assets/index.es-DRQwHzVh.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-B7i_Wa7b.js","./assets/it-JGGmN5SM.json","./assets/it-a3R4Oiti.js","./assets/jeuModeles-BQo7vuo8.js","./assets/jeuModeles-Db8FJ7oG.css","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/missions-3jQ_XbOV.js","./assets/missions-DDHbKTq7.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-LI6vz0G4.js","./assets/public.de-CvdAuv86.js","./assets/public.en-Dye3uedJ.js","./assets/public.es-CAtynwb-.js","./assets/public.it-D3IbjeS8.js","./assets/purify.es-CAi2OJFm.js","./assets/readingPosition-BSu8n3-z.css","./assets/readingPosition-Cq0fk5hJ.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-ES8ssLvJ.js","./assets/studyJourney-bY99VSr_.js"]
const CACHE = 'revizstmg-' + VERSION
const FONT_CACHE = 'revizstmg-fonts-v1'
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon.png',
]

// Mise en cache d'une nouvelle version. Chaque fichier est demandé au serveur
// (cache: 'reload') et non au cache du navigateur, qui garde l'ancienne page
// d'accueil une dizaine de minutes : sinon la nouvelle version pouvait garder
// l'ancienne page, qui appelle des fichiers déjà effacés (page blanche hors
// ligne). Si un fichier manque, l'installation échoue : l'ancienne version, dont
// le cache est complet, reste en place et la mise à jour sera retentée.
const charger = async (cache, url) => {
  const res = await fetch(new Request(url, { cache: 'reload' }))
  if (!res.ok) throw new Error(`${url} : ${res.status}`)
  await cache.put(url, res)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      try {
        for (let i = 0; i < PRECACHE.length + CORE.length; i += 8) {
          await Promise.all([...CORE, ...PRECACHE].slice(i, i + 8).map((url) => charger(cache, url)))
        }
      } catch (e) {
        await caches.delete(CACHE)
        throw e
      }
      await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((k) => k !== CACHE && k !== FONT_CACHE).map((k) => caches.delete(k)))
      await self.clients.claim()
    })()
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting()
  if (event.data?.type === 'OFFLINE_STATUS' && event.ports[0]) event.waitUntil((async()=>{
    try {
      const cache=await caches.open(CACHE)
      // Les imports peuvent remplacer une entrée avec Vary: Origin. Le contrôle
      // de présence des fichiers statiques doit aussi trouver cette représentation.
      const present=await Promise.all([...CORE,...PRECACHE].map(url=>cache.match(new URL(url,self.registration.scope).href,{ignoreVary:true})))
      event.ports[0].postMessage({type:'OFFLINE_STATUS',version:VERSION,ready:present.every(Boolean)})
    } catch {event.ports[0].postMessage({type:'OFFLINE_STATUS',ready:false})}
  })())
})

// Rappel de révision (PWA installée) : synchro périodique -> notification.
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'revision-reminder') {
    event.waitUntil(
      self.registration.showNotification('RévizSTMG', {
        body: 'C’est l’heure de réviser ! 📚',
        icon: './icon-192.png', badge: './favicon.png', tag: 'revision-reminder',
      })
    )
  }
})

// Rappel « push » envoyé par la fonction Edge revizstmg-rappels (sans contenu :
// le texte est fixe ; il n'arrive que si l'élève n'a pas encore révisé ce jour).
self.addEventListener('push', (event) => {
  let d = {}
  try { d = event.data ? event.data.json() : {} } catch { d = {} }
  event.waitUntil(
    self.registration.showNotification(d.title || 'RévizSTMG', {
      body: d.body || 'C’est l’heure de réviser ! Quelques minutes suffisent pour garder ta série. 📚',
      icon: './icon-192.png', badge: './favicon.png', tag: 'revision-reminder', renotify: true,
    })
  )
})

// Clic sur une notification : ouvre / réactive l'app.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
      for (const c of cs) { if ('focus' in c) return c.focus() }
      return self.clients.openWindow('./')
    })
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return

  let url
  try {
    url = new URL(req.url)
  } catch {
    return
  }
  // Polices Google (cross-origin) : cache-first pour qu'elles restent
  // disponibles hors-ligne après la première visite. Le reste (Supabase…)
  // passe directement au réseau.
  if (url.origin !== self.location.origin) {
    if (FONT_HOSTS.includes(url.hostname)) {
      event.respondWith(
        (async () => {
          const cache = await caches.open(FONT_CACHE)
          const cached = await cache.match(req, { ignoreVary: true })
          if (cached) return cached
          try {
            const fresh = await fetch(req)
            // Réponses « opaque » incluses (mode no-cors) : on les met en cache.
            cache.put(req, fresh.clone())
            return fresh
          } catch {
            return cached || Response.error()
          }
        })()
      )
    }
    return
  }

  const isHTML =
    req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html')

  if (isHTML) {
    // network-first
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(req)
          // Seule la vraie page d'accueil de l'app remplace la copie hors ligne :
          // une page d'erreur (404 d'une adresse inconnue, panne du serveur) ne
          // doit jamais prendre sa place.
          const accueil = new URL('./', self.location.href).pathname
          if (fresh.ok && fresh.status === 200 && (url.pathname === accueil || url.pathname === accueil + 'index.html')) {
            const cache = await caches.open(CACHE)
            cache.put('./index.html', fresh.clone())
          }
          const scopePath = new URL('./', self.location.href).pathname
          const publicPage = ['cours/','a-propos/','partager/'].some(p => url.pathname.startsWith(scopePath + p))
          if(fresh.ok && publicPage){const cache=await caches.open(CACHE);cache.put(req,fresh.clone())}
          return fresh
        } catch {
          const cache = await caches.open(CACHE)
          const scopePath = new URL('./', self.location.href).pathname
          const publicPage = ['cours/','a-propos/','partager/'].some(p => url.pathname.startsWith(scopePath + p))
          if(publicPage)return (await cache.match(req, { ignoreVary: true })) || new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hors ligne | RévizSTMG</title><main><h1>Cette fiche n’est pas encore disponible hors ligne</h1><p>Reconnecte-toi pour la lire, ou retrouve tes cours dans l’application.</p><a href="'+scopePath+'">Ouvrir RévizSTMG</a></main></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})
          return (
            (await cache.match('./index.html')) ||
            (await cache.match('./')) ||
            (await cache.match(req, { ignoreVary: true })) ||
            Response.error()
          )
        }
      })()
    )
    return
  }

  // cache-first pour le reste (icônes, manifest…)
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      // ignoreVary : un hébergeur qui envoie « Vary: Origin » ne doit pas faire manquer le cache hors ligne.
      const cached = await cache.match(req, { ignoreVary: true })
      if (cached) return cached
      try {
        const fresh = await fetch(req)
        if (fresh && fresh.status === 200 && fresh.type === 'basic') {
          cache.put(req, fresh.clone())
        }
        return fresh
      } catch {
        return cached || Response.error()
      }
    })()
  )
})
