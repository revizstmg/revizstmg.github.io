// Règles de qualité d'un Labo riche, partagées par tests/labo-contenu.test.js (Labos du registre et Labo de test).
// validerLabo renvoie la liste des problèmes (vide = conforme). Voir docs/LABO.md, section « Tester ».
import { MODULES } from '../src/labo/index.js'
import { CHAPITRES_PROGRAMME } from '../src/data/chapitresProgramme/index.js'

export const MINIMUMS = { flashcards: 8, qcm: 8, vraiFaux: 8, classer: 1, cas: 1, plusMoins: 1 }
const cle = (t) => String(t).toLowerCase().replace(/\s+/g, ' ').trim()
const texte = (x, min = 1) => typeof x === 'string' && x.trim().length >= min
const entier = (n, a, b) => Number.isInteger(n) && n >= a && n < b

// Cherche un NaN, undefined ou null dans un objet de données (ex. sortie d'un générateur).
export function valeursInvalides(o, chemin = '') {
  if (o === undefined || o === null || (typeof o === 'number' && !Number.isFinite(o))) return [chemin || 'racine']
  if (Array.isArray(o)) return o.flatMap((x, i) => valeursInvalides(x, `${chemin}[${i}]`))
  if (typeof o === 'object') return Object.entries(o).flatMap(([k, x]) => valeursInvalides(x, `${chemin}.${k}`))
  return []
}

