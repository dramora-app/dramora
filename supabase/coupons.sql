create table if not exists public.coupons (
  code text primary key,
  percent_off int not null check (percent_off between 1 and 100),
  max_uses int,
  used_count int not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.coupons enable row level security;
grant select on public.coupons to authenticated;
drop policy if exists coupons_read on public.coupons;
create policy coupons_read on public.coupons for select to authenticated using (true);

create or replace function public.admin_create_coupon(p_code text, p_percent int, p_max_uses int default null, p_expires_at timestamptz default null)
returns public.coupons language plpgsql security definer set search_path = public as $$
declare r public.coupons;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  insert into public.coupons(code, percent_off, max_uses, expires_at)
  values (upper(trim(p_code)), p_percent, p_max_uses, p_expires_at)
  on conflict (code) do update set percent_off = excluded.percent_off, max_uses = excluded.max_uses, expires_at = excluded.expires_at, active = true
  returning * into r;
  return r;
end $$;
grant execute on function public.admin_create_coupon(text,int,int,timestamptz) to authenticated;

create or replace function public.admin_toggle_coupon(p_code text, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  update public.coupons set active = p_active where code = upper(trim(p_code));
end $$;
grant execute on function public.admin_toggle_coupon(text,boolean) to authenticated;
