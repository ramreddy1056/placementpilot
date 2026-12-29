-- PlacementPilot: student profiles linked to Supabase Auth users
-- Run this in the Supabase SQL Editor (or via `supabase db push`).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  target_role text,
  graduation_year integer check (graduation_year between 2024 and 2035),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Student profile data linked 1:1 to auth.users';

-- Row Level Security: students can only read/insert/update their own row.
alter table public.profiles enable row level security;

-- Table privileges: logged-in students can use the table (RLS still limits rows);
-- anonymous visitors get no access at all.
revoke all on table public.profiles from anon;
grant select, insert, update on table public.profiles to authenticated;

drop policy if exists "Students can view own profile" on public.profiles;
create policy "Students can view own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Students can insert own profile" on public.profiles;
create policy "Students can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Students can update own profile" on public.profiles;
create policy "Students can update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Automatically create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
