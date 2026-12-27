-- Admin CRM functions: only vipera.vipera11@gmail.com can call them
create or replace function public.is_admin()
returns boolean language sql stable as $$
  select coalesce((auth.jwt() ->> 'email') = 'vipera.vipera11@gmail.com', false);
$$;

create or replace function public.admin_list_users()
returns table (id uuid, email text, coins int, vip_until timestamptz, created_at timestamptz, unlocked_count bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query
    select p.id, p.email, p.coins, p.vip_until, p.created_at,
           (select count(*) from public.unlocked_episodes u where u.user_id = p.id)
    from public.profiles p order by p.created_at desc;
end;
$$;

create or replace function public.admin_add_coins(target_email text, amount int)
returns int language plpgsql security definer set search_path = public as $$
declare new_coins int;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  update public.profiles set coins = coins + amount where email = target_email
  returning coins into new_coins;
  if new_coins is null then raise exception 'user not found'; end if;
  return new_coins;
end;
$$;

create or replace function public.admin_grant_vip(target_email text, days int)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare until timestamptz;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  update public.profiles
  set vip_until = greatest(coalesce(vip_until, now()), now()) + make_interval(days => days)
  where email = target_email returning vip_until into until;
  if until is null then raise exception 'user not found'; end if;
  return until;
end;
$$;

create or replace function public.admin_stats()
returns table (total_users bigint, total_coins bigint, vip_users bigint, total_unlocked bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query select
    (select count(*) from public.profiles),
    (select coalesce(sum(coins),0) from public.profiles),
    (select count(*) from public.profiles where vip_until > now()),
    (select count(*) from public.unlocked_episodes);
end;
$$;

grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_add_coins(text, int) to authenticated;
grant execute on function public.admin_grant_vip(text, int) to authenticated;
grant execute on function public.admin_stats() to authenticated;
