-- Fiche d'un compte pour un administrateur : seulement les champs affichés par la page (liste fermée).
-- Avant, tout ce qui n'était pas exclu partait : un nouveau champ privé (notes de Scroll, personnes bloquées)
-- était donc envoyé sans que personne ne l'ait décidé. Le reste de la fonction ne change pas.
create or replace function public.revizstmg_admin_compte(p_id uuid)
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
    'id', p.id, 'role', p.role, 'nom', p.name,
    'email', case when u.email is null then null else left(u.email::text, 2) || '***@' || split_part(u.email::text, '@', 2) end,
    'niveau', p.level, 'specialite', p.specialty, 'classe', p.class_code, 'matieres', p.subjects,
    'cree', p.created_at, 'maj', p.updated_at, 'connexion', u.last_sign_in_at,
    'progression', coalesce((
      select jsonb_object_agg(c.key, c.value)
      from jsonb_each(case when jsonb_typeof(p.progress) = 'object' then p.progress else '{}'::jsonb end) c
      where c.key = any (array['xp', 'coins', 'streak', 'totalAnswers', 'correctAnswers', 'lastChapter',
                               'studyLanguages', 'badges', 'favorites', 'themeTime', 'history', 'chapters'])
    ), '{}'::jsonb),
    'abonnement', (select to_jsonb(a) - 'user_id' - 'stripe_customer_id' - 'stripe_subscription_id'
                   from public.revizstmg_abonnements a where a.user_id = p.id),
    'ia', (select coalesce(jsonb_agg(jsonb_build_object('fonction', i.fonction, 'periode', i.periode, 'n', i.n) order by i.periode desc), '[]'::jsonb)
           from public.revizstmg_ia_usage i where i.user_id = p.id)
  ) into r
  from public.profiles p left join auth.users u on u.id = p.id
  where p.id = p_id;
  return r;
end
$$;
revoke all on function public.revizstmg_admin_compte(uuid) from public, anon;
grant execute on function public.revizstmg_admin_compte(uuid) to authenticated;
