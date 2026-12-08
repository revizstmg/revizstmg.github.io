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
const VERSION = 'a756dc3ba7'
const PRECACHE = ["./assets/Accessibility-Bnukd8CC.js","./assets/Admin-BXDI29F1.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-BQSlOeyi.js","./assets/Avenir-Dzul4oAQ.css","./assets/Avenir-TqBb5R8W.js","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-D7aTkxhs.js","./assets/Badges-Ciy0WMva.js","./assets/Calcul-CfPZtPdj.js","./assets/CalculGuide-BZy5IIHM.js","./assets/CarteLabo-CZtVcwOT.js","./assets/Cas-BV80PCEW.js","./assets/Cgu-CjNTcZqI.js","./assets/Chapter-C_e7jueQ.js","./assets/Chapter-Ce1IJ48V.css","./assets/ClassCodeForm-ySn7xQ0b.js","./assets/Classe-B-X3L5aA.css","./assets/Classe-tM0YSJ-W.js","./assets/Classer-B7HJaSsk.js","./assets/Coach-BpC2GxHK.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-D4PO_G5p.js","./assets/Cours-DZL9gzLI.js","./assets/Course-CTM9LXBb.js","./assets/Customizer-DVzE17Bt.js","./assets/DailyChallenge-Irkzy-HW.js","./assets/DeckDownload-DHtVxC7h.js","./assets/DossierProjet-D1qZGncL.js","./assets/Epreuve-licnmQ7-.js","./assets/Eps-d1v-YHaA.css","./assets/Eps-xnXndHI3.js","./assets/Erreurs-CPT73ZIU.js","./assets/Escalier-Cxh2NWE7.js","./assets/EtudeGestion-DgxRkgL7.js","./assets/ExampleStudy-D0JOLU49.js","./assets/Excellence-DB6jlBZW.css","./assets/Excellence-DgPncx_D.js","./assets/Faq-ByLclnXL.js","./assets/Favoris-Jgr3FUl7.js","./assets/FicheExercices-DLWp52g7.css","./assets/FicheExercices-Df_kjcWC.js","./assets/Flashcards-C61TjORY.js","./assets/FlashcardsPage-BdlHRlF4.js","./assets/FormulaWorkshop-CLiC_6hR.js","./assets/Friends-CkidFXdU.js","./assets/GameHost-Dd52LnOf.js","./assets/GrandOral-BMKtUwla.js","./assets/Guide-DG3KT3LP.js","./assets/Home-BITGChIW.css","./assets/Home-CYp7avr9.js","./assets/JeuMathsPage-Bg9yvisl.js","./assets/LabMaths-BAlX_PZr.js","./assets/Labo-DF9ZpsUX.js","./assets/LaboAuto-CkbHq-OK.js","./assets/LaboEspace-B54wIoGl.js","./assets/Landing-h5lu-Xnk.js","./assets/Languages-Baox1Px9.js","./assets/Languages-CqDL3hmQ.css","./assets/Leaderboard-PxfQHKih.js","./assets/Lecture-fMvoL6Ag.js","./assets/LegalContents-CX5uu8Md.js","./assets/MesNotes-8wSfMb31.js","./assets/Methodo-CSAtGnKf.js","./assets/Missions-DeyGwgnl.css","./assets/Missions-ZHYh0Mpt.js","./assets/ModeScroll-C4ami122.js","./assets/ModeScroll-DJuzvbsl.css","./assets/Offers-NBQFMQIT.js","./assets/Parcours-BHrF46BX.js","./assets/Parcours-BgCioQYl.js","./assets/Parent-4BhX_BUj.js","./assets/PhotoFiche-9nTnYrVF.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-C6UMOOff.js","./assets/PlusOuMoins-C7wUXFTG.js","./assets/Privacy-SjBs4RLn.js","./assets/Profile-BUI20PPY.js","./assets/Programme-Q3w1LQlD.js","./assets/Qcm-CfI2adEt.js","./assets/Qcm-D9DuT5jJ.js","./assets/Question-Clps274_.js","./assets/Revise-BbUPMMpx.js","./assets/Revise-difAmJ2G.css","./assets/RevisionMaths-EVmjbJkt.js","./assets/Seance-B_2Sz5BD.js","./assets/Settings-CoI94QUt.css","./assets/Settings-MV_rHXrG.js","./assets/Shop-CJJyfYdc.css","./assets/Shop-z_V7pD-z.js","./assets/SportBac-DQE1PwZh.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-BXjR9XTX.js","./assets/StatsCharts-DMQsNi4I.js","./assets/StudyJourney--4MD4Sdd.js","./assets/StudyJourney-CkFVrR5h.css","./assets/Subject-BxrFwhUQ.js","./assets/TexteRiche-DZXUqjzO.js","./assets/Theme-C1pezZcS.js","./assets/Vacances-BjiFlql7.js","./assets/Vacances-Cy-u6qV-.css","./assets/VacancesEntry-DR1ua2VJ.js","./assets/VraiFaux-Dlh1S682.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-DwTtcV7p.js","./assets/auto-my7Ls88f.js","./assets/common-Dcic_ZLm.js","./assets/commun-Ba5jK8xE.js","./assets/contenu-droit-Ci14Sd8N.js","./assets/contenu-economie-bElNDLaZ.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-BGufEnZL.js","./assets/contenu-histoire-geo-BYZsYlI2.js","./assets/contenu-langues-BT4G9kXH.js","./assets/contenu-management-5YDg3whn.js","./assets/contenu-maths-CIyTTkCl.js","./assets/contenu-mercatique-I_ruByVj.js","./assets/contenu-p1-droit-4Ec5_AEk.js","./assets/contenu-p1-economie-Dyu1tZcv.js","./assets/contenu-p1-francais-DGByrq2m.js","./assets/contenu-p1-histoire-geo-W7BKGxsM.js","./assets/contenu-p1-langues-ZBkpa0Tv.js","./assets/contenu-p1-management-CeZ72_po.js","./assets/contenu-p1-maths-U-AFkkoG.js","./assets/contenu-p1-sgn-BUBBGM56.js","./assets/contenu-philosophie-DI9SuODJ.js","./assets/contenu-rh-communication-DLLWui8J.js","./assets/contenu-sig-DE2YpT_4.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-D4P_5aE_.js","./assets/de-HW_ff1V-.json","./assets/de-irB-wnUU.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/en-TCwrEnFj.json","./assets/en-TDBMTEr8.js","./assets/en-uGc21EWU.js","./assets/epreuves-BCklwxud.js","./assets/es-BCQnz-k3.js","./assets/es-U1DrYJSv.js","./assets/es-lIY0dhZl.json","./assets/examPdf-BJ-viP8f.js","./assets/examenPersonnalise-Q14S_PDq.js","./assets/gf-budgets-investissement-YHvBJCku.js","./assets/gf-compta-regles-BXMaYajT.js","./assets/gf-couts-decision-Z2g6o0Za.js","./assets/gf-equilibre-DltZgg7I.js","./assets/gf-facture-paie-DfiKYiiF.js","./assets/gf-financement-solvabilite-zQwBy1-X.js","./assets/gf-immos-inventaire-Dx2-Yoa-.js","./assets/gf-seuil-rentabilite-BSFGv4im.js","./assets/gf-si-C4XzmWg7.js","./assets/gf-sig-caf-B9XqlPCn.js","./assets/gf-tva-0I9QbLYg.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-BzONJJfe.js","./assets/index-C_zmnowt.css","./assets/index-Kxzt4n6v.js","./assets/index-nWDjQT7A.js","./assets/index.es-B8xH-mPb.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-4dg0Hdnp.js","./assets/it-B7i_Wa7b.js","./assets/it-JGGmN5SM.json","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/lng-ar-lecture-BV9gP7eX.js","./assets/lng-de-lecture-DTdeSBMs.js","./assets/lng-en-lecture-DjXshIX-.js","./assets/lng-es-lecture-DPyL8arz.js","./assets/lng-it-lecture-PVqI3Xbl.js","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/missions-CBk5E2vF.js","./assets/missions-CDBT2Uy-.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-CPeW-ExE.js","./assets/public.de-CUzVl7ha.js","./assets/public.en-BWGiEtVF.js","./assets/public.es-i18qyyRo.js","./assets/public.it-BSvPq5ul.js","./assets/purify.es-CAi2OJFm.js","./assets/readingPosition-B8Wa5Fkc.js","./assets/readingPosition-BFInReId.css","./assets/saisie-BD2AOKyF.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-Dzmmt04d.js","./assets/studyJourney-bY99VSr_.js","./assets/xp-D0uBC8F1.js","./assets/xp-D8kSD0NO.css"]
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
