-- RévizSTMG : protections de la classe, des amis et du mur.
-- Tables RévizSTMG uniquement (aucune table NAH). Rejouable sans risque.
-- Seules suppressions : le classement et l'adhésion d'élèves déjà exclus par leur professeur.

-- === 1. Classe : appartenance, exclusion, classement ===
create or replace function revizstmg_prive.garde_membre() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.class_code is distinct from old.class_code or new.device_id is distinct from old.device_id then
    raise exception 'Membre : classe et compte non modifiables.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists revizstmg_garde_membre on public.class_member;
create trigger revizstmg_garde_membre before update on public.class_member
  for each row execute function revizstmg_prive.garde_membre();

-- ---------------------------------------------------------------------------
-- 4. Exclusion, départ et classement
-- ---------------------------------------------------------------------------
create or replace function revizstmg_prive.retirer_classement() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'class_ban' then
    delete from public.leaderboard where class_code = new.class_code and device_id = new.device_id;
    return new;
  end if;
  delete from public.leaderboard where class_code = old.class_code and device_id = old.device_id;
  return old;
end $$;
drop trigger if exists revizstmg_retirer_classement on public.class_ban;
create trigger revizstmg_retirer_classement after insert on public.class_ban
  for each row execute function revizstmg_prive.retirer_classement();
drop trigger if exists revizstmg_retirer_classement on public.class_member;
create trigger revizstmg_retirer_classement after delete on public.class_member
  for each row execute function revizstmg_prive.retirer_classement();

-- Élèves déjà exclus : leur ligne de classement dans la classe disparaît aussi.
delete from public.leaderboard l using public.class_ban b
  where l.class_code = b.class_code and l.device_id = b.device_id;
-- … et leur adhésion restante (sinon la mise à jour de leurs chiffres échouerait dans toutes leurs classes).
delete from public.class_member m using public.class_ban b
  where m.class_code = b.class_code and m.device_id = b.device_id;


drop policy if exists cm_modifier on public.class_member;
create policy cm_modifier on public.class_member for update to authenticated
  using (device_id = (select auth.uid())::text or revizstmg_prive.est_prof(class_code))
  with check ((device_id = (select auth.uid())::text or revizstmg_prive.est_prof(class_code))
    and (role <> 'prof' or revizstmg_prive.est_prof(class_code))
    and (revizstmg_prive.est_prof(class_code) or not revizstmg_prive.est_exclu(class_code)));
drop policy if exists lb_lire on public.leaderboard;
create policy lb_lire on public.leaderboard for select to authenticated
  using (device_id = (select auth.uid())::text or revizstmg_prive.est_membre(class_code));

-- Exclure retire l'élève de la classe dans la même opération.
create or replace function revizstmg_prive.retirer_exclu() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.class_member where class_code = new.class_code and device_id = new.device_id;
  return new;
end $$;
drop trigger if exists revizstmg_retirer_exclu on public.class_ban;
create trigger revizstmg_retirer_exclu after insert on public.class_ban
  for each row execute function revizstmg_prive.retirer_exclu();

-- === 2. Codes de classe : recherche limitée, inscription seulement après une recherche réussie ===
create table if not exists revizstmg_prive.essais_code (
  compte uuid not null references auth.users (id) on delete cascade,
  code text not null, trouve boolean not null, le timestamptz not null default now());
create index if not exists essais_code_compte on revizstmg_prive.essais_code (compte, le);
alter table revizstmg_prive.essais_code enable row level security;
revoke all on revizstmg_prive.essais_code from public, anon, authenticated;

create or replace function public.revizstmg_classe(p_code text)
returns table (code text, label text, owner_name text, subject text)
language plpgsql volatile security definer set search_path = '' as $$
#variable_conflict use_column
declare moi uuid := auth.uid(); deja boolean; trouvee boolean;
begin
  if moi is null then return; end if;
  deja := revizstmg_prive.est_membre(p_code);
  if not deja and (select count(*) from revizstmg_prive.essais_code e
      where e.compte = moi and not e.trouve and e.le > now() - interval '1 hour') >= 20 then
    raise exception 'Trop d''essais de code : patiente une heure avant de recommencer.' using errcode = 'P0001';
  end if;
  return query select t.code, t.label, t.owner_name, t.subject from public.teacher_class t where t.code = p_code limit 1;
  trouvee := found;
  if not deja then
    delete from revizstmg_prive.essais_code e where e.compte = moi
      and (e.le < now() - interval '90 days' or (not e.trouve and e.le < now() - interval '1 day') or (e.trouve and e.code = p_code));
    insert into revizstmg_prive.essais_code (compte, code, trouve) values (moi, left(p_code, 40), trouvee);
  end if;
