-- Lotus + Snowflake — Phase 3 wellness sleep logs (Milestone 6)
-- Supabase/PostgreSQL migration. No seed or real user data.
-- One private sleep/wellness row per user per local day. Owner-only RLS;
-- health-adjacent data is never public and never exposed via profiles.

create table public.wellness_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  log_date date not null,
  sleep_hours numeric(4,1)
    check (sleep_hours is null or (sleep_hours >= 0 and sleep_hours <= 24)),
  quality smallint
    check (quality is null or (quality >= 1 and quality <= 5)),
  note text not null default ''
    check (char_length(note) <= 500),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint wellness_logs_user_day_unique unique (user_id, log_date)
);

create index wellness_logs_user_date_idx
  on public.wellness_logs (user_id, log_date desc);

comment on table public.wellness_logs is
  'Private sleep + daily wellness notes; owner-only via RLS. Sensitive — never public, never log contents.';

create or replace function public.set_wellness_updated_at()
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

create trigger wellness_logs_set_updated_at
before insert or update on public.wellness_logs
for each row execute function public.set_wellness_updated_at();

alter table public.wellness_logs enable row level security;

revoke all on table public.wellness_logs from anon;
revoke all on table public.wellness_logs from authenticated;
grant select, insert, update, delete on table public.wellness_logs to authenticated;
grant usage on schema public to authenticated;

create policy wellness_logs_select_own
  on public.wellness_logs for select to authenticated
  using (user_id = auth.uid());
create policy wellness_logs_insert_own
  on public.wellness_logs for insert to authenticated
  with check (user_id = auth.uid());
create policy wellness_logs_update_own
  on public.wellness_logs for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy wellness_logs_delete_own
  on public.wellness_logs for delete to authenticated
  using (user_id = auth.uid());

revoke all on function public.set_wellness_updated_at() from public;
