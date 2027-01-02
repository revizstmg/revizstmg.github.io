-- 1. Mur de classe, au-delà des 100 derniers messages : mêmes règles que revizstmg_mur (auteur montré, sauf anonymat).
--    Avant, la lecture directe de la table cachait l'auteur : tout devenait « Élève », et on ne pouvait pas supprimer ses propres messages.
create or replace function public.revizstmg_mur_avant(p_code text, p_avant timestamptz)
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
  where w.class_code = p_code and w.created_at < p_avant and revizstmg_prive.est_membre(p_code)
  order by w.created_at desc limit 100
$$;
revoke all on function public.revizstmg_mur_avant(text, timestamptz) from public, anon;
grant execute on function public.revizstmg_mur_avant(text, timestamptz) to authenticated;

-- 2. « Télécharger mes données » : les messages de classe écrits par le compte connecté, et eux seuls.
create or replace function public.revizstmg_mes_messages()
returns table (class_code text, kind text, text text, chapter_label text, answer text, is_anon boolean, resolved boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select w.class_code, w.kind, w.text, w.chapter_label, w.answer, w.is_anon, w.resolved, w.created_at
  from public.class_wall w
  where auth.uid() is not null and w.device_id = auth.uid()::text
  order by w.created_at desc limit 5000
$$;
revoke all on function public.revizstmg_mes_messages() from public, anon;
grant execute on function public.revizstmg_mes_messages() to authenticated;

-- 3. Codes parent : les anciens codes courts ne sont plus acceptés (aucun n'existait le 2 janvier 2027).
--    Leur limite commune à tous permettait à n'importe qui de bloquer les parents ; un code de 10 caractères ne se devine pas.
create or replace function public.revizstmg_stats_enfant(p_code text)
returns table (code text, name text, xp integer, level integer, streak integer, courses_week integer, weekly_goal integer,
  total_time integer, bac_date text, badges integer, track text, subjects jsonb, last_active timestamptz, updated_at timestamptz)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if p_code is null or char_length(p_code) < 10 then return; end if;
  return query select c.code, c.name, c.xp, c.level, c.streak, c.courses_week, c.weekly_goal, c.total_time, c.bac_date,
      c.badges, c.track, c.subjects, c.last_active, c.updated_at
    from public.child_stats c where c.code = p_code order by c.updated_at desc limit 1;
end $$;
