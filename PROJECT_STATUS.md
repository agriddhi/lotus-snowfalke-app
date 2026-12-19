# LOTUS + SNOWFLAKE — PROJECT STATUS

> Update this file at the end of every work session. This is the resume point.

## Current state

- **Current phase:** Phase 2 — Accounts, profiles + data foundation
- **Current milestone:** Provider-independent username + private profile + server ownership + Supabase-ready migration + actual PostgreSQL RLS verification; real Supabase connection blocked on approved project + credentials + choices; no full MVP
- **Overall status:** Phase 1 verified checkpoint `06a56cd`; Phase 2 `move to phase 2`; minimal verified foundation added; no Supabase Auth + profile persistence + full Phase 2 + Snowflake + production; no untested completion
- **Platform:** Installable, mobile-first PWA (confirmed); PWA actual installation + offline verification pending; no private-data caching claim
- **AI coding tool:** OpenCode in use for this session; long-term product-owner selection not silently inferred; kit D-005 pending
- **Technology stack:** Next.js `16.5.1` + React `19.3.1` + Tailwind CSS `4.3.3` + TypeScript verified; kit Next.js + Tailwind + Supabase + Vercel provisional; **Supabase + Vercel not connected**; Supabase-ready PostgreSQL migration + RLS tested in PGlite `[not Supabase Cloud]`; `@electric-sql/pglite` test-only added; public Supabase + Vercel pricing checked 2026-12-08; account + commercial + legal + provider + production verification pending
- **MVP scope:** Confirmed high-level kit scope; no scope expansion; pending choices in `PHASE0_QUESTIONS_FOR_FOUNDER.md`, `docs/phase0/USERNAME_RULES.md`, Phase 2 checkpoint not silently marked approved
- **Audience:** 15+ (confirmed; legal and minor-safety review required); no age verification invented
- **Project location:** `C:\Users\Gaupad\OneDrive\Desktop\lotus n snow-flake`; app + kit + docs in `Lotus_Snowflake\`; references in `refrences for uiux\`; logo in `finalproducts\`
- **Repository:** Local Git repo; Phase 1 committed `06a56cd` on `main`; Phase 2 branch `phase-2-accounts-profiles`; verified checkpoint committed; no remote; no secrets/user references/logo/unrelated work; original kit zip untouched; run `git log -1`

## Confirmed decisions

- Lotus is the personal development / reflection space.
- Snowflake is the social / creative space.
- The two share selected systems such as identity, rewards and customization.
- Development is primarily AI-assisted / prompt-driven.
- Platform is an installable, mobile-first PWA; native/Expo may be considered later.
- Provisional stack is Next.js + Tailwind + Supabase (auth, PostgreSQL, storage) + Vercel; verify free-tier limits in Phase 1.
- Lotus MVP: username signup, daily check-in, journal, habits, basic points ledger, badges, one pet and two themes.
- Snowflake development begins only after Lotus works and is approved.
- Audience is 15+; minor-safety rules and legal review are required before launch.
- Pixel-kawaii dark lilac/peach is the default theme, with a time-of-day animated background.
- Minimalist is the second free theme; other themes may be unlocked with points.
- Animation effects toggle and reduced-motion support are required.
- One pet at launch; mood/habits may influence animation, but no guilt/loss messaging.
- Layered backgrounds, sprite sheets and particles must be documented in `ASSETS.md`, including licenses/terms.
- Keep costs low and prefer free tiers during prototyping.
- Journals, health-related data and budgets are private by default.

## Pending decisions

- [ ] Review user's visual references. *(Local reference files inventoried + basic metadata extracted; actual image contents cannot be read by this model; founder mapping + image-capable review + license checks pending.)*
- [ ] Choose AI coding environment. *(Current OpenCode environment draft-evaluated; no product-owner selection.)*
- [ ] Verify provisional stack compatibility with selected AI builder. *(No app scaffold/test; no builder selected.)*
- [ ] Verify current Supabase/Vercel free-tier limits and terms. *(Public pricing pages checked 2026-12-08; actual account, commercial, privacy + legal + scaling + backup checks pending.)*
- [ ] Define detailed user flows and MVP acceptance criteria. *(Drafts created; product-owner + verified acceptance testing pending.)*
- [ ] Define username rules and age/consent onboarding requirements. *(Username-rule proposal drafted; age/consent details drafted; product-owner + legal approval pending.)*
- [ ] Define pet mood states and exact non-guilt-based behaviours. *(Non-punitive proposal + triggers drafted; pet type + art + sprite + final triggers pending; kit no-guilt constraints unchanged.)*
- [ ] Create initial theme tokens and asset pipeline. *(Requirements + reference checklist drafted; no token code + no verified assets; Phase 1 after approval.)*
- [x] Create repository. *(Local Git repo; Phase 1 + Phase 2 checkpoints; no remote; no secrets/user references committed.)*
- [ ] Create + verify production deployment plan. *(Draft checklist; no repo remote + no deployment; verify Vercel + provider + backup + restore + legal + secrets + costs + monitoring; Phase 1 after approval; recovery point = original zip + existing project + local Git; no secrets.)*

**Other Phase 0 drafts added/updated in this session:** target users + scope; navigation + Lotus/Snowflake relationship; privacy + safety + age; references + pet + design; local reference inventory; feature inventory; acceptance criteria; Phase 0 questions; no Confirmed decisions changed.

## Last completed work

- Initial product vision documented.
- `AGENTS.md` created and updated with confirmed platform, provisional stack, audience safeguards, MVP, visual, pet and asset requirements.
- `PROJECT_PLAN.md` updated to reflect Lotus-first MVP and gates before Snowflake.
- `DECISIONS.md` updated with D-004 through D-014.
- `ASSETS.md` added as an asset-license register template.
- No application code has been generated yet.
- **2026-12-08 session:** Phase 0 kit located on Desktop; kit files + references inspected by file name + basic metadata; local references inventoried; drafts created + checkpoint updated; original references + logo + `finalproducts` + `docs` + other project folders not modified; original zip untouched.
- No application code generated; no tests/lint/type checks/build run; no Git checkpoint; no deployment; no provider account verification; no shipping asset licensing verification; no image-content inspection; nothing marked product-owner approved.

## Next single task

Product owner tests: header `Create account` → confirm/sign-in → Settings username save; Daily Check-in and Journal save + reload persistence on device. Product owner runs all six Phase 3 migrations (`20261216000000_phase3_check_ins.sql`, `20261216000001_phase3_journal_entries.sql`, `20261216000002_phase3_habits.sql`, `20261216000003_phase3_pet.sql`, `20261216000004_phase3_points_badges.sql`, `20261216000005_phase3_accessories.sql`) in the Supabase SQL Editor (skip any reporting "already exists"), then tests signed-in sync/earning/spending + second-account isolation; owner also runs migrations 06+07 (journal/habit fields), 08+09+10 (wellness/rhythm/budget), and 11 (pet sanctuary) and live-tests those sections; then owner visual review of Snowflake previews (M8) + goals/tasks cloud persistence + remaining feature-page polish per owner direction (M1–M8 visual tweaks folded in). Historical Phase 0 review items above remain pending where not separately approved.

## Signup password-length feedback checkpoint — 2026-12-16

- **Product-owner report:** account creation failed with only the generic message. Diagnosis from screenshot + read-only auth-settings probe (no values printed): password field held 3 characters; Supabase requires ≥6 by default and the form hid that reason. Project/key pair itself verified healthy (auth health/settings 200 with key; email confirmation **on**).
- **Fix:** signup now validates length client-side before any network call, hints "Use at least 6 characters" under the field, sets `minLength`, and maps the provider's password-length error to that specific safe message. All other provider errors remain generic (no account-enumeration leak; existing sanitization tests unchanged).
- **Verification `[actual]`:** auth tests **8 passed** (2 new: short-password local rejection without calling Supabase; provider length-message mapping); full `npm.cmd run check` passed `[lint + typecheck clean; 26 files / 167 tests; build 13 routes]`. Live `/auth/signup` verified serving the hint. Actual account creation remains the product owner's next test (use 6+ characters; then confirm email from inbox/spam since confirmation is on).

---

## Points + badges increment 5 checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `1999f6b` (pet cloud).
- **Scope:** Server-authoritative points ledger + badges (earn-only this increment; spending/accessories next). Migration `20261216000004_phase3_points_badges.sql`: append-only `points_ledger` (no client insert/update/delete grants; SELECT own only), `badge_definitions` seed (6), `user_badges` (SELECT own), `award_points()` SECURITY DEFINER RPC pinned to `auth.uid()` with reason amounts (check-in 10, habit/journal 5, pet 2+2), unique `(user_id, idempotency_key)`, 50/day cap by reference date; `get_points_balance()` derived in SQL; `award_eligible_badges()` grants from real counts in check_ins/journal_entries/habits+completions/pets. **Product owner still needs to run this file in Supabase SQL Editor** (fifth Phase 3 migration).
- **Service/adapter:** `src/lib/points/` — award (validate → RPC → badge evaluation → derived balance), summary (balance, recent history without userId leakage in type, all badge definitions with earnedAt), fake-client adapter tests incl. raw-error sanitization, best-effort `tryAwardPoints` helper (points failure never fails the underlying save; replay with same key retries safely).
- **Wiring:** signed-in check-in save (+10/day), journal create (+5/entry), habit tick (+5/habit/day, untick never revokes), pet interact/treat (+2/day each) award best-effort after their cloud saves; Progress now Partial Prerender with Points & Badges panel (balance chip, earned/locked badges with dates, recent history; signed-out shows earn rules + sign-in prompt). Feature privacy copy updated from “no points yet” to accurate signed-in earning.
- **Verification `[actual]`:** targeted backend **3 files / 18 passed** after fixing SQL OUT-param ambiguity (qualified ledger columns), badge-list RPC returning jsonb + `array_append`, and two test/type issues (lint warning cleaned); full `npm.cmd run check` passed `[lint + typecheck clean; 36 files / 221 tests; build 13 routes, progress ◐]`. Live port-3001 signed-out Progress points panel verified. Signed-in earning + migration application remain product-owner tests.
- **Next:** Product owner runs all five Phase 3 migrations and tests signed-in earning + badge unlock + second-account isolation; then points spending (pet accessories via atomic spend RPC) increment 6, then reminders + account export/deletion evaluation. M1 theme review still pending before Milestone 2 layout work.

---

## Milestone 8 (Snowflake space foundation) checkpoint — 2026-12-18

- **Branch:** `complete-redesign`; previous checkpoint `3a7590f` (M7). No new SQL in M8 (previews only; no social tables yet).
- **Structure:** `src/app/snowflake/layout.tsx` wraps all Snowflake routes in the shared `AppShell` (same account/profile/points/theme) plus a `.snowflake-space` icy scope and `SnowflakeNav` tab bar. Section registry in `src/lib/snowflake.ts` (lib-tested: 11 hrefs, unique, real routes).
- **Screens (all real routes, all labelled previews with the shared `PREVIEW_NOTICE`):** Social home/feed (`/snowflake`, decorative aria-hidden feed skeleton + corner cards), Profile (`/snowflake/profile`, signed-in user's own identity shell + real badge catalogue names, public view explicitly not active), Friends, Communities, Private groups, Wish corner, Rant corner, Creative studio, Mini games, Challenges, Customization (`/snowflake/customize` embeds the **real** shared `ThemeToggle` and links the real Pet Sanctuary). Mock layouts are labelled skeletons — no fake people/posts/controls, no claim of live social features anywhere.
- **Safety gate:** `SafetyPanel` on home/friends/communities/groups/rant (+wish) lists the 8 pre-launch foundations (privacy controls, report, block, mute, moderation, rate limits, age safeguards, guidelines) as **Planned · pre-launch**; `/snowflake/guidelines` publishes the draft community guidelines text honestly labelled as a draft governing previews. No public social functionality exists to release yet.
- **Visual identity:** frost-blue gradient hero with clipped-crystal edges (relaxed in Minimalist), icy tab pills, dashed skeleton cards, snowflake motifs — scoped CSS only, shared theme tokens/account preserved.
- **Verification `[actual]`:** targeted snowflake/nav tests **3 files / 9 passed**; full `npm.cmd run check` passed `[lint + typecheck clean (one apostrophe + two Suspense-boundary fixes en route); 60 files / 331 tests; build 33 routes incl. 12 Snowflake routes, CHECK_EXIT=0]`. Live port-3001 probes: all 12 Snowflake routes 200 with Preview notice + tab nav. Owner visual review of the new icy identity pending.
- **Next:** Owner visual review of Snowflake previews; then goals/tasks cloud persistence increment and/or final feature-page polish per owner direction. Live social backend (with the safety foundations) remains a later, separately-gated phase. Vercel envs + migrations 06–11 + 2-account live pass still pending.

---

## Milestone 7 (pet sanctuary, points & rewards) checkpoint — 2026-12-18

- **Branch:** `complete-redesign`; previous checkpoint `66f721f` (M6).
- **Pet Sanctuary (`/lotus/pet`, upgraded in place):** dedicated scene with a large **original pixel-art cat** (asset A-011, 20×18 map-rendered in `src/components/pixel-cat.tsx`; the earlier smooth A-007 remains the small Home/onboarding mark). Shows pet name, mood, and current animation; tapping the cat or Interact plays the interaction animation. The cat stays inside the sanctuary panel (no floating overlay anywhere).
- **Animations:** Idle (bob + periodic blink), Blink, Walk, Jump, Happy, Sleep (closed eyes + breathing + zzz), Interaction — selectable via an animation picker; jump/happy/blink/interaction are transient and return to Idle. All motion is CSS gated by Pixel theme + effects-on + `prefers-reduced-motion` (static cat when motion is off). Mood wording remains guilt-free (Resting/Happy/Delighted only).
- **Customization (new catalogue kinds, same atomic spend RPC):** outfits (Spring Sweater 90 / Rain Poncho 140 / Star Hoodie 160), backgrounds (Sunlit Meadow + Cozy Room free; Sunset Garden 150 / Rainy Window 180 / Starry Night 220), wall decorations (Bunting 60 / Flower Garland 70 / Star Lights 110), room objects (Plant 40 / Round Cushion 80 / Toy Box 100 / Bookshelf 180), plus the 4 accessories. Selections persist on the pet (`selected_*` columns, migration `…0011_phase3_pet_sanctuary.sql` — **owner still needs to run it**) and are **server-validated against ownership** (`updateOwnPetCustomization`); buying auto-equips the item. Collection panel lists owned items with purchase dates; history panel shows pets/treats/last-hello/together-since.
- **Points & Rewards (`/lotus/rewards` upgraded):** balance + **lifetime earned/spent totals** (new SQL-side `get_points_totals()`, migration 11), 20-entry reward history, badges (earned/locked), and a catalogue section split into **Available / Locked / Your collection** with prices and points-needed. Earning remains backend-only via `award_points()` with idempotency keys + daily cap (no client-trusted values); spending via atomic `spend_accessory()`. **No user-to-user transfers** (and copy says so).
- **Verification `[actual]`:** targeted pet/points/accessories/pixel-cat tests **13 files / 62 passed** (incl. new migration-11 PGlite test: catalogue seed, column defaults, CHECK rejection, cross-user denial, totals isolation); full `npm.cmd run check` passed `[lint + typecheck clean; 59 files / 328 tests; build 22 routes, CHECK_EXIT=0]`. Live port-3001 probes: `/lotus/pet` + `/lotus/rewards` 200 with sanctuary/catalogue copy. Browser animation/customization/purchase flows remain product-owner tests.
- **Next:** Product owner runs migration 11 (11 total Phase 3 files; 06–10 may also still be pending), live-tests sanctuary signed-in (buy → equip → sync, replay purchase = no double charge); then goals/tasks cloud persistence increment and/or final feature-page polish per owner direction. Vercel envs + 2-account live pass still pending.

---

## Milestone 6 (wellness, rhythm, budget) checkpoint — 2026-12-18

- **Branch:** `complete-redesign`; previous checkpoint `0dd006a` (M5).
- **Wellness dashboard (`/lotus/wellness`):** replaces the reserved page — mood (28d bars) + energy (14d bars) history summarized from the user's own check-ins (local + signed-in cloud copies), sleep log with per-day upsert (hours/quality/note) + 14d sleep chart, weekly (7d) & monthly (30d) summaries, month calendar highlighting check-in/sleep days, personal-reflection panel gathering recent check-in + wellness notes. Cloud: migration `…0008_phase3_wellness.sql` (`wellness_logs`, unique user/day) + service/adapter — **owner still needs to run it**.
- **My Rhythm (`/lotus/rhythm`, new nav route):** optional daily energy/mood/focus/social (1–5)/sleep/note with per-day upsert, edit/delete; weekday-average pattern cards over the last 28 days (descriptive only). **Period tracking is a separate opt-in panel** (off by default, user-controlled checkbox, entries hidden-not-deleted when off) backed by its own table (`period_entries`) + service methods; only day-gaps between recorded starts are shown — no predictions, no diagnosis anywhere. Cloud: migration `…0009_phase3_rhythm.sql` — **owner still needs to run it**.
- **Budget (`/lotus/budget`):** replaces the reserved page — month cursor overview (income/expenses/remaining), add/edit/delete income & expense transactions (integer cents, fixed kind-checked categories, two-step delete), expense/income category bar charts, savings-goal target with progress (saved = month net floored at 0, labeled arithmetic not advice), current-vs-previous-month comparison table. Cloud: migration `…0010_phase3_budget.sql` (`budget_transactions` + `savings_goals`) + service/adapter — **owner still needs to run it**. Points stay entirely separate from money; no bank connection.
- **Privacy (spec D):** all three features use owner-only RLS on sensitive tables (`revoke … from anon/authenticated` + grant + `user_id = auth.uid()` policies, CHECK bounds mirrored in services, sanitized adapter errors, PGlite RLS tests proving other-user + anon denial). Database — not frontend hiding — is the access control; nothing health/financial is ever exposed via profiles/social.
- **Verification `[actual]`:** targeted lib/cloud/nav tests **11 files / 45 passed**; full `npm.cmd run check` passed `[lint + typecheck clean; 57 files / 320 tests; build 22 routes incl. new /lotus/rhythm, CHECK_EXIT=0]`. Live port-3001 probes: all three pages 200 with sync notices (signed-out state locally). Browser create/edit/chart flows + signed-in sync remain product-owner tests.
- **Next:** Product owner runs migrations 08+09+10 (10 total Phase 3 files), live-tests the three sections signed-in (incl. cross-account isolation spot-check); then goals/tasks cloud persistence increment and/or remaining feature-page polish per owner direction. Vercel envs + 2-account live pass still pending.

---

## Milestone 5 (journal, habits, goals) checkpoint — 2026-12-18

- **Branch:** `complete-redesign`; previous checkpoint `b23c41e` (M4).
- **Journal:** mood tag, tags (normalized ≤5), collection (Personal/Gratitude/Reflection/Growth/Dreams/Letters), favourite star, guided prompts (7 categories seeding body + collection), structured filters (mood/tag/collection/favourites/search/exact calendar day with clear-filters), calendar day-click filtering, entry chips. Cloud extension migration `…0006_phase3_journal_fields.sql` + service/adapter validation (mood/tags/favourite/collection server-checked) — **owner still needs to run it** (7th Phase 3 migration); signed-in sync carries new fields, legacy rows default safely.
- **Habits:** category (6), frequency (daily/weekdays/weekly + scheduled weekdays), optional reminder time (saved preference, displayed; firing rides the check-in reminder — labeled), full edit (name/category/frequency/schedule/reminder), scheduled-aware dots, 28-day consistency, 35-day heatmap (weekly view), monthly completion calendar (daily/weekly/monthly segmented views). Cloud extension migration `…0007_phase3_habit_fields.sql` + `updateOwnHabit` service/adapter — **owner still needs to run it**. No punishment language anywhere.
- **Goals & Tasks (new local slice):** reserved page replaced with a real manager — create goal (description/category/target date/priority), checkable milestones, tasks (one-off dated or daily/weekly recurring with per-day completions), per-goal progress bars, due/target/completion calendar, two-step goal delete, task delete. Versioned safe localStorage (`lotus-goals-v1` via `src/lib/goals.ts`, lib-tested parse/validate/progress). Device-only in this slice, labeled in UI; cloud tables/service are the next hardening increment. Home Goals widget now links to the real page.
- **Verification `[actual]`:** targeted lib/cloud/home tests **10 files / 67 passed** during development; full `npm.cmd run check` passed `[lint + typecheck clean (one JSX fragment + one TS narrowing fix en route); 48 files / 281 tests; build 21 routes, CHECK_EXIT=0]`. Live port-3001 probes verified journal prompts/mood fields, habit category/frequency fields, and goals page. Browser create/toggle/calendar flows remain product-owner tests.
- **Next:** Product owner runs migrations 06+07 (7 total), live-tests journal/habit new fields signed-in; then goals/tasks cloud persistence increment and/or Milestone 6 feature-page polish per owner direction. Vercel envs + 2-account live pass still pending.

---

## Milestone 4 (home sanctuary) checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `9312f80` (M3).
- **Scope:** Home rebuilt as modular sanctuary dashboard (`HomeDashboard`) with real data only — no invented statistics anywhere:
  - **Daily Check-in widget:** mood + energy + short reflection, save/edit with today status; signed-in saves also sync + earn via the same server action pattern as the Check-in page.
  - **Today's Overview:** habits today count + progress bar, check-in status, journal total, last-7 activity, points balance when signed in. (No tasks row — no tasks feature exists; nothing faked.)
  - **Pet Sanctuary:** large pet integrated in-scene (bob + heart pop), name/mood/counts, working Interact/Feed (local-first + signed-in sync incl. first-sync creation from device-only pets), Customize deep-link to Pet page shop. Only the user's pet is an animal character.
  - **Goals & Milestones:** top habits with today toggles + last-7 counts, honestly computed local milestones with next-milestone progress, links to Habits and the reserved Goals page (Phase 6).
  - **Personal Progress:** weekly bar chart (check-in + habit ticks + journal per day), mood/energy summaries from real entries.
  - **Daily Inspiration:** rotating affirmation + journal prompt, latest saved writing link — no fake saved-inspiration library.
  - **Quick actions:** New journal, Add habit, Add goal (reserved page), Daily check-in anchor, View progress.
  - **Personalization:** rearrange (↑/↓), hide widgets, restore defaults — persisted device-only in versioned safe storage (`lotus-home-layout-v1`, lib-tested parse/move/hide). Desktop positional grid follows the user's order; mobile stacks in order.
- **Server loader:** signed-in home merges cloud check-ins/habits/pet/accessories/balance over device stores (same merge semantics as feature pages); signed-out/unavailable stays device-only with no broken states. Home route is Partial Prerender.
- **Verification `[actual]`:** targeted home-layout/dashboard/nav tests passed after fixing a test-query race and one TS narrowing issue (goals widget date) plus two unused-variable lint warnings; full `npm.cmd run check` passed with true exit 0 `[lint + typecheck clean; 47 files / 266 tests; build 21 routes]`. Live port-3001 home verified (sanctuary hero + loading state served; widgets hydrate client-side). Owner device review of layout density/responsiveness is the M4 gate.
- **Next:** Milestone 5 feature-page polish to the reference boards (check-in/journal/habits/pet/progress/settings screens), folding in owner M1–M4 review tweaks. Owner dashboard blockers unchanged (Vercel envs, 6 migrations, live tests).

---

## Milestone 3 (onboarding + auth) checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `e376614` (M2 shell).
- **Welcome:** `/` is now a full welcome screen (no longer a redirect): owner logo, “Lotus”, tagline *Heal. Grow. Connect.*, Get Started → signup, Log In, honest no-account-needed path into Lotus. Layered time-of-day scenery behind (morning/day/dusk/night bands), theme-aware via M1 tokens. **No social-login buttons** — no external providers are configured.
- **Signup:** username (validated with the canonical username rules; passed as Supabase auth metadata so Settings pre-fills profile creation on first sign-in), email, password + confirm, visibility toggle, client-side validation (email format, username rules, ≥6 password, match, terms acknowledgement linking to new draft Terms/Privacy pages), mapped password-length error, generic errors otherwise (anti-enumeration preserved), success state links into onboarding.
- **Login:** email + password with visibility toggle, **Forgot password** flow (generic anti-enumeration confirmation; reset emails redirect to new `/auth/reset`), sign-up link retained. Reset page establishes the recovery session from the email link, validates new/confirm, updates via Supabase, and guides expired-link cases honestly.
- **Onboarding (`/onboarding`, skippable):** 6 steps — display name (local, used in header greeting), avatar choice (emoji presets, adopted by header Avatar), theme (real provider switching), pet name (real pet store), interests (device-only chips), summary + Enter Lotus. Progress bar, Back/Skip/Continue, no sensitive questions. Preferences in versioned safe localStorage (`lotus-onboarding-v1`).
- **Verification `[actual]`:** targeted onboarding/auth/welcome/ui/header tests **5 files / 23 passed** after fixing two test-query issues (ambiguous password label, duplicate status role — static hint role removed); full `npm.cmd run check` passed with true exit 0 `[lint clean (one setState-in-effect lint error fixed via lazy init); typecheck clean; 46 files / 262 tests; build 21 routes incl. /onboarding /terms /privacy /auth/reset]`. Live port-3001 probes verified welcome, signup fields, forgot link, reset page, onboarding shell, legal drafts. Real email sending/confirmation + reset completion remain product-owner live tests (Supabase mail settings).
- **Next:** Milestone 4 feature-page polish to the reference boards; owner dashboard steps (Vercel envs incl. service-role, 6 migrations, 2-account live pass) still pending and independent.

---

## Milestone 2 (shell + navigation) checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `7e323ca` (export/delete). Product owner instructed M2 directly; M1 visual review remains open for tweaks within M3.
- **Desktop:** persistent sidebar — owner logo + "Lotus / Heal. Grow. Connect.", **Lotus/Snowflake space switcher** (active state by route; Snowflake opens the redesigned preview page inside the shell), all 11 Lotus sections with icons (Home, Check-in, Journal, Habits, Goals, Wellness, Budget, Pet, Rewards, Progress, Settings), bottom profile block (real email/initial or Guest), real points balance link, and a working **collapse** toggle (icon rail via body dataset + grid change). Goals/Wellness/Budget open honest Phase 6 reserved pages; Rewards is a real page reusing the extracted `PointsPanel`.
- **Mobile:** compact header (logo, greeting/date/breadcrumb, points pill, notifications, account/avatar, appearance) + bottom bar (Home, Journal, raised **quick-add**, Habits, **More** sheet listing every section + Snowflake Explore). Quick-add sheet links to real feature pages. Desktop sidebar is never squeezed into mobile (separate nav elements, CSS breakpoint at 64rem).
- **Global header:** client greeting/date/breadcrumb by route, notifications menu with honest empty state + real links (no fake count), server-derived **points pill** (real balance signed-in; sign-in prompt signed-out; never invented numbers), existing auth links/avatar/theme menu retained.
- **Routing:** all items are real routes (17 build routes incl. new goals/wellness/budget/rewards + snowflake preview in shell); active states from `usePathname`; direct URL/refresh/back-forward are framework-native and verified by build + live probes. Navigation test updated (Snowflake now a deliberate switcher/More destination per M2 instruction — supersedes the earlier no-link expectation, recorded in D-051).
- **Verification `[actual]`:** targeted navigation/nav/header/ui tests **5 files / 15 passed** after fixing two test-query issues (exact-text match, duplicate desktop/mobile links — queries scoped with `within`); full `npm.cmd run check` passed `[lint clean after JSX-in-try fix; typecheck clean; 44 files / 253 tests; build 17 routes, all app routes Partial Prerender due shell loaders]`, plus a standalone `npm.cmd run build` confirming BUILD_EXIT=0 (earlier exit-1 was a PowerShell stderr-pipe artifact). Live port-3001 probes verified switcher/sections/collapse/More/points/greeting on home, goals, rewards, snowflake. No screenshot capture claimed — owner device review is the visual gate.
- **Next:** Milestone 3 — Home dashboard widgets from real local/cloud data (today check-in status, habits overview + progress bar, pet card, weekly chart), then feature-page polish. Owner blockers unchanged: Vercel envs, 6 migrations, live 2-account tests.

---

## Account export + deletion checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `97ee992` (reminders).
- **Export (working now):** signed-in Settings → “Download my data (JSON)” downloads one file combining this device's stores (check-ins, journal, habits, pet, reminders, preferences) with the account's cloud records via a verified server action (profile, check-ins ≤366, journal ≤366, habits ≤366, pet, full points ledger ≤1000 + balance, badges, accessories). Cloud failure keeps a device-only fallback download with an honest message; nothing is deleted by exporting.
- **Deletion (implemented, gated):** type-DELETE confirmation modal → verified-session server action → `deleteOwnAccount` core (unit-tested: auth required, sanitized errors) → server-only Supabase Admin `deleteUser` (cascades every owned row incl. ledger/badges/accessories), then local stores cleared + sign-out + redirect. **Requires `SUPABASE_SERVICE_ROLE_KEY` (server-only env, documented in `.env.example`, never `NEXT_PUBLIC_`)** — without it the UI shows an honest not-configured state and no delete button pretends to work. Signed-in live deletion remains a product-owner test once that key + migrations exist; agent created no test account.
- **Verification `[actual]`:** delete-core tests **3 passed**; full `npm.cmd run check` passed `[lint + typecheck clean; 42 files / 248 tests; build 13 routes]` (one TS deleter-signature fix en route). Live port-3001 signed-out Settings verified (reminders + sign-in-required intact; export/delete controls live in the signed-in profile section).
- **Next:** Product-owner live pass — Vercel env (public + service-role for deletion), 6 migrations, 2-account sync/earn/spend/export/delete tests — constitutes the Lotus MVP gate evidence; then M1 theme review → Milestone 2 layout, or Snowflake planning per owner direction.

---

## Check-in reminders (local) checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `96ebe91` (accessories test fix).
- **Scope:** Phase 3 item 10 local slice — reminder preferences in Settings (`src/lib/reminders.ts` + `ReminderSettings`): on/off toggle, time picker, browser Notification permission flow (explicit button only), scheduling via timeout in the open app/tab using service-worker registration with `Notification` fallback, re-armed daily after firing. Preferences persist in versioned safe localStorage (`lotus-reminders-v1`). **Honest limits stated in UI:** fires only while app/tab is open; no server push, Background Sync, or closed-app guarantee — true background push needs a separate VAPID/server increment and is not claimed. No account sync of reminder preferences in this slice.
- **Verification `[actual]`:** targeted reminders lib + component tests **2 files / 10 passed** (localStorage stubbed in jsdom); full `npm.cmd run check` passed `[lint clean after removing one unused eslint-disable comment (warning only); typecheck clean; 41 files / 245 tests; build 13 routes]`. Live port-3001 Settings verified (reminder section + open-tab copy served). Actual notification firing is a product-owner browser test (allow permission, set time ~1 minute ahead, keep tab open).
- **Next:** Account data export/deletion evaluation increment (export own cloud+local data as JSON; deletion design — deleting row data vs auth identity requires a server-only service-role path, explicitly not faked). M1 theme review still pending before Milestone 2.

---

## Accessories spending increment 6 checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `a201edb` (points/badges).
- **Scope:** Points spending for pet accessories (first spending increment).
  - Migration `supabase/migrations/20261216000005_phase3_accessories.sql`: `accessory_definitions` seed (Star Clip 50, Pink Bow 80, Cozy Scarf 120, Tiny Crown 250), `user_accessories` owner-only SELECT (no direct writes), ledger reason constraint extended with `accessory_purchase`, and `spend_accessory()` SECURITY DEFINER RPC pinned to `auth.uid()` — atomic balance check + ledger debit + ownership insert, idempotent per accessory, fixed `insufficient points` / `unknown accessory` messages mapped safely by the adapter. **Product owner still needs to run this file in Supabase SQL Editor** (sixth Phase 3 migration; a `pets already exists` error simply means the pet migration had already applied — skip that file).
  - Service/adapter `src/lib/accessories/` (catalogue merge, purchase with derived balance + owned ids, typed insufficient/validation errors, raw provider text never surfaced); ledger reason types extended (`LedgerReason` incl. `accessory_purchase`, progress history labels updated).
  - Wiring: pet page shop (signed-in: balance, buy buttons with affordability, owned accessories worn by the pet via `PetDisplay equipped`; signed-out: sign-in prompts; load failure: honest unavailable state). Purchase returns a discriminated result (production server-action errors are redacted, so messages travel in the return value). No real-money anything, ever.
- **Verification `[actual]`:** targeted backend **3 files / 14 passed** (after fixing one SQL array-append error in the earlier points migration during this session's test run — that file's working copy had been overwritten with pet SQL and was restored from git HEAD, where the correct points content was intact); full `npm.cmd run check` passed `[lint + typecheck clean; 39 files / 235 tests; build 13 routes]`. Live port-3001 signed-out pet rendering verified. Signed-in purchasing remains a product-owner test after running migration 05.
- **Next:** Product owner runs all six Phase 3 migrations + live-tests earning/spending/isolation; then reminders + account export/deletion evaluation increment. M1 theme review still pending before Milestone 2 layout work.

---

## Pet cloud sync increment 4 checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `5d45cc2` (branding).
- **Scope:** Server persistence for the pet companion (last local-only feature), same D-040 pattern.
  - Migration `supabase/migrations/20261216000003_phase3_pet.sql`: `public.pets` (one row per user PK/FK, name/counter checks, server timestamps), owner-only RLS, plus `record_pet_interaction(date)` / `record_pet_treat()` SECURITY DEFINER RPCs pinned to `auth.uid()` for atomic counter increments. **Product owner still needs to run this file in Supabase SQL Editor** (fourth Phase 3 migration).
  - Service `src/lib/pets/pet-service.ts` (create with optional seeded local counters, get, rename, interact, feed, delete; verified ownership; safe errors) + adapter (RPC increments, sanitized errors).
  - Wiring: pet page Partial Prerender; signed-in cloud pet wins over local cache; welcome/interact/feed/rename/reset sync via server actions with local-first semantics (device-only pets create their cloud row on first sync action with counters carried over). Signed-out keeps labeled local pet.
- **Verification `[actual]`:** targeted backend **3 files / 13 passed**; full `npm.cmd run check` passed `[lint + typecheck clean; 33 files / 203 tests; build 13 routes, pet ◐]`. Live port-3001 signed-out pet rendering verified. Signed-in live sync + migration application remain product-owner tests.
- **Next:** Product owner runs all four Phase 3 migrations and tests signed-in sync + isolation across check-ins/journal/habits/pet; then points ledger + badges increment 5. M1 theme review also still pending (no M2 until reviewed per instruction).

---

## Branding + leftover patches checkpoint — 2026-12-17

- **Branch:** `complete-redesign`; previous checkpoint `7e6f477` (M1).
- **Branding (product-owner instruction):** public app name is now simply **Lotus** — metadata title/applicationName, PWA manifest (name/theme colors), header brand, README title + current-phase/not-implemented lines updated. Snowflake remains the internal reserved space/route name; historical docs unchanged. Owner logo `finalproducts/lotusapp-logo.png` (1254²) auto-cropped to artwork bounds (1044²) and resized into `public/icons/lotus-logo-512.png`, `icon-512/192.png`, `apple-touch-icon.png`, `favicon.ico` (asset A-009; A-001 marked superseded as icon source); header now shows the logo image + "Lotus".
- **Patch cleared:** Settings hero copy no longer claims account settings unimplemented; stray untracked `supabase/Desktop.lnk` (shortcut to Desktop folder) removed — target untouched.
- **Still owner-pending patches (not code):** (1) add `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel + redeploy (production auth currently unavailable); (2) run 3 Phase 3 migrations in Supabase SQL Editor; (3) live tests — signup/confirm, username save, signed-in sync for check-in/journal/habits, second-account isolation; (4) merge decision for stale `main`.
- **Verification `[actual]`:** full `npm.cmd run check` + live brand/icon/settings markers + branch push recorded below at commit time. M1 theme review still pending product owner (branding lands on the same unreviewed branch).

