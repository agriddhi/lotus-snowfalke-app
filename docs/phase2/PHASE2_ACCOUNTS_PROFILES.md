# Phase 2 — Accounts + Profiles Foundation (Verified Provider-Independent Increment)

**Status:** Partial foundation; **not full Phase 2; not connected to Supabase; not product-owner finalization; no real users.**  
**Date:** 2026-12-08  
**Approval received:** `move to phase 2`; Phase 1 verified checkpoint `06a56cd`; **does not invent approval of pending Phase 0/1/legal/username/provider choices.**  
**Branch:** `phase-2-accounts-profiles`.  
**Source:** `AGENTS.md`; `PROJECT_PLAN.md` Phase 2; kit safety + privacy + D-009 + D-011 + D-017 `[proposed]`; `docs/phase0/USERNAME_RULES.md`; `docs/phase0/PRIVACY_SAFETY_AND_AGE_REQUIREMENTS.md`.

## Goal + smallest verified scope

Establish safe provider-independent account/profile building blocks for a later Supabase integration, with real PostgreSQL verification where possible. **Not** build full authentication + public profiles + all Phase 2 or any Phase 3 Lotus feature; **not** Snowflake. No screenshots, real data, invented provider results, secrets, or production claims.

### Added

- `src/lib/accounts/username.ts` + tests:
  - Conservative **proposed** username baseline, pending product-owner approval + inappropriate-name + impersonation review:
    - 3–24 characters
    - ASCII letters + numbers + `_`
    - no surrounding whitespace
    - no leading/trailing `_`
    - no repeated `__`
    - no reserved names
    - case-insensitive canonical lowercase key
    - reject invalid input rather than silently trimming/transforming
    - safe generic error messages; no claim whether an account already exists.
  - Kit `USERNAME_RULES.md` not silently promoted from Proposed to Confirmed.
- `src/lib/accounts/profile.ts` + tests:
  - One profile per authenticated user; username only; no invented separate display name.
  - No invented ids/timestamps; id must be supplied by authenticated account layer later.
  - **Private + opt-in-off defaults:** `profile_visibility=private`; `journal_private=true`; `check_ins_private=true`; `health_data_opt_in=false`; `sensitive_modules_enabled=false`; `reminders_enabled=false`.
  - Database insert mapper; no public sharing + no sensitive data.
- `src/lib/accounts/profile-policy.ts` + tests:
  - `canPerformProfileAction(authenticatedUserId, profileOwnerId, action)` returns true **only** when authenticated id + owner id match for read/create/update/delete.
  - No admin/moderator bypass in Phase 2; no reliance on hidden UI; provider RLS + server-side checks required.
- `supabase/migrations/20261208000000_phase2_profiles.sql`:
  - `public.profiles`, one row per `auth.users.id`, `on delete cascade`; no real `auth.users` created in app migration; no seed.
  - Fields + DB checks for safe username + reserved + format + case-insensitive `username_lower`; unique index on `username_lower`.
  - `created_at`, `updated_at`, `set_profile_updated_at` trigger.
  - Private + opt-in-off fields; `profile_visibility` currently only `private`; journal + check-in private preferences; health + sensitive + reminder defaults; no sensitive data in profile.
  - **RLS enabled.** `anon` access revoked; only `authenticated` granted table privileges subject to policies.
  - `profiles_select_own`, `profiles_insert_own`, `profiles_update_own`, `profiles_delete_own`, all scoped `id = auth.uid()` + insert/update `with check id = auth.uid()`.
  - No public policy; no service-role policy; **service-role server key must never be client-exposed + any server service-role path must independently authorize + validate; RLS bypass isn't authorization.**
  - No custom password storage; reputable Supabase Auth still required; no auth schema in migration.
  - No username rename + account recovery + account export/deletion flow yet; profile delete policy alone isn't account deletion.