end $$;
revoke all on function public.revizstmg_classe(text) from public, anon;
grant execute on function public.revizstmg_classe(text) to authenticated;

create or replace function revizstmg_prive.garde_inscription() returns trigger
language plpgsql security definer set search_path = '' as $$
declare moi uuid := auth.uid();
begin
  -- « est_membre » couvre le professeur et la mise à jour d'une ligne existante (insertion avec conflit).
  if moi is null or revizstmg_prive.est_membre(new.class_code) then return new; end if;
  if not exists (select 1 from public.teacher_class t where t.code = new.class_code)
     or not exists (select 1 from revizstmg_prive.essais_code e
       where e.compte = moi and e.code = new.class_code and e.trouve and e.le > now() - interval '90 days') then
    raise exception 'Classe introuvable : saisis à nouveau le code.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists revizstmg_garde_inscription on public.class_member;
create trigger revizstmg_garde_inscription before insert on public.class_member
  for each row execute function revizstmg_prive.garde_inscription();

-- === 3. Classe du professeur : code figé, jamais repris, contenu effacé avec la classe ===
create or replace function revizstmg_prive.garde_classe() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if auth.uid() is not null and (new.code is distinct from old.code or new.owner_id is distinct from old.owner_id) then
      raise exception 'Classe : code et professeur non modifiables.' using errcode = '42501';
    end if;
    return new;
  end if;
  -- Seul le format tiré au hasard par l'application est accepté : créer une classe ne révèle pas quels codes existent.
  if auth.uid() is not null and new.code !~ '^stmg-[a-z0-9]{8}$' then
    raise exception 'Code de classe non valide.' using errcode = '22023';
  end if;
  -- Un code encore utilisé (élèves ou ancien contenu) ne change pas de mains : l'application en tire un autre.
  if auth.uid() is not null and (exists (select 1 from public.class_member m where m.class_code = new.code)
      or exists (select 1 from public.class_wall w where w.class_code = new.code)
      or exists (select 1 from public.class_quiz q where q.class_code = new.code)
      or exists (select 1 from public.leaderboard l where l.class_code = new.code)) then
    raise exception 'Code de classe déjà utilisé.' using errcode = '23505';
  end if;
  return new;
end $$;
drop trigger if exists revizstmg_garde_classe on public.teacher_class;
create trigger revizstmg_garde_classe before insert or update on public.teacher_class
  for each row execute function revizstmg_prive.garde_classe();

create or replace function revizstmg_prive.vider_classe() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.class_quiz where class_code = old.code;
  delete from public.live_session where class_code = old.code;
  delete from public.class_wall where class_code = old.code;
  delete from public.class_duel where class_code = old.code;
  delete from public.leaderboard where class_code = old.code;
  delete from public.class_member where class_code = old.code;
  delete from public.class_group where class_code = old.code;
  delete from public.class_meta where class_code = old.code;
  delete from public.class_ban where class_code = old.code;
  return old;
end $$;
drop trigger if exists revizstmg_vider_classe on public.teacher_class;
create trigger revizstmg_vider_classe after delete on public.teacher_class
  for each row execute function revizstmg_prive.vider_classe();

-- === 4. Mur : réactions comptées par la base (une par personne et par symbole), nom du professeur réservé ===
create table if not exists revizstmg_prive.mur_reactions (
  message uuid not null references public.class_wall (id) on delete cascade,
  compte uuid not null references auth.users (id) on delete cascade,
  emoji text not null, primary key (message, compte, emoji));
create index if not exists mur_reactions_compte on revizstmg_prive.mur_reactions (compte);
alter table revizstmg_prive.mur_reactions enable row level security;
revoke all on revizstmg_prive.mur_reactions from public, anon, authenticated;