---

## Milestone 1 design system checkpoint — 2026-12-17

- **Branch:** `complete-redesign` (from `visual-home-refresh` `4e50d47`); previous checkpoint `4e50d47`.
- **Scope (design only, no business features added/removed):** Audit first (deployed-site probe: current code live but Vercel env missing → auth unavailable in production; logged in audit report to product owner). Then M1: Pixel Kawaii re-tokened to bright pastel light environment (deep lavender/sage-free lilac/peach/pink/cream, muted-purple text, glowing chunky cards, gradient primary buttons, dark-lavender desktop sidebar) replacing the dark lilac default; Minimalist re-tokened intentionally to warm cream/ivory/sage/muted-lavender/charcoal flat system (not merely de-decorated Pixel). Shared structure preserved: same routes/handlers/stores. New reusable layer in `globals.css` + `src/components/ui.tsx` (`LotusMark` A-008, `Avatar`, `Modal`, `PetDisplay` A-007 moved) adopted in real places: header brand/avatar, segmented theme picker, pet reset modal + display, progress bar-chart (daily activity lib + tests), journal month calendar (month-grid lib + tests, entry days highlighted, capped at current month). Scenery taller; Pixel washes lightened with lavender sparkle dots; only the user's pet is an animal character. Theme switching/persistence/reduced-motion machinery unchanged.
- **Verification `[actual]`:** targeted ui/progress/journal/home/auth tests **5 files / 28 passed** during development; full `npm.cmd run check` passed `[lint + typecheck clean; 30 files / 190 tests; build 13 routes]`. Detached port-3001 server verified live (brand mark/avatar/auth links present on pages; journal + progress served). No browser screenshot/viewport capture claimed this milestone — product-owner theme review on device is the M1 exit gate per instruction (both themes reviewed before M2).
- **Known pre-existing items unchanged by M1:** Vercel env vars still to add by owner (deployed auth unavailable until then); 3 Phase 3 migrations still to run by owner for live sync; points/badges/pet-cloud/Snowflake remain later milestones.
- **Next:** Product-owner reviews both themes at `localhost:3001` (Pixel pastel + Minimalist cream/sage) and approves/changes direction before Milestone 2 (shell/home dashboard). Owner Vercel env + migration steps remain parallel blockers for production auth/sync.

