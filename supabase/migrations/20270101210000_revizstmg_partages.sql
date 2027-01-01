-- RévizSTMG : cartes de Scroll envoyées à un ami. Rejouable. Ajout seul : aucune table existante n'est modifiée.
-- Seule la référence d'une carte du site est gardée (jamais de texte écrit par l'élève).
create table if not exists public.revizstmg_partages (
  id uuid primary key default gen_random_uuid(),
  de uuid not null default auth.uid() references auth.users(id) on delete cascade,
  a uuid not null references auth.users(id) on delete cascade,
  carte text not null check (carte ~ '^(mot|carte):[A-Za-z0-9:/_.-]{3,140}$'),
  lu boolean not null default false,
  le timestamptz not null default now(),
  check (de <> a),
  unique (de, a, carte)
);
create index if not exists revizstmg_partages_recus on public.revizstmg_partages (a, le desc);
alter table public.revizstmg_partages enable row level security;

-- On envoie à un ami accepté, en son nom ; le destinataire ne peut que marquer comme lu ; chacun peut supprimer.
revoke all on public.revizstmg_partages from public, anon, authenticated;
grant select, delete on public.revizstmg_partages to authenticated;
grant insert (a, carte) on public.revizstmg_partages to authenticated;
grant update (lu) on public.revizstmg_partages to authenticated;
drop policy if exists pa_lire on public.revizstmg_partages;
create policy pa_lire on public.revizstmg_partages for select to authenticated
  using (de = (select auth.uid()) or (a = (select auth.uid()) and revizstmg_prive.est_ami(de::text)));
drop policy if exists pa_ajouter on public.revizstmg_partages;
create policy pa_ajouter on public.revizstmg_partages for insert to authenticated
  with check (de = (select auth.uid()) and revizstmg_prive.est_ami(a::text));
drop policy if exists pa_modifier on public.revizstmg_partages;
create policy pa_modifier on public.revizstmg_partages for update to authenticated
  using (a = (select auth.uid())) with check (a = (select auth.uid()));
drop policy if exists pa_supprimer on public.revizstmg_partages;
create policy pa_supprimer on public.revizstmg_partages for delete to authenticated
  using (de = (select auth.uid()) or a = (select auth.uid()));

-- Au plus 40 envois par heure ; les envois de plus de 60 jours au même destinataire sont oubliés.
create or replace function revizstmg_prive.limite_partages() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  perform revizstmg_prive.trop_d_envois((select count(*) from public.revizstmg_partages p
    where p.de = auth.uid() and p.le > now() - interval '1 hour'), 40, 'cartes envoyées');
  delete from public.revizstmg_partages p where p.a = new.a and p.le < now() - interval '60 days';
  return new;
end $$;
revoke all on function revizstmg_prive.limite_partages() from public, anon, authenticated;
drop trigger if exists revizstmg_limite_partages on public.revizstmg_partages;
create trigger revizstmg_limite_partages before insert on public.revizstmg_partages
  for each row execute function revizstmg_prive.limite_partages();
