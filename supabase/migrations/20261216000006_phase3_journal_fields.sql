-- Lotus + Snowflake — Phase 3 journal fields (Milestone 5 extension)
-- Append-only migration; existing rows get safe defaults.
-- Mood/tags/collection/favourite are private owner-only journal metadata.

alter table public.journal_entries
  add column mood text
    check (mood is null or mood in ('calm', 'happy', 'tired', 'excited', 'sad')),
  add column tags text[] not null default '{}'
    check (cardinality(tags) <= 5),
  add column favourite boolean not null default false,
  add column collection text not null default 'Personal'
    check (collection in ('Personal', 'Gratitude', 'Reflection', 'Growth', 'Dreams', 'Letters'));

comment on column public.journal_entries.mood is
  'Optional mood tag chosen by the owner at write time; private like the entry itself.';
comment on column public.journal_entries.tags is
  'Up to 5 short owner tags for local filtering; private like the entry itself.';