---

## Habits cloud sync increment 3 checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `d22260b`.
- **Scope:** Server persistence for habits + completions, same D-040/D-041 pattern.
  - Migration `supabase/migrations/20261216000002_phase3_habits.sql`: `habits` (owner FK, trimmed-name checks, server timestamps) + `habit_completions` (unique habit+day, FK cascade), RLS owner-only on habits and parent-ownership EXISTS policies on completions, anon revoked. **Product owner still needs to run this file in Supabase SQL Editor** (third Phase 3 migration alongside check-ins + journal).
  - Service `src/lib/habits-cloud/habit-service.ts` (CRUD + idempotent set-completion, verified ownership, unknown-input validation) + adapter composing habits with completion rows (atomic upsert ignore-duplicates, safe errors). One type fix en route: `SavedHabit` carries `updatedAt`.
  - Wiring: habits page Partial Prerender; signed-in cloud habits merge over local cache; create/toggle/rename/delete sync via server actions with local-first semantics — a device-only habit syncs on its next toggle (created in cloud, prior completions replayed, then today's set). Signed-out keeps labeled local form.
- **Verification `[actual]`:** targeted backend **3 files / 17 passed**; full `npm.cmd run check` passed `[lint + typecheck clean; 29 files / 184 tests; build 13 routes, habits ◐]` (one TS narrowing fix: `SavedHabit.updatedAt`). Live port-3001 signed-out habits rendering verified. Signed-in live sync + migration application remain product-owner tests.
- **Next:** Product owner runs all three Phase 3 migrations (check-ins, journal, habits) and tests signed-in sync + second-account isolation across them; then pet cloud persistence increment 4.

---

## Journal cloud sync increment 2 checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `25d4138`.
- **Scope:** Server persistence for journal entries, same pattern as check-ins (D-040).
  - Migration `supabase/migrations/20261216000001_phase3_journal_entries.sql`: `public.journal_entries` (user FK cascade, title ≤120, non-empty body ≤5000 checks, server timestamps trigger), owner-only RLS, anon revoked. **Product owner still needs to run this file in Supabase SQL Editor** (alongside the check-ins migration if not yet run) — signed-in sync falls back to labeled local saving until then.
  - Service `src/lib/journal-entries/journal-service.ts`: verified-session ownership, full unknown-input validation, safe typed errors, ownership re-checked on returned rows. Adapter: session-client CRUD, safe error sanitization (no raw messages — journal text is sensitive).
  - Shared `getVerifiedUser()` helper extracted to `src/lib/supabase/verified-user.ts`; check-in page refactored to use it (behavior unchanged).
  - Wiring: journal page is now Partial Prerender — signed-in users see cloud entries merged over the local cache; create/edit/delete sync via server actions with local-first semantics (device save survives sync failure with an honest message; successful sync replaces the local entry with the server row). Signed-out/unconfigured keeps the labeled local form.
- **Verification `[actual]`:** new tests — service (auth/validation/ownership/defaults), adapter (fake client shaping + sanitization), actual PostgreSQL PGlite RLS (own CRUD, cross-user + anon denial, checks, timestamps): targeted **3 files / 16 passed**; full `npm.cmd run check` passed `[lint + typecheck clean; 26 files / 165 tests; build 13 routes, journal ◐]`. Live port-3001 signed-out journal rendering verified. Signed-in live sync + migration application remain product-owner tests.
- **Next:** Product owner runs both Phase 3 migrations (check-ins + journal) in SQL Editor and tests signed-in sync + second-account isolation for both; then habits cloud persistence increment 3.

---

## Check-in cloud sync increment 1 checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `58b8e0a`.
- **Scope:** Server persistence for check-ins (first hardening increment), following the profiles pattern end-to-end except live cloud application by the product owner.
  - Migration `supabase/migrations/20261216000000_phase3_check_ins.sql`: `public.check_ins` (user_id FK cascade, local `checkin_date`, mood enum check, energy 1–5, kind_step ≤120, note ≤1000, unique user+date, server-controlled timestamps trigger), RLS owner-only select/insert/update/delete, anon revoked. **Product owner still needs to run this one file in Supabase SQL Editor** — until then signed-in sync gracefully falls back to local saving with an honest notice.
  - Service `src/lib/check-ins/check-in-service.ts`: verified-session owner derivation, server validation of all fields, ownership re-checked on returned rows, save/get/list/delete use cases, typed safe errors.
  - Adapter `supabase-check-in-repository.ts`: session-client queries, atomic upsert `onConflict=user_id,checkin_date`, safe error mapping (23505→conflict, raw provider messages never surfaced).
  - Wiring: check-in page is now a server page — signed-in users see cloud entries merged over the local cache and saves/deletes also sync via server actions (local save always happens first and survives sync failure with an honest message); signed-out/unconfigured keeps the labeled local form. Route is Partial Prerender (account section in Suspense).
- **Verification `[actual]`:** new tests — service (auth/validation/ownership/concurrency), adapter (fake client shaping + sanitization), actual PostgreSQL PGlite RLS (own CRUD, cross-user denial, anon denial, unique+upsert, checks, timestamps): targeted run **3 files / 17 passed**; full `npm.cmd run check` passed `[lint + typecheck clean; 23 files / 149 tests; build 13 routes, check-in ◐]`. Live port-3001 signed-out rendering verified (sync notice + sign-in link). Signed-in live sync + migration application remain product-owner tests — not claimed.
- **Next:** Product owner runs the check-ins migration in Supabase SQL Editor, then tests: sign up/in → save check-in signed-in → sign out/in same account → entry present from cloud; second account cannot see first's. Then journal server persistence increment 2 (same pattern).

---

## Progress (local) checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `b3cfdfb`.
- **Scope:** Progress local slice at `/lotus/progress`: pure aggregation (`src/lib/progress.ts`) over the existing local stores — today's check-in status, habit completions today, last-7-days check-ins/habit ticks/journal saves, journal total, pet counters — with a guilt-free headline. Counts only: no scores, levels, rankings, streaks, or points. Reads at load on this device only; page copy states so. Home Progress card now `On this device` (all Home feature cards are now built local slices; home test updated accordingly, including removing the now-impossible `Planned` chip branch).
- **Verification `[actual]`:** progress lib tests (window boundaries, empty-store message) passed in targeted run after one expected home-status assertion update; full `npm.cmd run check` passed `[lint + typecheck clean; 20 files / 132 tests; build 13 routes]` (one TS narrowing fix: chip class now unconditional available). Detached port-3001 server verified live (200s; progress page + loading state served; summary hydrates from local stores in browser). Owner browser test still pending.
- **Next:** Server-persistence hardening increment 1 — check-ins: migration (owner-only RLS, date-unique per user/day) following the profiles pattern, provider-independent service + Supabase adapter + PGlite RLS tests, then wiring (signed-in saves to Supabase; signed-out keeps labeled local fallback). Product owner runs the migration SQL in the Supabase dashboard when provided; no credentials in chat/Git.

---

## Pet companion (local) checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `e462331`.
- **Scope:** Pet basics local slice at `/lotus/pet`: name your pet (create/rename/reset with confirmation), Interact + Feed with heart-pop feedback, persisted pets/treats counters + last-interact date in versioned safe localStorage (`lotus-pet-v1` via `src/lib/pet.ts`). Mood wording is guilt-free by construction (`Resting peacefully` / `Happy ♡` / `Delighted ♡`, unit-tested against sad/lonely/miss/angry/hungry/guilt language) and reflects today's local check-in + habit completions + journal saves read at load. Original inline-SVG white cat (`A-007`, prototype pending owner review); gentle bob only in Pixel theme with effects on (reduced-motion/effects-off respected). No points, accessories, sync, sharing, removal, or real-money anything in this milestone — page copy says so.
- **Home:** Pet card now `On this device` (available chip).
- **Verification `[actual]`:** targeted pet/habits/check-in/journal/home tests **5 files / 34 passed** during development; full `npm.cmd run check` passed `[lint + typecheck clean; 19 files / 129 tests; build 13 routes]`. Detached port-3001 server verified live (200s; pet page + guilt-free copy served). Browser name/interact/feed persistence remains product-owner test.
- **Next:** Progress local slice: gentle on-device summary (today + last-7-days check-ins, habit completions, journal count, pet counters) with no scores/levels/rankings; then server persistence + points ledger hardening increment.

---

## Habit tracker (local) checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `4b5aa63`.
- **Scope:** Phase 3 step 4 as an honest local-device slice (build-whole-first sequencing, D-036). Real working habits at `/lotus/habits`: create (short name), rename, two-step delete (with history), toggle today's completion, last-7-days dots + completion counts. Storage: versioned safe JSON in this browser's `localStorage` (`lotus-habits-v1` via `src/lib/habits.ts`; invalid habits/dates dropped, completions deduped + sorted on parse). No streaks, scores, losses, reminders, sync, sharing, or points — an unchecked day is only an empty dot. Page copy states device-only plainly; server persistence remains the deferred hardening increment.
- **Home/nav:** Habits card now `On this device` (available chip).
- **Verification `[actual]`:** targeted habits/check-in/journal/home tests **4 files / 27 passed** during development; full `npm.cmd run check` passed `[lint + typecheck clean; 18 files / 122 tests; build 13 routes]`. Detached port-3001 server verified live (200s; habit form + privacy note + empty-dot copy served). Browser create/toggle/reload remains product-owner test.
- **Next:** Pet basics local slice (Phase 3 step 7 brought forward per build-whole-first order): one named pet, gentle interact/feed responses tied only to local activity counts, no guilt/loss mechanics; points ledger + badges (steps 5–6) remain server-authoritative later work, not faked locally.

---

## Private journal (local) checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `bc946db`.
- **Scope:** Phase 3 step 3 as an honest local-device slice (product owner direction: build the whole app first, refine later). Real working journal at `/lotus/journal`: create (optional title + body), edit (preserves id/createdAt), two-step delete, newest-first list, on-device search filtering. Storage: versioned safe JSON in this browser's `localStorage` (`lotus-journal-v1` via `src/lib/journal.ts`; corrupt/foreign/invalid entries dropped on parse). Not synced, shared, AI-processed, photographed, or awarded points in this milestone; page copy states device-only plainly. Server persistence (migration + RLS + two-user tests) remains a separate approved increment, as with check-ins.
- **Home/nav:** Journal card now `On this device` (available chip) with working-state copy.
- **Verification `[actual]`:** targeted journal/home/navigation/check-in tests **4 files / 22 passed** during development; full `npm.cmd run check` passed `[lint + typecheck clean; 17 files / 114 tests; build 13 routes]`. Detached port-3001 server verified live (200s; journal form + privacy note served; Home shows available check-in + journal cards). Browser save/reload remains product-owner test.
- **Next:** Habit tracker local slice (Phase 3 step 4): create habits, daily completion toggles with gentle history, no streak punishment; same device-only labeling. Then pet basics, then server persistence for check-ins/journal/habits as one approved hardening increment.

---

## Auth discoverability + first check-in checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `30929d9`.
- **Product-owner feedback:** sign-in pages existed but had no visible entry point from Home/header ("i dont see sign in page"), and unbuilt features made the app feel non-working. Both addressed in this increment.
- **Auth discoverability:** persistent header account links (`Sign in` + primary `Create account`) on every AppShell page + hero actions on Home (`Create account` / `Sign in` / `Today's check-in →`). Verified in rendered HTML on `/lotus`, `/lotus/check-in`, `/auth/signup`.
- **Daily check-in `[Phase 3 first feature, local-device slice]`:** real working form at `/lotus/check-in` — mood (Calm/Happy/Tired/Excited/Sad), energy 1–5, optional kind next step + note; validation with friendly errors; saved summary with Edit + confirmed Delete for today; earlier entries listed read-only. Storage: versioned safe JSON in this browser's `localStorage` only (`lotus-checkin-v1` via `src/lib/check-in.ts` parse/serialize that drops corrupt/foreign/invalid entries). Explicitly NOT synced, shared, scored, or awarded points in this milestone; server persistence (table + RLS + ownership tests) is the separate next increment. No guilt/streak copy.
- **Build fixes en route `[Cache Components]`:** storage load deferred via `queueMicrotask` (repo ThemeProvider pattern, lint `set-state-in-effect`); calendar date read post-hydration only (no `new Date()` during prerender).
- **Verification `[actual]`:** targeted check-in/home/navigation tests **3 files / 14 passed** during development; full `npm.cmd run check` passed `[lint + typecheck clean; 16 files / 106 tests; build 13 routes]`. Detached port-3001 server verified live (200s; auth links present; check-in page + privacy note served). Interactive save/reload in a real browser remains product-owner test — not claimed here.
- **Next:** Product owner tests header `Create account` → confirm/sign-in → Settings username, and a check-in save + page reload (entry persists on device). Then approve server-persistence increment for check-ins (migration + RLS + two-user tests) or the journal local slice.

---

## Live Supabase env verification checkpoint — 2026-12-16

- **Branch:** `visual-home-refresh`; previous checkpoint `3b9b71a`.
- **Env state `[existence/shape checked only; values never printed, logged, or committed]`:** `.env.local` now present in this repo with active `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (product owner renamed variable from the duplicate project's `ANON_KEY` naming). `.env.local` is gitignored (absent from `git status`). `.env.example` restored after it was renamed instead of copied. Stray untracked `supabase/Desktop.lnk` shortcut left uncommitted for product owner to remove.
- **Build bug found + fixed `[env-present regression]`:** first build with env failed prerendering `/lotus/settings` — request-bound `cookies()` via the Supabase server client ran outside `<Suspense>` under Cache Components (passed before only because unconfigured short-circuit never touched cookies). Fix per bundled Next 16 docs: per-user account block extracted to async `AccountSection` leaf wrapped in `<Suspense>` with an accessible loading fallback; Settings is now `◐ Partial Prerender`.
- **Signed-out bug found + fixed:** signed-out Settings showed `Profile unavailable` because `getUser()` errors on missing session and was mapped to service failure. Now `getSession()` gates verification: no session → honest `Sign-in is required` + link; session present → still verified via `getUser()` server-side before any profile load. Save action unchanged (`getUser()` + ownership + RLS).
- **Verification `[actual]`:** full `npm.cmd run check` passed with env present `[lint + typecheck clean; 15 files / 98 tests; production build 13 routes; settings ◐]`. Detached port-3001 production server verified live: `/auth/signup` + `/auth/login` configured forms (200, no `Sign-in unavailable`), `/lotus/settings` signed-out correctly requires sign-in (no `Profile unavailable`), `/lotus` welcome present. No account was created by the agent; no live two-user, email-confirmation, or recovery test claimed.
- **Next:** Product owner creates a real test account at `/auth/signup` (confirm email if prompted), signs in, saves a username in Settings; report exact in-app error text if any (safe — no secrets). Then two-user RLS live check, then approve first Phase 3 feature (daily check-in).

---

## Visual home refresh checkpoint — 2026-12-14

- **Branch:** `visual-home-refresh`; previous `phase-2-supabase-auth-flow` `cff2773`.
- **Canonical-repo correction:** Product owner confirmed this Desktop `Lotus_Snowflake` repo is canonical ("desktop main, go ahead"). A duplicate prototype built this session in another folder (`Default Project\lotus`) is abandoned, not merged; its `profiles.sql` must NOT be run against this project's database (different schema). This repo's own `supabase/migrations/` remain authoritative.
- **Scope:** Reference-board look pass only; no new data collection, provider wiring, routes added/removed, or Phase 3 feature data. Home rebuilt as board-structured cards — Daily Check-in, Journal, Habits, Pet Companion, Progress (`Planned`, honest copy, real links), Daily Affirmation panel (static gentle text), Settings (`Available now`). No invented progress numbers.
- **Visual:** Original inline-SVG layered scenery `A-006` inside the existing time-of-day background — Pixel-kawaii sunset mountains/pagoda/lake, Minimalist sage hills; exactly one variant per theme; Pixel sway animation only under existing `data-effects="on"` + `prefers-reduced-motion: no-preference` rules; Minimalist remains flat/static. Existing contrast-verified token pairs unchanged.
- **Verification `[actual]`:** targeted `home-scenery + navigation` tests **2 files / 6 passed**; full `npm.cmd run check` passed `[lint + typecheck clean; 15 files / 98 tests; production build 13 routes]` after stopping only the port-3001 server + removing generated `.next`; port-3001 server verified serving new `/lotus` (scenery + cards + chips in rendered HTML). No screenshot/Lighthouse/console re-check claimed in this increment.
- **Checkpoint:** `PROJECT_STATUS` + `CHANGELOG` + `DECISIONS` proposed `D-033` + `ASSETS` `A-006`; no secrets (`.env.local` still absent in this repo by design until product owner adds it locally), no user data, original references/logo/kit preserved.
- **Next:** Product owner adds `.env.local` **in this repo** (`NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from Dashboard → Settings → API; values never in chat/Git), rebuilds, and verifies live sign-in/sign-up + two-user profile/RLS; separately approve first Phase 3 feature build (daily check-in) with its acceptance criteria. Do not resume the abandoned duplicate folder.

