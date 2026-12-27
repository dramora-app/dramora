-- Dramora schema: profiles (monede), unlocked episodes, my list, watch progress
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  coins int not null default 100,
  vip_until timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.unlocked_episodes (
  user_id uuid not null references auth.users(id) on delete cascade,
  series_id text not null,
  episode_n int not null,
  created_at timestamptz not null default now(),
  primary key (user_id, series_id, episode_n)
);

create table if not exists public.my_list (
  user_id uuid not null references auth.users(id) on delete cascade,
  series_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, series_id)
);

create table if not exists public.watch_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  series_id text not null,
  episode_n int not null,
  position_seconds int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, series_id)
);

alter table public.profiles enable row level security;
alter table public.unlocked_episodes enable row level security;
alter table public.my_list enable row level security;
alter table public.watch_progress enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own unlocked" on public.unlocked_episodes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own list" on public.my_list
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own progress" on public.watch_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- auto-create profile with 100 coins on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
