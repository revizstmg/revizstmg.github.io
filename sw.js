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
const VERSION = '7e1af065c0'
const PRECACHE = ["./assets/Accessibility-KTKZJNZy.js","./assets/Admin-CEcXZY9z.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-CEUX7gkE.js","./assets/Ambiance-mscHtwZ_.js","./assets/Avenir-Cf7taOMo.js","./assets/Avenir-Dzul4oAQ.css","./assets/BacBlanc-3PTptwJH.css","./assets/BacBlanc-C7QZUTu4.js","./assets/Badges-BN0eniLc.js","./assets/Calcul-BDuZvsSF.js","./assets/CalculGuide-DpewwNo5.js","./assets/CarteLabo-CJCLCChW.js","./assets/Cas-Btq7VkQK.js","./assets/Cgu-xgv_ebRS.js","./assets/Chapter-B8hpz3gV.js","./assets/Chapter-Ce1IJ48V.css","./assets/ClassCodeForm-CN7uC41K.js","./assets/Classe-BH2rJsTg.css","./assets/Classe-CMW5-KD8.js","./assets/Classer-CKa0-7tL.js","./assets/Coach-DvZjU9ou.css","./assets/Coach-DzxKTcoK.js","./assets/CoachAI-CfxwNXGu.js","./assets/Cours-CaJpy-kl.js","./assets/Course-CGG1h-Ne.js","./assets/Customizer-D6XzevUl.js","./assets/DailyChallenge-BPwe5eKF.js","./assets/DeckDownload-C2n6aeDE.js","./assets/DossierProjet-BugcVz1H.js","./assets/Epreuve-CH3xZ4aV.js","./assets/Eps-B_J07fno.js","./assets/Eps-d1v-YHaA.css","./assets/Erreurs-Bmf0anRb.js","./assets/Escalier-B2Z_2ets.js","./assets/EtudeGestion-D0k7MQap.js","./assets/ExampleStudy-BEzwlvns.js","./assets/Excellence-AEDQ58Tn.js","./assets/Excellence-DB6jlBZW.css","./assets/Exo-CfQc9xI3.js","./assets/Faq-BizOXYO7.js","./assets/Favoris-CuS-S-4G.js","./assets/FicheExercices-Bo0XiLfa.js","./assets/FicheExercices-DLWp52g7.css","./assets/Flashcards-Cp19oLsC.js","./assets/FlashcardsPage-DHDmWU6g.js","./assets/FormulaWorkshop-tb6VcvoS.js","./assets/Friends-BaWZDhDN.js","./assets/GameHost-DD9M-Gmw.js","./assets/GrandOral-CO9DUQnM.js","./assets/Guide-ComNpK9o.js","./assets/Home-BjQfYKy8.css","./assets/Home-DudMiodl.js","./assets/JeuMathsPage-Dccn_esG.js","./assets/LabMaths-BXgOC0P2.js","./assets/Labo-D86E_Xrm.js","./assets/LaboAuto-CLeGJADH.js","./assets/LaboCouts-C4GwSkFb.js","./assets/LaboEspace-C7y2IWEN.js","./assets/Landing-CQERVOX0.js","./assets/Languages-BMxw6Vrh.js","./assets/Languages-CqDL3hmQ.css","./assets/Leaderboard-C_kb6jH-.js","./assets/Lecture-DRJyAmae.js","./assets/LegalContents-BOT6Vqz2.js","./assets/MesNotes-DWvAAaHW.js","./assets/Methodo-COrRSYuj.js","./assets/Missions--GhUUMD7.js","./assets/Missions-DeyGwgnl.css","./assets/ModeScroll-CvtsumBR.js","./assets/ModeScroll-DJuzvbsl.css","./assets/Offers-B_1TnnEF.js","./assets/Parcours-B_tNvmqy.js","./assets/Parcours-D_39l1Rn.js","./assets/Parent-C9a7gaJ0.js","./assets/PhotoFiche-CK06D8gb.js","./assets/PileCartes-BJNZd9v1.css","./assets/PileCartes-D3ZX_Gf6.js","./assets/PlusOuMoins-rRwyHqav.js","./assets/Privacy-CdcRmjut.js","./assets/Profile-Dkd-cHti.js","./assets/Programme-zsu2quPV.js","./assets/Qcm-CJORzUCR.js","./assets/Qcm-CcaKDbel.js","./assets/Question-BaIKUPui.js","./assets/Revise-FRb2QLwj.js","./assets/Revise-difAmJ2G.css","./assets/RevisionMaths-7UoI_5wI.js","./assets/Seance-C9Y-LsPy.js","./assets/Seance-CaCGpvH2.js","./assets/Settings-BrR1wt59.js","./assets/Settings-CoI94QUt.css","./assets/Shop-CJJyfYdc.css","./assets/Shop-CPn2lAZv.js","./assets/SignalerErreur-CODJjEfF.js","./assets/SportBac-BLiHEQIm.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-D-R6tgiM.js","./assets/StatsCharts-BZj1TEUO.js","./assets/StudyJourney-CkFVrR5h.css","./assets/StudyJourney-riIaaw2r.js","./assets/Subject-B5leQn8V.js","./assets/TexteRiche-CuQYIL-R.js","./assets/Theme-CZvH32uC.js","./assets/Vacances-Cy-u6qV-.css","./assets/Vacances-DheoXswX.js","./assets/VacancesEntry-CycBcxy3.js","./assets/VraiFaux-DuQbg1QY.js","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-CddLyUov.js","./assets/auto-DvM87aTr.js","./assets/common-Bo2J7psd.js","./assets/commun-DRDCHIDg.js","./assets/contenu-droit-Zvb6z1vT.js","./assets/contenu-economie-j_1y1RB4.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-DrWHijRq.js","./assets/contenu-histoire-geo-DOtXeept.js","./assets/contenu-langues-Nu51eLsR.js","./assets/contenu-management-Cu-9q6LA.js","./assets/contenu-maths-BGAZgAdg.js","./assets/contenu-mercatique-arXZX8uV.js","./assets/contenu-p1-droit-BFukCizu.js","./assets/contenu-p1-economie-CJ8L4kz1.js","./assets/contenu-p1-francais-CCmT3c3n.js","./assets/contenu-p1-histoire-geo-Bzc1a4uW.js","./assets/contenu-p1-langues-CJEZ5P46.js","./assets/contenu-p1-management-B0ni4ki8.js","./assets/contenu-p1-maths-CT2d78ub.js","./assets/contenu-p1-sgn-uN3tzHVU.js","./assets/contenu-philosophie-DONq39qH.js","./assets/contenu-rh-communication-kprCN7d9.js","./assets/contenu-sig-DZrexdMd.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-DQK7gEp_.js","./assets/de-QSVX4dg4.json","./assets/de-lczlzbyq.js","./assets/droit-contrat-1ttp-Qnt.js","./assets/droit-creations-B8UgKYE8.js","./assets/droit-entreprise-Db6IVWVP.js","./assets/droit-responsabilite-BPb1AKJ9.js","./assets/droit-travail-C9ygEKoA.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/eco-actualite-CTlUblyj.js","./assets/eco-croissance-gIG4bWaj.js","./assets/eco-emploi-CPe4eWEg.js","./assets/eco-etat-Bd9MMOy2.js","./assets/eco-monde-wj75c1Yh.js","./assets/en-BffRUUNQ.js","./assets/en-CnN0Zqwl.json","./assets/en-eMowy5eQ.js","./assets/epreuves-B1soqkwW.js","./assets/es-By_W5phf.json","./assets/es-CLJM17bn.js","./assets/es-bGs3Aoev.js","./assets/examPdf-BvXZZgYU.js","./assets/examenPersonnalise-Dt6Mxvig.js","./assets/gf-budgets-investissement-DCqAllKW.js","./assets/gf-compta-regles-DbOCGy-S.js","./assets/gf-couts-decision-CCCk_3fC.js","./assets/gf-equilibre-DPouCKhu.js","./assets/gf-facture-paie-D4ZO-Ejy.js","./assets/gf-financement-solvabilite-RjP9N5V3.js","./assets/gf-immos-inventaire-BIhIZ0Qf.js","./assets/gf-seuil-rentabilite-fnXVnhv9.js","./assets/gf-si-DXv9KTun.js","./assets/gf-sig-caf-CcmZWeu7.js","./assets/gf-tva-DZOid9YI.js","./assets/guide-ar-DKkYdLYL.pdf","./assets/guide-de-A7ojxxbo.pdf","./assets/guide-en-Z-BxRhG7.pdf","./assets/guide-es-BgJilBCa.pdf","./assets/guide-it-aunYzCEP.pdf","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-DL3qx0gj.js","./assets/index-BpDb9aXl.js","./assets/index-Dxi3Cilt.css","./assets/index-Kxzt4n6v.js","./assets/index.es-BJHfXTb5.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-1cF4R-hb.js","./assets/it-B7i_Wa7b.js","./assets/it-CZUqASzE.json","./assets/jeuChapitres-DhX8dIpp.js","./assets/jeuModeles-zFj7kKGF.js","./assets/labo-wfdgQt1L.css","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/lng-ar-alphabet-DgEZ_SgM.js","./assets/lng-ar-articles-DnbMVTMY.js","./assets/lng-ar-connecteurs-courrier-CAfWfa1n.js","./assets/lng-ar-entreprise-fSDUGAoh.js","./assets/lng-ar-environnement-CxnlH09b.js","./assets/lng-ar-genre-accord-q2ZaC6VF.js","./assets/lng-ar-idafa-negation-CJd2TtTb.js","./assets/lng-ar-lecture-BV9gP7eX.js","./assets/lng-ar-nombres-D_Zr_GZn.js","./assets/lng-ar-numerique-QZncp17i.js","./assets/lng-ar-phrases-CMwLvGdy.js","./assets/lng-ar-pluriels-2Up0t2bG.js","./assets/lng-ar-pronoms-prepositions-Bn05Gr5S.js","./assets/lng-ar-quotidien-famille-nz2HKeoo.js","./assets/lng-ar-travail-lDGqUEIp.js","./assets/lng-ar-verbes-DXuL2ses.js","./assets/lng-ar-ville-voyages-BE2kxmvg.js","./assets/lng-de-articles-genres-C9PNKE2z.js","./assets/lng-de-cas-declinaison-BMzaFUi4.js","./assets/lng-de-comparatifs-adjectifs-NdfbrsQ9.js","./assets/lng-de-connecteurs-Cqo1hn7O.js","./assets/lng-de-courrier-entretien-Ig08ngch.js","./assets/lng-de-entreprise-CutLomyV.js","./assets/lng-de-environnement-_UH5PiJM.js","./assets/lng-de-faux-amis-DpD_SWbE.js","./assets/lng-de-lecture-DTdeSBMs.js","./assets/lng-de-modaux-B1M83Rus.js","./assets/lng-de-nombres-dates-KZLvIPk8.js","./assets/lng-de-numerique-6BX9M0bs.js","./assets/lng-de-ordre-mots-BXFnVR6P.js","./assets/lng-de-prepositions-cas-BXmrDWBJ.js","./assets/lng-de-preteritum-perfekt-DT6E_WfG.js","./assets/lng-de-pronoms--LTxDH8n.js","./assets/lng-de-quotidien-medias-C_ZT0oyK.js","./assets/lng-de-travail-DK3uAuOI.js","./assets/lng-de-verbes-forts-separables-B-7Ra6n7.js","./assets/lng-de-ville-voyages-B--nteI3.js","./assets/lng-en-business-CmtitbaN.js","./assets/lng-en-comparatives-DbNurO7y.js","./assets/lng-en-connectors-C0JISb05.js","./assets/lng-en-digital-sEI_7PF2.js","./assets/lng-en-email-BnzRgrm0.js","./assets/lng-en-environment-C072BGah.js","./assets/lng-en-falsefriends-dcI1VEOD.js","./assets/lng-en-future-DBhAZOq1.js","./assets/lng-en-health-Ctd6HfVn.js","./assets/lng-en-irregular-Z0G-hqEg.js","./assets/lng-en-lecture-DjXshIX-.js","./assets/lng-en-media-lx-9dRTR.js","./assets/lng-en-modals-CK1MkHPv.js","./assets/lng-en-numbers-B2n5Njxk.js","./assets/lng-en-passive-BM_R_Nv7.js","./assets/lng-en-perfect-DuyWwIlh.js","./assets/lng-en-prepositions-BQ5tMKds.js","./assets/lng-en-present-BVcYPPHL.js","./assets/lng-en-reported-D6SpSPNH.js","./assets/lng-en-travel-ubnWWBAN.js","./assets/lng-en-work-DBMBpALi.js","./assets/lng-es-cartas-entrevista-CJSF3tF6.js","./assets/lng-es-comparativos-conectores-Bqv1oXgO.js","./assets/lng-es-falsos-amigos-D2M6KnhN.js","./assets/lng-es-futuro-condicional-8uOEANnW.js","./assets/lng-es-gustar-DSJNjQl6.js","./assets/lng-es-lecture-DPyL8arz.js","./assets/lng-es-numeros-fechas-n5iPnazc.js","./assets/lng-es-pasados-CF9NFbVt.js","./assets/lng-es-por-para-FddScrJW.js","./assets/lng-es-pronombres-3eJ2IWhe.js","./assets/lng-es-ser-estar-hay-DVS9EWOw.js","./assets/lng-es-subjuntivo-C6i11jx9.js","./assets/lng-es-verbos-irregulares-B8qk9ssV.js","./assets/lng-es-vocab-ciudad-viajes-1J7nwlH-.js","./assets/lng-es-vocab-digital-BGfleSAt.js","./assets/lng-es-vocab-empresa-BlsTPCcf.js","./assets/lng-es-vocab-familia-CQdG-KxH.js","./assets/lng-es-vocab-medio-ambiente-B9-9mfrq.js","./assets/lng-es-vocab-medios-B4DOGwN1.js","./assets/lng-es-vocab-salud-DTK13Ghx.js","./assets/lng-es-vocab-trabajo-iLMP1jht.js","./assets/lng-it-ambiente-i_2Kzqg8.js","./assets/lng-it-articoli-DHmeZzpf.js","./assets/lng-it-cibo-Ct0eImd5.js","./assets/lng-it-congiuntivo-GtVUUsJe.js","./assets/lng-it-connettori-C2snP362.js","./assets/lng-it-digitale-BrNYok-L.js","./assets/lng-it-entreprise-17g-orwk.js","./assets/lng-it-falsi-amici-BV175SjT.js","./assets/lng-it-futuro-condizionale-j95u58gD.js","./assets/lng-it-imperfetto-Da-63XKn.js","./assets/lng-it-lavoro-DB1RYdhe.js","./assets/lng-it-lecture-PVqI3Xbl.js","./assets/lng-it-numeri-date-B0W082Pn.js","./assets/lng-it-passato-D9SLY2mD.js","./assets/lng-it-presente-YFZ1iUEm.js","./assets/lng-it-pronomi-KvtADcAw.js","./assets/lng-it-quotidiano-C_NZVRLD.js","./assets/lng-it-viaggi-DNhpO616.js","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/mgmt-couts-epreuve-B5-Sc-M4.js","./assets/mgmt-decision-DDw8C2XK.js","./assets/mgmt-mutations-DEBuUvRr.js","./assets/mgmt-produire-C0IgqdSI.js","./assets/mgmt-rse-D-ot-Jiy.js","./assets/mgmt-strategie-aSV8wG28.js","./assets/mgmt-valeur-CV2eo5Oq.js","./assets/missions-CO80Iclh.js","./assets/missions-VIm0vQ_l.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-BcKvB3G3.js","./assets/public.de-DpzS7kW4.js","./assets/public.en-BQrx-LvK.js","./assets/public.es-PXoy9-2w.js","./assets/public.it-Drq_DUWS.js","./assets/purify.es-CAi2OJFm.js","./assets/rangs-DX7eoHZH.js","./assets/readingPosition-PqmZVqN5.css","./assets/readingPosition-cAac82Zp.js","./assets/retour-D2UVGtnB.js","./assets/saisie-BD2AOKyF.js","./assets/sentryClient-plUvocm_.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-BG8908no.js","./assets/studyJourney-JPNy74ih.js","./assets/suiviClasse-BS2BlAj0.js"]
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
