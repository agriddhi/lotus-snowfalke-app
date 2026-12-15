-- Lotus + Snowflake — Phase 3 habits (server persistence, increment 3)
-- Supabase/PostgreSQL migration. No seed or real user data.
-- Habits + daily completions are private: owner-only via RLS.
-- Completions are authorized through their parent habit's ownership.

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  name text not null
    check (char_length(btrim(name)) > 0 and char_length(name) <= 80),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index habits_user_created_idx
  on public.habits (user_id, created_at asc);

create table public.habit_completions (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id) on delete cascade,
  completion_date date not null,

  created_at timestamptz not null default now(),

  constraint habit_completions_habit_day_unique
    unique (habit_id, completion_date)
);

create index habit_completions_habit_date_idx
  on public.habit_completions (habit_id, completion_date asc);

comment on table public.habits is
  'Private habits; owner-only via RLS. Names are user-entered sensitive-ish data — never public, never log.';
comment on table public.habit_completions is
  'Daily habit completions; access granted only through the owning habit (RLS EXISTS policy). No streak semantics in schema.';

-- Server controls habit timestamps: insert values replaced, created_at immutable on update.
create or replace function public.set_habit_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.updated_at := now();
  else
    new.created_at := old.created_at;
    new.updated_at := now();
  end if;

  return new;
end;
$$;

create trigger habits_set_updated_at
before insert or update on public.habits
for each row execute function public.set_habit_updated_at();

alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;

revoke all on table public.habits from anon;
revoke all on table public.habits from authenticated;
revoke all on table public.habit_completions from anon;
revoke all on table public.habit_completions from authenticated;

grant select, insert, update, delete on table public.habits to authenticated;
grant select, insert, delete on table public.habit_completions to authenticated;
grant usage on schema public to authenticated;

create policy habits_select_own
  on public.habits
  for select
  to authenticated
  using (user_id = auth.uid());

create policy habits_insert_own
  on public.habits
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy habits_update_own
  on public.habits
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy habits_delete_own
  on public.habits
  for delete
  to authenticated
  using (user_id = auth.uid());

-- Completions inherit access from the parent habit's owner.
create policy habit_completions_select_own
  on public.habit_completions
  for select
  to authenticated
  using (
    exists (
      select 1 from public.habits h
      where h.id = habit_completions.habit_id and h.user_id = auth.uid()
    )
  );

create policy habit_completions_insert_own
  on public.habit_completions
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.habits h
      where h.id = habit_completions.habit_id and h.user_id = auth.uid()
    )
  );

create policy habit_completions_delete_own
  on public.habit_completions
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.habits h
      where h.id = habit_completions.habit_id and h.user_id = auth.uid()
    )
  );

revoke all on function public.set_habit_updated_at() from public;
