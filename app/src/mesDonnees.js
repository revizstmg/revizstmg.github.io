// Droit à la portabilité : ce que le compte a laissé dans les espaces partagés (classe, amis, parent, Scroll).
// Chaque lecture passe par les règles d'accès de la base, et ne demande que les lignes de l'élève.
import { enc, getJSON, rest, rpc } from './reseau.js'

const LECTURES = {
  reactions_scroll: (c) => `revizstmg_reactions?select=carte,genre,le&compte=eq.${c}`,
  cartes_envoyees: (c) => `revizstmg_partages?select=carte,le&de=eq.${c}`,
  cartes_recues: (c) => `revizstmg_partages?select=carte,lu,le&a=eq.${c}`,
  fiche_ami: (c) => `friend_user?select=code,name,xp,streak,courses_week,week,updated_at&device_id=eq.${c}`,
  demandes_ami: (c) => `friend_request?select=from_name,to_name,status,created_at&or=(from_device.eq.${c},to_device.eq.${c})`,
  duels_amis: (c) => `friend_duel?select=a_name,b_name,chapter_label,a_score,a_total,b_score,b_total,status,created_at&or=(a_device.eq.${c},b_device.eq.${c})`,
  classement: (c) => `leaderboard?select=class_code,week,name,courses,updated_at&device_id=eq.${c}`,
  classes_suivies: (c) => `class_member?select=class_code,name,role,xp,streak,courses_week,week,active_day,subjects,updated_at&device_id=eq.${c}`,
  classes_creees: (c) => `teacher_class?select=code,label,subject,created_at&owner_id=eq.${c}`,
  qcm_de_classe: (c) => `class_quiz?select=class_code,title,questions,status,created_at&or=(author_id.eq.${c},proposed_by.eq.${c})`,
  resultats_de_classe: (c) => `class_quiz_result?select=quiz_id,score,total,updated_at&device_id=eq.${c}`,
  duels_de_classe: (c) => `class_duel?select=class_code,quiz_title,challenger_name,challenger_score,challenger_total,opponent_name,opponent_score,opponent_total,status,created_at&or=(challenger_device.eq.${c},opponent_device.eq.${c})`,
  suivi_parent: (c) => `child_stats?select=code,name,xp,level,streak,courses_week,weekly_goal,total_time,bac_date,badges,track,subjects,last_active,updated_at&device_id=eq.${c}`,
}

// Rend { espaces, indisponibles } : une lecture refusée ou coupée est nommée au lieu d'être tue.
export async function mesEspacesPartages(compte) {
  const espaces = {}, indisponibles = []
  await Promise.all(Object.entries(LECTURES).map(async ([nom, chemin]) => {
    try { espaces[nom] = await getJSON(rest(chemin(enc(compte)))) } catch { indisponibles.push(nom) }
  }))
  // Le mur cache ses auteurs : la base rend elle-même les messages de ce compte.
  try { espaces.messages_de_classe = await rpc('revizstmg_mes_messages', {}) } catch { indisponibles.push('messages_de_classe') }
  return { espaces, indisponibles }
}
