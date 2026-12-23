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
const VERSION = 'b61db57d1b'
const PRECACHE = ["./assets/Accessibility-CNEzL8N2.js","./assets/Admin-BI4eJ5-G.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-DTqxvecA.js","./assets/Avenir-BdKUO3YH.js","./assets/Avenir-Dzul4oAQ.css","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-DZO691Ex.js","./assets/Badges-EE96qoaE.js","./assets/Calcul-CwQ5036H.js","./assets/CalculGuide-DACbidzy.js","./assets/CarteLabo-DDu6xINV.js","./assets/Cas-DgYMOgmD.js","./assets/Cgu-C2uCZ2Wl.js","./assets/Chapter-Ce1IJ48V.css","./assets/Chapter-Dw7dTyVY.js","./assets/ClassCodeForm-COLfkQ-S.js","./assets/Classe-B-X3L5aA.css","./assets/Classe-qc83LawE.js","./assets/Classer-BUtjy_CN.js","./assets/Coach-DI7zCT1w.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-C_UZlPxl.js","./assets/Cours-DDhbQbcv.js","./assets/Course-CtSbjAOX.js","./assets/Customizer-Btw5c2Dd.js","./assets/DailyChallenge-CHWhOUbW.js","./assets/DeckDownload-D5SR0ZxP.js","./assets/DossierProjet-FliILvcl.js","./assets/Epreuve-CCpyguwG.js","./assets/Eps-DdmulsiZ.js","./assets/Eps-d1v-YHaA.css","./assets/Erreurs-BHkfNl_u.js","./assets/Escalier-BJFKfiVq.js","./assets/EtudeGestion-BHfQcwF7.js","./assets/ExampleStudy-CvGCNUnA.js","./assets/Excellence-DB6jlBZW.css","./assets/Excellence-Dva8mDDn.js","./assets/Exo-BTt9yrau.js","./assets/Faq-7OGVJs2P.js","./assets/Favoris-DF6XCQKJ.js","./assets/FicheExercices-D6sCvt0M.js","./assets/FicheExercices-DLWp52g7.css","./assets/Flashcards-DnIq1vYS.js","./assets/FlashcardsPage-BYiqYYAJ.js","./assets/FormulaWorkshop-DhLxaqKM.js","./assets/Friends-CsUy79PL.js","./assets/GameHost-BS2KSM-H.js","./assets/GrandOral-QDn4i3iF.js","./assets/Guide-whVZBSNG.js","./assets/Home-BITGChIW.css","./assets/Home-CEd3zZnm.js","./assets/JeuMathsPage-B_6ZuDht.js","./assets/LabMaths-BPwNeWYD.js","./assets/Labo-DZ72N_FX.js","./assets/LaboAuto-D9v6KwYg.js","./assets/LaboCouts-BKMdceJA.js","./assets/LaboEspace-DM__y2si.js","./assets/Landing-Bbk55w_g.js","./assets/Languages-BBCnakQX.js","./assets/Languages-CqDL3hmQ.css","./assets/Leaderboard-Daty5Y_Y.js","./assets/Lecture-mNkBYW-d.js","./assets/LegalContents-1IlUVxuo.js","./assets/MesNotes-CyXhz5nZ.js","./assets/Methodo-BO52kgNt.js","./assets/Missions-C9FejYJM.js","./assets/Missions-DeyGwgnl.css","./assets/ModeScroll-DJuzvbsl.css","./assets/ModeScroll-DdK3jWJ8.js","./assets/Offers-D-5VgH5C.js","./assets/Parcours-C4EDCCcT.js","./assets/Parcours-CDsqQN7M.js","./assets/Parent-BTkWiEgI.js","./assets/PhotoFiche-p_yNd59u.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-DzQiVTMC.js","./assets/PlusOuMoins-CqHA9tdd.js","./assets/Privacy-C-hSg4uX.js","./assets/Profile-BKQHdTSA.js","./assets/Programme-C2wqHsvy.js","./assets/Qcm-FSdpsbPB.js","./assets/Qcm-ZXH0XIS-.js","./assets/Question-CTfEEA6U.js","./assets/Revise-DcbHFGra.js","./assets/Revise-difAmJ2G.css","./assets/RevisionMaths-Dd84KXMO.js","./assets/Seance-0EDm75eF.js","./assets/Seance-C3Yminp0.js","./assets/Settings-6lnL5ogW.js","./assets/Settings-CoI94QUt.css","./assets/Shop-CJJyfYdc.css","./assets/Shop-DN5S5PHU.js","./assets/SportBac-DGetEiSg.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-jmb_5fX3.js","./assets/StatsCharts-CqId6AnL.js","./assets/StudyJourney-CHLXR_wq.js","./assets/StudyJourney-CkFVrR5h.css","./assets/Subject-D8eEpDie.js","./assets/TexteRiche-D1gtqZJG.js","./assets/Theme-BjkzAXrc.js","./assets/Vacances-Cy-u6qV-.css","./assets/Vacances-DSQY3SeM.js","./assets/VacancesEntry-BsTnDIR0.js","./assets/VraiFaux-CPnAUZSl.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-v1261a_3.js","./assets/auto-b2-lEQOx.js","./assets/common-CL_YDwi9.js","./assets/commun-Brqug5Q0.js","./assets/contenu-droit-Ci14Sd8N.js","./assets/contenu-economie-bElNDLaZ.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-BGufEnZL.js","./assets/contenu-histoire-geo-BYZsYlI2.js","./assets/contenu-langues-BT4G9kXH.js","./assets/contenu-management-5YDg3whn.js","./assets/contenu-maths-W0mhY63n.js","./assets/contenu-mercatique-I_ruByVj.js","./assets/contenu-p1-droit-4Ec5_AEk.js","./assets/contenu-p1-economie-Dyu1tZcv.js","./assets/contenu-p1-francais-DGByrq2m.js","./assets/contenu-p1-histoire-geo-W7BKGxsM.js","./assets/contenu-p1-langues-ZBkpa0Tv.js","./assets/contenu-p1-management-CeZ72_po.js","./assets/contenu-p1-maths-U-AFkkoG.js","./assets/contenu-p1-sgn-BUBBGM56.js","./assets/contenu-philosophie-DI9SuODJ.js","./assets/contenu-rh-communication-DLLWui8J.js","./assets/contenu-sig-DE2YpT_4.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-Bqygf9em.js","./assets/de-HW_ff1V-.json","./assets/de-irB-wnUU.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/en-D6tLnDQW.js","./assets/en-TCwrEnFj.json","./assets/en-uGc21EWU.js","./assets/epreuves-B7YQOrZ0.js","./assets/es-BCQnz-k3.js","./assets/es-ZbQOwCd9.js","./assets/es-lIY0dhZl.json","./assets/examPdf-DV1vzFak.js","./assets/examenPersonnalise-DY4lR8MD.js","./assets/gf-budgets-investissement-BNdaSn2J.js","./assets/gf-compta-regles-CehqAvtg.js","./assets/gf-couts-decision-CEi-Q1-y.js","./assets/gf-equilibre--rOnBAB2.js","./assets/gf-facture-paie-FRveIjB_.js","./assets/gf-financement-solvabilite-B_XaNMwZ.js","./assets/gf-immos-inventaire-B1VjQDsY.js","./assets/gf-seuil-rentabilite-msJSyihL.js","./assets/gf-si-D6dp6lr5.js","./assets/gf-sig-caf-C8lGpFOI.js","./assets/gf-tva-BXEU5wvR.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-DY1I54U7.js","./assets/index-CCYW-0h1.css","./assets/index-Dfmqvj2O.js","./assets/index-Kxzt4n6v.js","./assets/index.es-CX_9qF-0.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-B7i_Wa7b.js","./assets/it-Dj7YOzW5.js","./assets/it-JGGmN5SM.json","./assets/labo-Ca37epA7.css","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/lng-ar-alphabet-DgEZ_SgM.js","./assets/lng-ar-articles-DnbMVTMY.js","./assets/lng-ar-connecteurs-courrier-CAfWfa1n.js","./assets/lng-ar-entreprise-CHU1TWjR.js","./assets/lng-ar-environnement-CxnlH09b.js","./assets/lng-ar-genre-accord-DzM1vy5q.js","./assets/lng-ar-idafa-negation-CJd2TtTb.js","./assets/lng-ar-lecture-BV9gP7eX.js","./assets/lng-ar-nombres-nQzIS6Ut.js","./assets/lng-ar-numerique-QZncp17i.js","./assets/lng-ar-phrases-CMwLvGdy.js","./assets/lng-ar-pluriels-2Up0t2bG.js","./assets/lng-ar-pronoms-prepositions-Bn05Gr5S.js","./assets/lng-ar-quotidien-famille-nz2HKeoo.js","./assets/lng-ar-travail-t3Cin7Bx.js","./assets/lng-ar-verbes-DXuL2ses.js","./assets/lng-ar-ville-voyages-BE2kxmvg.js","./assets/lng-de-articles-genres-C9PNKE2z.js","./assets/lng-de-cas-declinaison-BMzaFUi4.js","./assets/lng-de-comparatifs-adjectifs-BM629pXj.js","./assets/lng-de-connecteurs-Cqo1hn7O.js","./assets/lng-de-courrier-entretien-Ig08ngch.js","./assets/lng-de-entreprise-CutLomyV.js","./assets/lng-de-environnement-_UH5PiJM.js","./assets/lng-de-faux-amis-BxSrXBYJ.js","./assets/lng-de-lecture-DTdeSBMs.js","./assets/lng-de-modaux-TEnApCc5.js","./assets/lng-de-nombres-dates-KZLvIPk8.js","./assets/lng-de-numerique-6BX9M0bs.js","./assets/lng-de-ordre-mots-BJyRYU3p.js","./assets/lng-de-prepositions-cas-BXmrDWBJ.js","./assets/lng-de-preteritum-perfekt-E5dAwnu5.js","./assets/lng-de-pronoms-Cl4wzRoN.js","./assets/lng-de-quotidien-medias-BhpB-1Gy.js","./assets/lng-de-travail-HjbIJdSP.js","./assets/lng-de-verbes-forts-separables-Dk40t9UU.js","./assets/lng-de-ville-voyages-B--nteI3.js","./assets/lng-en-business-CmtitbaN.js","./assets/lng-en-comparatives-DbNurO7y.js","./assets/lng-en-connectors-DxMR6UVD.js","./assets/lng-en-digital-sEI_7PF2.js","./assets/lng-en-email-BnzRgrm0.js","./assets/lng-en-environment-D3f6ysmV.js","./assets/lng-en-falsefriends-DBwODVkX.js","./assets/lng-en-future-DLL3rsBa.js","./assets/lng-en-health-DY6LPF2O.js","./assets/lng-en-irregular-DPuFbniv.js","./assets/lng-en-lecture-DjXshIX-.js","./assets/lng-en-media-GOT1Hur9.js","./assets/lng-en-modals-CK1MkHPv.js","./assets/lng-en-numbers-BirXdLXx.js","./assets/lng-en-passive-BN63ZVZm.js","./assets/lng-en-perfect-DuyWwIlh.js","./assets/lng-en-prepositions-BQ5tMKds.js","./assets/lng-en-present-BVcYPPHL.js","./assets/lng-en-reported-q8SkA-DD.js","./assets/lng-en-travel-CccLoKEO.js","./assets/lng-en-work-DBMBpALi.js","./assets/lng-es-cartas-entrevista-CJSF3tF6.js","./assets/lng-es-comparativos-conectores-Bqv1oXgO.js","./assets/lng-es-falsos-amigos-l5sq-Z0X.js","./assets/lng-es-futuro-condicional-8uOEANnW.js","./assets/lng-es-gustar-DSJNjQl6.js","./assets/lng-es-lecture-DPyL8arz.js","./assets/lng-es-numeros-fechas-n5iPnazc.js","./assets/lng-es-pasados-CF9NFbVt.js","./assets/lng-es-por-para-FddScrJW.js","./assets/lng-es-pronombres-3eJ2IWhe.js","./assets/lng-es-ser-estar-hay-DVS9EWOw.js","./assets/lng-es-subjuntivo-C6i11jx9.js","./assets/lng-es-verbos-irregulares-DV2yiQxr.js","./assets/lng-es-vocab-ciudad-viajes-FBLJMKwH.js","./assets/lng-es-vocab-digital-BGfleSAt.js","./assets/lng-es-vocab-empresa-BlsTPCcf.js","./assets/lng-es-vocab-familia-D3p9h8yc.js","./assets/lng-es-vocab-medio-ambiente-B39Bwyf6.js","./assets/lng-es-vocab-medios-DU_RVs1o.js","./assets/lng-es-vocab-salud-DTK13Ghx.js","./assets/lng-es-vocab-trabajo-iLMP1jht.js","./assets/lng-it-ambiente-B05o4qKP.js","./assets/lng-it-articoli-BxDbkoSp.js","./assets/lng-it-cibo-B1uu-5Si.js","./assets/lng-it-congiuntivo-CJIRl-uN.js","./assets/lng-it-connettori-BcwCxW0N.js","./assets/lng-it-digitale-B9CyXM7u.js","./assets/lng-it-entreprise-CksTNq9P.js","./assets/lng-it-falsi-amici-DCYITqyI.js","./assets/lng-it-futuro-condizionale-BSpOuYlj.js","./assets/lng-it-imperfetto-DnPqjQjF.js","./assets/lng-it-lavoro-_miBjrIQ.js","./assets/lng-it-lecture-PVqI3Xbl.js","./assets/lng-it-numeri-date-Csu5UGFM.js","./assets/lng-it-passato-D056lzu_.js","./assets/lng-it-presente-CcI5aYpW.js","./assets/lng-it-pronomi-DqrLclbh.js","./assets/lng-it-quotidiano-CmiA1q8P.js","./assets/lng-it-viaggi-wDlwcDlL.js","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/mgmt-couts-epreuve-B5-Sc-M4.js","./assets/mgmt-decision-sDwH5nv6.js","./assets/mgmt-mutations-DEBuUvRr.js","./assets/mgmt-produire-C0IgqdSI.js","./assets/mgmt-rse-D-ot-Jiy.js","./assets/mgmt-strategie-aSV8wG28.js","./assets/mgmt-valeur-CV2eo5Oq.js","./assets/missions-A4oOr5xe.js","./assets/missions-CkHHj8qs.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-CPeW-ExE.js","./assets/public.de-CUzVl7ha.js","./assets/public.en-BWGiEtVF.js","./assets/public.es-i18qyyRo.js","./assets/public.it-BSvPq5ul.js","./assets/purify.es-CAi2OJFm.js","./assets/readingPosition-B8Wa5Fkc.js","./assets/readingPosition-BFInReId.css","./assets/saisie-BD2AOKyF.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-CM4gVTRE.js","./assets/studyJourney-bY99VSr_.js","./assets/xp-BuQYC1vI.js"]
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
