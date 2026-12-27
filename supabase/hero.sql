create table if not exists public.hero_settings (
  series_id text primary key,
  pos_x int not null default 50,
  pos_y int not null default 12,
  zoom numeric not null default 1,
  updated_at timestamptz default now()
);
alter table public.hero_settings enable row level security;
drop policy if exists "read hero" on public.hero_settings;
create policy "read hero" on public.hero_settings for select using (true);
create or replace function public.admin_set_hero(p_series_id text, p_pos_x int, p_pos_y int, p_zoom numeric)
returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  insert into public.hero_settings(series_id,pos_x,pos_y,zoom,updated_at)
  values(p_series_id,p_pos_x,p_pos_y,p_zoom,now())
  on conflict (series_id) do update set pos_x=excluded.pos_x,pos_y=excluded.pos_y,zoom=excluded.zoom,updated_at=now();
end; $$;
grant execute on function public.admin_set_hero(text,int,int,numeric) to authenticated;
grant select on public.hero_settings to anon; grant select on public.hero_settings to authenticated;
