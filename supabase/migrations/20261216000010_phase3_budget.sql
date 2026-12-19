-- Lotus + Snowflake — Phase 3 budget (Milestone 6)
-- Supabase/PostgreSQL migration. No seed or real user data.
-- Transactions are private financial records: owner-only RLS, never
-- exposed via profiles/social, never connected to banks.
-- Amounts are integer cents CHECK-bounded; kind/category validated
-- again in the service layer.

create table public.budget_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  kind text not null check (kind in ('income', 'expense')),
  amount_cents integer not null
    check (amount_cents > 0 and amount_cents <= 100000000),
  category text not null
    check (category in (
      'Salary', 'Freelance', 'Gifts',
      'Food', 'Transport', 'Housing', 'Health', 'Learning', 'Fun', 'Other'
    )),
  note text not null default ''
    check (char_length(note) <= 120),
  txn_date date not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index budget_transactions_user_date_idx
  on public.budget_transactions (user_id, txn_date desc);

create table public.savings_goals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  target_cents integer not null default 0
    check (target_cents >= 0 and target_cents <= 100000000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.budget_transactions is
  'Private income/expense records in integer cents; owner-only via RLS. Never public/social.';
comment on table public.savings_goals is
  'One monthly savings target per user (cents); progress derived from transactions.';

create or replace function public.set_budget_updated_at()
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

create trigger budget_transactions_set_updated_at
before insert or update on public.budget_transactions
for each row execute function public.set_budget_updated_at();

create or replace function public.set_savings_goal_updated_at()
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

create trigger savings_goals_set_updated_at
before insert or update on public.savings_goals
for each row execute function public.set_savings_goal_updated_at();

alter table public.budget_transactions enable row level security;
alter table public.savings_goals enable row level security;

revoke all on table public.budget_transactions from anon;
revoke all on table public.budget_transactions from authenticated;
revoke all on table public.savings_goals from anon;
revoke all on table public.savings_goals from authenticated;

grant select, insert, update, delete on table public.budget_transactions to authenticated;
grant select, insert, update, delete on table public.savings_goals to authenticated;
grant usage on schema public to authenticated;

create policy budget_transactions_select_own
  on public.budget_transactions for select to authenticated
  using (user_id = auth.uid());
create policy budget_transactions_insert_own
  on public.budget_transactions for insert to authenticated
  with check (user_id = auth.uid());
create policy budget_transactions_update_own
  on public.budget_transactions for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy budget_transactions_delete_own
  on public.budget_transactions for delete to authenticated
  using (user_id = auth.uid());

create policy savings_goals_select_own
  on public.savings_goals for select to authenticated
  using (user_id = auth.uid());
create policy savings_goals_insert_own
  on public.savings_goals for insert to authenticated
  with check (user_id = auth.uid());
create policy savings_goals_update_own
  on public.savings_goals for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy savings_goals_delete_own
  on public.savings_goals for delete to authenticated
  using (user_id = auth.uid());

revoke all on function public.set_budget_updated_at() from public;
revoke all on function public.set_savings_goal_updated_at() from public;