create or replace function public.revizstmg_reagir(p_id uuid, p_emoji text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare moi uuid := auth.uid(); v_code text; r jsonb; n integer; ajout boolean;
begin
  if p_emoji is null or p_emoji not in ('👏', '🔥', '💡', '🙋') then
    raise exception 'Réaction inconnue.' using errcode = '22023';
  end if;
  select w.class_code, w.reactions into v_code, r from public.class_wall w where w.id = p_id for update;
  if moi is null or v_code is null or not revizstmg_prive.est_membre(v_code) then
    raise exception 'Message introuvable.' using errcode = 'P0001';
  end if;
  insert into revizstmg_prive.mur_reactions values (p_id, moi, p_emoji) on conflict do nothing;
  ajout := found;
  if not ajout then delete from revizstmg_prive.mur_reactions x where x.message = p_id and x.compte = moi and x.emoji = p_emoji; end if;
  if jsonb_typeof(r) is distinct from 'object' then r := '{}'::jsonb; end if;
  n := case when jsonb_typeof(r -> p_emoji) = 'number' then least(greatest((r ->> p_emoji)::numeric, 0), 100000)::integer else 0 end;
  n := n + case when ajout then 1 else -1 end;
  r := case when n > 0 then jsonb_set(r, array[p_emoji], to_jsonb(n)) else r - p_emoji end;
  update public.class_wall set reactions = r where id = p_id;
  return r;
end $$;
revoke all on function public.revizstmg_reagir(uuid, text) from public, anon;
grant execute on function public.revizstmg_reagir(uuid, text) to authenticated;

-- L'écriture directe du compteur est ignorée (sans erreur, pour les applications pas encore à jour).
create or replace function revizstmg_prive.garde_reactions() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('anon', 'authenticated') then new.reactions := old.reactions; end if;
  return new;
end $$;
drop trigger if exists revizstmg_garde_reactions on public.class_wall;
create trigger revizstmg_garde_reactions before update on public.class_wall
  for each row execute function revizstmg_prive.garde_reactions();

create or replace function revizstmg_prive.mur_nom() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null and not revizstmg_prive.est_prof(new.class_code) and exists (
    select 1 from public.teacher_class t where t.code = new.class_code
      and lower(regexp_replace(t.owner_name, '[^[:alnum:]]', '', 'g')) = lower(regexp_replace(new.name, '[^[:alnum:]]', '', 'g'))) then
    new.name := 'Élève';
  end if;
  return new;
end $$;
drop trigger if exists revizstmg_mur_nom on public.class_wall;
create trigger revizstmg_mur_nom before insert on public.class_wall
  for each row execute function revizstmg_prive.mur_nom();

-- === 5. Amis et duels ===
drop policy if exists fd_ajouter on public.friend_duel;
create policy fd_ajouter on public.friend_duel for insert to authenticated
  with check (a_device = (select auth.uid())::text and b_device <> a_device
    and revizstmg_prive.est_ami(b_device)
    and status = 'pending' and a_done = false and b_done = false
    and a_score = 0 and a_total = 0 and b_score is null and b_total is null);

drop policy if exists duel_ajouter on public.class_duel;
create policy duel_ajouter on public.class_duel for insert to authenticated
  with check (challenger_device = (select auth.uid())::text and revizstmg_prive.est_membre(class_code)
    and status = 'open' and coalesce(opponent_device, '') = '' and opponent_score is null and opponent_total is null);

-- Un duel terminé reste dans l'historique des deux amis.
drop policy if exists fd_supprimer on public.friend_duel;
create policy fd_supprimer on public.friend_duel for delete to authenticated
  using (status <> 'done' and (a_device = (select auth.uid())::text or b_device = (select auth.uid())::text));

-- Limite de demandes d'ami comptée à part : annuler puis renvoyer ne la contourne plus.
create table if not exists revizstmg_prive.envois_ami (
  compte uuid not null references auth.users (id) on delete cascade, le timestamptz not null default now());
create index if not exists envois_ami_compte on revizstmg_prive.envois_ami (compte, le);
alter table revizstmg_prive.envois_ami enable row level security;
revoke all on revizstmg_prive.envois_ami from public, anon, authenticated;
create or replace function revizstmg_prive.limite_demandes_ami() returns trigger
language plpgsql security definer set search_path = '' as $$
declare moi uuid := auth.uid();
begin
  if moi is null then return new; end if;
  perform revizstmg_prive.trop_d_envois((select count(*) from revizstmg_prive.envois_ami e
    where e.compte = moi and e.le > now() - interval '1 hour'), 20, 'demandes d''ami');
  delete from revizstmg_prive.envois_ami e where e.compte = moi and e.le < now() - interval '1 day';
  insert into revizstmg_prive.envois_ami (compte) values (moi);
  return new;
end $$;

-- Le nom (et le code) de l'émetteur sont ceux du serveur : celui de sa fiche ami,
-- à défaut celui de son profil ; sans aucune de ces données, la valeur envoyée est gardée.
create or replace function revizstmg_prive.identite_emetteur() returns trigger
language plpgsql security definer set search_path = '' as $$
declare nom text; code text;
begin
  if tg_table_name = 'friend_request' then
    select f.name, f.code into nom, code from public.friend_user f where f.device_id = new.from_device;
    if nom is null then select p.name into nom from public.profiles p where p.id::text = new.from_device; end if;
    if nom is not null and nom <> '' then new.from_name := left(nom, 40); end if;
    if code is not null then new.from_code := code; end if;
  else
    select f.name, f.code into nom, code from public.friend_user f where f.device_id = new.a_device;
    if nom is null then select p.name into nom from public.profiles p where p.id::text = new.a_device; end if;
    if nom is not null and nom <> '' then new.a_name := left(nom, 40); end if;
    if code is not null then new.a_code := code; end if;
  end if;
  return new;
end $$;
drop trigger if exists revizstmg_identite_emetteur on public.friend_request;
create trigger revizstmg_identite_emetteur before insert on public.friend_request
  for each row execute function revizstmg_prive.identite_emetteur();
drop trigger if exists revizstmg_identite_emetteur on public.friend_duel;
create trigger revizstmg_identite_emetteur before insert on public.friend_duel
  for each row execute function revizstmg_prive.identite_emetteur();


-- === 6. Dates, limites, tailles ===
-- 1. Date d'envoi fixée par le serveur (nom < « revizstmg_limite… » : passe avant les limites)
create or replace function revizstmg_prive.date_serveur() returns trigger
language plpgsql set search_path = '' as $$
begin
  if current_user in ('anon', 'authenticated') then new.created_at := now(); end if;
  return new;
end $$;
do $$ declare t text; begin
  foreach t in array array['class_quiz','class_duel','friend_request','friend_duel','revizstmg_signalements'] loop
    execute format('drop trigger if exists revizstmg_date_serveur on public.%I', t);
    execute format('create trigger revizstmg_date_serveur before insert on public.%I for each row execute function revizstmg_prive.date_serveur()', t);
  end loop;
end $$;
-- 2. QCM : limite par auteur (10 propositions/h par élève), un élève ne bloque plus le professeur
create or replace function revizstmg_prive.limite_quiz() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  new.author_id := auth.uid();
  perform revizstmg_prive.trop_d_envois((select count(*) from public.class_quiz q
    where q.class_code = new.class_code and q.author_id = new.author_id and q.created_at > now() - interval '1 hour'),
    case when revizstmg_prive.est_prof(new.class_code) then 30 else 10 end, 'QCM de la classe');
  return new;
end $$;
-- 3. Demande d'ami : noms et code figés après l'envoi
create or replace function revizstmg_prive.fige_demande_ami() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.from_name := old.from_name; new.from_code := old.from_code; new.to_name := old.to_name;
  return new;
end $$;
drop trigger if exists revizstmg_fige_demande_ami on public.friend_request;
create trigger revizstmg_fige_demande_ami before update on public.friend_request
  for each row execute function revizstmg_prive.fige_demande_ami();
-- 4. Duel entre amis : un score envoyé ne change plus
create or replace function revizstmg_prive.fige_score_ami() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (old.a_done and (new.a_done, new.a_score, new.a_total) is distinct from (old.a_done, old.a_score, old.a_total))
  or (old.b_done and (new.b_done, new.b_score, new.b_total) is distinct from (old.b_done, old.b_score, old.b_total)) then
    raise exception 'Duel : score déjà envoyé.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists revizstmg_fige_score_ami on public.friend_duel;
create trigger revizstmg_fige_score_ami before update on public.friend_duel
  for each row execute function revizstmg_prive.fige_score_ami();
-- 5. Code ami unique (vérifier avant : select code from friend_user group by 1 having count(*) > 1)
create unique index if not exists revizstmg_code_ami_unique on public.friend_user (code);
-- 6. Tailles manquantes
alter table public.class_duel drop constraint if exists revizstmg_duel_classe_tailles;
alter table public.class_duel add constraint revizstmg_duel_classe_tailles check (
  char_length(quiz_title) <= 160 and char_length(challenger_name) <= 60 and char_length(opponent_name) <= 60
  and challenger_total between 0 and 1000 and challenger_score between 0 and challenger_total
  and opponent_total between 0 and 1000 and opponent_score between 0 and opponent_total) not valid;
alter table public.class_quiz drop constraint if exists revizstmg_quiz_auteur_taille;
alter table public.class_quiz add constraint revizstmg_quiz_auteur_taille check (char_length(proposed_by) <= 60) not valid;

-- === 7. Administration : l'adresse affichée est celle du compte, pas celle que l'élève peut changer ===
do $$ declare f record; begin
  for f in select p.oid from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('revizstmg_admin_comptes', 'revizstmg_admin_compte') loop
    execute replace(pg_get_functiondef(f.oid), 'p.email', '(select au.email::text from auth.users au where au.id = p.id)');
  end loop;
end $$;

-- Les fonctions de déclencheur ne s'appellent pas directement.
do $$ declare f text; begin
  foreach f in array array['garde_membre','retirer_classement','retirer_exclu','garde_inscription','garde_classe','vider_classe',
    'garde_reactions','mur_nom','identite_emetteur','date_serveur','limite_quiz','limite_demandes_ami','fige_demande_ami','fige_score_ami'] loop
    execute format('revoke all on function revizstmg_prive.%I() from public, anon, authenticated', f);
  end loop;
end $$;
