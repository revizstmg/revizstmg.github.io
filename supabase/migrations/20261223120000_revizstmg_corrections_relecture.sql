-- RévizSTMG : corrections issues de la relecture du 23/12/2026.
-- Appliquée le 23/12/2026 avec l'accord explicite du propriétaire du projet. Aucune table NAH concernée,
-- aucune donnée supprimée.
--
--  1. Mur : un nouveau message part toujours sans réponse, non résolu, sans réaction, à l'heure du serveur.
--  2. Classement : on n'écrit que dans une classe dont on est membre.
--  3. Offre donnée par un administrateur : les identifiants d'un ancien abonnement Stripe de TEST sont oubliés
--     (sinon l'offre donnée reste invisible pour l'élève).
--  4. Élèves exclus : le nom est gardé avec l'exclusion, pour que le professeur sache qui réintégrer.

-- 1. Mur
create or replace function revizstmg_prive.mur_depart() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  new.answer := '';
  new.answered_by := '';
  new.resolved := false;
  new.reactions := '{}'::jsonb;
  new.created_at := now();
  return new;
end $$;
revoke all on function revizstmg_prive.mur_depart() from public;
drop trigger if exists revizstmg_mur_depart on public.class_wall;
create trigger revizstmg_mur_depart before insert on public.class_wall
  for each row execute function revizstmg_prive.mur_depart();

-- 2. Classement
drop policy if exists lb_ajouter on public.leaderboard;
create policy lb_ajouter on public.leaderboard for insert to authenticated
  with check (device_id = (select auth.uid())::text and revizstmg_prive.est_membre(class_code));
drop policy if exists lb_modifier on public.leaderboard;
create policy lb_modifier on public.leaderboard for update to authenticated
  using (device_id = (select auth.uid())::text)
  with check (device_id = (select auth.uid())::text and revizstmg_prive.est_membre(class_code));

-- 3. Offre donnée : nettoyage limité aux lignes de test, avant l'écriture faite par revizstmg_admin_abonnement
--    (la seule écriture qui fait passer une ligne de test en réel sans nouvel identifiant Stripe).
create or replace function revizstmg_prive.oublier_stripe_test() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.mode_test and not new.mode_test then
    if new.stripe_subscription_id is not distinct from old.stripe_subscription_id then new.stripe_subscription_id := null; end if;
    if new.stripe_customer_id is not distinct from old.stripe_customer_id then new.stripe_customer_id := null; end if;
  end if;
  return new;
end $$;
revoke all on function revizstmg_prive.oublier_stripe_test() from public;
drop trigger if exists revizstmg_oublier_stripe_test on public.revizstmg_abonnements;
create trigger revizstmg_oublier_stripe_test before update on public.revizstmg_abonnements
  for each row execute function revizstmg_prive.oublier_stripe_test();

-- 4. Nom des élèves exclus (rempli par le serveur, lisible selon les règles actuelles de class_ban)
alter table public.class_ban add column if not exists name text;
create or replace function revizstmg_prive.nom_exclu() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select m.name into new.name from public.class_member m
    where m.class_code = new.class_code and m.device_id = new.device_id;
  return new;
end $$;
revoke all on function revizstmg_prive.nom_exclu() from public;
drop trigger if exists revizstmg_nom_exclu on public.class_ban;
create trigger revizstmg_nom_exclu before insert on public.class_ban
  for each row execute function revizstmg_prive.nom_exclu();
