-- Lotus + Snowflake — Phase 2 profile + privacy foundation
-- Supabase/PostgreSQL migration. No seed or real user data.
-- Application validation + server checks still required; RLS is not a substitute for both.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,

  username text not null,
  username_lower text generated always as (lower(username)) stored,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Private-by-default Lotus MVP. Public profile visibility is not enabled in Phase 2.
  profile_visibility text not null default 'private'
    check (profile_visibility in ('private')),
  journal_private boolean not null default true,
  check_ins_private boolean not null default true,
  health_data_opt_in boolean not null default false,
  sensitive_modules_enabled boolean not null default false,
  reminders_enabled boolean not null default false,

  constraint profiles_username_length
    check (char_length(username) between 3 and 24),
  constraint profiles_username_format
    check (username ~ '^[A-Za-z0-9_]+$'),
  constraint profiles_username_no_surrounding_space
    check (username = btrim(username)),
  constraint profiles_username_no_leading_or_trailing_underscore
    check (username !~ '^_' and username !~ '_$'),
  constraint profiles_username_no_repeated_underscore
    check (username !~ '__'),
  constraint profiles_username_reserved check (
    lower(username) <> all (array[
      'admin',
      'administrator',
      'root',
      'system',
      'support',
      'help',
      'moderator',
      'mod',
      'staff',
      'official',
      'lotus',
      'snowflake',
      'lotus_snowflake',
      'api',
      'auth',
      'login',
      'logout',
      'signup',
      'settings',
      'profile',
      'me',
      'you',
      'null',
      'undefined',
      'deleted',
      'deleted_user',
      'anonymous',
      'guest',
      'user',
      'username',
      'password',
      'security',
      'billing',
      'payment',
      'legal',
      'privacy',
      'terms'
    ]::text[])
  )
);

create unique index profiles_username_lower_unique
  on public.profiles (username_lower);

comment on table public.profiles is
  'One private profile per authenticated user; usernames are public handles only if a later approved milestone changes visibility.';
comment on column public.profiles.username_lower is
  'Canonical generated lowercase username for case-insensitive uniqueness.';
comment on column public.profiles.journal_private is
  'Private-by-default preference; server-side journal policies must independently enforce ownership.';

create or replace function public.set_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_profile_updated_at();

alter table public.profiles enable row level security;

-- No policy grants anonymous access. Grant only the privileges policies need.
revoke all on table public.profiles from anon;
revoke all on table public.profiles from authenticated;

grant select, insert, update, delete on table public.profiles to authenticated;
grant usage on schema public to authenticated;

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid());

create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check (id = auth.uid());

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy profiles_delete_own
  on public.profiles
  for delete
  to authenticated
  using (id = auth.uid());

-- Service-role server code must still explicitly authorize + validate; RLS bypass is not app authorization.
revoke all on function public.set_profile_updated_at() from public;
