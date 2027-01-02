-- Menu administrateur : seuls les comptes de revizstmg_prive.administrateurs, e-mail confirmé, lisent ; les autres reçoivent « acces_refuse ».
insert into auth.users (id, email, email_confirmed_at) values
 ('dddddddd-0000-4000-8000-000000000004','admin1@t.fr', now()),
 ('eeeeeeee-0000-4000-8000-000000000005','admin2@t.fr', null),
 ('ffffffff-0000-4000-8000-000000000006','Admin3@t.fr', now());
insert into public.profiles (id, role, name, email) values
 ('dddddddd-0000-4000-8000-000000000004','eleve','Admin','admin1@t.fr');
insert into revizstmg_prive.administrateurs (compte) values
 ('dddddddd-0000-4000-8000-000000000004'), ('eeeeeeee-0000-4000-8000-000000000005'), ('ffffffff-0000-4000-8000-000000000006');
create or replace function pg_temp.essai(nom text, role_sql text, sub text, appel text) returns text language plpgsql as $f$
declare res text;
begin
  execute format('set local role %s', role_sql);
  perform set_config('request.jwt.claim.sub', sub, true);
  begin
    execute appel;
    res := 'ACCEPTÉ';
  exception when others then res := 'refus ' || sqlstate;
  end;
  reset role;
  return nom || ' : ' || res;
