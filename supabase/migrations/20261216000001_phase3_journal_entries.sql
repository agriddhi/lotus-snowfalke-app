-- Lotus + Snowflake — Phase 3 journal entries (server persistence, increment 2)
-- Supabase/PostgreSQL migration. No seed or real user data.
-- Private journal entries: owner-only access, never public by default.
-- Service validation + RLS both required; RLS is defense in depth.

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,

  title text not null default ''
    check (char_length(title) <= 120),
  body text not null
    check (char_length(btrim(body)) > 0 and char_length(body) <= 5000),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index journal_entries_user_updated_idx
  on public.journal_entries (user_id, updated_at desc);

comment on table public.journal_entries is
  'Private journal entries; owner-only via RLS. Sensitive free text — never public, never log.';
comment on column public.journal_entries.body is
  'User-written private journal text; owner-only access enforced by RLS + service checks.';

-- Server controls timestamps: insert values replaced, created_at immutable on update.
create or replace function public.set_journal_entry_updated_at()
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

create trigger journal_entries_set_updated_at
before insert or update on public.journal_entries
for each row execute function public.set_journal_entry_updated_at();

alter table public.journal_entries enable row level security;

revoke all on table public.journal_entries from anon;
revoke all on table public.journal_entries from authenticated;

grant select, insert, update, delete on table public.journal_entries to authenticated;
grant usage on schema public to authenticated;

create policy journal_entries_select_own
  on public.journal_entries
  for select
  to authenticated
  using (user_id = auth.uid());

create policy journal_entries_insert_own
  on public.journal_entries
  for insert
  to authenticated
  with check (user_id = auth.uid());

create policy journal_entries_update_own
  on public.journal_entries
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy journal_entries_delete_own
  on public.journal_entries
  for delete
  to authenticated
  using (user_id = auth.uid());

revoke all on function public.set_journal_entry_updated_at() from public;
