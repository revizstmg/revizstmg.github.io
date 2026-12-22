-- Mur de classe : le vrai nom de l'auteur d'un message ANONYME n'est plus lisible par les élèves.
-- Avant : revizstmg_mur masquait device_id mais renvoyait name ; la colonne name restait aussi lisible en direct,
-- donc le prénom et le nom passaient dans la réponse réseau malgré l'affichage « Anonyme ».
-- Après : name est NULL pour un message anonyme, sauf pour son auteur et pour le professeur de la classe ;
-- la lecture directe de la colonne name est fermée (comme device_id).
-- À APPLIQUER seulement avec l'accord explicite du propriétaire du projet, APRÈS la mise en ligne de l'application
-- qui ne relit plus name dans le retour de postWall.

create or replace function public.revizstmg_mur(p_code text)
returns table (id uuid, class_code text, device_id text, name text, kind text, text text,
  chapter_label text, answer text, answered_by text, reactions jsonb, is_anon boolean,
  resolved boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select w.id, w.class_code,
         case when w.is_anon and w.device_id <> coalesce(auth.uid()::text, '')
                   and not revizstmg_prive.est_prof(w.class_code) then null else w.device_id end,
         case when w.is_anon and w.device_id <> coalesce(auth.uid()::text, '')
                   and not revizstmg_prive.est_prof(w.class_code) then null else w.name end,
         w.kind, w.text, w.chapter_label, w.answer, w.answered_by, w.reactions,
         w.is_anon, w.resolved, w.created_at
  from public.class_wall w
  where w.class_code = p_code and revizstmg_prive.est_membre(p_code)
  order by w.created_at desc limit 100
$$;
revoke all on function public.revizstmg_mur(text) from public, anon;
grant execute on function public.revizstmg_mur(text) to authenticated;

-- Lecture directe : name n'est plus accordé (le reste des colonnes inchangé).
revoke select on public.class_wall from authenticated;
grant select (id, class_code, kind, text, chapter_label, answer, answered_by, reactions,
  is_anon, resolved, created_at) on public.class_wall to authenticated;