---

## Site locally live checkpoint — 2026-12-08

- **Branch:** `site-locally-live`; previous `phase-2-offline-profile-form` `bb39cce`; no external provider + no production deployment.
- **Local live URL:** `http://localhost:3001/lotus`; production `next start`; app `Lotus + Snowflake`; root `/` redirects `/lotus`. **Port 3000 is not used; leave any existing other app alone.** Start `npm.cmd run start -- -p 3001` after `npm.cmd run check`; or `npm.cmd run dev` `[choose free port]`.
- **Scope correction:** Home `Settings` link no longer says `Not implemented`; says `Appearance + local preferences`; Settings itself is real; other unimplemented routes remain honest; Home `Phase 2 · local + offline foundations`; no fake progress + no placeholder + no Snowflake + no Lotus provider features.
- **Actual verification `[not invented]`:** full `npm.cmd run check` passed `[lint + typecheck + 11 files / 60 tests + Next.js build + 11 routes]`; local server restarted `[only my port-3001 process; other apps untouched]`; all app routes + PWA manifest + SW + icons + favicon `[200]`; **Settings local preferences** + **export downloaded valid JSON `[theme + effectsEnabled + safe metadata; no private data]`** + reset + cancel + safe defaults + persistence; no console errors; Lighthouse accessibility + best-practices + SEO **1.0**; no failures.
- **What works locally `[no external]`:** calm responsive app shell; navigation; honest unimplemented; **Pixel-kawaii + Minimalist**; effects + reduced-motion; CSS time-of-day; PWA network-only; **Settings local preference export/reset**; reusable `ProfileForm` `[not app-connected]`; verified username + private profile + server ownership + Supabase-ready migration + PGlite RLS + timestamp tests `[not connected]`.
- **Not live in app:** Supabase Auth + profile persistence + private Lotus features + account recovery + age/consent + export/deletion + points + badges + pet + check-in + journal + habits + reminders + Snowflake; no production + external + paid + legal + product-owner + provider verification.
- **Supabase decision:** **Do Supabase connection after making site locally live** `[user]`; separate verified increment; no invented credentials; need safe test project + external approvals + choices. Continue next **offline** portions only when explicitly requested; don't block local live.
- **Checkpoint:** `PROJECT_STATUS`, `CHANGELOG`, `README`, source correction; no secrets + no user data + no temp + generated output + accidental + unrelated changes; Git local checkpoint committed on `site-locally-live`; run `git log -1`; no remote; original kit + references + logo + user work preserved.
- **Next:** User opens local URL + tests locally; then choose another offline verified increment or approved Supabase setup; no production deploy + no Snowflake + no full Lotus until gates.

