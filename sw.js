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
const VERSION = '95f38bda68'
const PRECACHE = ["./assets/Accessibility-CEOgc6r2.js","./assets/Admin-BgKyIIZx.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-CMT5PWBC.js","./assets/Avenir-B6m2gYk9.js","./assets/Avenir-Dzul4oAQ.css","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-DAsYYkk7.js","./assets/Badges-DZPAs7zj.js","./assets/Calcul-Ryd6VKuk.js","./assets/CalculGuide-CjZVMPbr.js","./assets/CarteLabo-l_GUp7BX.js","./assets/Cas-D7dQZh9B.js","./assets/Cgu-DtqZebe2.js","./assets/Chapter-BZioxpmF.js","./assets/Chapter-Ce1IJ48V.css","./assets/ClassCodeForm-D_OeLoHV.js","./assets/Classe-B-X3L5aA.css","./assets/Classe-DFg-WVd-.js","./assets/Classer-DFGOB4Cn.js","./assets/Coach-CCfdzpfq.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-DYtqU_q9.js","./assets/Cours-Bg8Bi139.js","./assets/Course-Dd90O7d-.js","./assets/Customizer-D79QyxED.js","./assets/DailyChallenge-Da7U9m5B.js","./assets/DeckDownload-DATCqgDg.js","./assets/DossierProjet-CzSzWYtS.js","./assets/Eps-BEv7zNDh.js","./assets/Eps-d1v-YHaA.css","./assets/Escalier-CaWFGLZE.js","./assets/EtudeGestion-BXFZSs6O.js","./assets/ExampleStudy-BUGC49CQ.js","./assets/Excellence-DB6jlBZW.css","./assets/Excellence-gYHGNLJO.js","./assets/Faq-CDKhMNV7.js","./assets/Favoris-Cq0rkxxB.js","./assets/FicheExercices-DLWp52g7.css","./assets/FicheExercices-uJC6_Y3M.js","./assets/Flashcards-BarIiCII.js","./assets/FlashcardsPage-CsqFrPCZ.js","./assets/FormulaWorkshop-BXmsLXnR.js","./assets/Friends-290AfGZW.js","./assets/GameHost-BvgFYUlT.js","./assets/GrandOral-iDe5dMo-.js","./assets/Guide-CqdYS5_m.js","./assets/Home-BFPZETF4.js","./assets/Home-BITGChIW.css","./assets/JeuMathsPage-B9ENf-sP.js","./assets/LabMaths-Dxa245At.js","./assets/Labo-XZ4ovBC1.js","./assets/LaboAuto-CQXvlA28.js","./assets/LaboEspace-DF37JQvL.js","./assets/Landing-DljPFOlD.js","./assets/Languages-Cj8mJu2G.js","./assets/Languages-CqDL3hmQ.css","./assets/Leaderboard-D2Qktnm1.js","./assets/LegalContents-cs_yDGd7.js","./assets/MesNotes-YOezPR2Z.js","./assets/Methodo-CVp_vfhM.js","./assets/Missions-CM8927g9.js","./assets/Missions-DeyGwgnl.css","./assets/ModeScroll-DJuzvbsl.css","./assets/ModeScroll-e7hZJOi4.js","./assets/Offers-B69uge2u.js","./assets/Parcours-h_iIZsvE.js","./assets/Parent-Dt_3X7we.js","./assets/PhotoFiche-Btahlwds.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-D2-eFBHm.js","./assets/PlusOuMoins-3Nzigouj.js","./assets/Privacy-cDh5COxe.js","./assets/Profile-DmNBb4V4.js","./assets/Programme-BX1X-Ie5.js","./assets/Qcm-BjAzTyow.js","./assets/Qcm-Cp4OA9TF.js","./assets/Revise-BdagH0tB.js","./assets/Revise-difAmJ2G.css","./assets/RevisionMaths-Cj2h4fej.js","./assets/Seance-Bvmum1EK.js","./assets/Settings-CoI94QUt.css","./assets/Settings-Dbl2epM3.js","./assets/Shop-6vnL_pmp.js","./assets/Shop-CJJyfYdc.css","./assets/SportBac-VHH_POAb.css","./assets/SportBac-ZZtrkwx-.js","./assets/SportBacReference-DNPSvO2e.js","./assets/StatsCharts-DnTp1623.js","./assets/StudyJourney-CkFVrR5h.css","./assets/StudyJourney-UOewIbID.js","./assets/Subject-CvFVa-1G.js","./assets/TexteRiche-0mubaxuq.js","./assets/Theme-B_VWo4Un.js","./assets/Vacances-Cy-u6qV-.css","./assets/Vacances-DtW59-1P.js","./assets/VacancesEntry-DD0CyISq.js","./assets/VraiFaux-DEoqXL4I.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-DwTtcV7p.js","./assets/auto-BmyUK2FT.js","./assets/common-DpUjoXZY.js","./assets/contenu-droit-Ci14Sd8N.js","./assets/contenu-economie-bElNDLaZ.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-BGufEnZL.js","./assets/contenu-histoire-geo-BYZsYlI2.js","./assets/contenu-langues-BT4G9kXH.js","./assets/contenu-management-5YDg3whn.js","./assets/contenu-maths-CIyTTkCl.js","./assets/contenu-mercatique-I_ruByVj.js","./assets/contenu-p1-droit-4Ec5_AEk.js","./assets/contenu-p1-economie-Dyu1tZcv.js","./assets/contenu-p1-francais-DGByrq2m.js","./assets/contenu-p1-histoire-geo-W7BKGxsM.js","./assets/contenu-p1-langues-ZBkpa0Tv.js","./assets/contenu-p1-management-CeZ72_po.js","./assets/contenu-p1-maths-U-AFkkoG.js","./assets/contenu-p1-sgn-BUBBGM56.js","./assets/contenu-philosophie-DI9SuODJ.js","./assets/contenu-rh-communication-DLLWui8J.js","./assets/contenu-sig-DE2YpT_4.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-D4P_5aE_.js","./assets/de-HW_ff1V-.json","./assets/de-irB-wnUU.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/en-TCwrEnFj.json","./assets/en-TDBMTEr8.js","./assets/en-uGc21EWU.js","./assets/epreuves-3cWKOzPE.js","./assets/es-BCQnz-k3.js","./assets/es-U1DrYJSv.js","./assets/es-lIY0dhZl.json","./assets/examPdf-DQxSP8-Q.js","./assets/examenPersonnalise-CBLtXIX5.js","./assets/gf-budgets-investissement-B_99tA58.js","./assets/gf-compta-regles-BecyLevM.js","./assets/gf-couts-decision-howpwoJV.js","./assets/gf-equilibre-C_WXdXc5.js","./assets/gf-facture-paie-CFGtcqdH.js","./assets/gf-financement-solvabilite-DKEWkiyW.js","./assets/gf-immos-inventaire-Gpyrof58.js","./assets/gf-seuil-rentabilite-WvKgUgl5.js","./assets/gf-si-DoLmnSuV.js","./assets/gf-sig-caf-DJQ1-jZ9.js","./assets/gf-tva-E4dd2L0u.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-XpdafQ_B.js","./assets/index-C62YkDjJ.css","./assets/index-DT4a9JAy.js","./assets/index-Kxzt4n6v.js","./assets/index.es-17Y_-zDY.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-4dg0Hdnp.js","./assets/it-B7i_Wa7b.js","./assets/it-JGGmN5SM.json","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/missions-C_s0VjK6.js","./assets/missions-Q4V94Krc.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-CPeW-ExE.js","./assets/public.de-CUzVl7ha.js","./assets/public.en-BWGiEtVF.js","./assets/public.es-i18qyyRo.js","./assets/public.it-BSvPq5ul.js","./assets/purify.es-CAi2OJFm.js","./assets/readingPosition-B8Wa5Fkc.js","./assets/readingPosition-BFInReId.css","./assets/saisie-BD2AOKyF.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-odE_OUzQ.js","./assets/studyJourney-bY99VSr_.js","./assets/xp-BTc3fHTc.js","./assets/xp-Bt18CGB9.css"]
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
