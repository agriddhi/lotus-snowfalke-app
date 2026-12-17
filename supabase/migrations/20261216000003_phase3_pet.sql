-- Lotus + Snowflake — Phase 3 pet companion (server persistence, increment 4)
-- Supabase/PostgreSQL migration. No seed or real user data.
-- Exactly one private pet per user. Counters are incremented atomically
-- inside the database (record_pet_* functions), never client-set on update.

create table public.pets (
  user_id uuid primary key references auth.users (id) on delete cascade,

  name text not null
    check (char_length(btrim(name)) > 0 and char_length(name) <= 30),
  pets_given integer not null default 0
    check (pets_given >= 0 and pets_given <= 1000000),
  treats_given integer not null default 0
    check (treats_given >= 0 and treats_given <= 1000000),
  last_interact_date date,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.pets is
  'One private pet companion per user; owner-only via RLS. Counters increment atomically in DB functions.';

-- Server controls timestamps: insert values replaced, created_at immutable on update.
create or replace function public.set_pet_updated_at()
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

create trigger pets_set_updated_at
before insert or update on public.pets
for each row execute function public.set_pet_updated_at();

alter table public.pets enable row level security;

revoke all on table public.pets from anon;
revoke all on table public.pets from authenticated;

grant select, insert, update, delete on table public.pets to authenticated;
grant usage on schema public to authenticated;

create policy pets_select_own
  on public.pets
  for select
  to authenticated
  using (user_id = auth.uid());

create policy pets_insert_own
  on public.pets
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy pets_update_own
  on public.pets
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy pets_delete_own
  on public.pets
  for delete
  to authenticated
  using (user_id = auth.uid());

-- Atomic counter increments. SECURITY DEFINER bypasses RLS for the
-- statement itself, but every statement is pinned to auth.uid(), so a
-- caller can only ever touch their own pet row.
create or replace function public.record_pet_interaction(p_date date)
returns public.pets
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.pets;
begin
  update public.pets
  set pets_given = pets_given + 1,
      last_interact_date = p_date
  where user_id = auth.uid()
  returning * into v;
  return v;
end;
$$;

create or replace function public.record_pet_treat()
returns public.pets
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.pets;
begin
  update public.pets
  set treats_given = treats_given + 1
  where user_id = auth.uid()
  returning * into v;
  return v;
end;
$$;

revoke all on function public.set_pet_updated_at() from public;
revoke all on function public.record_pet_interaction(date) from public;
revoke all on function public.record_pet_treat() from public;
grant execute on function public.record_pet_interaction(date) to authenticated;
grant execute on function public.record_pet_treat() to authenticated;