---
## Phase 2 Supabase auth flow checkpoint — 2026-12-08

- **Branch:** `phase-2-supabase-auth-flow`; previous `phase-2-supabase-settings-wiring` `a703701`.
- **Added `/auth/login` + `/auth/signup`** (server pages in `AppShell` + client `AuthForm`): email/password via Supabase Browser client; generic safe errors (no account enumeration detail); duplicate-submit guard; signup handles session vs email-confirmation status; success navigates to Settings + refresh; unconfigured (no `.env.local`) renders honest unavailable panel and collects nothing.
- **Added `SignOutButton`** in signed-in Settings profile section; signed-out Settings now links to `/auth/login`.
- **Fixed `src/lib/supabase/env.ts`:** direct `process.env.NEXT_PUBLIC_*` access so Next inlines public values into browser bundles; injected-source testing preserved.
- **Tests:** `auth-form.test.tsx` `[jsdom + RTL + mocked Supabase client/navigation; no network]`: unconfigured state, login success + generic error sanitization, signup confirmation status + password clear, signup session navigation, sign-out. Targeted auth+adapter: **12 passed**.
- **Verification `[actual]`:** lint + typecheck clean; full check tests **14 files / 95 passed**; first build hit locked generated file (EPERM) resolved by stopping only local server + removing generated `.next`; clean rebuild passed `[13 routes incl. /auth/login + /auth/signup]`; restarted local server; rendered login + signup unconfigured states correctly; no console errors.
- **Still not live:** no `.env.local` keys on this machine, no real sign-in/session, no live two-user test, no email-confirmation/SMTP/recovery verification. Rebuild with env present before live use (build without env prerenders unconfigured auth forms).
- **Checkpoint + changelog + proposed `D-032`.** No secrets; no accidental artifacts; original kit/references/logo/user work preserved.
- **Git:** verified checkpoint committed on `phase-2-supabase-auth-flow`; run `git log -1`; no remote.
- **Next:** user adds `.env.local` keys locally; rebuild; verify signed-out live state; create two test accounts; full live two-user profile + RLS + recovery test.

---
## Phase 2 Supabase Settings wiring checkpoint — 2026-12-08

- **Branch:** `phase-2-supabase-settings-wiring`; previous `phase-2-supabase-adapter` `f48e212`.
- **Implemented `src/app/lotus/settings/page.tsx` wiring:** env-gated server load + server action `saveProfile`.
  - Not configured (current machine: no `.env.local`): honest section says Supabase profile storage not configured; local preferences still work; no placeholder form/button.
  - Configured + no session: honest sign-in-required section; sign-in flow is separate next increment.
  - Configured + session: loads own profile via `getOwnProfile`; renders real `ProfileForm` with existing values or create mode; save action re-verifies user server-side, uses `updateOwnProfile` for existing, `createOwnProfile` + privacy update for new, safe validation/conflict messages, generic other errors; revalidates settings + home.
  - Load failure (non-not-found): safe `ErrorState`, no fake create form.
- **Test-infra fix:** `profile-rls.test.ts` `beforeAll` timeout raised to 120s only (PGlite WASM init exceeded default 10s hook on this machine twice); assertions unchanged.
- **Verification `[actual results]`:** lint + typecheck clean; full `npm.cmd run check` passed `[lint + typecheck + 13 files / 89 tests + Next.js build + 11 routes]` after one Turbopack build hang resolved by stopping only port-3001 server + removing generated `.next` + clean rebuild; restarted local server; Settings rendered unconfigured state correctly; no console errors.
- **Still not live:** no `.env.local` (existence checked only), no CLI login, no signed-in session, no sign-in page yet, no real two-user test. Build was made without env, so Settings prerendered unconfigured; rebuild after adding keys.
- **Checkpoint + changelog + proposed `D-031`.** No secrets; no accidental artifacts; original kit/references/logo/user work preserved.
- **Git:** verified checkpoint committed on `phase-2-supabase-settings-wiring`; run `git log -1`; no remote.
- **Next:** user adds `.env.local` keys locally (never in chat) + confirms file-2/policy check; rebuild + verify signed-out state; then add sign-in/sign-up flow increment and live two-user test.

---
## Phase 2 Supabase adapter checkpoint — 2026-12-08

