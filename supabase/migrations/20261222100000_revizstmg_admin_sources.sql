-- Menu administrateur : résultats de la question « Comment as-tu entendu parler de nous ? ».
-- La réponse est dans les métadonnées du compte (auth.users.raw_user_meta_data->>'source'). « non » = a refusé de répondre.
-- Réservé aux deux administrateurs (même garde que les autres fonctions revizstmg_admin_*).
-- À APPLIQUER seulement avec l'accord explicite du propriétaire du projet.

create or replace function public.revizstmg_admin_sources()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare r jsonb;
begin
  perform public.revizstmg_admin_garde();
  select jsonb_build_object(
    'reponses', coalesce((
      select jsonb_agg(jsonb_build_object('source', s, 'n', n) order by n desc)
      from (select u.raw_user_meta_data->>'source' as s, count(*) as n
              from auth.users u join public.profiles p on p.id = u.id
             where coalesce(u.raw_user_meta_data->>'source', '') not in ('', 'non')
             group by 1) x), '[]'::jsonb),
    'refus', (select count(*) from auth.users u join public.profiles p on p.id = u.id where u.raw_user_meta_data->>'source' = 'non'),
    'sans_reponse', (select count(*) from auth.users u join public.profiles p on p.id = u.id where coalesce(u.raw_user_meta_data->>'source', '') = '')
  ) into r;
  return r;
end
$$;

revoke execute on function public.revizstmg_admin_sources() from public, anon;
grant execute on function public.revizstmg_admin_sources() to authenticated;
