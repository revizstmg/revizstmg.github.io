-- RévizSTMG : vrais compteurs de Scroll (j'aime, enregistré, partagé). Rejouable. Ajout seul.
-- Une ligne par compte, carte et genre : personne ne compte deux fois. Chacun ne lit que ses lignes ; les totaux
-- passent par une fonction qui ne dit jamais qui a réagi.
create table if not exists public.revizstmg_reactions (
  compte uuid not null default auth.uid() references auth.users(id) on delete cascade,
  carte text not null check (carte ~ '^(mot|carte):[A-Za-z0-9:/_.-]{3,140}$'),
  genre text not null check (genre in ('like', 'garde', 'partage')),
  le timestamptz not null default now(),
  primary key (compte, carte, genre)
);
create index if not exists revizstmg_reactions_carte on public.revizstmg_reactions (carte, genre);
create index if not exists revizstmg_reactions_rythme on public.revizstmg_reactions (compte, le desc);
alter table public.revizstmg_reactions enable row level security;
revoke all on public.revizstmg_reactions from public, anon, authenticated;
grant select, delete on public.revizstmg_reactions to authenticated;
grant insert (carte, genre) on public.revizstmg_reactions to authenticated;
drop policy if exists re_lire on public.revizstmg_reactions;
create policy re_lire on public.revizstmg_reactions for select to authenticated using (compte = (select auth.uid()));
drop policy if exists re_ajouter on public.revizstmg_reactions;
create policy re_ajouter on public.revizstmg_reactions for insert to authenticated with check (compte = (select auth.uid()));
drop policy if exists re_supprimer on public.revizstmg_reactions;
create policy re_supprimer on public.revizstmg_reactions for delete to authenticated using (compte = (select auth.uid()));

-- Au plus 300 réactions par heure et par compte.
create or replace function revizstmg_prive.limite_reactions() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  perform revizstmg_prive.trop_d_envois((select count(*) from public.revizstmg_reactions r
    where r.compte = auth.uid() and r.le > now() - interval '1 hour'), 300, 'réactions');
  return new;
end $$;
revoke all on function revizstmg_prive.limite_reactions() from public, anon, authenticated;
drop trigger if exists revizstmg_limite_reactions on public.revizstmg_reactions;
create trigger revizstmg_limite_reactions before insert on public.revizstmg_reactions
  for each row execute function revizstmg_prive.limite_reactions();

-- Totaux de 40 cartes au plus, et ce que le compte connecté a lui-même fait.
create or replace function public.revizstmg_compteurs(p_cartes text[])
returns table (carte text, genre text, n bigint, moi boolean)
language sql stable security definer set search_path = '' as $$
  select r.carte, r.genre, count(*), bool_or(r.compte = auth.uid())
  from public.revizstmg_reactions r
  where auth.uid() is not null and r.carte = any (p_cartes[1:40])
  group by r.carte, r.genre
$$;
revoke all on function public.revizstmg_compteurs(text[]) from public, anon;
grant execute on function public.revizstmg_compteurs(text[]) to authenticated;
