-- Lotus + Snowflake — Phase 2 timestamp integrity hardening
-- Append-only migration; no user data changes; no seed.
-- Client-supplied created_at + updated_at are not trusted; server controls them.

create or replace function public.set_profile_updated_at()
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

-- Replace Phase 2's update-only trigger with insert + update timestamp protection.
drop trigger if exists profiles_set_updated_at on public.profiles;

create trigger profiles_set_updated_at
before insert or update on public.profiles
for each row execute function public.set_profile_updated_at();

revoke all on function public.set_profile_updated_at() from public;