export function validerLabo(entree, donnees, { theme, generateurs = {} } = {}) {
  const pb = []
  const e = entree.id
  const sec = (s) => entier(s, 0, theme?.cours?.length ?? 0)

  // Entrée du registre
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e || '')) pb.push(`${e} : identifiant invalide (minuscules, chiffres, tirets)`)
  // Une langue sans thème de compréhension (l’allemand) n’a ni thème, ni sections, ni cours à valider.
  const sansTheme = entree.matiere === 'langues' && !entree.theme
  for (const k of ['titre', 'emoji', 'resume', 'matiere', ...(sansTheme ? [] : ['theme']), 'chapitre']) if (!texte(entree[k])) pb.push(`${e} : « ${k} » manquant`)
  if (typeof entree.donnees !== 'function' && !donnees) pb.push(`${e} : « donnees » manquant`)
  if (sansTheme) { /* rien à rattacher */ } else if (!theme) pb.push(`${e} : thème ${entree.theme} introuvable`)
  else if (theme.subjectId !== entree.matiere) pb.push(`${e} : le thème ${entree.theme} est dans la matière ${theme.subjectId}, pas ${entree.matiere}`)
  if (!sansTheme && (!Array.isArray(entree.sections) || !entree.sections.length || !entree.sections.every(sec))) pb.push(`${e} : « sections » doit lister des numéros de sections existantes du thème`)
  if (!sansTheme && new Set(entree.sections).size !== entree.sections?.length) pb.push(`${e} : section répétée`)
  const prog = CHAPITRES_PROGRAMME[entree.theme]
  if (!sansTheme && prog && !entree.sections.every((s) => prog.some((g) => g.titre === entree.chapitre && g.sections.includes(s)))) pb.push(`${e} : « chapitre » doit être le titre du chapitre du programme qui contient toutes les sections`)
  if (!sansTheme && (!Array.isArray(entree.cours) || !entree.cours.length || !entree.cours.every((c) => texte(c.libelle) && sec(c.idx)))) pb.push(`${e} : « cours » doit lister { libelle, idx } avec idx = section existante`)
  const mods = entree.modules || []
  if (!mods.length || mods.some((m) => !MODULES.includes(m)) || new Set(mods).size !== mods.length) pb.push(`${e} : « modules » invalide (${mods.join(', ')}) ; valeurs permises : ${MODULES.join(', ')}`)
  if ((mods.includes('escalier') || mods.includes('calcul')) && !generateurs[entree.generateur]) pb.push(`${e} : les modules escalier et calcul demandent un générateur existant`)
  if (entree.generateur && !generateurs[entree.generateur]) pb.push(`${e} : générateur « ${entree.generateur} » introuvable`)

  if (!donnees) return pb
  if (donnees.id !== e) pb.push(`${e} : le champ « id » du JSON doit être « ${e} »`)
  if (/[—–]/.test(JSON.stringify(donnees))) pb.push(`${e} : tiret long (— ou –) dans le contenu`)

  const ids = (liste, nom) => { const l = liste.map((x) => x.id); if (l.some((i) => !texte(i)) || new Set(l).size !== l.length) pb.push(`${e} ${nom} : identifiants manquants ou répétés`) }
  const unique = (liste, champ, nom) => { const l = liste.map((x) => cle(x[champ])); if (new Set(l).size !== l.length) pb.push(`${e} ${nom} : doublon (${champ})`) }
  const sectionOk = (x, nom) => { if (x.section !== undefined && !sec(x.section)) pb.push(`${e} ${nom} ${x.id} : section ${x.section} inexistante dans ${entree.theme}`) }
  const choixOk = (x, nom, min = 3) => {
    if (!Array.isArray(x.choix) || x.choix.length < min || x.choix.length > 5 || !x.choix.every((c) => texte(c))) return pb.push(`${e} ${nom} ${x.id} : ${min} à 5 choix non vides`)
    if (new Set(x.choix.map(cle)).size !== x.choix.length) pb.push(`${e} ${nom} ${x.id} : choix en double (deux bonnes réponses possibles)`)
    if (!entier(x.bonne, 0, x.choix.length)) pb.push(`${e} ${nom} ${x.id} : « bonne » doit être l’indice (0, 1, 2…) de la seule bonne réponse`)
    // Champs facultatifs : `retours` (une explication par choix, même ordre ; vide = explication générale) et `niveau` (1 à 4).
    if (x.retours !== undefined) {
      if (!Array.isArray(x.retours) || x.retours.length !== x.choix.length || !x.retours.every((r) => r === null || typeof r === 'string')) pb.push(`${e} ${nom} ${x.id} : « retours » doit avoir une entrée (texte, ou vide) par choix`)
      else if (x.retours.some((r, k) => k === x.bonne ? false : r && r.trim().length < 10)) pb.push(`${e} ${nom} ${x.id} : un « retours » trop court (10 caractères au moins, ou vide)`)
    }
    if (x.niveau !== undefined && !entier(x.niveau, 1, 5)) pb.push(`${e} ${nom} ${x.id} : « niveau » doit valoir 1, 2, 3 ou 4`)
  }

  // Réponses à écrire (facultatif) : jouées dans la séance mélangée, sans page à elles.
  if (donnees.saisie !== undefined) {
    const liste = Array.isArray(donnees.saisie) ? donnees.saisie : []
    if (!liste.length) pb.push(`${e} : « saisie » doit être une liste non vide`)
    ids(liste, 'saisie'); unique(liste, 'question', 'saisie')
    for (const x of liste) {
      sectionOk(x, 'saisie')
      if (!texte(x.question, 8)) pb.push(`${e} saisie ${x.id} : question vide`)
      if (!texte(x.indice, 10)) pb.push(`${e} saisie ${x.id} : indice vide ou trop court`)
      if (!texte(x.explication, 10)) pb.push(`${e} saisie ${x.id} : explication vide ou trop courte`)
      const nombre = x.reponse !== undefined
      if (nombre === (x.accepte !== undefined)) pb.push(`${e} saisie ${x.id} : « reponse » (nombre) ou « accepte » (liste de textes), l’un des deux`)
      if (nombre && (typeof x.reponse !== 'number' || !Number.isFinite(x.reponse))) pb.push(`${e} saisie ${x.id} : « reponse » doit être un nombre`)
      if (nombre && !Number.isInteger(x.reponse) && !(x.tolerance > 0)) pb.push(`${e} saisie ${x.id} : une réponse à virgule demande une « tolerance »`)
      if (!nombre && (!Array.isArray(x.accepte) || !x.accepte.length || !x.accepte.every((a) => texte(a)))) pb.push(`${e} saisie ${x.id} : « accepte » doit lister des textes non vides`)
    }
  }
  for (const [nom, liste] of [['classer', donnees.classer], ['cas', donnees.cas], ['plusMoins', donnees.plusMoins], ['saisie', donnees.saisie]]) {
    for (const x of Array.isArray(liste) ? liste : []) if (x.niveau !== undefined && !entier(x.niveau, 1, 5)) pb.push(`${e} ${nom} ${x.id} : « niveau » doit valoir 1, 2, 3 ou 4`)
  }

  for (const m of mods) {
    const liste = donnees[m]
    if (['escalier', 'calcul', 'epreuve'].includes(m)) continue
    if (!Array.isArray(liste)) { pb.push(`${e} : module ${m} déclaré sans données « ${m} »`); continue }
    if (liste.length < (MINIMUMS[m] || 1)) pb.push(`${e} ${m} : ${liste.length} élément(s), minimum ${MINIMUMS[m]}`)
    ids(liste, m)
    liste.forEach((x) => sectionOk(x, m))
    if (m === 'flashcards') { unique(liste, 'recto', m); for (const x of liste) if (!texte(x.recto) || !texte(x.verso)) pb.push(`${e} flashcard ${x.id} : recto ou verso vide`) }
    if (m === 'qcm') {
      unique(liste, 'question', m)
      for (const x of liste) {
        choixOk(x, 'QCM')
        if (!texte(x.question, 8)) pb.push(`${e} QCM ${x.id} : question vide`)
        if (!texte(x.indice, 10)) pb.push(`${e} QCM ${x.id} : indice vide ou trop court`)
        if (!texte(x.explication, 10)) pb.push(`${e} QCM ${x.id} : explication vide ou trop courte`)
      }
    }
    if (m === 'vraiFaux') {
      for (const x of liste) if (x.niveau !== undefined && !entier(x.niveau, 1, 5)) pb.push(`${e} vrai/faux ${x.id} : « niveau » doit valoir 1, 2, 3 ou 4`)
      unique(liste, 'texte', m)
      for (const x of liste) { if (typeof x.vrai !== 'boolean') pb.push(`${e} vrai/faux ${x.id} : « vrai » doit être true ou false`); if (!texte(x.texte, 8)) pb.push(`${e} vrai/faux ${x.id} : énoncé vide`); if (!texte(x.explication, 10)) pb.push(`${e} vrai/faux ${x.id} : explication vide ou trop courte`) }
      if (!liste.some((x) => x.vrai) || !liste.some((x) => !x.vrai)) pb.push(`${e} vrai/faux : il faut des énoncés vrais ET des énoncés faux`)
    }
    if (m === 'classer') {
      for (const x of liste) {
        if (!texte(x.consigne, 8)) pb.push(`${e} classer ${x.id} : consigne vide`)
        const cats = x.categories || []
        if (cats.length < 2 || cats.length > 5 || cats.some((c) => !texte(c.id) || !texte(c.libelle)) || new Set(cats.map((c) => c.id)).size !== cats.length) pb.push(`${e} classer ${x.id} : 2 à 5 catégories { id, libelle } distinctes`)
        const els = x.elements || []
        if (els.length < 4 || els.some((el) => !texte(el.id) || !texte(el.texte)) || new Set(els.map((el) => el.id)).size !== els.length) pb.push(`${e} classer ${x.id} : au moins 4 éléments { id, texte, categorie } à identifiants distincts`)
        if (new Set(els.map((el) => cle(el.texte))).size !== els.length) pb.push(`${e} classer ${x.id} : élément en double`)
        for (const el of els) if (!cats.some((c) => c.id === el.categorie)) pb.push(`${e} classer ${x.id} ${el.id} : catégorie « ${el.categorie} » inconnue`)
        for (const c of cats) if (!els.some((el) => el.categorie === c.id)) pb.push(`${e} classer ${x.id} : la catégorie « ${c.id} » ne reçoit aucun élément`)
        for (const el of els) if (el.explication !== undefined && !texte(el.explication)) pb.push(`${e} classer ${x.id} ${el.id} : explication vide`)
      }
    }
    if (m === 'cas') {
      for (const x of liste) {
        if (!texte(x.contexte, 20)) pb.push(`${e} cas ${x.id} : contexte vide ou trop court`)
        const et = x.etapes || []
        if (et.length < 2 || et.length > 5) pb.push(`${e} cas ${x.id} : de 2 à 5 étapes (${et.length})`)
        ids(et, `cas ${x.id} étapes`)
        for (const s of et) {
          choixOk(s, `cas ${x.id} étape`, 2)
          if (!texte(s.question, 8)) pb.push(`${e} cas ${x.id} ${s.id} : question vide`)
          if (!texte(s.explication, 10)) pb.push(`${e} cas ${x.id} ${s.id} : explication vide ou trop courte`)
          sectionOk(s, `cas ${x.id} étape`)
        }
      }
    }
    if (m === 'plusMoins') {
      for (const x of liste) {
        if (!texte(x.formule) || !x.formule.includes('=')) pb.push(`${e} plusMoins ${x.id} : « formule » doit contenir =`)
        for (const el of x.elements || []) if (!['+', '-', 'x'].includes(el.signe)) pb.push(`${e} plusMoins ${x.id} : signe invalide`)
      }
    }
  }
  return pb
}

