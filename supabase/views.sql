create table if not exists public.series_views (
  series_id text primary key,
  views bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.series_views enable row level security;
create policy "views readable" on public.series_views for select using (true);
create or replace function public.increment_view(sid text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v bigint;
begin
  insert into public.series_views (series_id, views) values (sid, 1)
  on conflict (series_id) do update set views = public.series_views.views + 1, updated_at = now()
  returning views into v;
  return v;
end;
$$;
grant execute on function public.increment_view(text) to anon, authenticated;
