-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run.

-- ============ Tables ============

create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique,
  name        text not null default '',
  bio         text not null default '',
  avatar_url  text,
  theme       text not null default 'clean',
  shape       text not null default 'round',
  created_at  timestamptz not null default now(),
  constraint username_format check (username is null or username ~ '^[a-z0-9_]{3,30}$'),
  constraint bio_length check (char_length(bio) <= 160),
  constraint name_length check (char_length(name) <= 60)
);

create table if not exists public.links (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null default '',
  url         text not null default '',
  position    int  not null default 0,
  clicks      int  not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists links_user_idx on public.links(user_id, position);

-- One row per click, so you can chart clicks over time later.
create table if not exists public.link_clicks (
  id          bigint generated always as identity primary key,
  link_id     uuid not null references public.links(id) on delete cascade,
  created_at  timestamptz not null default now()
);
create index if not exists link_clicks_link_idx on public.link_clicks(link_id, created_at);

-- ============ New user -> empty profile ============

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ============ Click tracking (callable by anyone, only increments) ============

create or replace function public.record_click(p_link_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_url text;
begin
  update public.links set clicks = clicks + 1 where id = p_link_id returning url into v_url;
  if v_url is not null then
    insert into public.link_clicks (link_id) values (p_link_id);
  end if;
  return v_url;
end $$;

grant execute on function public.record_click(uuid) to anon, authenticated;

-- ============ Security rules (Row Level Security) ============

alter table public.profiles    enable row level security;
alter table public.links       enable row level security;
alter table public.link_clicks enable row level security;

drop policy if exists "profiles are public"        on public.profiles;
drop policy if exists "users update own profile"   on public.profiles;
create policy "profiles are public"      on public.profiles for select using (true);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "links are public"        on public.links;
drop policy if exists "users insert own links"  on public.links;
drop policy if exists "users update own links"  on public.links;
drop policy if exists "users delete own links"  on public.links;
create policy "links are public"       on public.links for select using (true);
create policy "users insert own links" on public.links for insert with check (auth.uid() = user_id);
create policy "users update own links" on public.links for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users delete own links" on public.links for delete using (auth.uid() = user_id);

drop policy if exists "owners read own clicks" on public.link_clicks;
create policy "owners read own clicks" on public.link_clicks for select
  using (exists (select 1 from public.links l where l.id = link_id and l.user_id = auth.uid()));

-- Table permissions (newer Supabase projects don't grant these automatically).
-- Row Level Security above still decides WHICH rows each user can touch.
grant usage on schema public to anon, authenticated;
grant select on public.profiles    to anon, authenticated;
grant select on public.links       to anon, authenticated;
grant select on public.link_clicks to authenticated;
grant delete on public.links       to authenticated;

-- Users may only write these columns (so nobody can set their own click counts).
revoke insert, update on public.profiles from anon, authenticated;
revoke insert, update on public.links    from anon, authenticated;
grant update (username, name, bio, avatar_url, theme, shape) on public.profiles to authenticated;
grant insert (user_id, title, url, position) on public.links to authenticated;
grant update (title, url, position)          on public.links to authenticated;

-- ============ Avatar storage ============

insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars are public"          on storage.objects;
drop policy if exists "users upload own avatar"     on storage.objects;
drop policy if exists "users replace own avatar"    on storage.objects;
create policy "avatars are public" on storage.objects for select using (bucket_id = 'avatars');
create policy "users upload own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users replace own avatar" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
