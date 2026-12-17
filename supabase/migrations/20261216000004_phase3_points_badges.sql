-- Lotus + Snowflake — Phase 3 points ledger + badges (increment 5)
-- Supabase/PostgreSQL migration. No seed user data (badge definitions only).
--
-- Points are an internal, non-cash reward. The ledger is append-only:
-- authenticated users get SELECT on their own rows and NO direct
-- insert/update/delete. Earning happens only through the
-- SECURITY DEFINER award_points() RPC, which pins user_id to
-- auth.uid(), validates the reason, enforces idempotency
-- (unique user + key) and a daily earning cap. Badges are awarded
-- by award_eligible_badges() from real activity-table counts.

create table public.badge_definitions (
  id text primary key,
  name text not null,
  description text not null,
  icon text not null,
  created_at timestamptz not null default now()
);

insert into public.badge_definitions (id, name, description, icon) values
  ('first-steps', 'First Steps', 'Complete your first daily check-in', '🌱'),
  ('gentle-week', 'Gentle Week', 'Check in on 3 different days', '🪷'),
  ('journal-heart', 'Journal Heart', 'Save your first journal entry', '✎'),
  ('storyteller', 'Storyteller', 'Save 5 journal entries', '📖'),
  ('tiny-wins', 'Tiny Wins', 'Complete habits 10 times in total', '✓'),
  ('pet-friend', 'Pet Friend', 'Welcome your pet companion', '🐾')
on conflict (id) do nothing;

create table public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  delta integer not null check (delta <> 0 and delta between -1000 and 1000),
  reason text not null check (reason in (
    'daily_checkin',
    'habit_completion',
    'journal_entry',
    'pet_interaction',
    'pet_treat'
  )),
  reference_date date not null,
  idempotency_key text not null
    check (char_length(btrim(idempotency_key)) > 0 and char_length(idempotency_key) <= 120),

  created_at timestamptz not null default now(),

  constraint points_ledger_user_key_unique unique (user_id, idempotency_key)
);

create index points_ledger_user_created_idx
  on public.points_ledger (user_id, created_at desc);
create index points_ledger_user_refdate_idx
  on public.points_ledger (user_id, reference_date);

create table public.user_badges (
  user_id uuid not null references auth.users (id) on delete cascade,
  badge_id text not null references public.badge_definitions (id) on delete cascade,
  earned_at timestamptz not null default now(),

  primary key (user_id, badge_id)
);

comment on table public.points_ledger is
  'Append-only points history. No direct client writes: earning goes through award_points() only.';
comment on table public.user_badges is
  'Badges earned by a user, awarded by award_eligible_badges() from real activity counts.';

alter table public.badge_definitions enable row level security;
alter table public.points_ledger enable row level security;
alter table public.user_badges enable row level security;

revoke all on table public.badge_definitions from anon;
revoke all on table public.badge_definitions from authenticated;
revoke all on table public.points_ledger from anon;
revoke all on table public.points_ledger from authenticated;
revoke all on table public.user_badges from anon;
revoke all on table public.user_badges from authenticated;

grant select on table public.badge_definitions to authenticated;
grant select on table public.points_ledger to authenticated;
grant select on table public.user_badges to authenticated;
grant usage on schema public to authenticated;

create policy badge_definitions_select_all
  on public.badge_definitions
  for select
  to authenticated
  using (true);

create policy points_ledger_select_own
  on public.points_ledger
  for select
  to authenticated
  using (user_id = auth.uid());

create policy user_badges_select_own
  on public.user_badges
  for select
  to authenticated
  using (user_id = auth.uid());

