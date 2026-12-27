-- RévizSTMG : données protégées (photos, noms, messages du mur, duels, QCM, codes). Rejouable.
-- 1. Photo : seulement une image intégrée (le site n'en produit pas d'autre), jamais une adresse externe.
do $$ declare t text; begin
  foreach t in array array['class_member','friend_user','live_player','leaderboard','profiles'] loop
    execute format('update public.%I set photo = null where photo is not null and photo !~ %L', t, '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$');
    execute format('alter table public.%I drop constraint if exists revizstmg_photo_integree', t);
    execute format('alter table public.%I add constraint revizstmg_photo_integree check (photo is null or photo ~ %L)', t, '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$');
  end loop;
end $$;

-- 2. Rappels : adresse d'un vrai service de notification seulement.
create or replace function revizstmg_prive.service_push(p text) returns boolean language sql immutable set search_path = '' as $$
  select p ~ '^https://([a-z0-9-]+\.)*(googleapis\.com|google\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/[!-~]+$'
$$;
alter table revizstmg_prive.abonnements_push drop constraint if exists revizstmg_push_service;
alter table revizstmg_prive.abonnements_push add constraint revizstmg_push_service check (revizstmg_prive.service_push(endpoint)) not valid;

-- 3. Progression : un objet, de taille bornée.
alter table public.profiles drop constraint if exists revizstmg_progression_forme;
alter table public.profiles add constraint revizstmg_progression_forme
  check (jsonb_typeof(progress) = 'object' and pg_column_size(progress) <= 4000000) not valid;

-- 4. Questions partagées : un tableau d'objets { q texte, choices tableau de textes, answer nombre }.
create or replace function revizstmg_prive.questions_valides(p jsonb, p_max integer) returns boolean
language plpgsql immutable set search_path = '' as $$
declare e jsonb;
begin
  if jsonb_typeof(p) is distinct from 'array' then return false; end if;
  if jsonb_array_length(p) > p_max then return false; end if;
  for e in select value from jsonb_array_elements(p) loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'q') is distinct from 'string'
       or jsonb_typeof(e -> 'choices') is distinct from 'array' or jsonb_typeof(e -> 'answer') is distinct from 'number'
       or coalesce(jsonb_typeof(e -> 'explain'), 'null') not in ('string', 'null') then return false; end if;
    if exists (select 1 from jsonb_array_elements(e -> 'choices') c where jsonb_typeof(c.value) <> 'string') then return false; end if;
  end loop;
  return true;
end $$;
grant execute on function revizstmg_prive.questions_valides(jsonb, integer) to authenticated;
do $$ declare t text; begin
  foreach t in array array['class_quiz','friend_duel','live_session'] loop
    execute format('alter table public.%I drop constraint if exists revizstmg_questions_forme', t);
    execute format('alter table public.%I add constraint revizstmg_questions_forme check (revizstmg_prive.questions_valides(questions, 60)) not valid', t);
  end loop;
end $$;

