-- Lotus + Snowflake — Phase 3 rhythm + period entries (Milestone 6)
-- Supabase/PostgreSQL migration. No seed or real user data.
-- Rhythm entries: one per user per day, owner-only RLS.
-- Period entries: SEPARATE table, separate policies, opt-in in the UI.
-- No diagnosis or prediction logic lives in the database.

create table public.rhythm_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  entry_date date not null,
  energy smallint check (energy is null or (energy >= 1 and energy <= 5)),
  mood smallint check (mood is null or (mood >= 1 and mood <= 5)),
  focus smallint check (focus is null or (focus >= 1 and focus <= 5)),
  social smallint check (social is null or (social >= 1 and social <= 5)),
  sleep_hours numeric(4,1)
    check (sleep_hours is null or (sleep_hours >= 0 and sleep_hours <= 24)),
  note text not null default ''
    check (char_length(note) <= 500),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint rhythm_entries_user_day_unique unique (user_id, entry_date)
);

create index rhythm_entries_user_date_idx
  on public.rhythm_entries (user_id, entry_date desc);

create table public.period_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  start_date date not null,
  note text not null default ''
    check (char_length(note) <= 500),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint period_entries_user_start_unique unique (user_id, start_date)
);

create index period_entries_user_start_idx
  on public.period_entries (user_id, start_date desc);

comment on table public.rhythm_entries is
  'Private daily rhythm self-ratings; owner-only via RLS. Descriptive patterns only — no medical inference.';
comment on table public.period_entries is
  'SEPARATE opt-in period start records; owner-only via RLS, never joined into public/social features.';

create or replace function public.set_rhythm_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$ begin
  if tg_op = 'INSERT' then
    new.created_at := now(); new.updated_at := now();
  else
    new.created_at := old.created_at; new.updated_at := now();
  end if;
  return new;
end; $$;

create trigger rhythm_entries_set_updated_at
before insert or update on public.rhythm_entries
for each row execute function public.set_rhythm_updated_at();

create or replace function public.set_period_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$ begin
  if tg_op = 'INSERT' then
    new.created_at := now(); new.updated_at := now();
  else
    new.created_at := old.created_at; new.updated_at := now();
  end if;
  return new;
end; $$;

create trigger period_entries_set_updated_at
before insert or update on public.period_entries
for each row execute function public.set_period_updated_at();

alter table public.rhythm_entries enable row level security;
alter table public.period_entries enable row level security;

revoke all on table public.rhythm_entries from anon;
revoke all on table public.rhythm_entries from authenticated;
revoke all on table public.period_entries from anon;
revoke all on table public.period_entries from authenticated;

grant select, insert, update, delete on table public.rhythm_entries to authenticated;
grant select, insert, update, delete on table public.period_entries to authenticated;
grant usage on schema public to authenticated;

create policy rhythm_entries_select_own
  on public.rhythm_entries for select to authenticated
  using (user_id = auth.uid());
create policy rhythm_entries_insert_own
  on public.rhythm_entries for insert to authenticated
  with check (user_id = auth.uid());
create policy rhythm_entries_update_own
  on public.rhythm_entries for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy rhythm_entries_delete_own
  on public.rhythm_entries for delete to authenticated
  using (user_id = auth.uid());

create policy period_entries_select_own
  on public.period_entries for select to authenticated
  using (user_id = auth.uid());
create policy period_entries_insert_own
  on public.period_entries for insert to authenticated
  with check (user_id = auth.uid());
create policy period_entries_update_own
  on public.period_entries for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy period_entries_delete_own
  on public.period_entries for delete to authenticated
  using (user_id = auth.uid());

revoke all on function public.set_rhythm_updated_at() from public;
revoke all on function public.set_period_updated_at() from public;