- **Branch:** `phase-2-supabase-adapter`; previous `phase-2-offline-profile-delete` `21ed960`; user applied first migration in Supabase SQL Editor after correcting a path-paste mistake (`profiles already exists` on re-run); file-2 + policy-count confirmation requested.
- **Added packages:** `@supabase/supabase-js` + `@supabase/ssr`; generated lockfile; no credentials.
- **Added `src/lib/supabase/env.ts`:** reads only `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; safe not-configured error; `isSupabaseConfigured`; never logs values; no service-role key.
- **Added `src/lib/supabase/server.ts`:** `@supabase/ssr` server client from request cookies so RLS applies as signed-in user; safe setAll catch for RSC. **Added `client.ts`:** browser client with public config only. Neither is wired into pages yet.
- **Added `createSupabaseProfileRepository` (`src/lib/accounts/supabase-profile-repository.ts`):** implements `insert/getById/updateOwn/deleteOwn` via PostgREST `profiles`; camel<->snake mapping; `23505` -> `ProfileConflictError`; `PGRST116` -> null (get) / `ProfileNotFoundError` (update/delete); other errors -> safe generic (raw provider messages never surfaced). Service ownership + DB RLS remain authoritative.
- **Tests:** `supabase-profile-repository.test.ts` `[fake structural client; NOT live Supabase]` env helper + insert/get/update/delete mapping + conflict/not-found/sanitized errors: **6 passed**. Existing real-PostgreSQL RLS tests unchanged.
- **Still NOT live:** no `.env.local` on this machine (checked existence only), CLI `projects list` still requires human `supabase login`, no server session, no Settings/ProfileForm wiring, no real two-user test. Do not paste keys/passwords/tokens in chat.
- **Final `npm.cmd run check`:** (lint + typecheck + **13 files / 89 tests** + Next.js build + 11 routes).
- **Checkpoint + changelog + proposed `D-030`.** No app-rendered change; locally live site unaffected.
- **Git:** verified checkpoint committed on `phase-2-supabase-adapter`; run `git log -1`; no remote; no secrets; original kit + references + logo + user work preserved.
- **Next:** user adds `.env.local` from Dashboard Connect (values never shared) [+ optionally runs `npx supabase login` themselves]; then wire Settings server session + `ProfileForm.onSave` via service + adapter and test two real accounts on the test project only.

---
## Phase 2 offline profile-delete checkpoint — 2026-12-08

- **Branch:** `phase-2-offline-profile-delete`; previous `visual-polish` `37c7649`; locally live site unchanged in behavior.
- **Added `deleteOwnProfile` in `src/lib/accounts/profile-service.ts`:** owner derived only from verified server-side authenticated id; non-empty + delete ownership required; `ProfileRepository.deleteOwn(id)` atomic owner-scoped contract returns deleted row; missing -> safe `ProfileNotFoundError`; returned other-owner row -> `ProfileAuthorizationError`; raw provider errors propagate to server caller for safe mapping (not converted to validation/auth errors here).
- **Explicit non-claim:** deleting a profile row is NOT account deletion. Auth identity, sessions, backups, retained ledger/audit records, and account export/deletion require separate approved flows.
- **Tests:** expanded `profile-service.test.ts` `[synthetic repository; no real data]`: auth required, deletes only own profile, frees username/id for reuse, other user untouched, missing safe not-found, other-owner result rejection, concurrent delete one-winner, raw-error boundary honesty. Targeted profile-service file: **23 tests passed**.
- **Final `npm.cmd run check`:** (lint + typecheck + **12 files / 83 tests** + Next.js build + 11 routes).
- **Checkpoint + changelog + proposed `D-029`.** No app wiring, Supabase adapter, external service, Snowflake, production, or fake account deletion; Profile CRUD service now covers create/read/update/delete provider-independently.
- **Git:** verified checkpoint committed on `phase-2-offline-profile-delete`; run `git log -1`; no remote; no secrets + no accidental + generated output; original kit + references + logo + user work preserved.
- **Next:** actual Supabase `ProfileRepository` adapter + server session + `ProfileForm.onSave` wiring + two-user/concurrency/recovery/rendered tests after external/legal/product-owner checks; or another explicitly offline verified increment.

---
## Visual polish checkpoint — 2026-12-08

- **Branch:** `visual-polish`; previous `phase-2-offline-profile-read-update` `643d89e`; locally live at `http://localhost:3001/lotus`.
- **Scope:** User asked to make it look better. CSS-only polish in `src/app/globals.css`; no functionality, copy meaning, routes, data, provider, or scope changes; no external assets/images/fonts; no unlicensed references copied; no emoji/asset additions.
- **Pixel-kawaii improvements:** richer time-of-day sky with original CSS pixel-star dots + peach/lilac glows; gradient header tint + border; glowing pixel brand mark; pill eyebrow; peach-to-lilac gradient `h1` (both stops previously contrast-verified >=4.5:1 on surface); layered hero glow/stars + soft shadows; accent-bar cards with hover lift only under `prefers-reduced-motion: no-preference`; floating pill mobile nav with peach active pill (accent-ink on accent verified); selection color.
- **Minimalist preserved:** flat light surfaces, no gradient title, no eyebrow pill glow, no time-of-day layer, no card accent bars/lift; soft shadows only.
- **Bug fixed:** tablet widths (48-63rem) kept floating-nav bottom padding; desktop sidebar (>=64rem) resets pill radius/border/shadow.
- **Verification `[actual results]`:** `npm.cmd run check` passed `[lint + typecheck + 12 files / 77 tests + Next.js build + 11 routes]` after stopping only my port-3001 server for build (EPERM from locked `.next` resolved by removing generated `.next` while stopped; no other app touched); restarted local server; rendered home + settings screenshots inspected; Minimalist screenshot inspected and stayed clean; Pixel-kawaii restored after test; no console errors; Lighthouse accessibility + best-practices + SEO **1.0**, no failures.
- **Checkpoint + changelog + proposed `D-028`.** No Supabase + account + Snowflake + production + full Lotus; locally live features unchanged.
- **Git:** verified checkpoint committed on `visual-polish`; run `git log -1`; no remote; no secrets + no accidental + generated output committed; original kit + references + logo + user work preserved.

---
## Phase 2 offline profile read/update checkpoint — 2026-12-08

- **Branch:** `phase-2-offline-profile-read-update`; previous `phase-2-offline-profile-service` `f17ce03`; site locally live checkpoint `469d0e6`; no external provider + no app-rendered change.
- **Added `getOwnProfile` + `updateOwnProfile` in `src/lib/accounts/profile-service.ts`:**
  - Id derived only from verified server-side authenticated id; non-empty + ownership required; never client-supplied owner/id.
  - `getOwnProfile`: repository `getById(ownerId)`; missing -> safe `ProfileNotFoundError`; returned other-owner row -> `ProfileAuthorizationError`.
  - `updateOwnProfile`: whitelist only `username`, `journalPrivate`, `checkInsPrivate`, `healthDataOptIn`, `sensitiveModulesEnabled`, `remindersEnabled`; username revalidated with existing `validateUsername`; booleans must be boolean; rejects empty updates; rejects immutable/visibility fields (`id`, timestamps, `usernameLower`, `profileVisibility`); `profileVisibility` stays `private`; no public sharing; no timestamps/identity accepted from caller.
  - Repository contract extended: `getById(id)` scoped to authenticated owner; `updateOwn(id, changes)` atomic, RLS/owner-scoped, preserves `id` + `created_at`, server sets `updated_at`, enforces case-insensitive username uniqueness, keeps visibility private, maps conflicts/not-found safely. Raw provider errors remain caller responsibility to map safely; service does not leak raw details itself beyond propagation to server caller.
  - `createOwnProfile` now uses shared auth helper + `Pick<ProfileRepository, "insert">`; existing behavior + tests preserved.
- **Tests:** expanded `src/lib/accounts/profile-service.test.ts` `[actual use-case + synthetic repository implementations; no RLS mocking substitute; separate real PostgreSQL RLS tests unchanged]`: auth for read/update, own-only read, other-owner result rejection, invalid/reserved/injection/Unicode/whitespace/length usernames, non-boolean fields, empty updates, immutable-field rejection, whitelisted payload, not-found, case-insensitive conflict without mutation, concurrent username update one winner. **Targeted: 17 passed. Full check recorded below.**
- **Final `npm.cmd run check`:** passed `[lint + typecheck + **12 files / 77 tests** + Next.js build + 11 routes]` .
- **Checkpoint + changelog + proposed `D-027`.** No app wiring + Supabase adapter + external + Snowflake + production + full Phase 2 + full Lotus; locally live site unaffected except source; prior rendered/verifications scoped to earlier commits.
- **Git:** verified checkpoint committed on `phase-2-offline-profile-read-update`; run `git log -1`; no remote; no secrets + no real data + no accidental + temp + generated output + unrelated work; original kit + references + logo + user work preserved.
- **Next:** implement actual Supabase `ProfileRepository` adapter + server session + `ProfileForm.onSave` wiring + two-user/concurrency/recovery/rendered tests after external + legal + product-owner checks; or choose another explicitly offline verified increment. No placeholder + no fake persistence.

---
## Phase 2 offline profile-service checkpoint — 2026-12-08

- **Branch:** `phase-2-offline-profile-service`; previous `site-locally-live` `469d0e6`; no external provider + no app rendered change.
- **Added `src/lib/accounts/profile-service.ts`:** framework/provider-independent server use case `createOwnProfile(authenticatedUserId, username, repository)`.
  - `authenticatedUserId` must come from verified server session, never untrusted client; no caller-selected owner + no empty + no whitespace; `canPerformProfileAction`; `id=authenticatedUserId`; no invented ids + no timestamps.
  - safe `validateUsername`; **no silent trim**; no raw injection + no invented inappropriate + impersonation + Unicode; validation + conflict + authorization error classes.
  - `PRIVATE_PROFILE_DEFAULTS`; `profileVisibility=private`; journal + check-ins private; health + sensitive + reminders opt-in-off; no public sharing + no privacy weakening + no extra fields.
  - `ProfileRepository` contract **atomic insert**; requires provider/database `id` + case-insensitive `username` uniqueness + transaction + conflict mapping; **no check-then-insert-only**; no service-role shortcut; caller maps raw provider + conflict + validation errors safe; server + DB still independently enforce + validate; actual Supabase adapter not implemented.
- **Tests `profile-service.test.ts`:** auth; invalid + reserved + injection + Unicode + whitespace + length + case; payload + immutable fields + private + opt-in-off; conflict + raw provider boundary honesty; concurrent case-insensitive username + id claims `[synthetic]`; in-memory repo **test only**; no real user data + no persistent mock; verified **actual PostgreSQL RLS + uniqueness + server checks** in separate tests.
- **Final `npm.cmd run check`:** passed `[lint + typecheck + **12 files / 67 tests** + Next.js build + 11 routes]`.
- **Checkpoint + changelog + proposed `D-026`.** No `ProfileForm` + app + Supabase + external + Snowflake + production + full Phase 2 + full Lotus + rendered app change; existing locally live server + features unaffected.
- **Git:** verified checkpoint committed on `phase-2-offline-profile-service`; run `git log -1`; no remote; no secrets + no real data + no accidental + temp + generated output + unrelated work; previous `469d0e6`, `bb39cce`, `95d2e63`, `2666c5f`, `7f4006c`, `06a56cd`; original kit + references + logo + user work preserved.
- **Next:** implement actual **Supabase `ProfileRepository` adapter + server action/route + `ProfileForm.onSave` wiring + auth session** after external + legal + product-owner checks; test actual two-user + concurrency + replay + server + RLS + recovery + rendered; or another explicitly offline verified increment. No placeholder + no fake persistence.

---
## Phase 2 offline profile-form checkpoint — 2026-12-08

- **Branch:** `phase-2-offline-profile-form`; previous `phase-2-offline-hardening` `95d2e63`; no external provider + no app-rendered wiring.
- **Added `src/components/profile-form.tsx`:** accessible reusable provider-independent form; real injected async `onSave`; no placeholder; optional real `onCancel`; safe rendering; safe + kind + honest copy; no shame + no clinical + no real-money; no public sharing in milestone.
- **Username + privacy:** uses actual `validateUsername`; no silent trim + no invented rule; `profileVisibility=private`; **private + opt-in-off defaults** `journalPrivate=true`, `checkInsPrivate=true`, `healthDataOptIn=false`, `sensitiveModulesEnabled=false`, `remindersEnabled=false`; emits username + actual privacy choices; user can change fields if caller persists + authorizes; **not itself server verification + no uniqueness check + no provider persistence**; explicitly says global uniqueness + server verification; health + sensitive + reminders marked not implemented + requires approval `[emitted payload does not imply server acceptance]`.
- **UX states + safety:** `aria-invalid`, `aria-describedby`, labels + fieldset + legend; specific safe validation; form-level `role=alert`; success only when injected `onSave` resolves + says persistence verified by caller; safe server error `[no raw error/provider/private content shown]`; `aria-busy`; saving; disabled controls while saving; `saving` guard + pending; duplicate-submit prevention; restore; cancel; injection-safe React rendering; keyboard + focus; responsive styles; reduced-motion inherited; no sensitive logs.
- **Tests:** `src/components/profile-form.test.tsx` `[actual rendered + interaction tests in jsdom + React Testing Library; no provider; synthetic values; no real user data]`; test-only `@testing-library/react`, `@testing-library/dom`, `jsdom`; generated lockfile. Verify safe + private + opt-in-off + no placeholder + escaped injection; invalid + reserved + injection + whitespace + length + case + punctuation + Unicode + repeated + leading/trailing; valid; toggled; server error; pending; duplicate; cancel; `onSave` payload. **Rendered browser/Lighthouse for `ProfileForm` itself not run because not connected to app; existing rendered app checks unaffected.** Pure + DB + RLS + existing tests remain.
- **Final `npm.cmd run check`:** passed `[lint + typecheck + **11 test files / 60 tests** + production Next.js build + 11 routes]`; earlier rendered + Lighthouse results scoped to earlier commits; no invented results.
- **Checkpoint + changelog + proposed `D-025`.** **Still not connected; no actual account/profile + Supabase + external + Snowflake + production + full Phase 2 + full Lotus; server + DB + legal + product-owner checks remain.**
- **Git:** verified checkpoint committed on `phase-2-offline-profile-form`; run `git log -1`; no secrets + no real data + no accidental + temp + generated output + unrelated work; no remote; previous `7f4006c`, `95d2e63`, `2666c5f`, `06a56cd`; original kit + references + logo + user work preserved.
- **Next:** connect verified reusable `ProfileForm` to approved reputable Supabase Auth + server + DB when external + product + legal checks are authorized; or choose another explicitly offline verified increment. No placeholder + no invented persistence.

---
## Phase 2 offline hardening checkpoint — 2026-12-08

- **Branch:** `phase-2-offline-hardening`; previous `phase-2-offline-portions` `7f4006c`; no remote; no external provider.
- **Scope:** Continue with fully offline verified Phase 2 portions; append-only migration; no existing migration rewritten; no user data + no seed + no external app/site.
- **Added `supabase/migrations/20261208000100_profile_timestamp_guards.sql`:** replace update-only trigger with `BEFORE INSERT OR UPDATE`; server `now()`; insert `created_at` + `updated_at` server-set; `created_at` immutable on update; `updated_at` server-advances + client cannot override; existing RLS + schema + username + private + two-user + profile checks unchanged; function `set_profile_updated_at` retained + `search_path` safe + execute revoked from `public`.
- **Tests:** expanded real PostgreSQL PGlite test `[actual original + hardening migrations]`; verify inserted client `2000` timestamps replaced; `created_at` not client-set + unchanged on update; `updated_at` not client-set + not retained `2000` + server-set; no invented result. **Phase 2 test `npm.cmd test`: 10 files / 52 tests passed.**
- **Final `npm.cmd run check`:** passed `[lint + typecheck + **10 test files / 52 tests** + Next.js production build + **11 routes**]`. **Rendered app + Lighthouse unaffected; no app-rendered change in this increment; prior rendered verification scoped to `7f4006c`.**
- **Checkpoint + changelog + proposed `D-024`.** No external + Supabase + account + privacy + legal + full Phase 2 + Snowflake + production; external blockers unchanged.
- **Git:** verified checkpoint committed on `phase-2-offline-hardening`; run `git log -1`; no accidental artifacts + secrets + temp + unrelated work; original + references + logo + kit + user data preserved.
- **Next:** choose another explicitly offline verified portion, or connect reputable Supabase + apply + verify when external project + approvals are available; no fake completion.

