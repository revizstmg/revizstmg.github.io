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
const VERSION = '070cce71c2'
const PRECACHE = ["./assets/Accessibility-BvWObXpU.js","./assets/Admin-D2Cs2CCr.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-DkZky3qS.js","./assets/Ambiance-Baqevs_m.js","./assets/Avenir-BiKa0lxz.js","./assets/Avenir-Dzul4oAQ.css","./assets/BacBlanc-Cj-cY-C9.js","./assets/BacBlanc-DUoOlw1y.css","./assets/Badges-ChwYSsLK.js","./assets/Calcul-BRQMP3VK.js","./assets/CalculGuide-CfLGQVfM.js","./assets/CarteLabo-C18YBuel.js","./assets/Cas-DSzi3fSl.js","./assets/Cgu-3Ug3nb0J.js","./assets/Chapter-Ce1IJ48V.css","./assets/Chapter-HTAqAxNH.js","./assets/ClassCodeForm-DdMa2AM3.js","./assets/Classe-CA4JukJj.js","./assets/Classe-D4gHPkDg.css","./assets/Classer-Cei2DUEV.js","./assets/Coach-Df1hUdrA.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-CkeU24iI.js","./assets/Cours-CWlolC5W.js","./assets/Course-BTilbaPA.js","./assets/Customizer-B70IVFyI.js","./assets/DailyChallenge-CrpPXJJc.js","./assets/DateBac-CLBkv0Vf.js","./assets/DeckDownload-GbqR8B1Q.js","./assets/DossierProjet-Dto5j4p3.js","./assets/Epreuve-BenHNtiH.js","./assets/Eps-Bg8msfWk.js","./assets/Eps-d1v-YHaA.css","./assets/Erreurs-Bkgk1GOQ.js","./assets/Escalier-B7yHsjBY.js","./assets/EtudeGestion-CYFDCaaT.js","./assets/ExampleStudy-DyAPffBp.js","./assets/Excellence-CYZbtSCk.css","./assets/Excellence-Cr8hTPDF.js","./assets/Exo-D2uBXmpH.js","./assets/Faq-CVk7feme.js","./assets/Favoris-xPtgwh6H.js","./assets/FicheExercices-CyDBjRAO.js","./assets/FicheExercices-DLWp52g7.css","./assets/Flashcards-Cgk6XTp6.js","./assets/FlashcardsPage-PzgO1IGa.js","./assets/FormulaWorkshop-BM1kZu7q.js","./assets/Friends-C5Dbql3V.js","./assets/GameHost-CJPTqFR7.js","./assets/GrandOral-p5L8oZnH.js","./assets/Guide-BCHB-Uv3.js","./assets/Home-BY8t1pGD.css","./assets/Home-_ADse6bt.js","./assets/JeuMathsPage-CnCCapu_.js","./assets/LabMaths-CouCfXFP.js","./assets/Labo-CLVQCMpk.js","./assets/LaboAuto-DJ0pKBdH.js","./assets/LaboCouts-D8VVtlNq.js","./assets/LaboEspace-yWx8pTq8.js","./assets/Landing-Zgk5pcCU.js","./assets/Languages-CqDL3hmQ.css","./assets/Languages-Dh0gyIR7.js","./assets/Leaderboard-DvSlacPs.js","./assets/Lecture-UTJh4vkN.js","./assets/LegalContents-DQq9oe3o.js","./assets/MesNotes-GCJr5Mb3.js","./assets/Methodo-DTLruLIi.js","./assets/Missions-DeyGwgnl.css","./assets/Missions-Djj6388-.js","./assets/ModeScroll-Cyv24bny.js","./assets/ModeScroll-DO_suBrW.css","./assets/Offers-CxRch5ts.js","./assets/Parcours-C3DVrx6_.js","./assets/Parcours-Drw-HmaE.js","./assets/Parent-Bf4185K0.js","./assets/PhotoFiche-Dv6chxzj.js","./assets/PileCartes-C788FanD.css","./assets/PileCartes-CEBZfHQ8.js","./assets/PlusOuMoins-B6eNBv3U.js","./assets/Privacy-B_F5tt5p.js","./assets/Profile-v1qEx_Ha.js","./assets/Programme-C1riJdIr.js","./assets/Qcm-B4GOLFJu.js","./assets/Qcm-D12WLLwO.js","./assets/Question--tX83iaK.js","./assets/Revise-BtmDNbKp.js","./assets/Revise-CKjKdkL3.css","./assets/RevisionMaths-CWr1EeUg.js","./assets/Seance-DAIXXfIU.js","./assets/Seance-b_PZuSi7.js","./assets/Settings-DL7FTnEW.css","./assets/Settings-f14F_QCk.js","./assets/Shop-BE3uB00q.js","./assets/Shop-CpSHAtOy.css","./assets/SignalerErreur-7JDUngzG.js","./assets/SportBac-PUrVHYYh.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-BgjpTVNe.js","./assets/StatsCharts-edgOMZdG.js","./assets/StudyJourney-CkFVrR5h.css","./assets/StudyJourney-DgBdW8Eb.js","./assets/Subject-DO8ZsgyT.js","./assets/TexteRiche-PYH2ysj5.js","./assets/Theme-DUfJKvtA.js","./assets/Vacances-Cy-u6qV-.css","./assets/Vacances-D9CQP1I3.js","./assets/VacancesEntry-sV0iTzOZ.js","./assets/VraiFaux-CnoX4oZD.js","./assets/accueil-livre-CdHrwiB1.webp","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-CddLyUov.js","./assets/auto-Cnahfadk.js","./assets/bidi-JZnoJCAq.js","./assets/common-BkilKlGf.js","./assets/commun-Cf1kKgV8.js","./assets/contenu-droit-BLZJMsir.js","./assets/contenu-economie-j_1y1RB4.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-DrWHijRq.js","./assets/contenu-histoire-geo-DOtXeept.js","./assets/contenu-langues-Nu51eLsR.js","./assets/contenu-management-Cu-9q6LA.js","./assets/contenu-maths-BGAZgAdg.js","./assets/contenu-mercatique-arXZX8uV.js","./assets/contenu-p1-droit-CkceHQQR.js","./assets/contenu-p1-economie-CJ8L4kz1.js","./assets/contenu-p1-francais-CCmT3c3n.js","./assets/contenu-p1-histoire-geo-Bzc1a4uW.js","./assets/contenu-p1-langues-CJEZ5P46.js","./assets/contenu-p1-management-B0ni4ki8.js","./assets/contenu-p1-maths-CT2d78ub.js","./assets/contenu-p1-sgn-uN3tzHVU.js","./assets/contenu-philosophie-DONq39qH.js","./assets/contenu-rh-communication-kprCN7d9.js","./assets/contenu-sig-DZrexdMd.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-2UiZebHb.js","./assets/de-DMaJyGiR.js","./assets/de-QSVX4dg4.json","./assets/droit-contrat-1ttp-Qnt.js","./assets/droit-creations-B8UgKYE8.js","./assets/droit-entreprise-Db6IVWVP.js","./assets/droit-responsabilite-BPb1AKJ9.js","./assets/droit-travail-C9ygEKoA.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/eco-actualite-CTlUblyj.js","./assets/eco-croissance-gIG4bWaj.js","./assets/eco-emploi-CPe4eWEg.js","./assets/eco-etat-Bd9MMOy2.js","./assets/eco-monde-wj75c1Yh.js","./assets/en-BffRUUNQ.js","./assets/en-CnN0Zqwl.json","./assets/en-eMowy5eQ.js","./assets/epreuves-CO2EFFt9.js","./assets/es-By_W5phf.json","./assets/es-CLJM17bn.js","./assets/es-bGs3Aoev.js","./assets/examPdf-CZ-4lYlK.js","./assets/examenPersonnalise-CA7KC-zr.js","./assets/gf-budgets-investissement-C-kpwerp.js","./assets/gf-compta-regles-DbOCGy-S.js","./assets/gf-couts-decision-CCCk_3fC.js","./assets/gf-equilibre-CEBSNIge.js","./assets/gf-facture-paie-BX5uIuL4.js","./assets/gf-financement-solvabilite-RjP9N5V3.js","./assets/gf-immos-inventaire-BIhIZ0Qf.js","./assets/gf-seuil-rentabilite-B2UJuuGo.js","./assets/gf-si-36NfDzth.js","./assets/gf-sig-caf-CcmZWeu7.js","./assets/gf-tva-DZOid9YI.js","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-B245MIOu.js","./assets/index-CKL1F3Uo.js","./assets/index-CoNtqGrR.css","./assets/index-Kxzt4n6v.js","./assets/index.es-B1fd_h28.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-1cF4R-hb.js","./assets/it-B7i_Wa7b.js","./assets/it-CZUqASzE.json","./assets/jeuChapitres-DhX8dIpp.js","./assets/jeuModeles-rq4YFIKh.js","./assets/labo-BBJ4HcWZ.css","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/lng-ar-alphabet-DgEZ_SgM.js","./assets/lng-ar-articles-DnbMVTMY.js","./assets/lng-ar-connecteurs-courrier-CAfWfa1n.js","./assets/lng-ar-entreprise-fSDUGAoh.js","./assets/lng-ar-environnement-CxnlH09b.js","./assets/lng-ar-genre-accord-q2ZaC6VF.js","./assets/lng-ar-idafa-negation-CJd2TtTb.js","./assets/lng-ar-lecture-BV9gP7eX.js","./assets/lng-ar-nombres-D_Zr_GZn.js","./assets/lng-ar-numerique-QZncp17i.js","./assets/lng-ar-phrases-CMwLvGdy.js","./assets/lng-ar-pluriels-2Up0t2bG.js","./assets/lng-ar-pronoms-prepositions-DGWjAy2T.js","./assets/lng-ar-quotidien-famille-nz2HKeoo.js","./assets/lng-ar-travail-lDGqUEIp.js","./assets/lng-ar-verbes-DXuL2ses.js","./assets/lng-ar-ville-voyages-BE2kxmvg.js","./assets/lng-de-articles-genres-C9PNKE2z.js","./assets/lng-de-cas-declinaison-BMzaFUi4.js","./assets/lng-de-comparatifs-adjectifs-NdfbrsQ9.js","./assets/lng-de-connecteurs-Cqo1hn7O.js","./assets/lng-de-courrier-entretien-Ig08ngch.js","./assets/lng-de-entreprise-CutLomyV.js","./assets/lng-de-environnement-_UH5PiJM.js","./assets/lng-de-faux-amis-DpD_SWbE.js","./assets/lng-de-lecture-DTdeSBMs.js","./assets/lng-de-modaux-B1M83Rus.js","./assets/lng-de-nombres-dates-KZLvIPk8.js","./assets/lng-de-numerique-6BX9M0bs.js","./assets/lng-de-ordre-mots-a4PjTilk.js","./assets/lng-de-prepositions-cas-BXmrDWBJ.js","./assets/lng-de-preteritum-perfekt-DT6E_WfG.js","./assets/lng-de-pronoms--LTxDH8n.js","./assets/lng-de-quotidien-medias-C_ZT0oyK.js","./assets/lng-de-travail-DK3uAuOI.js","./assets/lng-de-verbes-forts-separables-B-7Ra6n7.js","./assets/lng-de-ville-voyages-B--nteI3.js","./assets/lng-en-business-CmtitbaN.js","./assets/lng-en-comparatives-DbNurO7y.js","./assets/lng-en-connectors-C0JISb05.js","./assets/lng-en-digital-sEI_7PF2.js","./assets/lng-en-email-BnzRgrm0.js","./assets/lng-en-environment-C072BGah.js","./assets/lng-en-falsefriends-dcI1VEOD.js","./assets/lng-en-future-DBhAZOq1.js","./assets/lng-en-health-Ctd6HfVn.js","./assets/lng-en-irregular-Z0G-hqEg.js","./assets/lng-en-lecture-DjXshIX-.js","./assets/lng-en-media-lx-9dRTR.js","./assets/lng-en-modals-CK1MkHPv.js","./assets/lng-en-numbers-B2n5Njxk.js","./assets/lng-en-passive-BM_R_Nv7.js","./assets/lng-en-perfect-DuyWwIlh.js","./assets/lng-en-prepositions-BQ5tMKds.js","./assets/lng-en-present-BVcYPPHL.js","./assets/lng-en-reported-D6SpSPNH.js","./assets/lng-en-travel-ubnWWBAN.js","./assets/lng-en-work-DBMBpALi.js","./assets/lng-es-cartas-entrevista-CJSF3tF6.js","./assets/lng-es-comparativos-conectores-Bqv1oXgO.js","./assets/lng-es-falsos-amigos-D2M6KnhN.js","./assets/lng-es-futuro-condicional-8uOEANnW.js","./assets/lng-es-gustar-DSJNjQl6.js","./assets/lng-es-lecture-DPyL8arz.js","./assets/lng-es-numeros-fechas-n5iPnazc.js","./assets/lng-es-pasados-CF9NFbVt.js","./assets/lng-es-por-para-FddScrJW.js","./assets/lng-es-pronombres-3eJ2IWhe.js","./assets/lng-es-ser-estar-hay-DVS9EWOw.js","./assets/lng-es-subjuntivo-C6i11jx9.js","./assets/lng-es-verbos-irregulares-B8qk9ssV.js","./assets/lng-es-vocab-ciudad-viajes-1J7nwlH-.js","./assets/lng-es-vocab-digital-BGfleSAt.js","./assets/lng-es-vocab-empresa-BlsTPCcf.js","./assets/lng-es-vocab-familia-CQdG-KxH.js","./assets/lng-es-vocab-medio-ambiente-B9-9mfrq.js","./assets/lng-es-vocab-medios-B4DOGwN1.js","./assets/lng-es-vocab-salud-DTK13Ghx.js","./assets/lng-es-vocab-trabajo-iLMP1jht.js","./assets/lng-it-ambiente-i_2Kzqg8.js","./assets/lng-it-articoli-DHmeZzpf.js","./assets/lng-it-cibo-Ct0eImd5.js","./assets/lng-it-congiuntivo-GtVUUsJe.js","./assets/lng-it-connettori-C2snP362.js","./assets/lng-it-digitale-BrNYok-L.js","./assets/lng-it-entreprise-17g-orwk.js","./assets/lng-it-falsi-amici-BV175SjT.js","./assets/lng-it-futuro-condizionale-j95u58gD.js","./assets/lng-it-imperfetto-Da-63XKn.js","./assets/lng-it-lavoro-DB1RYdhe.js","./assets/lng-it-lecture-PVqI3Xbl.js","./assets/lng-it-numeri-date-B0W082Pn.js","./assets/lng-it-passato-D9SLY2mD.js","./assets/lng-it-presente-YFZ1iUEm.js","./assets/lng-it-pronomi-KvtADcAw.js","./assets/lng-it-quotidiano-C_NZVRLD.js","./assets/lng-it-viaggi-DNhpO616.js","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/mgmt-couts-epreuve-B5-Sc-M4.js","./assets/mgmt-decision-DDw8C2XK.js","./assets/mgmt-mutations-DEBuUvRr.js","./assets/mgmt-produire-C0IgqdSI.js","./assets/mgmt-rse-D-ot-Jiy.js","./assets/mgmt-strategie-aSV8wG28.js","./assets/mgmt-valeur-CV2eo5Oq.js","./assets/missions-BHYCD5p_.js","./assets/missions-DZhp5kI_.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-Cl_ZoFQp.js","./assets/public.de-BgDYeeLL.js","./assets/public.en-BeDgddAt.js","./assets/public.es-DQLP7pBt.js","./assets/public.it-Zu5ZVT5Y.js","./assets/purify.es-CAi2OJFm.js","./assets/rangs-DX7eoHZH.js","./assets/readingPosition-PqmZVqN5.css","./assets/readingPosition-cAac82Zp.js","./assets/retour-ui485nnV.js","./assets/saisie-BD2AOKyF.js","./assets/scene-etroite-TycRQLo-.webp","./assets/scene-large-B2OnvGlg.webp","./assets/scene-moyenne-D9PaZZPC.webp","./assets/sentryClient-plUvocm_.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-ChM2k8fh.js","./assets/studyJourney-JPNy74ih.js","./assets/suiviClasse-BvEoVusB.js","./assets/unSignal-C5tP92QD.js"]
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
