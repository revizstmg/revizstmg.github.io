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
const VERSION = '458c4cfbe4'
const PRECACHE = ["./assets/Accessibility-BwtI2XGZ.js","./assets/Admin-B0sT4M5j.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-D9x-1Nza.js","./assets/Ambiance-ZPehP-oA.js","./assets/Avenir-B2JlFUbV.js","./assets/Avenir-Dzul4oAQ.css","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-DSusNKNo.js","./assets/Badges-BzBSZ1ph.js","./assets/Calcul-bEgoMFas.js","./assets/CalculGuide-DxwcjC4I.js","./assets/CarteLabo-BlrpEnoz.js","./assets/Cas-BsOPWffd.js","./assets/Cgu-Bt7mWOX-.js","./assets/Chapter-BNB52YlR.js","./assets/Chapter-Ce1IJ48V.css","./assets/ClassCodeForm-ZteNhpi3.js","./assets/Classe-B8dAw-EV.js","./assets/Classe-BH2rJsTg.css","./assets/Classer-BK7nlAxZ.js","./assets/Coach-DclVP5am.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-DxBZslvH.js","./assets/Cours-ClpNhZ4x.js","./assets/Course-C9rVQrCB.js","./assets/Customizer-JzQO3zaz.js","./assets/DailyChallenge-CsjaNRSy.js","./assets/DeckDownload-CBCmCqPO.js","./assets/DossierProjet-Ctx1UGbg.js","./assets/Epreuve-CsWukSPI.js","./assets/Eps-BvEL81nF.js","./assets/Eps-d1v-YHaA.css","./assets/Erreurs-CACDIBwp.js","./assets/Escalier-ChAkdKrT.js","./assets/EtudeGestion-DaoDzmAQ.js","./assets/ExampleStudy-r2dwMn5c.js","./assets/Excellence-DB6jlBZW.css","./assets/Excellence-EEw50ySv.js","./assets/Exo-DMWCoc0j.js","./assets/Faq-0VECYacy.js","./assets/Favoris-9-bDjPR5.js","./assets/FicheExercices-CXUcdfLF.js","./assets/FicheExercices-DLWp52g7.css","./assets/Flashcards-erCfedOw.js","./assets/FlashcardsPage-BubRQ_4z.js","./assets/FormulaWorkshop-DM3a2EJC.js","./assets/Friends-CHE7pxg9.js","./assets/GameHost-bF-sHUo7.js","./assets/GrandOral-LUYKIITU.js","./assets/Guide-C7HyJfoD.js","./assets/Home-BjQfYKy8.css","./assets/Home-orhFGN0z.js","./assets/JeuMathsPage-D9ejnhdl.js","./assets/LabMaths-DASeLXjm.js","./assets/Labo-BOF3eM79.js","./assets/LaboAuto-Y3TmZddA.js","./assets/LaboCouts-Cf9qvdK8.js","./assets/LaboEspace-B4Jbt7df.js","./assets/Landing-CGyKDSn1.js","./assets/Languages-1RY2nEen.js","./assets/Languages-CqDL3hmQ.css","./assets/Leaderboard-D-CItsIo.js","./assets/Lecture-Cz_MtZ4o.js","./assets/LegalContents-CPGI5hUj.js","./assets/MesNotes-CzvHJDh8.js","./assets/Methodo-BHsaZjWR.js","./assets/Missions-CWbxMwSp.js","./assets/Missions-DeyGwgnl.css","./assets/ModeScroll-BUkVzz6j.js","./assets/ModeScroll-DJuzvbsl.css","./assets/Offers-BsyQEgqx.js","./assets/Parcours-4n7APKTh.js","./assets/Parcours-CwICrbRw.js","./assets/Parent-ez5PBMyL.js","./assets/PhotoFiche-BKTodBe_.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-CwumrJ-a.js","./assets/PlusOuMoins-D5VtEpTC.js","./assets/Privacy-DMuZdFzt.js","./assets/Profile-qhjOk07A.js","./assets/Programme-CXoc650X.js","./assets/Qcm-DZp5z9oz.js","./assets/Qcm-DoBpm59h.js","./assets/Question-DlYSGsvM.js","./assets/Revise-Cn9xcGkV.js","./assets/Revise-difAmJ2G.css","./assets/RevisionMaths-DDOEaw2G.js","./assets/Seance-D4hOPDGh.js","./assets/Seance-DBhqwJjb.js","./assets/Settings-COvt1pTF.js","./assets/Settings-CoI94QUt.css","./assets/Shop-BsZCB0a6.js","./assets/Shop-CJJyfYdc.css","./assets/SignalerErreur-BEv1yK8o.js","./assets/SportBac-Db4r3v0v.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-Bfqev074.js","./assets/StatsCharts-D0IdMInk.js","./assets/StudyJourney-CkFVrR5h.css","./assets/StudyJourney-DQT_ztG1.js","./assets/Subject-BmdOZyDs.js","./assets/TexteRiche-Dcb1VKCq.js","./assets/Theme-B35zDu36.js","./assets/Vacances-Cy-u6qV-.css","./assets/Vacances-jPr_2tRe.js","./assets/VacancesEntry-CKxkgos5.js","./assets/VraiFaux-zcTVaNXA.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-Dgw5V_Op.js","./assets/auto-iwEheOsj.js","./assets/common-CQM-JYvo.js","./assets/commun-0tuNB0WQ.js","./assets/contenu-droit-CgXLQP7m.js","./assets/contenu-economie-AbIali9O.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-DrWHijRq.js","./assets/contenu-histoire-geo-CqyNm8DA.js","./assets/contenu-langues-Nu51eLsR.js","./assets/contenu-management-Cu-9q6LA.js","./assets/contenu-maths-BdeLzz5k.js","./assets/contenu-mercatique-I_ruByVj.js","./assets/contenu-p1-droit-CM1ln30Z.js","./assets/contenu-p1-economie-WXvRDQ1i.js","./assets/contenu-p1-francais-CCmT3c3n.js","./assets/contenu-p1-histoire-geo-W7BKGxsM.js","./assets/contenu-p1-langues-CJEZ5P46.js","./assets/contenu-p1-management-B0ni4ki8.js","./assets/contenu-p1-maths-CT2d78ub.js","./assets/contenu-p1-sgn-D2j-ZOPA.js","./assets/contenu-philosophie-DI9SuODJ.js","./assets/contenu-rh-communication-Bs40yBGk.js","./assets/contenu-sig-Cgh0jwEc.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-HW_ff1V-.json","./assets/de-irB-wnUU.js","./assets/de-rTKHxP6p.js","./assets/droit-contrat-1ttp-Qnt.js","./assets/droit-creations-B8UgKYE8.js","./assets/droit-entreprise-Db6IVWVP.js","./assets/droit-responsabilite-BPb1AKJ9.js","./assets/droit-travail-C9ygEKoA.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/eco-actualite-CTlUblyj.js","./assets/eco-croissance-gIG4bWaj.js","./assets/eco-emploi-CPe4eWEg.js","./assets/eco-etat-Bd9MMOy2.js","./assets/eco-monde-wj75c1Yh.js","./assets/en-B1PIMQwx.js","./assets/en-TCwrEnFj.json","./assets/en-eMowy5eQ.js","./assets/epreuves-BNzFclwD.js","./assets/es-DdaMOxFl.js","./assets/es-bGs3Aoev.js","./assets/es-lIY0dhZl.json","./assets/examPdf-HMfQFVbz.js","./assets/examenPersonnalise-BCjXyNVW.js","./assets/gf-budgets-investissement-DCqAllKW.js","./assets/gf-compta-regles-DbOCGy-S.js","./assets/gf-couts-decision-DRB6Q779.js","./assets/gf-equilibre-DPouCKhu.js","./assets/gf-facture-paie-D4ZO-Ejy.js","./assets/gf-financement-solvabilite-RjP9N5V3.js","./assets/gf-immos-inventaire-BIhIZ0Qf.js","./assets/gf-seuil-rentabilite-fnXVnhv9.js","./assets/gf-si-DXv9KTun.js","./assets/gf-sig-caf-CcmZWeu7.js","./assets/gf-tva-DZOid9YI.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-B0yF4HPM.js","./assets/index-D6-T5qX3.js","./assets/index-Dxi3Cilt.css","./assets/index-Kxzt4n6v.js","./assets/index.es-Cu7Rg3WE.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-AwPNK84V.js","./assets/it-B7i_Wa7b.js","./assets/it-JGGmN5SM.json","./assets/labo-Ca37epA7.css","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/lng-ar-alphabet-DgEZ_SgM.js","./assets/lng-ar-articles-DnbMVTMY.js","./assets/lng-ar-connecteurs-courrier-CAfWfa1n.js","./assets/lng-ar-entreprise-fSDUGAoh.js","./assets/lng-ar-environnement-CxnlH09b.js","./assets/lng-ar-genre-accord-q2ZaC6VF.js","./assets/lng-ar-idafa-negation-CJd2TtTb.js","./assets/lng-ar-lecture-BV9gP7eX.js","./assets/lng-ar-nombres-nQzIS6Ut.js","./assets/lng-ar-numerique-QZncp17i.js","./assets/lng-ar-phrases-CMwLvGdy.js","./assets/lng-ar-pluriels-2Up0t2bG.js","./assets/lng-ar-pronoms-prepositions-Bn05Gr5S.js","./assets/lng-ar-quotidien-famille-nz2HKeoo.js","./assets/lng-ar-travail-lDGqUEIp.js","./assets/lng-ar-verbes-DXuL2ses.js","./assets/lng-ar-ville-voyages-BE2kxmvg.js","./assets/lng-de-articles-genres-C9PNKE2z.js","./assets/lng-de-cas-declinaison-BMzaFUi4.js","./assets/lng-de-comparatifs-adjectifs-NdfbrsQ9.js","./assets/lng-de-connecteurs-Cqo1hn7O.js","./assets/lng-de-courrier-entretien-Ig08ngch.js","./assets/lng-de-entreprise-CutLomyV.js","./assets/lng-de-environnement-_UH5PiJM.js","./assets/lng-de-faux-amis-B9oC_iJE.js","./assets/lng-de-lecture-DTdeSBMs.js","./assets/lng-de-modaux-B1M83Rus.js","./assets/lng-de-nombres-dates-KZLvIPk8.js","./assets/lng-de-numerique-6BX9M0bs.js","./assets/lng-de-ordre-mots-BJyRYU3p.js","./assets/lng-de-prepositions-cas-BXmrDWBJ.js","./assets/lng-de-preteritum-perfekt-C9cbd8Cy.js","./assets/lng-de-pronoms-Cl4wzRoN.js","./assets/lng-de-quotidien-medias-C_ZT0oyK.js","./assets/lng-de-travail-DZnncBzE.js","./assets/lng-de-verbes-forts-separables-B-7Ra6n7.js","./assets/lng-de-ville-voyages-B--nteI3.js","./assets/lng-en-business-CmtitbaN.js","./assets/lng-en-comparatives-DbNurO7y.js","./assets/lng-en-connectors-C0JISb05.js","./assets/lng-en-digital-sEI_7PF2.js","./assets/lng-en-email-BnzRgrm0.js","./assets/lng-en-environment-C072BGah.js","./assets/lng-en-falsefriends-DBwODVkX.js","./assets/lng-en-future-DBhAZOq1.js","./assets/lng-en-health-Ctd6HfVn.js","./assets/lng-en-irregular-DPuFbniv.js","./assets/lng-en-lecture-DjXshIX-.js","./assets/lng-en-media-lx-9dRTR.js","./assets/lng-en-modals-CK1MkHPv.js","./assets/lng-en-numbers-B2n5Njxk.js","./assets/lng-en-passive-BM_R_Nv7.js","./assets/lng-en-perfect-DuyWwIlh.js","./assets/lng-en-prepositions-BQ5tMKds.js","./assets/lng-en-present-BVcYPPHL.js","./assets/lng-en-reported-D6SpSPNH.js","./assets/lng-en-travel-ubnWWBAN.js","./assets/lng-en-work-DBMBpALi.js","./assets/lng-es-cartas-entrevista-CJSF3tF6.js","./assets/lng-es-comparativos-conectores-Bqv1oXgO.js","./assets/lng-es-falsos-amigos-l5sq-Z0X.js","./assets/lng-es-futuro-condicional-8uOEANnW.js","./assets/lng-es-gustar-DSJNjQl6.js","./assets/lng-es-lecture-DPyL8arz.js","./assets/lng-es-numeros-fechas-n5iPnazc.js","./assets/lng-es-pasados-CF9NFbVt.js","./assets/lng-es-por-para-FddScrJW.js","./assets/lng-es-pronombres-3eJ2IWhe.js","./assets/lng-es-ser-estar-hay-DVS9EWOw.js","./assets/lng-es-subjuntivo-C6i11jx9.js","./assets/lng-es-verbos-irregulares-DV2yiQxr.js","./assets/lng-es-vocab-ciudad-viajes-FBLJMKwH.js","./assets/lng-es-vocab-digital-BGfleSAt.js","./assets/lng-es-vocab-empresa-BlsTPCcf.js","./assets/lng-es-vocab-familia-D3p9h8yc.js","./assets/lng-es-vocab-medio-ambiente-B39Bwyf6.js","./assets/lng-es-vocab-medios-DU_RVs1o.js","./assets/lng-es-vocab-salud-DTK13Ghx.js","./assets/lng-es-vocab-trabajo-iLMP1jht.js","./assets/lng-it-ambiente-i_2Kzqg8.js","./assets/lng-it-articoli-DHmeZzpf.js","./assets/lng-it-cibo-D_bwElPf.js","./assets/lng-it-congiuntivo-GtVUUsJe.js","./assets/lng-it-connettori-C6STMolb.js","./assets/lng-it-digitale-BrNYok-L.js","./assets/lng-it-entreprise-17g-orwk.js","./assets/lng-it-falsi-amici-DFJ_YFQi.js","./assets/lng-it-futuro-condizionale-C--IJ3YZ.js","./assets/lng-it-imperfetto-Da-63XKn.js","./assets/lng-it-lavoro-DB1RYdhe.js","./assets/lng-it-lecture-PVqI3Xbl.js","./assets/lng-it-numeri-date-B0W082Pn.js","./assets/lng-it-passato-D9SLY2mD.js","./assets/lng-it-presente-YFZ1iUEm.js","./assets/lng-it-pronomi-KvtADcAw.js","./assets/lng-it-quotidiano-C_NZVRLD.js","./assets/lng-it-viaggi-DNhpO616.js","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/mgmt-couts-epreuve-B5-Sc-M4.js","./assets/mgmt-decision-DDw8C2XK.js","./assets/mgmt-mutations-DEBuUvRr.js","./assets/mgmt-produire-C0IgqdSI.js","./assets/mgmt-rse-D-ot-Jiy.js","./assets/mgmt-strategie-aSV8wG28.js","./assets/mgmt-valeur-CV2eo5Oq.js","./assets/missions-CTP1ikc9.js","./assets/missions-DWfCK1AW.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-BOkVolYi.js","./assets/public.de-CLaqvsEY.js","./assets/public.en-b7FQ6Qed.js","./assets/public.es-BLykvswM.js","./assets/public.it-BSePI6F2.js","./assets/purify.es-CAi2OJFm.js","./assets/rangs-DX7eoHZH.js","./assets/readingPosition-PqmZVqN5.css","./assets/readingPosition-cAac82Zp.js","./assets/saisie-BD2AOKyF.js","./assets/sentryClient-plUvocm_.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-DSB_nqha.js","./assets/studyJourney-JPNy74ih.js","./assets/suiviClasse-AGJFp1RM.js","./assets/uuid-DyNgqIxE.js"]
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
// Un fichier compilé (son nom change avec son contenu) déjà présent, ici ou dans la version précédente, n'est pas
// retéléchargé : une mise à jour coupée par le réseau reprend où elle en était au lieu de repartir de zéro.
const compile = (url) => /(^|\/)assets\//.test(url)
const pageHtml = (r) => /text\/html/i.test(r.headers.get('content-type') || '')
const charger = async (cache, url) => {
  if (compile(url)) {
    const absolue = new URL(url, self.registration.scope).href
    if (await cache.match(absolue, { ignoreVary: true })) return
    const ancien = await caches.match(absolue, { ignoreVary: true })
    if (ancien?.ok && !pageHtml(ancien)) { await cache.put(url, ancien); return }
  }
  const res = await fetch(new Request(url, { cache: 'reload' }))
  if (!res.ok) throw new Error(`${url} : ${res.status}`)
  // Un filtre de réseau (portail wifi) peut répondre une page à la place d'un fichier du site : ne pas la garder.
  if (compile(url) && pageHtml(res)) throw new Error(`${url} : page reçue à la place du fichier`)
  // Publication en cours : une page d'accueil d'une autre version appellerait des fichiers absents de ce cache.
  if ((url === './' || url === './index.html') && !(await res.clone().text()).includes(`name="revizstmg-version" content="${VERSION}"`)) throw new Error(`${url} : autre version`)
  await cache.put(url, res)
}

