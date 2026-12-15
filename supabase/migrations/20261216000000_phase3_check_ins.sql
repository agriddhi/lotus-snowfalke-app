-- Lotus + Snowflake — Phase 3 check-ins (server persistence, increment 1)
-- Supabase/PostgreSQL migration. No seed or real user data.
-- One private check-in per user per local day. Application validation +
-- server service checks are still required; RLS is defense in depth.
-- Sensitive wellbeing data: owner-only access, never public by default.

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  -- Local calendar day supplied by the client and validated in the service.
  checkin_date date not null,
  mood text not null
    check (mood in ('calm', 'happy', 'tired', 'excited', 'sad')),
  energy smallint not null
    check (energy between 1 and 5),
  kind_step text not null default ''
    check (char_length(kind_step) <= 120),
  note text not null default ''
    check (char_length(note) <= 1000),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint check_ins_user_day_unique unique (user_id, checkin_date)
);

create index check_ins_user_date_idx
  on public.check_ins (user_id, checkin_date desc);

comment on table public.check_ins is
  'Private daily check-ins; exactly one per user per day, owner-only via RLS.';
comment on column public.check_ins.note is
  'Sensitive free text entered by the user; owner-only, never public, never log.';

-- Server controls timestamps: insert values replaced, created_at immutable on update.
create or replace function public.set_check_in_updated_at()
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

create trigger check_ins_set_updated_at
before insert or update on public.check_ins
for each row execute function public.set_check_in_updated_at();

alter table public.check_ins enable row level security;

-- No anonymous access. Authenticated gets only what the policies below grant.
revoke all on table public.check_ins from anon;
revoke all on table public.check_ins from authenticated;

grant select, insert, update, delete on table public.check_ins to authenticated;
grant usage on schema public to authenticated;

create policy check_ins_select_own
  on public.check_ins
  for select
  to authenticated
  using (user_id = auth.uid());

create policy check_ins_insert_own
  on public.check_ins
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy check_ins_update_own
  on public.check_ins
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy check_ins_delete_own
  on public.check_ins
  for delete
  to authenticated
  using (user_id = auth.uid());

revoke all on function public.set_check_in_updated_at() from public;
