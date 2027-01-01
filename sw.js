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
const VERSION = '3b54fcf6fb'
const PRECACHE = ["./assets/Accessibility-Df5tbH_1.js","./assets/Admin-B_NKejHI.js","./assets/Admin-ZL_1gHNS.css","./assets/AdminVerificateur-0BLgLEeY.js","./assets/Ambiance-JzYoBYVC.js","./assets/Avenir-Dzul4oAQ.css","./assets/Avenir-nNHQ3-Z2.js","./assets/BacBlanc-DUoOlw1y.css","./assets/BacBlanc-S-rMGPwg.js","./assets/Badges-B5QokYwl.js","./assets/Calcul-Dw9IxKbx.js","./assets/CalculGuide-BwahKx3b.js","./assets/CarteLabo-B9Rh5RdS.js","./assets/Cas-C_ivOs2B.js","./assets/Cgu-BP_ZZvU3.js","./assets/Chapter-Ce1IJ48V.css","./assets/Chapter-DO_ZPzQ_.js","./assets/ClassCodeForm-CUS-eUSG.js","./assets/Classe-D4gHPkDg.css","./assets/Classe-DxM9_HBF.js","./assets/Classer-CGKk8R-d.js","./assets/Coach-BBaMrT_a.js","./assets/Coach-DvZjU9ou.css","./assets/CoachAI-DXBzhlM5.js","./assets/Cours-C4wpgMyh.js","./assets/Course-C7h0tNnD.js","./assets/Customizer-CkiFkJ60.js","./assets/DailyChallenge-CiDFhGk8.js","./assets/DateBac-C_1ci6B2.js","./assets/DeckDownload-pMpB7yTi.js","./assets/DossierProjet-BpMpWwz5.js","./assets/Epreuve-UrZSd2Is.js","./assets/Eps-B5dAXPIg.js","./assets/Eps-d1v-YHaA.css","./assets/Erreurs-B6fvUebf.js","./assets/Escalier-CKpDyROs.js","./assets/EtudeGestion-ByohTMoc.js","./assets/ExampleStudy-DP9B71Gx.js","./assets/Excellence-CYZbtSCk.css","./assets/Excellence-CZNmnvVg.js","./assets/Exo-ByBncvBe.js","./assets/Faq-BcT3BY1Y.js","./assets/Favoris-CDUo1nmq.js","./assets/FicheExercices-DCKNxjdG.js","./assets/FicheExercices-DLWp52g7.css","./assets/Flashcards-CjvOmu6O.js","./assets/FlashcardsPage-CsqXloue.js","./assets/FormulaWorkshop-DWZsQnas.js","./assets/Friends-DzTM3Z_k.js","./assets/GameHost-bs2sqnD_.js","./assets/GrandOral-CH9QyXde.js","./assets/Guide-D9Advzpj.js","./assets/Home-BY8t1pGD.css","./assets/Home-DX6HdjOl.js","./assets/JeuMathsPage-BLqE-X6U.js","./assets/LabMaths-D02B4555.js","./assets/Labo-QtRZfJ94.js","./assets/LaboAuto-DwDkQrgU.js","./assets/LaboCouts--1vMZ8N8.js","./assets/LaboEspace-BnfWUfJ-.js","./assets/Landing-CmhQfaWV.js","./assets/Languages-CqDL3hmQ.css","./assets/Languages-DTjG60tw.js","./assets/Leaderboard-BOFe8e8M.js","./assets/Lecture-DkoTgLrS.js","./assets/LegalContents-BSkM4deq.js","./assets/MesNotes-E1mEwU0Y.js","./assets/Methodo-uZGV4TFF.js","./assets/Missions-BKG23xbt.js","./assets/Missions-DeyGwgnl.css","./assets/ModeScroll-BhVCQa4a.css","./assets/ModeScroll-DRhgmDfK.js","./assets/Offers-CIxlOmSE.js","./assets/Parcours-B_d0vMOw.js","./assets/Parcours-Bnz2l8cm.js","./assets/Parent-CFzCdphC.js","./assets/PhotoFiche-CF9bEzG7.js","./assets/PileCartes-C788FanD.css","./assets/PileCartes-wbNX6wZW.js","./assets/PlusOuMoins-Chp5TXLr.js","./assets/Privacy-SPVr8Bc6.js","./assets/Profile-DCtVOzWt.js","./assets/Programme-JFmxDnzK.js","./assets/Qcm-XW-SFuEt.js","./assets/Qcm-yCEhH9YY.js","./assets/Question-BNmzFN7B.js","./assets/Revise-BYeZZdx6.js","./assets/Revise-CKjKdkL3.css","./assets/RevisionMaths-CfCf7kQj.js","./assets/Seance-BlHVClA6.js","./assets/Seance-D6c4H5uP.js","./assets/Settings-CVvLcZLi.js","./assets/Settings-DL7FTnEW.css","./assets/Shop-Ciehm_YM.js","./assets/Shop-CpSHAtOy.css","./assets/SignalerErreur-DaDUELJQ.js","./assets/SportBac-C3XueJRQ.js","./assets/SportBac-VHH_POAb.css","./assets/SportBacReference-CJA5b-NJ.js","./assets/StatsCharts-DVXzdCvR.js","./assets/StudyJourney-CkFVrR5h.css","./assets/StudyJourney-DQJbBjyl.js","./assets/Subject-esSXFyID.js","./assets/TexteRiche-mQam3O3t.js","./assets/Theme-D8gfqsFw.js","./assets/Vacances-Cy-u6qV-.css","./assets/Vacances-DHUgETb2.js","./assets/VacancesEntry-Cr9y9iPA.js","./assets/VraiFaux-BckSUEDv.js","./assets/accueil-livre-CdHrwiB1.webp","./assets/ar-04LA8_V7.json","./assets/ar-BBiljuHG.js","./assets/ar-CddLyUov.js","./assets/auto-Y7Tt1Hlx.js","./assets/bidi-D-z5-2G7.js","./assets/common-JWMDGj7l.js","./assets/commun-fS9Y-sV5.js","./assets/contenu-droit-BLZJMsir.js","./assets/contenu-economie-j_1y1RB4.js","./assets/contenu-eps-HLBx0luc.js","./assets/contenu-gestion-finance-DrWHijRq.js","./assets/contenu-histoire-geo-DOtXeept.js","./assets/contenu-langues-Nu51eLsR.js","./assets/contenu-management-Cu-9q6LA.js","./assets/contenu-maths-BGAZgAdg.js","./assets/contenu-mercatique-arXZX8uV.js","./assets/contenu-p1-droit-CkceHQQR.js","./assets/contenu-p1-economie-CJ8L4kz1.js","./assets/contenu-p1-francais-CCmT3c3n.js","./assets/contenu-p1-histoire-geo-Bzc1a4uW.js","./assets/contenu-p1-langues-CJEZ5P46.js","./assets/contenu-p1-management-B0ni4ki8.js","./assets/contenu-p1-maths-CT2d78ub.js","./assets/contenu-p1-sgn-uN3tzHVU.js","./assets/contenu-philosophie-DONq39qH.js","./assets/contenu-rh-communication-kprCN7d9.js","./assets/contenu-sig-DZrexdMd.js","./assets/controlRequest-Drm7J-xD.js","./assets/cormorant-garamond-latin-500-italic-Y14P-dkT.woff2","./assets/cormorant-garamond-latin-wght-normal-CUoBjw-S.woff2","./assets/de-2UiZebHb.js","./assets/de-DMaJyGiR.js","./assets/de-QSVX4dg4.json","./assets/droit-contrat-1ttp-Qnt.js","./assets/droit-creations-B8UgKYE8.js","./assets/droit-entreprise-Db6IVWVP.js","./assets/droit-responsabilite-BPb1AKJ9.js","./assets/droit-travail-C9ygEKoA.js","./assets/eb-garamond-latin-500-normal-DehAIUv0.woff2","./assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2","./assets/eco-actualite-CTlUblyj.js","./assets/eco-croissance-gIG4bWaj.js","./assets/eco-emploi-CPe4eWEg.js","./assets/eco-etat-Bd9MMOy2.js","./assets/eco-monde-wj75c1Yh.js","./assets/en-BffRUUNQ.js","./assets/en-CnN0Zqwl.json","./assets/en-eMowy5eQ.js","./assets/epreuves-CJvJA4D6.js","./assets/es-By_W5phf.json","./assets/es-CLJM17bn.js","./assets/es-bGs3Aoev.js","./assets/examPdf-DFwMXQHJ.js","./assets/examenPersonnalise-CMsrPUil.js","./assets/gf-budgets-investissement-C-kpwerp.js","./assets/gf-compta-regles-DbOCGy-S.js","./assets/gf-couts-decision-CCCk_3fC.js","./assets/gf-equilibre-CEBSNIge.js","./assets/gf-facture-paie-BX5uIuL4.js","./assets/gf-financement-solvabilite-RjP9N5V3.js","./assets/gf-immos-inventaire-BIhIZ0Qf.js","./assets/gf-seuil-rentabilite-B2UJuuGo.js","./assets/gf-si-36NfDzth.js","./assets/gf-sig-caf-CcmZWeu7.js","./assets/gf-tva-DZOid9YI.js","./assets/html2canvas.esm-CBrSDip1.js","./assets/ia-CzZ-tzij.js","./assets/index-BNQJsxQF.js","./assets/index-DoH8Sem5.css","./assets/index-Kxzt4n6v.js","./assets/index.es-DPaOiC87.js","./assets/inter-latin-wght-normal-Dx4kXJAl.woff2","./assets/it-1cF4R-hb.js","./assets/it-B7i_Wa7b.js","./assets/it-CZUqASzE.json","./assets/jeuChapitres-DhX8dIpp.js","./assets/jeuModeles-CXYmk4Qx.js","./assets/labo-BBJ4HcWZ.css","./assets/lato-latin-400-normal-BEhtfm5r.woff2","./assets/lato-latin-700-normal-BUGMgin4.woff2","./assets/lng-ar-alphabet-DgEZ_SgM.js","./assets/lng-ar-articles-DnbMVTMY.js","./assets/lng-ar-connecteurs-courrier-CAfWfa1n.js","./assets/lng-ar-entreprise-fSDUGAoh.js","./assets/lng-ar-environnement-CxnlH09b.js","./assets/lng-ar-genre-accord-q2ZaC6VF.js","./assets/lng-ar-idafa-negation-CJd2TtTb.js","./assets/lng-ar-lecture-BV9gP7eX.js","./assets/lng-ar-nombres-D_Zr_GZn.js","./assets/lng-ar-numerique-QZncp17i.js","./assets/lng-ar-phrases-CMwLvGdy.js","./assets/lng-ar-pluriels-2Up0t2bG.js","./assets/lng-ar-pronoms-prepositions-DGWjAy2T.js","./assets/lng-ar-quotidien-famille-nz2HKeoo.js","./assets/lng-ar-travail-lDGqUEIp.js","./assets/lng-ar-verbes-DXuL2ses.js","./assets/lng-ar-ville-voyages-BE2kxmvg.js","./assets/lng-de-articles-genres-C9PNKE2z.js","./assets/lng-de-cas-declinaison-BMzaFUi4.js","./assets/lng-de-comparatifs-adjectifs-NdfbrsQ9.js","./assets/lng-de-connecteurs-Cqo1hn7O.js","./assets/lng-de-courrier-entretien-Ig08ngch.js","./assets/lng-de-entreprise-CutLomyV.js","./assets/lng-de-environnement-_UH5PiJM.js","./assets/lng-de-faux-amis-DpD_SWbE.js","./assets/lng-de-lecture-DTdeSBMs.js","./assets/lng-de-modaux-B1M83Rus.js","./assets/lng-de-nombres-dates-KZLvIPk8.js","./assets/lng-de-numerique-6BX9M0bs.js","./assets/lng-de-ordre-mots-a4PjTilk.js","./assets/lng-de-prepositions-cas-BXmrDWBJ.js","./assets/lng-de-preteritum-perfekt-DT6E_WfG.js","./assets/lng-de-pronoms--LTxDH8n.js","./assets/lng-de-quotidien-medias-C_ZT0oyK.js","./assets/lng-de-travail-DK3uAuOI.js","./assets/lng-de-verbes-forts-separables-B-7Ra6n7.js","./assets/lng-de-ville-voyages-B--nteI3.js","./assets/lng-en-business-CmtitbaN.js","./assets/lng-en-comparatives-DbNurO7y.js","./assets/lng-en-connectors-C0JISb05.js","./assets/lng-en-digital-sEI_7PF2.js","./assets/lng-en-email-BnzRgrm0.js","./assets/lng-en-environment-C072BGah.js","./assets/lng-en-falsefriends-dcI1VEOD.js","./assets/lng-en-future-DBhAZOq1.js","./assets/lng-en-health-Ctd6HfVn.js","./assets/lng-en-irregular-Z0G-hqEg.js","./assets/lng-en-lecture-DjXshIX-.js","./assets/lng-en-media-lx-9dRTR.js","./assets/lng-en-modals-CK1MkHPv.js","./assets/lng-en-numbers-B2n5Njxk.js","./assets/lng-en-passive-BM_R_Nv7.js","./assets/lng-en-perfect-DuyWwIlh.js","./assets/lng-en-prepositions-BQ5tMKds.js","./assets/lng-en-present-BVcYPPHL.js","./assets/lng-en-reported-D6SpSPNH.js","./assets/lng-en-travel-ubnWWBAN.js","./assets/lng-en-work-DBMBpALi.js","./assets/lng-es-cartas-entrevista-CJSF3tF6.js","./assets/lng-es-comparativos-conectores-Bqv1oXgO.js","./assets/lng-es-falsos-amigos-D2M6KnhN.js","./assets/lng-es-futuro-condicional-8uOEANnW.js","./assets/lng-es-gustar-DSJNjQl6.js","./assets/lng-es-lecture-DPyL8arz.js","./assets/lng-es-numeros-fechas-n5iPnazc.js","./assets/lng-es-pasados-CF9NFbVt.js","./assets/lng-es-por-para-FddScrJW.js","./assets/lng-es-pronombres-3eJ2IWhe.js","./assets/lng-es-ser-estar-hay-DVS9EWOw.js","./assets/lng-es-subjuntivo-C6i11jx9.js","./assets/lng-es-verbos-irregulares-B8qk9ssV.js","./assets/lng-es-vocab-ciudad-viajes-1J7nwlH-.js","./assets/lng-es-vocab-digital-BGfleSAt.js","./assets/lng-es-vocab-empresa-BlsTPCcf.js","./assets/lng-es-vocab-familia-CQdG-KxH.js","./assets/lng-es-vocab-medio-ambiente-B9-9mfrq.js","./assets/lng-es-vocab-medios-B4DOGwN1.js","./assets/lng-es-vocab-salud-DTK13Ghx.js","./assets/lng-es-vocab-trabajo-iLMP1jht.js","./assets/lng-it-ambiente-i_2Kzqg8.js","./assets/lng-it-articoli-DHmeZzpf.js","./assets/lng-it-cibo-Ct0eImd5.js","./assets/lng-it-congiuntivo-GtVUUsJe.js","./assets/lng-it-connettori-C2snP362.js","./assets/lng-it-digitale-BrNYok-L.js","./assets/lng-it-entreprise-17g-orwk.js","./assets/lng-it-falsi-amici-BV175SjT.js","./assets/lng-it-futuro-condizionale-j95u58gD.js","./assets/lng-it-imperfetto-Da-63XKn.js","./assets/lng-it-lavoro-DB1RYdhe.js","./assets/lng-it-lecture-PVqI3Xbl.js","./assets/lng-it-numeri-date-B0W082Pn.js","./assets/lng-it-passato-D9SLY2mD.js","./assets/lng-it-presente-YFZ1iUEm.js","./assets/lng-it-pronomi-KvtADcAw.js","./assets/lng-it-quotidiano-C_NZVRLD.js","./assets/lng-it-viaggi-DNhpO616.js","./assets/marcellus-latin-400-normal-86dSXJnk.woff2","./assets/mgmt-couts-epreuve-B5-Sc-M4.js","./assets/mgmt-decision-DDw8C2XK.js","./assets/mgmt-mutations-DEBuUvRr.js","./assets/mgmt-produire-C0IgqdSI.js","./assets/mgmt-rse-D-ot-Jiy.js","./assets/mgmt-strategie-aSV8wG28.js","./assets/mgmt-valeur-CV2eo5Oq.js","./assets/missions-BYoiPXH9.js","./assets/missions-CI-tggVs.js","./assets/nunito-latin-400-normal-r8SDr6Up.woff2","./assets/nunito-latin-600-normal-Br8yIETf.woff2","./assets/nunito-latin-700-normal-Dort48En.woff2","./assets/playfair-display-latin-500-normal-DIxvyhka.woff2","./assets/playfair-display-latin-600-normal-CZLGqjJe.woff2","./assets/playfair-display-latin-700-normal-CuDiGg7c.woff2","./assets/public.ar-un7A7F3P.js","./assets/public.de-a-TDAlIT.js","./assets/public.en-Chkw7HTd.js","./assets/public.es-BFChTcz7.js","./assets/public.it-CIyXZtqk.js","./assets/purify.es-CAi2OJFm.js","./assets/rangs-DX7eoHZH.js","./assets/readingPosition-PqmZVqN5.css","./assets/readingPosition-cAac82Zp.js","./assets/retour-_jB_Hrm7.js","./assets/saisie-BD2AOKyF.js","./assets/scene-etroite-TycRQLo-.webp","./assets/scene-large-B2OnvGlg.webp","./assets/scene-moyenne-D9PaZZPC.webp","./assets/sentryClient-plUvocm_.js","./assets/sessionDraft-CEsPtM-Y.js","./assets/study-HPUmG2PX.js","./assets/studyJourney-JPNy74ih.js","./assets/suiviClasse-DOiHO2z6.js","./assets/unSignal-C5tP92QD.js"]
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
