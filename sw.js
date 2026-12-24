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
const VERSION = 'ba8ac32d78'
const PRECACHE = ["./assets/Accessibility-OfHmr_cq.js","./assets/Admin-BNLHHQ1p.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-Cbo2zPMK.js","./assets/Avenir-BsQeI2-P.js","./assets/Avenir-Dzul4oAQ.css","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-Bp5fOw_q.js","./assets/Badges-Bw_pZSBc.js","./assets/Calcul-B32ZL5id.js","./assets/CalculGuide-DjvoXSVL.js","./assets/CarteLabo-99Wmufnk.js","./assets/Cas-BUwdDCvi.js","./assets/Cgu-mLn6jMBD.js","./assets/Chapter-Ce1IJ48V.css","./assets/Chapter-T-ORWHw9.js","./assets/ClassCodeForm-BVJjRNLC.js","./assets/Classe-B-X3L5aA.css","./assets/Classe-BiYBVNXM.js","./assets/Classer-BSkzceR1.js","./assets/Coach-BMXeloBM.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-0USfP8r1.js","./assets/Cours-CFAhjKVt.js","./assets/Course-BRBIBgmr.js","./assets/Customizer-BeoAK0P3.js","./assets/DailyChallenge-Bq4G5nTk.js","./assets/DeckDownload-VyD9T0Zz.js","./assets/DossierProjet-BGxu3IsB.js","./assets/Epreuve-BUOy09nY.js","./assets/Eps-BkgugjWb.js","./assets/Eps-d1v-YHaA.css","./assets/Erreurs-CqL935lz.js","./assets/Escalier-CMb6Yxzp.js","./assets/EtudeGestion-B1bQI7Pm.js","./assets/ExampleStudy-Bm6bDwlY.js","./assets/Excellence-C7A3f_pY.js","./assets/Excellence-DB6jlBZW.css","./assets/Exo-DId1iIfl.js","./assets/Faq-BQb6HLMl.js","./assets/Favoris-De9yerpx.js","./assets/FicheExercices-DGNgPkPd.js","./assets/FicheExercices-DLWp52g7.css","./assets/Flashcards-BKleMdDi.js","./assets/FlashcardsPage-D1rAyxki.js","./assets/FormulaWorkshop-BjGjm7My.js","./assets/Friends-KE0Wv86i.js","./assets/GameHost-B6_OPK-3.js","./assets/GrandOral-DF6mGFXf.js","./assets/Guide-CfymSMrc.js","./assets/Home-BITGChIW.css","./assets/Home-DavW4RPJ.js","./assets/JeuMathsPage-CikaPePz.js","./assets/LabMaths-CMvrEioR.js","./assets/Labo-R55OfbjY.js","./assets/LaboAuto-DcutIgK8.js","./assets/LaboCouts-DbjFARzu.js","./assets/LaboEspace-BvXlSrxx.js","./assets/Landing-D5V1TrEO.js","./assets/Languages-CB7GBAfu.js","./assets/Languages-CqDL3hmQ.css","./assets/Leaderboard-B7QkWzOl.js","./assets/Lecture-4h2s1SFV.js","./assets/LegalContents-Sj7t5PAl.js","./assets/MesNotes-DDKUXDdK.js","./assets/Methodo-NTmqd_Mk.js","./assets/Missions-6FZMMo6n.js","./assets/Missions-DeyGwgnl.css","./assets/ModeScroll-DJuzvbsl.css","./assets/ModeScroll-fCaeDblL.js","./assets/Offers-DApKwdFP.js","./assets/Parcours-D-W3o7kI.js","./assets/Parcours-ww9fCi4k.js","./assets/Parent-Bx959X2I.js","./assets/PhotoFiche-DSTGtoHs.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-C7GEjphn.js","./assets/PlusOuMoins-C5sSzzG7.js","./assets/Privacy-CcCm0_pL.js","./assets/Profile-py9SH-H2.js","./assets/Programme-tjxBcjea.js","./assets/Qcm-Dbx-OmMl.js","./assets/Qcm-fSeZCFeI.js","./assets/Question-CB44k2Uv.js","./assets/Revise-B0hADLwN.js","./assets/Revise-difAmJ2G.css","./assets/RevisionMaths-Dyura7UN.js","./assets/Seance-C2X645-B.js","./assets/Seance-DQN-57LS.js","./assets/Settings-CoI94QUt.css","./assets/Settings-DioqFZYP.js","./assets/Shop-CJJyfYdc.css","./assets/Shop-DTjPXtQD.js","./assets/SportBac-VHH_POAb.css","./assets/SportBac-XMIH4cJC.js","./assets/SportBacReference-DNror6rO.js","./assets/StatsCharts-CVEgKRNI.js","./assets/StudyJourney-CNE-782W.js","./assets/StudyJourney-CkFVrR5h.css","./assets/Subject-DZoeuheo.js","./assets/TexteRiche-BbQyviZd.js","./assets/Theme-CUmseDjx.js","./assets/Vacances-C-fMg8k1.js","./assets/Vacances-Cy-u6qV-.css","./assets/VacancesEntry-DBpWCTDY.js","./assets/VraiFaux-3WXWJRXx.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-BO_B9apq.js","./assets/auto-D6GM9KHM.js","./assets/common-DL5MzNdh.js","./assets/commun-BlwBetY2.js","./assets/contenu-droit-CgXLQP7m.js","./assets/contenu-economie-AbIali9O.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-BYZUewJ8.js","./assets/contenu-histoire-geo-1eFyWJ9R.js","./assets/contenu-langues-Nu51eLsR.js","./assets/contenu-management-bhu8sLO8.js","./assets/contenu-maths-BdeLzz5k.js","./assets/contenu-mercatique-I_ruByVj.js","./assets/contenu-p1-droit-4Ec5_AEk.js","./assets/contenu-p1-economie-WXvRDQ1i.js","./assets/contenu-p1-francais-DGByrq2m.js","./assets/contenu-p1-histoire-geo-W7BKGxsM.js","./assets/contenu-p1-langues-CJEZ5P46.js","./assets/contenu-p1-management-B0ni4ki8.js","./assets/contenu-p1-maths-U-AFkkoG.js","./assets/contenu-p1-sgn-5Cj5fjwu.js","./assets/contenu-philosophie-DI9SuODJ.js","./assets/contenu-rh-communication-DLLWui8J.js","./assets/contenu-sig-DE2YpT_4.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-BeYhO0X6.js","./assets/de-HW_ff1V-.json","./assets/de-irB-wnUU.js","./assets/droit-contrat-1ttp-Qnt.js","./assets/droit-creations-B8UgKYE8.js","./assets/droit-entreprise-hhxrux6V.js","./assets/droit-responsabilite-BPb1AKJ9.js","./assets/droit-travail-C9ygEKoA.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/eco-actualite-CTlUblyj.js","./assets/eco-croissance-gIG4bWaj.js","./assets/eco-emploi-CPe4eWEg.js","./assets/eco-etat-Bd9MMOy2.js","./assets/eco-monde-wj75c1Yh.js","./assets/en-BAW9-7pR.js","./assets/en-TCwrEnFj.json","./assets/en-eMowy5eQ.js","./assets/epreuves-gBu9hna8.js","./assets/es-D7DEocNJ.js","./assets/es-bGs3Aoev.js","./assets/es-lIY0dhZl.json","./assets/examPdf-lEINrXv_.js","./assets/examenPersonnalise-BJGixrXL.js","./assets/gf-budgets-investissement-BNdaSn2J.js","./assets/gf-compta-regles-CehqAvtg.js","./assets/gf-couts-decision-BmkujD0f.js","./assets/gf-equilibre--rOnBAB2.js","./assets/gf-facture-paie-XsRJ7mie.js","./assets/gf-financement-solvabilite-B_XaNMwZ.js","./assets/gf-immos-inventaire-B1VjQDsY.js","./assets/gf-seuil-rentabilite-BBAd9khi.js","./assets/gf-si-Dfy9I2Mg.js","./assets/gf-sig-caf-DqrM4y-e.js","./assets/gf-tva-BXEU5wvR.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-DLQos6Bw.js","./assets/index-BANWzFBe.js","./assets/index-CYc8uVqT.css","./assets/index-Kxzt4n6v.js","./assets/index.es-CXRsFm5N.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-6DmXb6oE.js","./assets/it-B7i_Wa7b.js","./assets/it-JGGmN5SM.json","./assets/labo-Ca37epA7.css","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/lng-ar-alphabet-DgEZ_SgM.js","./assets/lng-ar-articles-DnbMVTMY.js","./assets/lng-ar-connecteurs-courrier-CAfWfa1n.js","./assets/lng-ar-entreprise-fSDUGAoh.js","./assets/lng-ar-environnement-CxnlH09b.js","./assets/lng-ar-genre-accord-q2ZaC6VF.js","./assets/lng-ar-idafa-negation-CJd2TtTb.js","./assets/lng-ar-lecture-BV9gP7eX.js","./assets/lng-ar-nombres-nQzIS6Ut.js","./assets/lng-ar-numerique-QZncp17i.js","./assets/lng-ar-phrases-CMwLvGdy.js","./assets/lng-ar-pluriels-2Up0t2bG.js","./assets/lng-ar-pronoms-prepositions-Bn05Gr5S.js","./assets/lng-ar-quotidien-famille-nz2HKeoo.js","./assets/lng-ar-travail-lDGqUEIp.js","./assets/lng-ar-verbes-DXuL2ses.js","./assets/lng-ar-ville-voyages-BE2kxmvg.js","./assets/lng-de-articles-genres-C9PNKE2z.js","./assets/lng-de-cas-declinaison-BMzaFUi4.js","./assets/lng-de-comparatifs-adjectifs-NdfbrsQ9.js","./assets/lng-de-connecteurs-Cqo1hn7O.js","./assets/lng-de-courrier-entretien-Ig08ngch.js","./assets/lng-de-entreprise-CutLomyV.js","./assets/lng-de-environnement-_UH5PiJM.js","./assets/lng-de-faux-amis-B9oC_iJE.js","./assets/lng-de-lecture-DTdeSBMs.js","./assets/lng-de-modaux-B1M83Rus.js","./assets/lng-de-nombres-dates-KZLvIPk8.js","./assets/lng-de-numerique-6BX9M0bs.js","./assets/lng-de-ordre-mots-BJyRYU3p.js","./assets/lng-de-prepositions-cas-BXmrDWBJ.js","./assets/lng-de-preteritum-perfekt-C9cbd8Cy.js","./assets/lng-de-pronoms-Cl4wzRoN.js","./assets/lng-de-quotidien-medias-C_ZT0oyK.js","./assets/lng-de-travail-DZnncBzE.js","./assets/lng-de-verbes-forts-separables-B-7Ra6n7.js","./assets/lng-de-ville-voyages-B--nteI3.js","./assets/lng-en-business-CmtitbaN.js","./assets/lng-en-comparatives-DbNurO7y.js","./assets/lng-en-connectors-C0JISb05.js","./assets/lng-en-digital-sEI_7PF2.js","./assets/lng-en-email-BnzRgrm0.js","./assets/lng-en-environment-C072BGah.js","./assets/lng-en-falsefriends-DBwODVkX.js","./assets/lng-en-future-DBhAZOq1.js","./assets/lng-en-health-Ctd6HfVn.js","./assets/lng-en-irregular-DPuFbniv.js","./assets/lng-en-lecture-DjXshIX-.js","./assets/lng-en-media-lx-9dRTR.js","./assets/lng-en-modals-CK1MkHPv.js","./assets/lng-en-numbers-B2n5Njxk.js","./assets/lng-en-passive-BM_R_Nv7.js","./assets/lng-en-perfect-DuyWwIlh.js","./assets/lng-en-prepositions-BQ5tMKds.js","./assets/lng-en-present-BVcYPPHL.js","./assets/lng-en-reported-D6SpSPNH.js","./assets/lng-en-travel-ubnWWBAN.js","./assets/lng-en-work-DBMBpALi.js","./assets/lng-es-cartas-entrevista-CJSF3tF6.js","./assets/lng-es-comparativos-conectores-Bqv1oXgO.js","./assets/lng-es-falsos-amigos-l5sq-Z0X.js","./assets/lng-es-futuro-condicional-8uOEANnW.js","./assets/lng-es-gustar-DSJNjQl6.js","./assets/lng-es-lecture-DPyL8arz.js","./assets/lng-es-numeros-fechas-n5iPnazc.js","./assets/lng-es-pasados-CF9NFbVt.js","./assets/lng-es-por-para-FddScrJW.js","./assets/lng-es-pronombres-3eJ2IWhe.js","./assets/lng-es-ser-estar-hay-DVS9EWOw.js","./assets/lng-es-subjuntivo-C6i11jx9.js","./assets/lng-es-verbos-irregulares-DV2yiQxr.js","./assets/lng-es-vocab-ciudad-viajes-FBLJMKwH.js","./assets/lng-es-vocab-digital-BGfleSAt.js","./assets/lng-es-vocab-empresa-BlsTPCcf.js","./assets/lng-es-vocab-familia-D3p9h8yc.js","./assets/lng-es-vocab-medio-ambiente-B39Bwyf6.js","./assets/lng-es-vocab-medios-DU_RVs1o.js","./assets/lng-es-vocab-salud-DTK13Ghx.js","./assets/lng-es-vocab-trabajo-iLMP1jht.js","./assets/lng-it-ambiente-i_2Kzqg8.js","./assets/lng-it-articoli-DHmeZzpf.js","./assets/lng-it-cibo-D_bwElPf.js","./assets/lng-it-congiuntivo-GtVUUsJe.js","./assets/lng-it-connettori-C6STMolb.js","./assets/lng-it-digitale-BrNYok-L.js","./assets/lng-it-entreprise-17g-orwk.js","./assets/lng-it-falsi-amici-DFJ_YFQi.js","./assets/lng-it-futuro-condizionale-C--IJ3YZ.js","./assets/lng-it-imperfetto-Da-63XKn.js","./assets/lng-it-lavoro-DB1RYdhe.js","./assets/lng-it-lecture-PVqI3Xbl.js","./assets/lng-it-numeri-date-B0W082Pn.js","./assets/lng-it-passato-D9SLY2mD.js","./assets/lng-it-presente-YFZ1iUEm.js","./assets/lng-it-pronomi-KvtADcAw.js","./assets/lng-it-quotidiano-C_NZVRLD.js","./assets/lng-it-viaggi-DNhpO616.js","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/mgmt-couts-epreuve-B5-Sc-M4.js","./assets/mgmt-decision-sDwH5nv6.js","./assets/mgmt-mutations-DEBuUvRr.js","./assets/mgmt-produire-C0IgqdSI.js","./assets/mgmt-rse-D-ot-Jiy.js","./assets/mgmt-strategie-aSV8wG28.js","./assets/mgmt-valeur-CV2eo5Oq.js","./assets/missions-C6e2TbsC.js","./assets/missions-CiWIMMEg.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-DLiWEL4I.js","./assets/public.de-Bs5dpfB2.js","./assets/public.en-yn6IqY52.js","./assets/public.es-DoLyPAml.js","./assets/public.it-D2ysBqet.js","./assets/purify.es-CAi2OJFm.js","./assets/readingPosition-PqmZVqN5.css","./assets/readingPosition-cAac82Zp.js","./assets/saisie-BD2AOKyF.js","./assets/sentryClient-plUvocm_.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-CAr9DQd_.js","./assets/studyJourney-JPNy74ih.js","./assets/xp-BzWA1-tY.js"]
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
          const reseau = fetch(req)
          // Réseau « muet » (wifi saturé, métro) : après quatre secondes, l'app s'ouvre avec sa copie. La réponse
          // tardive met quand même la copie à jour pour la prochaine fois.
          const copie = url.pathname === new URL('./', self.location.href).pathname ? await (await caches.open(CACHE)).match('./index.html') : null
          const fresh = copie
            ? await Promise.race([reseau, new Promise((_, non) => setTimeout(() => non(new Error('reseau_lent')), 4000))])
            : await reseau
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
          // Un document (PDF de sujet, d'EPS…) ouvert hors ligne : sa copie, ou une page qui l'explique. Pas l'accueil de l'app.
          if (/\.(pdf|docx?|odt|zip)$/i.test(url.pathname)) return (await cache.match(req, { ignoreVary: true })) || new Response('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hors ligne | RévizSTMG</title><main><h1>Ce document n’est pas disponible hors ligne</h1><p>Reconnecte-toi pour l’ouvrir.</p><a href="'+scopePath+'">Ouvrir RévizSTMG</a></main></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})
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
