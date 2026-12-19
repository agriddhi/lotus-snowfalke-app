-- Lotus + Snowflake — Phase 3 pet sanctuary (Milestone 7)
-- Supabase/PostgreSQL migration. No seed user data (catalogue only).
--
-- Extends the points catalogue with outfit/background/decoration/
-- room-object items purchasable through the existing atomic
-- spend_accessory() RPC, adds the pet's selected sanctuary items,
-- and adds get_points_totals() for lifetime earned/spent sums.
-- Selections are validated again in the service layer against the
-- caller's owned items; the CHECKs here bound the id space.

insert into public.accessory_definitions (id, name, icon, price) values
  ('spring-sweater', 'Spring Sweater', '🧶', 90),
  ('star-hoodie', 'Star Hoodie', '🌟', 160),
  ('rain-poncho', 'Rain Poncho', '☔', 140),
  ('sunset-garden', 'Sunset Garden', '🌇', 150),
  ('rainy-window', 'Rainy Window', '🌧️', 180),
  ('starry-night', 'Starry Night', '🌌', 220),
  ('flower-garland', 'Flower Garland', '🌺', 70),
  ('bunting', 'Party Bunting', '🎏', 60),
  ('star-lights', 'Star Lights', '⭐', 110),
  ('plant', 'Potted Plant', '🪴', 40),
  ('round-cushion', 'Round Cushion', '🍩', 80),
  ('toy-box', 'Toy Box', '🧸', 100),
  ('bookshelf', 'Little Bookshelf', '📚', 180)
on conflict (id) do nothing;

alter table public.pets
  add column if not exists selected_outfit text not null default 'none'
    check (selected_outfit in ('none', 'spring-sweater', 'star-hoodie', 'rain-poncho')),
  add column if not exists selected_background text not null default 'meadow'
    check (selected_background in ('meadow', 'cozy-room', 'sunset-garden', 'rainy-window', 'starry-night')),
  add column if not exists selected_decoration text not null default 'none'
    check (selected_decoration in ('none', 'flower-garland', 'bunting', 'star-lights')),
  add column if not exists selected_room_object text not null default 'none'
    check (selected_room_object in ('none', 'plant', 'round-cushion', 'toy-box', 'bookshelf'));

comment on column public.pets.selected_outfit is
  'Sanctuary outfit id; priced outfits require a user_accessories row (service-validated).';
comment on column public.pets.selected_background is
  'Sanctuary background id; meadow/cozy-room are free, others require ownership.';
comment on column public.pets.selected_decoration is
  'Wall decoration id; none is free, others require ownership.';
comment on column public.pets.selected_room_object is
  'Room object id; none is free, others require ownership.';

-- Lifetime totals for the owner only (pinned to auth.uid()).
create or replace function public.get_points_totals()
returns table (earned integer, spent integer)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  return query
    select
      coalesce(sum(l.delta) filter (where l.delta > 0), 0)::integer,
      coalesce(-sum(l.delta) filter (where l.delta < 0), 0)::integer
    from public.points_ledger l
    where l.user_id = auth.uid();
end;
$$;

revoke all on function public.get_points_totals() from public;
grant execute on function public.get_points_totals() to authenticated;
