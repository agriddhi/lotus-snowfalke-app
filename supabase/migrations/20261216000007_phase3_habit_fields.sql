-- Lotus + Snowflake — Phase 3 habit fields (Milestone 5 extension)
-- Append-only migration; existing rows get safe defaults.
-- Category/frequency/schedule/reminder are owner-only habit metadata.

alter table public.habits
  add column category text not null default 'personal-care'
    check (category in ('learning', 'health', 'personal-care', 'productivity', 'mindfulness', 'creativity')),
  add column frequency text not null default 'daily'
    check (frequency in ('daily', 'weekdays', 'weekly')),
  add column scheduled_days integer[] not null default '{}'
    check (cardinality(scheduled_days) <= 7 and scheduled_days <@ array[0,1,2,3,4,5,6]),
  add column reminder_time text
    check (reminder_time is null or reminder_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');

comment on column public.habits.scheduled_days is
  'JS weekday numbers (0=Sun..6=Sat) for weekly frequency; daily/weekdays derive theirs.';
comment on column public.habit_completions.completion_date is
  'Local calendar day the habit was completed; blank days are never punished.';
