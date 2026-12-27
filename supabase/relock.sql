create or replace function public.relock_episode(p_series_id text, p_episode_n int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  delete from public.unlocked_episodes where user_id = auth.uid() and series_id = p_series_id and episode_n = p_episode_n;
end; $$;
grant execute on function public.relock_episode(text,int) to authenticated;