-- 5. Mur : le nom vient de la fiche de membre, et deux membres d'une classe n'ont pas le même nom.
create or replace function revizstmg_prive.nom_nu(p text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(translate(lower(p), 'àâäáãéèêëíìîïóòôöõúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'), '[^[:alnum:]]', '', 'g')
$$;
create or replace function revizstmg_prive.nom_membre() returns trigger
language plpgsql security definer set search_path = '' as $$
declare de_base text; i integer := 2;
begin
  if auth.uid() is null or new.role = 'prof' then return new; end if;
  if tg_op = 'UPDATE' and new.name is not distinct from old.name then return new; end if;
  if exists (select 1 from public.teacher_class t where t.code = new.class_code
             and revizstmg_prive.nom_nu(t.owner_name) = revizstmg_prive.nom_nu(new.name)) then new.name := 'Élève'; end if;
  de_base := left(new.name, 34);
  while exists (select 1 from public.class_member m where m.class_code = new.class_code and m.device_id <> new.device_id
                and revizstmg_prive.nom_nu(m.name) = revizstmg_prive.nom_nu(new.name)) loop
    new.name := de_base || ' (' || i || ')'; i := i + 1;
  end loop;
  return new;
end $$;
drop trigger if exists revizstmg_nom_membre on public.class_member;
create trigger revizstmg_nom_membre before insert or update of name on public.class_member
  for each row execute function revizstmg_prive.nom_membre();
create or replace function revizstmg_prive.mur_nom() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and not revizstmg_prive.est_prof(new.class_code) then
    select m.name into new.name from public.class_member m where m.class_code = new.class_code and m.device_id = new.device_id;
    new.name := coalesce(new.name, 'Élève');
  end if;
  return new;
end $$;

-- 6. Le professeur répond, résout ou supprime ; il ne réécrit pas le message d'un élève et ne lève pas son anonymat.
create or replace function revizstmg_prive.fige_message_eleve() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is not null and old.device_id <> auth.uid()::text
     and (new.text, new.name, new.is_anon, new.kind, new.chapter_label)
         is distinct from (old.text, old.name, old.is_anon, old.kind, old.chapter_label) then
    raise exception 'Message : seul son auteur le modifie.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists revizstmg_fige_message_eleve on public.class_wall;
create trigger revizstmg_fige_message_eleve before update on public.class_wall
  for each row execute function revizstmg_prive.fige_message_eleve();

-- 7. Essais de codes : ami (20 échecs par heure et par compte), anciens codes parent courts (300 échecs par heure en tout).
create table if not exists revizstmg_prive.essais_autres (
  genre text not null, compte uuid references auth.users (id) on delete cascade, le timestamptz not null default now());
create index if not exists essais_autres_i on revizstmg_prive.essais_autres (genre, compte, le);
alter table revizstmg_prive.essais_autres enable row level security;
revoke all on revizstmg_prive.essais_autres from public, anon, authenticated;
create or replace function public.revizstmg_trouver_ami(p_code text)
returns table (device_id text, code text, name text, photo text, xp integer, streak integer, courses_week integer)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare moi uuid := auth.uid();
begin
  if moi is null or char_length(p_code) < 4 then return; end if;
  delete from revizstmg_prive.essais_autres e where e.le < now() - interval '1 day';
  perform revizstmg_prive.trop_d_envois((select count(*) from revizstmg_prive.essais_autres e
    where e.genre = 'ami' and e.compte = moi and e.le > now() - interval '1 hour'), 20, 'codes ami');
  return query select f.device_id, f.code, f.name, f.photo, f.xp, f.streak, f.courses_week
    from public.friend_user f where f.code = p_code limit 1;
  if not found then insert into revizstmg_prive.essais_autres (genre, compte) values ('ami', moi); end if;
end $$;
create or replace function public.revizstmg_stats_enfant(p_code text)
returns table (code text, name text, xp integer, level integer, streak integer, courses_week integer, weekly_goal integer,
  total_time integer, bac_date text, badges integer, track text, subjects jsonb, last_active timestamptz, updated_at timestamptz)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if p_code is null or char_length(p_code) < 4 then return; end if;
  if char_length(p_code) < 10 then
    perform revizstmg_prive.trop_d_envois((select count(*) from revizstmg_prive.essais_autres e
      where e.genre = 'parent' and e.le > now() - interval '1 hour'), 300, 'codes parent');
  end if;
  return query select c.code, c.name, c.xp, c.level, c.streak, c.courses_week, c.weekly_goal, c.total_time, c.bac_date,
      c.badges, c.track, c.subjects, c.last_active, c.updated_at
    from public.child_stats c where c.code = p_code order by c.updated_at desc limit 1;
  if not found and char_length(p_code) < 10 then insert into revizstmg_prive.essais_autres (genre) values ('parent'); end if;
end $$;
-- 8. Menu administrateur : seuls de vrais nombres sortent de la progression d'un élève.
create or replace function revizstmg_prive.nombre(p jsonb) returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'number' then (p #>> '{}')::numeric end
$$;
do $$ declare d text := pg_get_functiondef('public.revizstmg_admin_comptes()'::regprocedure); begin
  d := replace(d, $q$'xp', pj.j->'xp'$q$, $q$'xp', revizstmg_prive.nombre(pj.j->'xp')$q$);
  d := replace(d, $q$'serie', pj.j->'streak'->'count'$q$, $q$'serie', revizstmg_prive.nombre(pj.j->'streak'->'count')$q$);
  d := replace(d, $q$'reponses', pj.j->'totalAnswers'$q$, $q$'reponses', revizstmg_prive.nombre(pj.j->'totalAnswers')$q$);
  d := replace(d, $q$'justes', pj.j->'correctAnswers'$q$, $q$'justes', revizstmg_prive.nombre(pj.j->'correctAnswers')$q$);
  execute d;
end $$;

-- 9. Duel entre amis : terminé dès que les deux ont joué, même si l'application se coupe.
create or replace function revizstmg_prive.garde_duel_ami() returns trigger
language plpgsql security definer set search_path = '' as $$
declare moi text := auth.uid()::text;
begin
  if new.a_device is distinct from old.a_device or new.b_device is distinct from old.b_device
     or new.a_code is distinct from old.a_code or new.a_name is distinct from old.a_name or new.b_name is distinct from old.b_name
     or new.questions is distinct from old.questions or new.theme_id is distinct from old.theme_id
     or new.chapter_label is distinct from old.chapter_label or new.created_at is distinct from old.created_at then
    raise exception 'Duel : champ non modifiable.' using errcode = '42501';
  end if;
  if moi is null then return new; end if;
  if moi = old.a_device and (new.b_score is distinct from old.b_score or new.b_total is distinct from old.b_total
     or new.b_done is distinct from old.b_done) then
    raise exception 'Duel : tu ne peux pas modifier le score de ton ami.' using errcode = '42501';
  end if;
  if moi = old.b_device and (new.a_score is distinct from old.a_score or new.a_total is distinct from old.a_total
     or new.a_done is distinct from old.a_done) then
    raise exception 'Duel : tu ne peux pas modifier le score de ton ami.' using errcode = '42501';
  end if;
  if new.status is distinct from old.status then
    if not ((old.status = 'pending' and new.status = 'live' and moi = old.b_device)
         or (old.status = 'live' and new.status = 'done' and new.a_done and new.b_done)) then
      raise exception 'Duel : changement d''état non autorisé.' using errcode = '42501';
    end if;
  end if;
  -- Les deux ont joué : la base termine le duel elle-même.
  if new.status = 'live' and new.a_done and new.b_done then new.status := 'done'; end if;
  return new;
end $$;
update public.friend_duel set status = 'done' where status = 'live' and a_done and b_done;

-- 10. Suppression de compte : un QCM accepté dans la classe d'un professeur y reste, sans auteur ; les résultats des autres
-- élèves sont gardés. Une seule ligne change ; le reste de la fonction en place n'est pas touché.
do $$ declare d text := pg_get_functiondef('public.revizstmg_supprimer_compte()'::regprocedure);
  avant text := 'delete from public.class_quiz where author_id = moi;'; begin
  if position(avant in d) > 0 then
    execute replace(d, avant, $q$delete from public.class_quiz where author_id = moi and (status is distinct from 'approved'
    or class_code in (select t.code from public.teacher_class t where t.owner_id = moi));
  update public.class_quiz set author_id = null, author_name = '' where author_id = moi;$q$);
  elsif position('set author_id = null' in d) = 0 then
    raise exception 'revizstmg_supprimer_compte : texte inattendu.';
  end if;
end $$;

-- 11. Fonctions internes : appelées par les déclencheurs seulement.
do $$ declare f text; begin
  foreach f in array array['nom_membre','mur_nom','fige_message_eleve','garde_duel_ami'] loop
    execute format('revoke all on function revizstmg_prive.%I() from public, anon, authenticated', f);
  end loop;
end $$;
revoke all on function public.revizstmg_trouver_ami(text) from public, anon;
grant execute on function public.revizstmg_trouver_ami(text) to authenticated;