- `.env.example`: commented **safe placeholders** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` `[currently unused; verified Supabase docs; no secrets; no service-role key]`.
- Checkpoint + changelog + proposed `D-021` `[Phase 2 scope + verified boundary]` + `D-022` `[conservative username baseline + private profile defaults; pending approval]`.

## Automated verification `[actual results; not invented]`

Run `npm.cmd run check`. Phase 2 `npm.cmd test` result: **8 test files / 48 tests passed**. Full `npm.cmd run check` `[lint + typecheck + tests + build]` result `[recorded in checkpoint/changelog]`.

### Real PostgreSQL + RLS tests `[PGlite; not mocks; not Supabase Cloud]`

`src/lib/accounts/profile-rls.test.ts` creates an in-memory PostgreSQL database, minimal `auth.users`, `auth.uid`, `authenticated`, `anon`, synthetic users A + B, runs the **actual migration**, and tests:

- table created; generated lowercase; private + opt-in-off + timestamps
- case-insensitive unique username across users
- invalid + reserved names; no leading/trailing/repeated `_`; no invalid spaces/punctuation/Unicode; length; `public` rejected
- user B cannot read / update username / update privacy / delete user A
- user B cannot insert user A id + cannot take it over; cannot reassign own id to user A/B or steal username `[case-insensitive uniqueness + WITH CHECK + PK checks as applicable]`
- own read + update + delete works
- anonymous read + insert denied
- no real user data; no persistent test records; test DB closed.

**What PGlite does *not* verify:** actual Supabase Auth JWT mapping + `auth.uid()`, Supabase API grants + Data API exposure, Supabase migration history + SQL editor application, Supabase Auth trigger profile creation, provider rate limits + account enumeration + email/SMTP + recovery + session + OAuth + passwordless + MFA + age + consent + legal + actual account + real project + production + backup + restore + scaling + service-role safety test + `supabase test db`, OR two real Supabase test accounts. Actual **Supabase Cloud two-user test remains blocked.**

### Type + app checks `[Phase 2 changes re-run]`

- `npm.cmd run lint` + `npm.cmd run typecheck` + `npm.cmd test` + `npm.cmd run build`, then `npm.cmd run check`; actual results recorded.
- No rendered app change in Phase 2; Phase 1 62-check + Lighthouse results are not re-claimed as Phase 2 provider verification.
- No secret scan finding + no unrelated artifacts; Git scan details in checkpoint `[re-run]`.

## Security + privacy requirements for later provider connection `[not satisfied merely by migration]`

- **Reputable Supabase Auth; no custom password storage.** Verify current provider terms + supported auth method; recovery + rate limits + anti-enumeration + anti-spam + brute-force + session + account + logout; verify secure email + custom SMTP `[if used]`; no invented capability.
- **15+ age + consent + minor + legal + privacy + platform + community review** `[D-011 pending]`; no age check invented; no collection unnecessary; no targeted ads/profiling; no sensitive personal data; verify jurisdiction + guardian + parental + data processing + retention + location + export + deletion + incident + accessibility + community + clinical + privacy + production.
- **Authorization server + database + not UI.** Apply migration to test Supabase project only after approval; verify RLS + grants + `auth.uid` + anonymous + user B can't read/write/delete A + service-role server checks + no secret in client + no private data in logs/URLs + no enumeration + rate limits + injection + rendering + safe test accounts + synthetic test data + no real private test content.
- **Username details pending:** inappropriate + harassing + impersonation + profanity + confusable + Unicode + rename + reserved + deletion-release + account recovery + legal + moderation; current checks are conservative proposed baseline; verify generated uniqueness + concurrency + reserved list + availability checks + rate limits + no enumeration + safe errors + no silently changing Confirmed.
- **Private by default.** Journal + check-in + health + budgets + sensitive + distress data private; no auto-share; no Snowflake; no ads; no analytics; no external AI; no medical + financial + clinical claims; no shame; no scarcity; no placeholder.
- **Settings + recovery + retention + export/deletion** `[design pending; implement later verified milestones]`; no account + recovery UI in this increment; profile `delete` policy doesn't erase `auth.users`, ledger, backups, or other records; no silently cascading unapproved deletion; verify recovery plan + reversibility + no unrelated data loss + no secrets.
- **Secrets + environment:** `.env` + `.env.local` ignored; no real keys + user data + database dumps + logs + screenshots in Git/prompts; server-only `SUPABASE_SERVICE_ROLE_KEY` only if separately required + verified + server-side + never client + never committed; `.env.example` placeholders only; no secrets printed in verification. Verify `.gitignore` + Git scan + backup + restore + secret rotation + access + incident.

## Blockers `[must be reported; not faked]`

To finish Phase 2 need product-owner + provider + legal input:

1. **Supabase project + credentials:** no `NEXT_PUBLIC_SUPABASE_URL`, no `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, no `SUPABASE_SERVICE_ROLE_KEY`, no `DATABASE_URL`, no `SUPABASE_DB_URL`, no project ref; no `.env.local`; no Supabase account access; no verified project.
2. **Provider tooling:** no Supabase CLI, Docker, local PostgreSQL, `psql`; PGlite real PostgreSQL test used but **not** Supabase Local; no actual migration applied; no actual provider test.
3. **Product-owner choices:** auth method `[email/password vs passwordless vs OAuth; verify provider]`; recovery; username `[approve conservative baseline + inappropriate + rename + reserved + Unicode + legal/moderation]`; separate display name; account recovery; username + id rename; login/signup UI + copy + language + accessibility; age + consent; profile fields; privacy + reminders + sensitive + profile visibility `[private-only in migration; Snowflake separately]`; settings + export + deletion + retention; session + logout + account + privacy; data location + processing + commercial + legal.
4. **Provider verification:** current Supabase Free + paid + commercial + legal + privacy + DPA + retention + backup + restore + region + quota + scaling + cost + Vercel + production + source backup + account + incident `[public pricing checked earlier, not account]`; verify no paid add-on + no secrets + free-tier + capacity + test project + test data + cleanup; no claims.
5. **Phase 1 acceptance + pending Phase 0** `[visual references + image inspection + licensing + pet + etc.; not silently resolved]`; product owner `move to phase 2` not claimed to approve all.