// ---------- Compréhension écrite (langues) : schéma `niveaux`, voir docs/LABO.md ----------

export const LONGUEURS_LECTURE = { A2: [120, 200], B1: [200, 320], B2: [320, 450] }
export const TEXTES_PAR_NIVEAU = 6
const sansMarques = (t) => String(t ?? '').normalize('NFC').replace(/[ً-ٰٟـ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase()

// Renvoie la liste des problèmes d'un fichier de contenu data/lng-<l>-lecture.json (vide = conforme).
// `minTextes` : textes par niveau (6 par défaut). `id` : identifiant attendu (lng-<l>-lecture).
export function validerLecture(donnees, { id, minTextes = TEXTES_PAR_NIVEAU } = {}) {
  const pb = []
  const e = donnees?.id || id || 'lecture'
  if (!donnees || typeof donnees !== 'object') return [`${e} : contenu absent`]
  if (id && donnees.id !== id) pb.push(`${e} : le champ « id » du JSON doit être « ${id} »`)
  if (!['en', 'es', 'de', 'it', 'ar'].includes(donnees.langue)) pb.push(`${e} : « langue » doit valoir en, es, de, it ou ar`)
  if (id && id.startsWith('lng-') && donnees.langue && id !== `lng-${donnees.langue}-lecture`) pb.push(`${e} : l’identifiant doit être lng-${donnees.langue}-lecture`)
  if (donnees.dir !== (donnees.langue === 'ar' ? 'rtl' : 'ltr')) pb.push(`${e} : « dir » doit valoir ${donnees.langue === 'ar' ? 'rtl' : 'ltr'}`)
  if (/[—–]/.test(JSON.stringify(donnees))) pb.push(`${e} : tiret long (— ou –) dans le contenu`)
  const niv = donnees.niveaux
  if (!niv || typeof niv !== 'object' || JSON.stringify(Object.keys(niv).sort()) !== JSON.stringify(['A2', 'B1', 'B2'])) { pb.push(`${e} : « niveaux » doit avoir exactement A2, B1 et B2`); return pb }
  const idsTextes = new Set()
  for (const n of ['A2', 'B1', 'B2']) {
    const liste = niv[n]
    if (!Array.isArray(liste) || liste.length < minTextes) { pb.push(`${e} ${n} : ${Array.isArray(liste) ? liste.length : 0} texte(s), minimum ${minTextes}`); if (!Array.isArray(liste)) continue }
    for (const t of liste) {
      const tid = `${e} ${n} ${t?.id ?? '?'}`
      if (!texte(t?.id) || idsTextes.has(t.id)) pb.push(`${tid} : identifiant de texte manquant ou répété`)
      idsTextes.add(t?.id)
      if (!texte(t?.titre)) pb.push(`${tid} : titre manquant`)
      if (!texte(t?.axe)) pb.push(`${tid} : axe culturel manquant`)
      const paras = t?.texte
      if (!Array.isArray(paras) || !paras.length || !paras.every((p) => texte(p))) { pb.push(`${tid} : « texte » doit être un tableau de paragraphes non vides`); continue }
      const mots = paras.join(' ').split(/\s+/).filter(Boolean).length
      const [min, max] = LONGUEURS_LECTURE[n]
      if (mots < min || mots > max) pb.push(`${tid} : ${mots} mots, attendu de ${min} à ${max}`)
      const plat = sansMarques(paras.join(' '))
      // Glossaire : 3 à 6 mots (facultatif en B2).
      const g = t.glossaire
      if (g === undefined && n !== 'B2') pb.push(`${tid} : glossaire manquant (3 à 6 mots)`)
      if (g !== undefined) {
        if (!Array.isArray(g) || g.length > 6 || (g.length < 3 && n !== 'B2') || g.some((x) => !texte(x?.mot) || !texte(x?.sens))) pb.push(`${tid} : glossaire invalide (3 à 6 entrées { mot, sens })`)
        else if (new Set(g.map((x) => cle(x.mot))).size !== g.length) pb.push(`${tid} : glossaire, mot en double`)
      }
      const qs = t.questions
      if (!Array.isArray(qs) || qs.length < 6 || qs.length > 8) { pb.push(`${tid} : ${Array.isArray(qs) ? qs.length : 0} question(s), attendu de 6 à 8`); continue }
      qs.forEach((q, i) => {
        const qid = `${tid} Q${i + 1}`
        const choix = () => {
          if (!Array.isArray(q.choix) || q.choix.length < 3 || q.choix.length > 5 || !q.choix.every((c) => texte(c))) return pb.push(`${qid} : 3 à 5 choix non vides`)
          if (new Set(q.choix.map(cle)).size !== q.choix.length) pb.push(`${qid} : choix en double`)
          if (!entier(q.bonne, 0, q.choix.length)) pb.push(`${qid} : « bonne » doit être l’indice de la seule bonne réponse`)
          if (q.retours !== undefined && (!Array.isArray(q.retours) || q.retours.length !== q.choix.length || !q.retours.every((r) => r === null || typeof r === 'string'))) pb.push(`${qid} : « retours » doit avoir une entrée par choix`)
        }
        if (q?.niveau !== undefined && !entier(q.niveau, 1, 4)) pb.push(`${qid} : « niveau » doit valoir 1, 2 ou 3`)
        if (q?.passage !== undefined && !plat.includes(sansMarques(q.passage))) pb.push(`${qid} : « passage » absent du texte`)
        switch (q?.type) {
          case 'qcm': case 'inference':
            if (!texte(q.q, 4)) pb.push(`${qid} : question vide`)
            choix()
            if (!texte(q.explication, 10)) pb.push(`${qid} : explication vide ou trop courte`)
            break
          case 'vocab':
            if (!texte(q.mot) || !texte(q.q, 4)) pb.push(`${qid} : « mot » ou question vide`)
            else if (!plat.includes(sansMarques(q.mot))) pb.push(`${qid} : le mot « ${q.mot} » n’est pas dans le texte`)
            choix()
            if (!texte(q.explication, 10)) pb.push(`${qid} : explication vide ou trop courte`)
            break
          case 'vf':
            if (!texte(q.affirmation, 4)) pb.push(`${qid} : affirmation vide`)
            if (typeof q.vrai !== 'boolean') pb.push(`${qid} : « vrai » doit être true ou false`)
            if (!texte(q.justification, 8)) pb.push(`${qid} : justification vide ou trop courte`)
            else if (!paras.some((p) => p.includes(q.justification.trim())) && !plat.includes(sansMarques(q.justification))) pb.push(`${qid} : la justification n’est pas copiée mot pour mot dans le texte`)
            if (!texte(q.explication, 10)) pb.push(`${qid} : explication vide ou trop courte`)
            break
          case 'ordre':
            if (!texte(q.q, 4)) pb.push(`${qid} : consigne vide`)
            if (!Array.isArray(q.elements) || q.elements.length < 3 || q.elements.length > 6 || !q.elements.every((x) => texte(x)) || new Set(q.elements.map(cle)).size !== q.elements.length) pb.push(`${qid} : « elements » doit lister de 3 à 6 éléments distincts, dans l’ordre juste`)
            break
          default:
            pb.push(`${qid} : type « ${q?.type} » inconnu (qcm, vf, vocab, inference, ordre)`)
        }
      })
    }
  }
  return pb
}
