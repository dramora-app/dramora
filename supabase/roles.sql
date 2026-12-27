alter table public.profiles add column if not exists role text not null default 'user';
update public.profiles set role='admin' where email='vipera.vipera11@gmail.com';
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
  select coalesce((select role='admin' from public.profiles where id=auth.uid()), false);
$$;
create or replace function public.admin_remove_vip(target_email text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  update public.profiles set vip_until=null where email=target_email;
  if not found then raise exception 'user not found'; end if;
end; $$;
create or replace function public.admin_add_coins(target_email text, amount int) returns int language plpgsql security definer set search_path=public as $$
declare new_coins int;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  update public.profiles set coins=greatest(0, coins+amount) where email=target_email returning coins into new_coins;
  if new_coins is null then raise exception 'user not found'; end if;
  return new_coins;
end; $$;
grant execute on function public.admin_remove_vip(text) to authenticated;