### Append-only timestamp hardening `[offline verified; later migration]`

`supabase/migrations/20261208000100_profile_timestamp_guards.sql` preserves original migration + replaces only trigger `profiles_set_updated_at` + function `set_profile_updated_at`. On insert, server `now()` sets `created_at` + `updated_at`; client timestamps cannot override. On update, `created_at` remains `old.created_at`; `updated_at` is server `now()`; client cannot override. `BEFORE INSERT OR UPDATE`, safe `search_path`, no user data + no seed. Real PostgreSQL test runs original + hardening + verifies inserted `2000` values replaced + `created_at` unchanged + `updated_at` server-set. Full `npm.cmd run check` passed `[52 tests]`. No Supabase Cloud test + no production claim.

## Suggested next single task `[only when blockers resolved + approved]`

**Connect reputable Supabase Auth + profile persistence to the verified shell; apply migration to a safe test project; implement approved username signup + login + logout + recovery + profile read/update + privacy defaults + server checks + age/consent; test two synthetic users cannot access each other's private data + no service-role leakage + no duplicate + concurrent username + replay + injection + unauthorized + reversal; checkpoint.** Keep it a **small verified increment**; no full Lotus MVP; no Snowflake; no production; no paid service without explicit approval + free-tier + cost + privacy explanation.

### Safe manual setup checklist `[do not invent credentials; do not run on production]`

- Create/connect separate **test** Supabase project only after legal + privacy + free-tier + commercial + recovery + retention + backup + test-account approval.
- Copy `.env.example` to `.env.local` `[not `.env` in Next.js; not committed]`; fill `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from test project **Connect**; no service-role unless separately verified server-only + required; no secrets in chat/screenshots/Git.
- Use Supabase CLI + Docker/local Supabase or safe test project; inspect current docs; `npx supabase login`, `npx supabase link`, `npx supabase db push` **only after approval + verified project + backup + no production**; `npx supabase test db` **if pgTAP + local tools available**; don't run destructive `db reset` on any project containing user data.
- Configure approved auth + recovery + SMTP + rate limits + session + age + consent; no real private test data; safe synthetic users; run two-user + anonymous + server checks + tests + `npm.cmd run check`; inspect actual results; update checkpoint.
