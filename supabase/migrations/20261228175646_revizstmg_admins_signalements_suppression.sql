-- RévizSTMG : liste des administrateurs hors du code, signalements, suppression du compte professeur. Rejouable.

-- 1. Administrateurs : une table privée de comptes (aucune adresse dans le code). Reprend les comptes déjà autorisés.
create table if not exists revizstmg_prive.administrateurs (
  compte uuid primary key references auth.users (id) on delete cascade,
  depuis timestamptz not null default now());
alter table revizstmg_prive.administrateurs enable row level security;
revoke all on revizstmg_prive.administrateurs from public, anon, authenticated;
insert into revizstmg_prive.administrateurs (compte)
  select u.id from auth.users u
  where u.email_confirmed_at is not null and u.email like '%@%'
    and position(quote_literal(lower(u.email)) in pg_get_functiondef('public.revizstmg_est_admin()'::regprocedure)) > 0
  on conflict do nothing;
create or replace function public.revizstmg_est_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from revizstmg_prive.administrateurs a join auth.users u on u.id = a.compte
    where a.compte = auth.uid() and u.email_confirmed_at is not null
  )
$$;
revoke all on function public.revizstmg_est_admin() from public, anon;
grant execute on function public.revizstmg_est_admin() to authenticated;

-- 2. Signalements : l'auteur est toujours le compte connecté ; les envois sans compte ont leur propre limite,
--    pour ne jamais empêcher un élève connecté d'écrire.
create or replace function revizstmg_prive.limite_signalements() returns trigger
language plpgsql security definer set search_path = '' as $$
declare moi uuid := auth.uid();
begin
  if moi is not null then
    new.auteur := moi;
    perform pg_advisory_xact_lock(hashtext('signalements:' || moi::text));
    perform revizstmg_prive.trop_d_envois((select count(*) from public.revizstmg_signalements s
      where s.auteur = moi and s.created_at > now() - interval '1 hour'), 10, 'signalements');
    perform revizstmg_prive.trop_d_envois((select count(*) from public.revizstmg_signalements s
      where s.auteur = moi and s.created_at > now() - interval '1 day'), 30, 'signalements');
  else
    perform pg_advisory_xact_lock(hashtext('signalements:sans-compte'));
    perform revizstmg_prive.trop_d_envois((select count(*) from public.revizstmg_signalements s
      where s.auteur is null and s.created_at > now() - interval '1 hour'), 30, 'signalements');
    perform revizstmg_prive.trop_d_envois((select count(*) from public.revizstmg_signalements s
      where s.auteur is null and s.created_at > now() - interval '1 day'), 100, 'signalements');
  end if;
  return new;
end $$;
revoke all on function revizstmg_prive.limite_signalements() from public;
create index if not exists revizstmg_signalements_auteur on public.revizstmg_signalements (auteur, created_at);

-- 3. Suppression du compte : les classes d'un professeur sont vidées avec lui (membres, mur, QCM, résultats, duels, classement).
--    Un QCM accepté dans la classe d'un autre professeur y reste, sans nom.
create or replace function public.revizstmg_supprimer_compte() returns void
language plpgsql security definer set search_path = '' as $$
declare
  moi uuid := auth.uid();
  moi_txt text := auth.uid()::text;
  mes_classes text[];
begin
  if moi is null then
    raise exception 'Connexion requise.' using errcode = '42501';
  end if;
  select coalesce(array_agg(t.code), '{}') into mes_classes from public.teacher_class t where t.owner_id = moi;
  -- Ses classes : tout leur contenu (résultats de QCM et joueurs du direct suivent en cascade).
  delete from public.class_quiz where class_code = any (mes_classes);
  delete from public.live_session where class_code = any (mes_classes) or host_device = moi_txt;
  delete from public.class_wall where class_code = any (mes_classes);
  delete from public.class_duel where class_code = any (mes_classes);
  delete from public.leaderboard where class_code = any (mes_classes);
  delete from public.class_member where class_code = any (mes_classes);
  delete from public.class_group where class_code = any (mes_classes);
  delete from public.class_meta where class_code = any (mes_classes);
  delete from public.class_ban where class_code = any (mes_classes);
  delete from public.teacher_class where owner_id = moi;
  -- Ce qu'il a publié ailleurs : classe, direct, classement, amis, parent.
  delete from public.class_quiz where author_id = moi and status is distinct from 'approved';
  update public.class_quiz set author_id = null, author_name = '' where author_id = moi;
  delete from public.class_member where device_id = moi_txt;
  delete from public.class_quiz_result where device_id = moi_txt;
  delete from public.class_wall where device_id = moi_txt;
  delete from public.class_duel where challenger_device = moi_txt or opponent_device = moi_txt;
  delete from public.class_ban where device_id = moi_txt;
  delete from public.live_player where device_id = moi_txt;
  delete from public.leaderboard where device_id = moi_txt;
  delete from public.friend_user where device_id = moi_txt;
  delete from public.friend_request where from_device = moi_txt or to_device = moi_txt;
  delete from public.friend_duel where a_device = moi_txt or b_device = moi_txt;
  delete from public.child_stats where device_id = moi_txt;
  -- Signalements d'erreur, abonnements aux rappels.
  delete from public.revizstmg_signalements where auteur = moi;
  delete from revizstmg_prive.abonnements_push where compte = moi;
  -- Traces de connexion gardées à part par Supabase : si une table manque ou reste fermée, la suppression continue.
  begin
    delete from auth.refresh_tokens where user_id = moi_txt;
  exception when others then null;
  end;
  begin
    delete from auth.audit_log_entries where payload ->> 'actor_id' = moi_txt;
  exception when others then null;
  end;
  -- Le compte lui-même : profil et progression, sessions et identités suivent en cascade.
  delete from public.profiles where profiles.id = moi;
  delete from auth.users where users.id = moi;
end $$;
revoke all on function public.revizstmg_supprimer_compte() from public, anon;
grant execute on function public.revizstmg_supprimer_compte() to authenticated;