---

## Phase 2 offline-only checkpoint — 2026-12-08

- **Scope:** User `lets just do the portions that does not require any other site or app rn`; implement only verified local/offline portions; no Supabase + external + production + invented provider.
- **Branch:** `phase-2-offline-portions`; previous `phase-2-accounts-profiles` `2666c5f`; Phase 1 `06a56cd`.
- **Completed + files changed:**
  - `src/lib/local-preferences.ts` + tests `[safe versioned JSON; only actual `theme` + `effectsEnabled`; `kind` + `version` + `exportedAt`; no private data; serialization; safe reset `pixel-kawaii` + effects `on`; no network; no invented fields]`.
  - `src/components/local-data-controls.tsx` + rendered test `[Export local preferences; Reset local preferences; confirmation; Cancel; Confirm reset; success + error; honest only local appearance; no account + journal + check-in + health + other private data; no placeholder/disabled]`.
  - `src/components/theme-provider.tsx` `[`resetAppearance`; reset `DEFAULT_THEME` + effects `true`; removes only `lotus-theme` + `lotus-effects`; applies DOM; safe storage failure; no other app/user localStorage keys touched; no server calls]`.
  - `src/app/lotus/settings/page.tsx` `[Local preferences; Account + privacy remains unimplemented; Phase 2 local copy; clear distinction local preferences not account export/deletion]`.
  - `src/app/globals.css` `[responsive accessible local-preference controls + confirmation + success/error; existing contrast + focus + reduced-motion]`.
  - `vitest.config.mts` `[`@` alias; node; no checks disabled]`.
  - checkpoint + changelog + proposed `D-023`.
- **Verification `[actual results]`:**
  - Full `npm.cmd run check` **passed** `[lint + typecheck + **10 test files / 51 tests** + production Next.js build + 11 routes]`; no checks disabled + no invented results + no test records altered.
  - **Rendered actual app checks passed:** existing Minimalist + effects off; Export local preferences; **download `lotus-local-preferences.json`**; retrieved + inspected **valid JSON** containing only `kind`, `version`, `exportedAt`, `theme=minimalist`, `effectsEnabled=false`; no private data. Reset + **Cancel leaves state unchanged**; **Confirm reset** restores `pixel-kawaii` + `effectsEnabled=on` + `aria-pressed`; status; reload persistence; **no console errors**. **No `fetch`, XMLHttpRequest, or `sendBeacon`** triggered by export + reset `[instrumented rendered checks]`.
  - **Lighthouse Settings:** accessibility + best-practices + SEO **1.0**; no failures.
  - **Final `git diff` + secret + artifact + status scan** `[staged re-run at checkpoint]`; no secrets + no external + no real data + no temp + accidental `litus*` + generated output + unrelated work.
- **Not applicable / still blocked:** No external site + app + Supabase + account + provider + network + test account + legal + production; **not** account export/deletion; **not** private account/data deletion; **not** journal + check-in + health + habit + profile + points + badge + pet export/reset; **not** reminders + sharing + theme + effects server persistence; local appearance only; Supabase Phase 2 partial foundation remains; no Snowflake; no full Lotus.
- **Next single task:** When external provider + approvals are available, implement actual **Supabase two-user + reputable auth + private profile + migration + RLS + recovery + server + rendered** verified increment; meanwhile choose another explicitly offline-only verified portion. No placeholder + no invented backend.
- **Git branch/commit or recovery point:** `phase-2-offline-portions`; verified checkpoint committed; run `git log -1`; no remote; previous `phase-2-accounts-profiles` `2666c5f` + `main` `06a56cd`; no secrets + no user data + no external references; original kit zip + user work preserved; recovery verified before destructive change.

---

## Phase 2 session checkpoint — 2026-12-08

- **Date/session:** 2026-12-08 — Product owner `move to phase 2`; provider-independent minimal accounts/profile foundation on `phase-2-accounts-profiles`.
- **Phase/milestone:** Phase 1 verified app shell `06a56cd`; Phase 2 repository + data foundation; smallest verified accounts/profile + two-user privacy increment **partial**; actual Supabase + full Phase 2 + Snowflake not started; no production.
- **Approval scope:** Proceed to Phase 2; not invented approval of pending Phase 0 + Phase 1 human acceptance + legal + minor + provider + commercial + username + age + auth + privacy + account + Supabase + production + Snowflake + full MVP; no Confirmed changes silently.
- **Completed + files changed:**
  - `src/lib/accounts/username.ts` + tests `[conservative proposed username baseline; 3–24; ASCII letters + numbers + single internal underscore; no leading/trailing/repeated `_`; no surrounding whitespace; reserved; lowercase canonical; safe error; no account-exists reveal; no invented inappropriate-name lexicon + impersonation + Unicode + rename + recovery + legal/moderation]`.
  - `src/lib/accounts/profile.ts` + tests `[one username profile; no invented separate display name/id/timestamps; private + opt-in-off defaults; database insert mapper; no sensitive data]`.
  - `src/lib/accounts/profile-policy.ts` + tests `[server-side ownership + valid action; authenticated id must equal owner; no anonymous; no client trust; no admin; database RLS independently enforces; no hidden UI reliance]`.
  - `supabase/migrations/20261208000000_phase2_profiles.sql` `[actual Supabase/PostgreSQL migration; `public.profiles`; `auth.users` FK; no custom `auth.users` + no custom password; no seed; username + reserved + safe format + no repeated + leading/trailing + trim + case-insensitive unique + length; `username_lower`; timestamps + trigger; private `profile_visibility`; journal + check-in private; health + sensitive + reminders opt-in-off; RLS + anonymous revoked; grants + own-only select/insert/update/delete policies + `auth.uid()` + `WITH CHECK`; service-role server checks still required; no account deletion/export + profile creation trigger + rename + recovery + inappropriate + impersonation + rate-limit + concurrent app checks yet]`.
  - `src/lib/accounts/profile-rls.test.ts` `[actual in-memory PostgreSQL PGlite; actual migration; minimal auth stubs; synthetic user A/B; no mocks of RLS; no persistent real test data]`.
  - `docs/phase2/PHASE2_ACCOUNTS_PROFILES.md`, `README`, `.env.example` `[commented safe `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; currently unused; no real secrets; no service-role in client; no invented env]`, checkpoint + changelog + proposed decisions `D-021` + `D-022`.
  - `@electric-sql/pglite` devDependency + generated lockfile update; no runtime dependency; no framework + provider + database + architecture change `[test-only verified package]`.
- **Tests/checks + actual results `[not invented]`:**
  - **Before fix:** `npm.cmd test` 47/48; only test assertion wrongly expected `public.profiles` vs PostgreSQL `profiles`; corrected test; **Phase 2 `npm.cmd test`: 8 files / 48 tests passed**.
  - **Final `npm.cmd run check`: passed** `[lint + typecheck + 48 tests + Next.js production build + 11 static routes]`. Initial lint warning `_action` restructured + rerun clean; no checks disabled; no test data + logs + artifacts + source records falsified.
  - **Actual PostgreSQL tests passed:** defaults + generated lowercase + timestamps; case-insensitive unique; invalid + reserved; no `public`; private; **two synthetic users cannot read/update/delete/insert/takeover id + cannot change username + privacy + id + steal username**; own read/update/delete; anonymous denial; no `service-role` test `[service-role bypass would require separately verified server checks; not enabled]`.
  - **RLS not verified:** Supabase Cloud + actual Supabase Auth JWT + `auth.uid` + provider grants + Data API + migration application + real two-account + recovery + session + rate-limit + concurrent + service-role + backup + restore + production.
  - `npm.cmd run check` + `git diff` + status + secret scan `[staged re-run at checkpoint]`; no secrets + no real user data + no `.env` + no DB dump + no reference + logo + generated `.next` + `node_modules` + temp test + accidental artifacts; original references + logo + kit + other user work preserved; verified accidental assistant-created placeholder + empty-directory artifacts removed.
- **Provider + product-owner blockers:**
  - **No Supabase project + credentials + access:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `SUPABASE_DB_URL`, project ref all not set `[values not printed]`; `.env.local` absent; no real `.env`; no test project.
  - **No provider tools:** Supabase CLI + Docker + PostgreSQL `psql` + Postgres server not installed; no Supabase local; no actual `supabase db push`, `supabase test db`, two-user Supabase test; PGlite doesn't verify Supabase-specific cloud.
  - **No verified current provider account + terms + legal:** commercial + privacy + DPA + age + minor + consent + retention + location + backup + restore + quota + scaling + cost + incident + export + deletion + account recovery + secrets + legal + product-owner + production `[public pricing checked only]`.
  - **Pending product decisions:** reputable auth method; username final + inappropriate + impersonation + confusable + rename + reserved + Unicode + legal + recovery + retention + deletion + separate display; profile fields + reminders + health + sensitive + profile visibility; privacy + account + age + consent + recovery + export + deletion + testing; **Phase 0 pending**; **Phase 1 human + PWA acceptance**; repo remote + backup + deployment.
- **Known incomplete work:** No actual authentication + signup + login + logout + recovery + profile creation + profile read/update UI + server routes + Supabase client + session + RLS connected app + profile persistence + age + consent + account + export/deletion + reminders + account profile UI + username availability endpoint + profile creation trigger + rename + moderation + abuse + admin; no server-validated username uniqueness at API + DB transaction + provider concurrency + rate limits beyond schema + app validation; no server-only key; no real protected Lotus data; no tests beyond profile + ownership + RLS; no human testing; no full Lotus + Snowflake + production; no untested claims.
- **Decisions awaiting product-owner approval:** proposed D-022 + kit pending; D-005 + D-006 + kit pending; Phase 1 acceptance; Phase 0 pending; provider + legal + privacy + age + consent + scope + security + backup + cost + deployment + repo remote; no silently changed Confirmed.
- **Next single task:** Obtain approved **safe Supabase test project + publishable + server-only secrets external to repo + provider + legal + privacy + test-account** inputs + finalize auth + username + age + privacy choices; apply migration to test only + verify actual Supabase two-user + anonymous + `auth.uid` + `RLS` + concurrency + server checks + service-role safety + recovery + rendered signup/profile + tests; smallest verified **accounts + profile + two-user privacy** increment; no full Lotus + Snowflake + production.
- **Exact resume instructions:** `cd "C:\Users\Gaupad\OneDrive\Desktop\lotus n snow-flake\Lotus_Snowflake"`; `git status`; `git branch`; `git log -1`; read kit + Phase 1 + Phase 2 + `docs/phase2/PHASE2_ACCOUNTS_PROFILES.md`; `npm.cmd install`; `npm.cmd run check`; verify no secrets + unrelated work; test app port `3001` `[port 3000 other app untouched]`; don't commit secrets + references + user data + `.next` + `node_modules` + temp; don't apply migration + deploy + pay + start Snowflake without approval.
- **Git branch/commit or recovery point:** Branch `phase-2-accounts-profiles`; Phase 1 `06a56cd` `[main]`; Phase 2 verified checkpoint committed on `phase-2-accounts-profiles`; run `git log -1`; no remote; no secrets; recovery = original kit zip + existing project + Phase 1 commit + Phase 2 commit + original untouched references + logo + user work; verify backup + restore before destructive change.

---

## Phase 1 session checkpoint — 2026-12-08

- **Date/session:** 2026-12-08 — Product owner `approved` proceeding; minimal Phase 1 app shell in correct Desktop `Lotus_Snowflake`; no full MVP.
- **Phase/milestone:** Phase 0 exit recorded + Phase 1 repository + application foundation; Phase 0 pending details not silently resolved; Phase 1 verified app shell; product-owner acceptance pending; Phase 2 + Snowflake not started.
- **Approval scope:** Explicit `approved` response to recommended Phase 1 first milestone; not invented approval of pending questions, asset licensing, legal review, rewards, pet art, references, auth, Supabase, production, Snowflake, or full Lotus scope.
- **Completed + files changed:**
  - **App foundation:** `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `next-env.d.ts`, `eslint.config.mjs`, `.gitignore`, `.env.example`, `README.md`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/app/lotus/layout.tsx`, `src/app/lotus/page.tsx`, `src/app/snowflake/page.tsx`, `src/modules/snowflake/README.md`.
  - **Lotus responsive shell + real routes + honest states:** `src/components/app-shell.tsx`, `src/components/lotus-nav.tsx`, `src/components/theme-provider.tsx`, `src/components/theme-toggle.tsx`, `src/components/time-of-day-background.tsx`, `src/components/not-implemented-state.tsx`, `src/components/states.tsx`, `src/components/pwa-register.tsx`, `src/lib/theme.ts`, `src/lib/navigation.ts`, `src/lib/time-of-day.ts`, `src/app/lotus/check-in/page.tsx`, `src/app/lotus/journal/page.tsx`, `src/app/lotus/habits/page.tsx`, `src/app/lotus/pet/page.tsx`, `src/app/lotus/progress/page.tsx`, `src/app/lotus/settings/page.tsx`. Lotus nav = Home / Check-in / Journal / Habits + Pet / Progress / Settings; responsive mobile bottom + desktop sidebar; skip link; current page; keyboard + focus; no nonfunctional placeholder; no invented data; no Lotus → Snowflake auto link.
  - **Themes + effects + accessibility:** Pixel-kawaii default + Minimalist; persisted local browser theme + effects; dark lilac/peach-inspired verified accessible tokens; readable + responsive; reduced-motion + effects toggle; `prefers-reduced-motion`; original CSS-only time-of-day prototype; no external assets; loading + empty + success + error + unimplemented + retry-only-if-real-handler; no shame + no clinical + no real-money; localization-ready plain strings `[full localization later]`.
  - **PWA:** `public/manifest.webmanifest`, `public/sw.js`, `public/favicon.ico`, `public/icons/icon.svg`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/apple-touch-icon.png`; original generated prototype icons; no references copied; network-only service worker; no offline + no private caching claim; actual installation + offline + OS testing pending; product-owner + legal + source review for shipping.
  - **Tests:** `src/lib/theme.test.ts`, `src/lib/navigation.test.ts`, `src/lib/time-of-day.test.ts`, `src/components/states.test.tsx`.
  - **Checkpoints:** `PROJECT_STATUS.md`, `DECISIONS.md`, `CHANGELOG.md`, `ASSETS.md`; proposed `D-020`; generated-icon registration A-001…A-005; original kit + Phase 0 preserved; `AGENTS.md`, `PROJECT_PLAN.md`, kit `docs` + outer references + logo + `finalproducts` + other user work not overwritten.
