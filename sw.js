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
const VERSION = '5d3fb6c88f'
const PRECACHE = ["./assets/Accessibility-DoKKBUqH.js","./assets/Admin-L_1qD4q7.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-BsTwlxCo.js","./assets/Avenir-Dzul4oAQ.css","./assets/Avenir-K44xFNRx.js","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-Cor-tQ6d.js","./assets/Badges-BUEUj1DW.js","./assets/Calcul-Cq9eO9Iq.js","./assets/CalculGuide-CQpzsMcC.js","./assets/CarteLabo-DBPsLm5D.js","./assets/Cgu-XmNmpZLz.js","./assets/Chapter-Ce1IJ48V.css","./assets/Chapter-Wze7qL2f.js","./assets/ClassCodeForm-DYqHqb0h.js","./assets/Classe-B-X3L5aA.css","./assets/Classe-Bk9g9x9p.js","./assets/Coach-DVWVzZbu.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-Be0Lo63J.js","./assets/Cours-Beoh3XA8.js","./assets/Course-DDrZhQTw.js","./assets/Customizer-eNQSdUOV.js","./assets/DailyChallenge-Br6uI_w-.js","./assets/DeckDownload-CpyssxSD.js","./assets/DossierProjet-CWEU7KZQ.js","./assets/Eps-BnGCMKBi.js","./assets/Eps-d1v-YHaA.css","./assets/Escalier-sEjg925h.js","./assets/EtudeGestion-C9_zdfev.js","./assets/ExampleStudy-Ch1UTnJU.js","./assets/Excellence-D9p_M7Cc.js","./assets/Excellence-DB6jlBZW.css","./assets/Faq-piS5t7Ku.js","./assets/Favoris-D5p9Y5pD.js","./assets/FicheExercices-DLWp52g7.css","./assets/FicheExercices-DmGwsF2p.js","./assets/Flashcards-DiGVyAyS.js","./assets/FlashcardsPage-DWeQ9XQ5.js","./assets/FormulaWorkshop-D9VIRrs9.js","./assets/Friends-CjicFRTA.js","./assets/GameHost-DQUmxeIt.js","./assets/GrandOral-DQtlOhzB.js","./assets/Guide-AKr-nRpU.js","./assets/Home-BriXCVh8.css","./assets/Home-DeJCa824.js","./assets/JeuMathsPage-BOnsIVHv.js","./assets/LabMaths-DnwhiCdo.js","./assets/Labo-3bisMuYr.js","./assets/Labo-DgZZsriF.css","./assets/Landing-BJIXcXJK.js","./assets/Languages-B89UpFLw.js","./assets/Languages-CqDL3hmQ.css","./assets/Leaderboard-9jTonCmy.js","./assets/LegalContents-BnD05OGt.js","./assets/MesNotes-CSq_7GkR.js","./assets/Methodo-rUnwT_xa.js","./assets/Missions-DCi7ejOr.js","./assets/Missions-DeyGwgnl.css","./assets/ModeScroll-DJuzvbsl.css","./assets/ModeScroll-j7oN-SpC.js","./assets/Offers-DX0ZRMqp.js","./assets/Parcours-BT3vIB7n.js","./assets/Parent-BajrhLDU.js","./assets/PhotoFiche-DHoGiQRq.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-Dgm6325K.js","./assets/PlusOuMoins-C9Hfn8tX.js","./assets/Privacy-DfAY7Ltr.js","./assets/Profile-X_jMLqgh.js","./assets/Programme-zVr-WWGR.js","./assets/Qcm-B5KpDa7Q.js","./assets/Qcm-DnG4l4j0.js","./assets/Revise-C0VI8TlF.js","./assets/Revise-difAmJ2G.css","./assets/RevisionMaths-BpZAdx2V.js","./assets/Seance-CXG8uDe3.js","./assets/Settings-CUNTfl-i.js","./assets/Settings-CoI94QUt.css","./assets/Shop-CJJyfYdc.css","./assets/Shop-wFM3VBBT.js","./assets/SportBac-DBmjnUAe.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-BItHRvMD.js","./assets/StatsCharts-Bn-BulZB.js","./assets/StudyJourney-CkFVrR5h.css","./assets/StudyJourney-DxgmZw3q.js","./assets/Subject-Bc0WeTqR.js","./assets/TexteRiche-C6Ukv5wr.js","./assets/Theme-DQUjrL3H.js","./assets/Vacances-Cy-u6qV-.css","./assets/Vacances-Dz4LI-vC.js","./assets/VacancesEntry-B9vDDkE_.js","./assets/VraiFaux-15eJ9cYi.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-CJ56R8Js.js","./assets/common-COrhgWo1.js","./assets/contenu-droit-Ci14Sd8N.js","./assets/contenu-economie-bElNDLaZ.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-BGufEnZL.js","./assets/contenu-histoire-geo-BYZsYlI2.js","./assets/contenu-langues-BT4G9kXH.js","./assets/contenu-management-5YDg3whn.js","./assets/contenu-maths-CIyTTkCl.js","./assets/contenu-mercatique-I_ruByVj.js","./assets/contenu-p1-droit-4Ec5_AEk.js","./assets/contenu-p1-economie-Dyu1tZcv.js","./assets/contenu-p1-francais-DGByrq2m.js","./assets/contenu-p1-histoire-geo-W7BKGxsM.js","./assets/contenu-p1-langues-ZBkpa0Tv.js","./assets/contenu-p1-management-CeZ72_po.js","./assets/contenu-p1-maths-U-AFkkoG.js","./assets/contenu-p1-sgn-BUBBGM56.js","./assets/contenu-philosophie-DI9SuODJ.js","./assets/contenu-rh-communication-DLLWui8J.js","./assets/contenu-sig-DE2YpT_4.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-CKxfBbbJ.js","./assets/de-HW_ff1V-.json","./assets/de-irB-wnUU.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/en-BebpvxsU.js","./assets/en-TCwrEnFj.json","./assets/en-uGc21EWU.js","./assets/epreuves-DeN_2ndq.js","./assets/es-BCQnz-k3.js","./assets/es-D5EuqUSc.js","./assets/es-lIY0dhZl.json","./assets/examPdf-BDgFekKC.js","./assets/examenPersonnalise-YdpXPpq7.js","./assets/gf-sig-caf-CAD8Ymeu.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-CuRpWMsf.js","./assets/index-3vGhGtem.js","./assets/index-DGgXMf4Q.css","./assets/index-DVgs2QY0.js","./assets/index.es-Bx_3WUnS.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-B7i_Wa7b.js","./assets/it-JGGmN5SM.json","./assets/it-a3R4Oiti.js","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/missions-DK4hhz39.js","./assets/missions-DNNB7ymc.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-CPeW-ExE.js","./assets/public.de-CUzVl7ha.js","./assets/public.en-BWGiEtVF.js","./assets/public.es-i18qyyRo.js","./assets/public.it-BSvPq5ul.js","./assets/purify.es-CAi2OJFm.js","./assets/readingPosition-B8Wa5Fkc.js","./assets/readingPosition-BFInReId.css","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-B4DinbxA.js","./assets/studyJourney-bY99VSr_.js"]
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
