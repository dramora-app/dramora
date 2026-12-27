alter table public.profiles add column if not exists prefs jsonb not null default '{"autoplay":true,"notif":true,"quality":"Auto","lang":"Română"}'::jsonb;
create or replace function public.set_prefs(p_prefs jsonb) returns void language plpgsql security definer set search_path=public as $$ begin if auth.uid() is null then raise exception 'not logged in'; end if; update public.profiles set prefs=p_prefs where id=auth.uid(); end; $$;
grant execute on function public.set_prefs(jsonb) to authenticated;
grant select on public.profiles to authenticated;
grant select on public.unlocked_episodes to authenticated;
grant select, insert, delete on public.my_list to authenticated;
grant select, insert, update on public.watch_progress to authenticated;
grant select on public.series_views to anon, authenticated;
grant select on public.episodes to anon, authenticated;