- **Tests/checks + actual results `[not invented]`:**
  - `npm.cmd run check` **passed**: `eslint`; `tsc --noEmit`; **4 test files / 26 tests**; `next build`; **11 static pages** incl. `/lotus`, `/lotus/check-in`, `/lotus/journal`, `/lotus/habits`, `/lotus/pet`, `/lotus/progress`, `/lotus/settings`, `/snowflake`, `/`; no app test failed.
  - `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build` individually passed; initial transient Next.js build-lock conflict resolved only after verified processes released lock; no lock files or test records falsified; no checks disabled; original test data + logs + artifacts unrelated left as found; project `.next` generated output not committed.
  - **Custom WCAG contrast checks:** listed token pairs in both themes passed `4.5:1` text / `3:1` focus thresholds; `color-scheme`, contrast, keyboard focus, reduced motion checks; no claim full WCAG certification. Screenshots captured but **not visually inspected** `[model does not support image input]`.
  - **Independent temporary Playwright + Microsoft Edge checks `[not added to project dependencies]`:** **62/62 passed**; mobile **390×844** + desktop **1280×800**; horizontal overflow; responsive nav; keyboard + skip; appearance disclosure; both themes; `aria-pressed`; effects on/off; reduced-motion; persistence across reload; no Snowflake link; routes `/`, `/lotus`, all current Lotus sections, `/snowflake`; honest unimplemented + gated Snowflake; no console + no page errors; PWA manifest + service worker + icons + favicon served; manifest standalone + start + 192 + 512; screenshot output exists but not image-inspected.
  - **Lighthouse `[in-app browser]`:** accessibility **1.0**; best-practices **1.0**; SEO **1.0**; no failures; not performance + not human screen-reader + not real-device testing; no claim Phase 1 human acceptance complete.
  - **PWA install / offline testing:** not run; service worker has no cache + no offline promise; install test pending.
  - **Secret + scope checks:** no secrets read or added; `.env.example` placeholders only; no `.env`; no reference image/logo committed; `git status` + staged diff reviewed; staged scan `[62 files; no secret + forbidden-file + accidental-artifact findings]`; no generated `.next`, `node_modules`, `.tsbuildinfo`, screenshots, logs, test data, temp scripts in project; no accidental user work removed; original kit zip untouched. `git -c core.whitespace=-blank-at-eol diff --cached --check` passed; raw `git diff --check` reports intentional Markdown two-space hard-breaks; no checks disabled in project.
- **Known bugs or incomplete work:** No app feature data + no auth + no DB + no Supabase + no server-side authorization + no persistence beyond local appearance + no account + no privacy enforcement + no Snowflake; no actual Lotus MVP; no production + deployment + Vercel + remote + backup + restore + release + monitoring; no actual PWA installation + offline + physical mobile + screen-reader + screenshot + human verification; no image-content inspection + no reference licensing + no pet + pet sprite + pet name + pet trigger + pet art + pet animation; no full visual verification; no legal + minor + commercial + accessibility certification; no exact pending Phase 0 + Phase 3 + Phase 4 choices; no tests for protected data because none exists; no untested claims. Original Phase 0 pending list remains where not approved.
- **Decisions awaiting product-owner approval:** Phase 1 rendered + human checks + PWA install + Phase 1 exit approval; long-term AI builder `[D-005 pending kit; current OpenCode in use]`; stack + Supabase + Vercel verification `[D-006 provisional]`; generated icon + original asset + licensing review A-001…A-005; references + logo + shipping assets; time-of-day schedule + exact proposed pet + username + reward + badge + check-in + habit + account + privacy + accessibility + scope + reward details + other Phase 0 pending; Phase 2 + later; Snowflake separate approval. No Confirmed kit decisions reversed; proposed drafts not promoted silently.
- **Next single task:** Product owner reviews Phase 1 at real mobile + desktop + tests PWA install + checks accessibility + verifies no placeholder claims; if Phase 1 accepted + Phase 0 pending choices resolved, approve **Phase 2 first task**: verify Supabase + Vercel free + commercial + legal + privacy + backup + account; configure approved reputable Supabase auth + `.env.example` + secrets external + username + profile + unique username + migrations + RLS + server-side checks + privacy defaults + safe test accounts + test data + cross-user test; **smallest verified account/profile + two-user privacy increment**, not full Lotus or Snowflake.
- **Exact resume instructions:** `cd "C:\Users\Gaupad\OneDrive\Desktop\lotus n snow-flake\Lotus_Snowflake"`; read kit + Phase 1 checkpoint; verify no unrelated work; `git status`; `npm.cmd install`; `npm.cmd run check`; `npm.cmd run dev` + reserve appropriate free port `[3000 may already serve another app; 3001 was used]`; open `/lotus`; no secrets; don't deploy + don't add feature + don't change Confirmed + don't commit references + don't start Snowflake without gates.
- **Git branch/commit or recovery point:** Local Git repo + verified checkpoint committed on `main`; no remote. Source-code export + backup + recovery point includes original kit zip + existing Desktop project + Phase 0 checkpoint + local commit; original references + logo + other user work not overwritten. No secrets + no user data + no database dumps. Run `git log -1` + `git status`.

---

## Phase 0 session checkpoint — 2026-12-08

- **Date/session:** 2026-12-08 — Phase 0 discovery + documentation drafting in correct Desktop project.
- **Phase/milestone:** Phase 0 — references inventory + MVP scope + user flows + acceptance + navigation + design + privacy + pet + username + stack + AI-builder + proposed decisions; Phase 0 exit approval pending.
- **Completed:** All Phase 0 drafts in kit checklist prepared or updated; no Confirmed product decisions silently changed; only additive docs + checkpoint/changelog/proposed-log + asset-note updates; accidental assistant-created artifacts outside target verified + removed; original kit zip + user references/logo/other work not overwritten.
- **Files changed:** `PROJECT_STATUS.md`, `DECISIONS.md`, `CHANGELOG.md`, `ASSETS.md`, `docs/phase0/MVP_FEATURE_INVENTORY.md`, `docs/phase0/USER_FLOWS.md`, `docs/phase0/MVP_ACCEPTANCE_CRITERIA.md`, `docs/phase0/NAVIGATION_AND_INFORMATION_ARCHITECTURE.md`, `docs/phase0/DESIGN_DIRECTION_AND_REFERENCES.md`, `docs/phase0/PET_MOOD_AND_BEHAVIOUR.md`, `docs/phase0/PRIVACY_SAFETY_AND_AGE_REQUIREMENTS.md`, `docs/phase0/TARGET_USERS_AND_SCOPE.md`, `docs/phase0/USERNAME_RULES.md`, `docs/phase0/REFERENCE_INVENTORY.md`, `docs/phase0/STACK_EVALUATION.md`, `docs/phase0/AI_BUILDER_EVALUATION.md`, `docs/phase0/PHASE0_QUESTIONS_FOR_FOUNDER.md`. Kit copies + two recovered docs were copied/created in an accidental assistant folder outside target; that verified assistant-created folder is removed. No user work inside target removed. No code.
- **Files added in `docs/phase0` (actual verified list at checkpoint; re-run before responding):** `REFERENCE_INVENTORY`, `TARGET_USERS_AND_SCOPE`, `USERNAME_RULES`, `STACK_EVALUATION`, `AI_BUILDER_EVALUATION`, `PHASE0_QUESTIONS_FOR_FOUNDER`, `PET_MOOD_AND_BEHAVIOUR`, `PRIVACY_SAFETY_AND_AGE_REQUIREMENTS`, + updated `MVP_FEATURE_INVENTORY`, `USER_FLOWS`, `MVP_ACCEPTANCE_CRITERIA`, `NAVIGATION_AND_INFORMATION_ARCHITECTURE`, `DESIGN_DIRECTION_AND_REFERENCES`.
- **Tests/checks and actual results:** Kit read; actual project + references inspected by listing; image read attempted + failed `[model does not support image input]`; image dimensions + dominant colors extracted successfully; valid UTF-8 sample checked; Supabase + Vercel public pricing checked 2026-12-08; Node `v26.13.0`; npm `11.20.0` `[via npm.cmd; PowerShell npm.ps1 execution-policy error observed; no policy changed]`; Git `2.56.0.windows.1`; Git repo check failed `[no repo]`; no app checks run; no application code changed; no test/log/data/build artifacts created in project; no secrets accessed. **Session-end verification:** 19 Markdown files; all required kit + Phase 0 files present; valid UTF-8; no mojibake/replacement chars; no accidental `PET...` / `PET~1` artifacts in target; verified accidental assistant folder outside target removed; 138 backticked `.md` cross-references resolve; no Markdown `(...)` links present in project; no unresolved checkpoint placeholders; 21 reference images + app logo present; no Confirmed kit decisions removed; no app tests run; Git repo check `[no repo]`. Re-run verification after this checkpoint edit.
- **Known bugs or incomplete work:** Reference image contents not visually verified; licensing + source + attribution + permitted use unknown; palette + typography + nav + pet + sprite + background + time-of-day + Lotus/Snowflake details pending; exact MVP + reward + badge + habit + check-in + username + account + age/consent + privacy + accessibility details pending; legal + minor + commercial + provider + security + data + backup + cost reviews pending; no repo + deployment + tests + app; no verified screen testing + mobile + reduced motion + contrast + PWA + pet + theme + data persistence; no claim Phase 0 or any feature complete.
- **Decisions awaiting product-owner approval:** `PHASE0_QUESTIONS_FOR_FOUNDER.md`; proposed D-015 … D-019; existing pending D-005 + D-006 + kit pending; references + logo + asset rights; pet + username + schedule + reward + badge + scope + acceptance + nav + design + safety + privacy + age + stack + AI + repo + cost; no Confirmed changes.
- **Next single task:** Product-owner Phase 0 review + answers + approval; then correct drafts + verify Phase 0 exit; only then approve Phase 1 repository/application foundation `[small verified shell; no Snowflake; no full Lotus MVP in one prompt]`.
- **Exact resume instructions:** Open `C:\Users\Gaupad\OneDrive\Desktop\lotus n snow-flake\Lotus_Snowflake`; read `AGENTS.md`, this file, `DECISIONS.md`, `PROJECT_PLAN.md`, `docs/phase0/*`; inspect `..\refrences for uiux`, `..\finalproducts`, `..\docs`, existing outer `docs` if present; check no unrelated user work; verify no secrets; check actual repo `[none currently]`; resume pending question list; don't scaffold without Phase 0 approval; update checkpoints at session end.
- **Git branch/commit or recovery point:** No Git repo + no branch/commit. Recovery = original `C:\Users\Gaupad\Downloads\Lotus_Snowflake_Project_Starter_Kit_v2.zip` + existing Desktop project + user files untouched; only verified additive/session docs changes; no Git restore/reset; no secrets. Verify backups before destructive action.

## Session handoff template

At the end of each session, update this section:

- **Date/session:**
- **Phase/milestone:**
- **Completed:**
- **Files changed:**
- **Tests/checks and actual results:**
- **Known bugs/incomplete work:**
- **Decisions awaiting approval:**
- **Next single task:**
- **Exact resume instructions:**
- **Git branch/commit:**

Do not mark untested work complete. If no code changed, say so.