end $f$;
select pg_temp.essai('admin', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', 'select public.revizstmg_admin_apercu()');
select pg_temp.essai('admin (comptes)', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', 'select public.revizstmg_admin_comptes()');
select pg_temp.essai('admin (compte)', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_compte('dddddddd-0000-4000-8000-000000000004')$$);
select pg_temp.essai('admin (divers)', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', 'select public.revizstmg_admin_divers()');
select pg_temp.essai('admin, e-mail non confirmé', 'authenticated', 'eeeeeeee-0000-4000-8000-000000000005', 'select public.revizstmg_admin_apercu()');
select pg_temp.essai('deuxième admin, confirmé', 'authenticated', 'ffffffff-0000-4000-8000-000000000006', 'select public.revizstmg_admin_apercu()');
select pg_temp.essai('élève ordinaire', 'authenticated', 'aaaaaaaa-0000-4000-8000-000000000001', 'select public.revizstmg_admin_apercu()');
select pg_temp.essai('élève ordinaire (comptes)', 'authenticated', 'aaaaaaaa-0000-4000-8000-000000000001', 'select public.revizstmg_admin_comptes()');
select pg_temp.essai('anonyme', 'anon', '', 'select public.revizstmg_admin_apercu()');
select pg_temp.essai('anonyme (est_admin)', 'anon', '', 'select public.revizstmg_est_admin()');
select pg_temp.essai('élève : garde directe', 'authenticated', 'aaaaaaaa-0000-4000-8000-000000000001', 'select public.revizstmg_admin_garde()');

-- Changement d'abonnement : réservé aux administrateurs, offre validée, jamais de rétrogradation d'un vrai abonnement Stripe.
select pg_temp.essai('élève : changer d''offre', 'authenticated', 'aaaaaaaa-0000-4000-8000-000000000001', $$select public.revizstmg_admin_abonnement('dddddddd-0000-4000-8000-000000000004','ultimate',30)$$);
select pg_temp.essai('anonyme : changer d''offre', 'anon', '', $$select public.revizstmg_admin_abonnement('dddddddd-0000-4000-8000-000000000004','ultimate',30)$$);
select pg_temp.essai('admin : offre inconnue', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_abonnement('dddddddd-0000-4000-8000-000000000004','diamant',30)$$);
select pg_temp.essai('admin : compte inconnu', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_abonnement('99999999-0000-4000-8000-000000000009','premium',30)$$);
select pg_temp.essai('admin : ultimate 30 jours', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_abonnement('dddddddd-0000-4000-8000-000000000004','ultimate',30)$$);
select 'ligne offerte : ' || offre || '/' || statut || '/' || mode_test from public.revizstmg_abonnements where user_id = 'dddddddd-0000-4000-8000-000000000004';
select pg_temp.essai('admin : retour au gratuit', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_abonnement('dddddddd-0000-4000-8000-000000000004','gratuit')$$);
update public.revizstmg_abonnements set stripe_subscription_id='sub_x', statut='active', offre='premium' where user_id = 'dddddddd-0000-4000-8000-000000000004';
select pg_temp.essai('admin : rétrograder un vrai abonnement Stripe', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_abonnement('dddddddd-0000-4000-8000-000000000004','gratuit')$$);
select pg_temp.essai('admin : aperçu enrichi', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', 'select public.revizstmg_admin_apercu()');
select pg_temp.essai('admin : comptes enrichis', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', 'select public.revizstmg_admin_comptes()');

-- Signalement : seuls les administrateurs peuvent le marquer traité.
insert into public.revizstmg_signalements (id, page, message) values ('99999999-0000-4000-8000-0000000000aa', 'test', 'message de test') on conflict do nothing;
select pg_temp.essai('élève : marquer traité', 'authenticated', 'aaaaaaaa-0000-4000-8000-000000000001', $$select public.revizstmg_admin_signalement_traite('99999999-0000-4000-8000-0000000000aa', true)$$);
select pg_temp.essai('anonyme : marquer traité', 'anon', '', $$select public.revizstmg_admin_signalement_traite('99999999-0000-4000-8000-0000000000aa', true)$$);
select pg_temp.essai('admin : signalement inconnu', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_signalement_traite('99999999-0000-4000-8000-0000000000bb', true)$$);
select pg_temp.essai('admin : marquer traité', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$select public.revizstmg_admin_signalement_traite('99999999-0000-4000-8000-0000000000aa', true)$$);
select 'traité : ' || traite from public.revizstmg_signalements where id = '99999999-0000-4000-8000-0000000000aa';

-- La liste des administrateurs ne se lit ni ne s'écrit par l'API.
select pg_temp.essai('élève : lire la liste des administrateurs', 'authenticated', 'bbbbbbbb-0000-4000-8000-000000000002', 'select * from revizstmg_prive.administrateurs');
select pg_temp.essai('élève : s''ajouter à la liste', 'authenticated', 'bbbbbbbb-0000-4000-8000-000000000002', $$insert into revizstmg_prive.administrateurs (compte) values ('bbbbbbbb-0000-4000-8000-000000000002')$$);

-- Signalements : 10 par heure et par compte, même en se déclarant anonyme ; les envois sans compte ne bloquent pas les comptes.
delete from public.revizstmg_signalements;
select pg_temp.essai('élève : 10 signalements', 'authenticated', 'bbbbbbbb-0000-4000-8000-000000000002', $$do $b$ begin for i in 1..10 loop insert into public.revizstmg_signalements (page, message, auteur) values ('t', 'message', null); end loop; end $b$ $$);
select 'signalements rattachés au compte : ' || count(*) from public.revizstmg_signalements where auteur = 'bbbbbbbb-0000-4000-8000-000000000002';
select pg_temp.essai('élève : 11e signalement', 'authenticated', 'bbbbbbbb-0000-4000-8000-000000000002', $$insert into public.revizstmg_signalements (page, message, auteur) values ('t', 'message', null)$$);
select pg_temp.essai('sans compte : 30 signalements', 'anon', '', $$do $b$ begin for i in 1..30 loop insert into public.revizstmg_signalements (page, message) values ('t', 'message'); end loop; end $b$ $$);
select pg_temp.essai('sans compte : 31e signalement', 'anon', '', $$insert into public.revizstmg_signalements (page, message) values ('t', 'message')$$);
select pg_temp.essai('admin : signaler malgré la rafale sans compte', 'authenticated', 'dddddddd-0000-4000-8000-000000000004', $$insert into public.revizstmg_signalements (page, message) values ('t', 'message')$$);

-- Fiche d'un compte : seuls les champs affichés sortent, jamais les notes ni les personnes bloquées.
update public.profiles set progress = '{"xp": 12, "chapters": {}, "notes": {"a": "x"}, "notesCartes": [{"ref": "r", "texte": "secret"}], "amisBloques": [{"id": "z"}], "champ_futur": 1}'::jsonb where id = 'bbbbbbbb-0000-4000-8000-000000000002';
select set_config('request.jwt.claim.sub', 'dddddddd-0000-4000-8000-000000000004', false);
select case when (public.revizstmg_admin_compte('bbbbbbbb-0000-4000-8000-000000000002')->'progression') = '{"xp": 12, "chapters": {}}'::jsonb then 'fiche limitée : refus des champs privés' else 'ERROR : la fiche montre un champ privé' end;
