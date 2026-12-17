-- Lotus + Snowflake — Phase 3 accessories (points spending, increment 6)
-- Supabase/PostgreSQL migration. No seed user data (catalogue only).
--
-- Spending is atomic inside spend_accessory(): it checks the derived
-- ledger balance, appends one negative ledger row, and records
-- ownership — all in one transaction, pinned to auth.uid().
-- Clients get SELECT only on user_accessories; no direct writes.

create table public.accessory_definitions (
  id text primary key,
  name text not null,
  icon text not null,
  price integer not null check (price > 0 and price <= 100000),
  created_at timestamptz not null default now()
);

insert into public.accessory_definitions (id, name, icon, price) values
  ('star-clip', 'Star Clip', '⭐', 50),
  ('bow', 'Pink Bow', '🎀', 80),
  ('scarf', 'Cozy Scarf', '🧣', 120),
  ('crown', 'Tiny Crown', '👑', 250)
on conflict (id) do nothing;

create table public.user_accessories (
  user_id uuid not null references auth.users (id) on delete cascade,
  accessory_id text not null references public.accessory_definitions (id) on delete cascade,
  purchased_at timestamptz not null default now(),

  primary key (user_id, accessory_id)
);

comment on table public.user_accessories is
  'Accessories owned by a user, recorded only by spend_accessory(). Owned accessories are worn by the pet.';
comment on table public.accessory_definitions is
  'Points-priced accessory catalogue. Prices are internal points only — never real money.';

-- Allow the spending reason in the ledger check constraint.
alter table public.points_ledger
  drop constraint if exists points_ledger_reason_check;
alter table public.points_ledger
  add constraint points_ledger_reason_check
  check (reason in (
    'daily_checkin',
    'habit_completion',
    'journal_entry',
    'pet_interaction',
    'pet_treat',
    'accessory_purchase'
  ));

alter table public.accessory_definitions enable row level security;
alter table public.user_accessories enable row level security;

revoke all on table public.accessory_definitions from anon;
revoke all on table public.accessory_definitions from authenticated;
revoke all on table public.user_accessories from anon;
revoke all on table public.user_accessories from authenticated;

grant select on table public.accessory_definitions to authenticated;
grant select on table public.user_accessories to authenticated;
grant usage on schema public to authenticated;

create policy accessory_definitions_select_all
  on public.accessory_definitions
  for select
  to authenticated
  using (true);

create policy user_accessories_select_own
  on public.user_accessories
  for select
  to authenticated
  using (user_id = auth.uid());

create or replace function public.spend_accessory(
  p_accessory_id text,
  p_idempotency_key text
)
returns table (
  spent boolean,
  already_owned boolean,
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
  v_price integer;
  v_balance bigint;
  v_row public.points_ledger;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  if p_idempotency_key is null
     or char_length(btrim(p_idempotency_key)) = 0
     or char_length(p_idempotency_key) > 120 then
    raise exception 'invalid purchase input';
  end if;

  select d.price into v_price
  from public.accessory_definitions d
  where d.id = p_accessory_id;
  if not found then
    raise exception 'unknown accessory';
  end if;

  -- Already owned: idempotent success, no second charge.
  if exists (
    select 1 from public.user_accessories ua
    where ua.user_id = auth.uid() and ua.accessory_id = p_accessory_id
  ) then
    return query
      select false, true, null::uuid, 0, 'accessory_purchase'::text, current_date, now();
    return;
  end if;

  select coalesce(sum(l.delta), 0) into v_balance
  from public.points_ledger l
  where l.user_id = auth.uid();
  if v_balance < v_price then
    raise exception 'insufficient points';
  end if;

  insert into public.points_ledger (user_id, delta, reason, reference_date, idempotency_key)
  values (auth.uid(), -v_price, 'accessory_purchase', current_date, p_idempotency_key)
  returning * into v_row;

  insert into public.user_accessories (user_id, accessory_id)
  values (auth.uid(), p_accessory_id);

  return query
    select true, false, v_row.id, v_row.delta, v_row.reason, v_row.reference_date, v_row.created_at;
end;
$$;

revoke all on function public.spend_accessory(text, text) from public;
grant execute on function public.spend_accessory(text, text) to authenticated;