// La page d'accueil lue sur le réseau ne remplace la copie hors ligne que si elle est de la même version : sinon elle
// appellerait des fichiers pas encore téléchargés (la nouvelle version s'installe, elle, au complet).
const garderAccueil = async (res) => {
  const texte = await res.clone().text()
  if (texte.includes(`name="revizstmg-version" content="${VERSION}"`)) await (await caches.open(CACHE)).put('./index.html', res)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      // Les pages en dernier : un cache incomplet n'a jamais de page d'accueil.
      const tout = [...PRECACHE, ...CORE]
      for (let i = 0; i < tout.length; i += 8) await Promise.all(tout.slice(i, i + 8).map((url) => charger(cache, url)))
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
    // Appareil abonné au rappel du serveur (envoyé à l'heure choisie) : celui-ci ferait doublon.
    event.waitUntil((async () => {
      if (await self.registration.pushManager?.getSubscription?.().catch(() => null)) return
      await self.registration.showNotification('RévizSTMG', {
        body: 'C’est l’heure de réviser ! 📚',
        icon: './icon-192.png', badge: './favicon.png', tag: 'revision-reminder',
      })
    })())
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
          const accueil = new URL('./', self.location.href).pathname
          const estAccueil = url.pathname === accueil || url.pathname === accueil + 'index.html'
          if (estAccueil) event.waitUntil(reseau.then((r) => (r.status === 200 ? garderAccueil(r.clone()) : null)).catch(() => {}))
          const fresh = copie
            ? await Promise.race([reseau, new Promise((_, non) => setTimeout(() => non(new Error('reseau_lent')), 4000))])
            : await reseau
          // Seule la vraie page d'accueil de l'app remplace la copie hors ligne (garderAccueil) : une page d'erreur (404
          // d'une adresse inconnue, panne du serveur) ne doit jamais prendre sa place.
          const scopePath = new URL('./', self.location.href).pathname
          const publicPage = ['cours/','a-propos/','partager/'].some(p => url.pathname.startsWith(scopePath + p))
          if(fresh.ok && publicPage){const cache=await caches.open(CACHE);cache.put(req,fresh.clone())}
          // Panne de l'hébergeur : l'app s'ouvre avec sa copie complète plutôt qu'une page d'erreur.
          if (estAccueil && fresh.status >= 500) { const secours = await (await caches.open(CACHE)).match('./index.html'); if (secours) return secours }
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
        if (fresh && fresh.status === 200 && fresh.type === 'basic' && !(compile(url.pathname) && pageHtml(fresh))) {
          cache.put(req, fresh.clone())
        }
        return fresh
      } catch {
        return cached || Response.error()
      }
    })()
  )
})
