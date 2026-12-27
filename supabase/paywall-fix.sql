-- Dramora paywall fix — pregătit 2026-12-27, NEAPLICAT încă.
-- Problema: politicile "own profile" / "own unlocked" sunt FOR ALL,
-- deci orice utilizator logat își poate seta singur coins / vip_until
-- și își poate insera episoade deblocate, direct din browser.
-- Fixul: utilizatorii pot doar CITI propriul profil/deblocări.
-- Monedele se mișcă doar prin funcții security definer (admin + unlock_episode).

-- 1) Profilul și deblocările: doar citire pentru utilizator
drop policy if exists "own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "own unlocked" on public.unlocked_episodes;
create policy "read own unlocked" on public.unlocked_episodes
  for select using (auth.uid() = user_id);

-- 2) Catalog de episoade pe server: prețul și disponibilitatea NU vin din client.
--    Un episod fără video încă (is_available = false) nu poate fi deblocat/plătit.
create table if not exists public.episodes (
  series_id text not null,
  episode_n int not null,
  price_coins int not null default 30,
  is_free boolean not null default false,
  is_available boolean not null default false,
  primary key (series_id, episode_n)
);
alter table public.episodes enable row level security;
drop policy if exists "episodes readable" on public.episodes;
create policy "episodes readable" on public.episodes
  for select using (true);
-- fără politici de scriere: doar SQL Editor / funcții security definer modifică

insert into public.episodes (series_id, episode_n, price_coins, is_free, is_available)
select 'sotia-intoarsa-din-morti', n, 30, n <= 3, n = 1
from generate_series(1, 30) as n
on conflict (series_id, episode_n) do nothing;
-- Când un episod e gata: update public.episodes set is_available = true
--   where series_id = '...' and episode_n = N;

-- 3) Deblocarea: atomică, pe server. Returnează noul sold de monede.
create or replace function public.unlock_episode(p_series_id text, p_episode_n int)
returns int
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  ep public.episodes%rowtype;
  is_vip boolean;
  new_coins int;
begin
  if uid is null then raise exception 'not logged in'; end if;

  select * into ep from public.episodes
   where series_id = p_series_id and episode_n = p_episode_n;
  if not found or not ep.is_available then
    raise exception 'episode_not_available';
  end if;

  select coins, (vip_until is not null and vip_until > now())
    into new_coins, is_vip
    from public.profiles where id = uid;
  if new_coins is null then raise exception 'profile not found'; end if;

  if exists (select 1 from public.unlocked_episodes
              where user_id = uid and series_id = p_series_id
                and episode_n = p_episode_n) then
    return new_coins;
  end if;

  if not ep.is_free and not coalesce(is_vip, false) then
    update public.profiles
       set coins = coins - ep.price_coins
     where id = uid and coins >= ep.price_coins
     returning coins into new_coins;
    if new_coins is null then raise exception 'insufficient_coins'; end if;
  end if;

  insert into public.unlocked_episodes (user_id, series_id, episode_n)
  values (uid, p_series_id, p_episode_n)
  on conflict do nothing;

  return new_coins;
end;
$$;
grant execute on function public.unlock_episode(text, int) to authenticated;

-- 4) Bonusul de înscriere: alege UNA dintre variante înainte de rulare.
--    Varianta recomandată (20): sub prețul unui episod (30), deci paywall-ul
--    rămâne exact la episodul 4, cum a cerut Cristian.
alter table public.profiles alter column coins set default 20;
--    Varianta 0: paywall curat, fără bonus.
-- alter table public.profiles alter column coins set default 0;
--    (100 = 3 episoade plătite gratis; paywall-ul real ajunge la episodul 7.)