-- Daily earning cap (points per reference_date, positive deltas).
-- Fixed in SQL so clients cannot bypass it.
create or replace function public.award_points(
  p_reason text,
  p_reference_date date,
  p_idempotency_key text
)
returns table (
  awarded boolean,
  entry_id uuid,
  delta integer,
  reason text,
  reference_date date,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_amount integer;
  v_today_total integer;
  v_row public.points_ledger;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;

  v_amount := case p_reason
    when 'daily_checkin' then 10
    when 'habit_completion' then 5
    when 'journal_entry' then 5
    when 'pet_interaction' then 2
    when 'pet_treat' then 2
    else null
  end;
  if v_amount is null then
    raise exception 'unknown points reason';
  end if;
  if p_reference_date is null
     or p_idempotency_key is null
     or char_length(btrim(p_idempotency_key)) = 0
     or char_length(p_idempotency_key) > 120 then
    raise exception 'invalid award input';
  end if;

  -- Idempotency first: same key returns the existing row, awarded=false.
  select l.* into v_row
  from public.points_ledger l
  where l.user_id = auth.uid() and l.idempotency_key = p_idempotency_key;
  if found then
    return query select false, v_row.id, v_row.delta, v_row.reason, v_row.reference_date, v_row.created_at;
    return;
  end if;

  -- Daily cap across positive earnings for the reference date.
  select coalesce(sum(l.delta), 0) into v_today_total
  from public.points_ledger l
  where l.user_id = auth.uid()
    and l.reference_date = p_reference_date
    and l.delta > 0;
  if v_today_total + v_amount > 50 then
    return query select false, null::uuid, 0, p_reason, p_reference_date, now();
    return;
  end if;

  insert into public.points_ledger (user_id, delta, reason, reference_date, idempotency_key)
  values (auth.uid(), v_amount, p_reason, p_reference_date, p_idempotency_key)
  returning * into v_row;

  return query select true, v_row.id, v_row.delta, v_row.reason, v_row.reference_date, v_row.created_at;
end;
$$;

create or replace function public.get_points_balance()
returns bigint
language sql
security definer
stable
set search_path = ''
as $$
  select coalesce(sum(delta), 0)::bigint
  from public.points_ledger
  where user_id = auth.uid();
$$;

-- Award every badge whose real-activity threshold the caller now meets.
-- Returns the badge ids newly awarded by this call.
create or replace function public.award_eligible_badges()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_new text[] := '{}';
  v_count integer;
begin
  if v_user is null then
    raise exception 'authentication required';
  end if;

  -- first-steps: any check-in
  if exists (select 1 from public.check_ins where user_id = v_user) then
    insert into public.user_badges (user_id, badge_id)
    values (v_user, 'first-steps')
    on conflict do nothing;
    if found then v_new := array_append(v_new, 'first-steps'); end if;
  end if;

  -- gentle-week: check-ins on 3+ distinct days
  select count(distinct checkin_date) into v_count
  from public.check_ins where user_id = v_user;
  if v_count >= 3 then
    insert into public.user_badges (user_id, badge_id)
    values (v_user, 'gentle-week')
    on conflict do nothing;
    if found then v_new := array_append(v_new, 'gentle-week'); end if;
  end if;

  -- journal-heart / storyteller
  select count(*) into v_count
  from public.journal_entries where user_id = v_user;
  if v_count >= 1 then
    insert into public.user_badges (user_id, badge_id)
    values (v_user, 'journal-heart')
    on conflict do nothing;
    if found then v_new := array_append(v_new, 'journal-heart'); end if;
  end if;
  if v_count >= 5 then
    insert into public.user_badges (user_id, badge_id)
    values (v_user, 'storyteller')
    on conflict do nothing;
    if found then v_new := array_append(v_new, 'storyteller'); end if;
  end if;

  -- tiny-wins: 10+ habit completions in total
  select count(*) into v_count
  from public.habit_completions c
  join public.habits h on h.id = c.habit_id
  where h.user_id = v_user;
  if v_count >= 10 then
    insert into public.user_badges (user_id, badge_id)
    values (v_user, 'tiny-wins')
    on conflict do nothing;
    if found then v_new := array_append(v_new, 'tiny-wins'); end if;
  end if;

  -- pet-friend: pet row exists
  if exists (select 1 from public.pets where user_id = v_user) then
    insert into public.user_badges (user_id, badge_id)
    values (v_user, 'pet-friend')
    on conflict do nothing;
    if found then v_new := array_append(v_new, 'pet-friend'); end if;
  end if;

  return to_jsonb(v_new);
end;
$$;

revoke all on function public.award_points(text, date, text) from public;
revoke all on function public.get_points_balance() from public;
revoke all on function public.award_eligible_badges() from public;
grant execute on function public.award_points(text, date, text) to authenticated;
grant execute on function public.get_points_balance() to authenticated;
grant execute on function public.award_eligible_badges() to authenticated;
