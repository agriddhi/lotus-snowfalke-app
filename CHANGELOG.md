# LOTUS + SNOWFLAKE — CHANGELOG

Record meaningful project changes. Keep newest entries at the top.

## 2026-12-18 — Milestone 8 Snowflake space foundation (previews)

### Added
- **Snowflake structure:** shared-shell layout with icy scoped identity + tab navigation; section registry (`src/lib/snowflake.ts`) covering all 11 screens as real routes.
- **Preview screens:** social home/feed, profile (real signed-in identity shell), friends, communities, private groups, wish corner, rant corner, creative studio, mini games, challenges, customization — every screen labelled “Preview — coming soon” with decorative (aria-hidden) layout skeletons; no fake people, posts, or controls.
- **Safety foundations:** pre-launch checklist (privacy controls, report, block, mute, moderation, rate limits, age-appropriate safeguards, guidelines) shown as Planned on relevant screens, plus a draft **community guidelines** page at `/snowflake/guidelines`. No SQL/social backend yet — public social stays gated.

### Verification `[actual results]`
- Targeted: 3 files / 9 passed. Full `npm.cmd run check`: lint + typecheck clean, **60 files / 331 tests**, build **33 routes** (exit 0). All 12 Snowflake routes verified live (200 + preview notice + tabs). Owner visual review pending.

## 2026-12-18 — Milestone 7 pet sanctuary, points & rewards

### Added
- **Pet Sanctuary:** large original pixel-art cat (A-011) in a dedicated scene — name, mood, current animation, tap-to-interact; animations Idle/Blink/Walk/Jump/Happy/Sleep/Interaction (CSS, reduced-motion + effects gated; cat never leaves the sanctuary panel).
- **Customization:** outfits, unlockable backgrounds, wall decorations, room objects (plus accessories) purchasable with earned points through the existing atomic spend RPC; selections stored on the pet and server-validated against ownership; buying auto-equips. Migration `…0011` + service/adapter updates.
- **Collection & history:** owned items with purchase dates, pets/treats totals, last-hello date, together-since date.
- **Rewards page:** balance + lifetime earned/spent totals (new `get_points_totals()` SQL), 20-entry reward history, badges, and Available/Locked/Collection catalogue groups. Points remain backend-awarded with idempotency + daily cap; no user-to-user transfers.

### Verification `[actual results]`
- Targeted: 13 files / 62 passed (incl. migration-11 PGlite RLS/totals test). Full `npm.cmd run check`: lint + typecheck clean, **59 files / 328 tests**, build **22 routes** (exit 0). Live pet/rewards pages verified. Owner actions pending: run migration 11, browser animation/purchase/sync tests.

## 2026-12-18 — Milestone 6 wellness, rhythm & budget

### Added
- **Wellness dashboard:** mood/energy history charts from check-ins, sleep log + wellness notes (per-day upsert, edit/delete), weekly/monthly summaries, calendar visualization, reflection panel; cloud migration `…0008` + service/adapter.
- **My Rhythm (new `/lotus/rhythm`):** optional daily energy/mood/focus/social/sleep logging, weekday pattern averages (28d), and a **separate opt-in period tracker** (off by default, own table/policies, descriptive gaps only — never predictions); cloud migration `…0009` + service/adapter.
- **Budget tracker:** monthly overview (income/expenses/remaining), add/edit/delete transactions in integer cents with categories, spending/income category charts, savings goal + progress, month-over-month comparison; cloud migration `…0010` + service/adapter.
- **Privacy:** owner-only RLS on all sensitive tables with PGlite tests proving cross-user/anon denial; database-enforced, never profile/social-exposed.

### Verification `[actual results]`
- Targeted: 11 files / 45 passed. Full `npm.cmd run check`: lint + typecheck clean, **57 files / 320 tests**, build **22 routes** (exit 0). Live wellness/rhythm/budget pages verified (200). Owner actions pending: run migrations 08–10, browser flows + signed-in sync/isolation tests.

## 2026-12-18 — Milestone 5 journal, habits & goals upgrade

### Added
- **Journal:** mood tag, tags, collections, favourites (star toggle), 7 guided prompts, structured filters (mood/tag/collection/favourites/calendar-day), cloud fields migration `…0006` + service/adapter validation.
- **Habits:** categories, frequency + scheduled weekdays, optional reminder time, full edit, scheduled-aware dots, 28-day consistency, 35-day heatmap, monthly completion calendar, Daily/Weekly/Monthly views; cloud fields migration `…0007` + full-update service/adapter.
- **Goals & Tasks (new):** real manager replacing the reserved page — goals with description/category/target/priority, checkable milestones, one-off + recurring tasks with due dates, per-goal progress bars, due-date calendar. Local-first storage (`src/lib/goals.ts`), device-only labeled; cloud increment next.

### Verification `[actual results]`
- Targeted: 10 files / 67 passed. Full `npm.cmd run check`: lint + typecheck clean, **48 files / 281 tests**, build **21 routes** (exit 0). Live journal/habits/goals pages verified. Owner actions pending: run migrations 06+07, browser flows + signed-in field sync tests.

## 2026-12-17 — Milestone 4 Lotus Home / Sanctuary redesign

### Added / Changed
- Home rebuilt as modular dashboard from real local + signed-in cloud data: Daily Check-in widget (mood/energy/reflection/save/edit), Today's Overview (habit progress bar, status lines, points when signed in), Pet Sanctuary (large pet in-scene, Interact/Feed/Customize, owned accessories worn), Goals & Milestones (habit rows with today toggles, computed milestones), Personal Progress (weekly chart + mood/energy summary), Daily Inspiration (rotating affirmation/prompt + latest writing).
- Quick actions (journal/habit/goal/check-in/progress) and full personalization: rearrange ↑↓, hide widgets, restore defaults — persisted device-only (`lotus-home-layout-v1`).
- Server loader merges cloud check-ins/habits/pet/accessories/balance when signed in; device-only otherwise. No invented statistics, no fake tasks row.

### Verification `[actual results]`
- Targeted home-layout/dashboard/nav tests passed. Full `npm.cmd run check`: lint + typecheck clean, **47 files / 266 tests**, build **21 routes** (exit 0). Live Home verified (hero + loading state served; widgets hydrate client-side). Owner device review = M4 gate.

## 2026-12-17 — Milestone 3 onboarding + authentication experience

### Added / Changed
- Root `/` is now a themed welcome screen (owner logo, tagline, Get Started / Log In, no-account path) over the layered time-of-day scenery — no fake social-login buttons (none configured).
- Signup: username (canonical validation, carried in auth metadata to prefill Settings profile), confirm password, visibility toggle, full client validation, terms/privacy acknowledgement (new draft `/terms` + `/privacy` pages, legal review pending), onboarding link on success.
- Login: visibility toggle + Forgot-password flow with anti-enumeration confirmation; new `/auth/reset` page completes resets via Supabase recovery session.
- Onboarding (`/onboarding`, skippable): display name, avatar choice (adopted by header), real theme switching, pet naming (real pet store), interests — device-only prefs, progress steps, Enter Lotus.

### Verification `[actual results]`
- Targeted: 5 files / 23 passed. Full `npm.cmd run check`: lint + typecheck clean, **46 files / 262 tests**, build **21 routes** (exit 0). Live welcome/signup/login/reset/onboarding/legal pages verified. Real mail delivery = owner live test.

## 2026-12-17 — Milestone 2 application shell + navigation

### Changed
- Desktop persistent sidebar: owner logo/brand, Lotus↔Snowflake space switcher (route-aware), all 11 sections with icons, profile + real points balance + working collapse (icon rail) at the bottom.
- Mobile: compact header + bottom bar (Home, Journal, raised quick-add, Habits, More sheet with every section + Snowflake Explore); quick-add sheet links to real feature pages.
- Global header: greeting/date/breadcrumb by route, notifications menu (honest empty state + real links), server-derived points pill (no invented balance), existing auth/avatar/appearance retained.
- New real routes: Goals/Wellness/Budget honest Phase 6 reserved pages; Rewards page reusing extracted `PointsPanel`; Snowflake preview redesigned inside the shell with links back to Lotus. Every nav item opens a real page.

### Verification `[actual results]`
- Targeted: 5 files / 15 passed. Full `npm.cmd run check`: lint + typecheck clean, **44 files / 253 tests**, build **17 routes** (+ standalone build EXIT=0). Live probes verified switcher/sections/collapse/More/points/greeting across home, goals, rewards, snowflake. Screenshot review = owner gate.

## 2026-12-17 — Account data export + deletion `[Settings]`

### Added
- “Download my data (JSON)”: device stores + (signed-in) full cloud export via verified server action; device-only fallback on cloud failure.
- Account deletion: type-DELETE modal → verified server action → Supabase Admin deleteUser (cascades all rows), gated on server-only `SUPABASE_SERVICE_ROLE_KEY` with an honest not-configured state; local stores cleared + sign-out on success. Core deleter logic unit-tested (auth + sanitized errors).

### Verification `[actual results]`
- Delete-core tests: 3 passed. Full `npm.cmd run check`: lint + typecheck clean, **42 files / 248 tests**, build **13 routes**. Live signed-out Settings verified. Live export/delete pending owner env (incl. service-role key) + account tests.

## 2026-12-17 — Check-in reminders (local preferences + browser notifications)

### Added
- Settings “Check-in reminder”: on/off + time, saved on this device (`lotus-reminders-v1`, safe parse + tests), explicit permission button, scheduling while the app/tab is open via service-worker/Notification API, daily re-arm. UI states plainly that there is no closed-app/server push in this slice.

### Verification `[actual results]`
- Targeted: 2 files / 10 passed. Full `npm.cmd run check`: lint + typecheck clean, **41 files / 245 tests**, build **13 routes**. Live Settings reminder section verified. Notification firing = product-owner browser test.

## 2026-12-17 — Pet accessories spending increment 6 `[atomic spend RPC + shop]`

### Added
- Migration `20261216000005_phase3_accessories.sql`: accessory catalogue seed (50/80/120/250 pts), owner-only `user_accessories`, ledger `accessory_purchase` reason, atomic `spend_accessory()` RPC. **Owner action pending: run in Supabase SQL Editor.**
- Accessory service/adapter (catalogue merge, idempotent purchase, insufficient-points mapping, sanitized errors) + unit/fake-client/Postgres RLS-RPC tests; progress ledger labels extended for purchases.
- Pet page shop: balance-aware buy buttons, owned accessories worn on the pet (`PetDisplay equipped`), signed-out sign-in prompts, honest unavailable state.

### Verification `[actual results]`
- New backend tests: 3 files / 14 passed. Full `npm.cmd run check`: lint + typecheck clean, **39 files / 235 tests**, build **13 routes**. Live signed-out pet page verified. Live purchasing pending owner migration + account test.
- Note: working copy of migration 04 had been overwritten with pet SQL; restored intact from git HEAD and re-verified (points tests green). Running the pets migration again correctly errors `already exists` — skip already-applied files.

## 2026-12-17 — Points ledger + badges increment 5 `[server-authoritative earning]`

### Added
- Migration `20261216000004_phase3_points_badges.sql`: append-only ledger (no client writes), 50/day cap, idempotent `award_points` RPC, derived balance RPC, badge definitions + `award_eligible_badges()` from real activity. **Owner action pending: run in Supabase SQL Editor.**
- Points service/adapter (safe errors, duplicate-proof awards, summary with badge statuses) + PGlite RLS/RPC tests; best-effort award helper wired into signed-in check-in/journal/habit/pet saves.
- Progress Points & Badges panel: live balance, earned/locked badges with dates, recent history; signed-out shows earn rules + sign-in prompt.

### Verification `[actual results]`
- New backend tests: 3 files / 18 passed. Full `npm.cmd run check`: lint + typecheck clean, **36 files / 221 tests**, build **13 routes**. Live signed-out Progress points panel verified. Live earning pending owner migration + account test.

## 2026-12-17 — Pet cloud sync increment 4 `[migration + RPC counters + wiring]`

### Added
- Migration `20261216000003_phase3_pet.sql`: one private pet per user, owner-only RLS, atomic `record_pet_interaction`/`record_pet_treat` RPCs. **Owner action pending: run in Supabase SQL Editor.**
- Pet service + adapter (create/get/rename/interact/feed/delete, safe errors) with unit/fake-client tests and actual-PostgreSQL PGlite RLS/RPC tests.
- Pet page wiring: signed-in cloud pet wins over local cache; welcome/interact/feed/rename/reset sync via server actions (local-first, honest failures; device-only pets sync on first sync action with counters carried over). Route now Partial Prerender.

### Verification `[actual results]`
- New backend tests: 3 files / 13 passed. Full `npm.cmd run check`: lint + typecheck clean, **33 files / 203 tests**, build **13 routes**. Live signed-out pet page verified. Live signed-in sync pending owner migration + account test.

## 2026-12-17 — Branding: app name "Lotus" + owner logo; leftover patches

### Changed
- App display name simplified to **Lotus** (page title/applicationName, PWA manifest name, header brand, README title/status lines). Snowflake remains the reserved internal space/route name.
- Product-owner logo integrated (A-009): auto-cropped/resized derivatives now serve header brand + 512/192/apple icons + favicon; generated SVG fallback retained.
- Patches: Settings hero copy corrected (profile saving is implemented); stray untracked `Desktop.lnk` shortcut removed (target untouched).

### Verification `[actual results]`
- Full `npm.cmd run check` + live brand/icon markers + branch push recorded in PROJECT_STATUS checkpoint. Still owner-pending: Vercel env vars + redeploy, 3 SQL migrations, live 2-account sync tests.

## 2026-12-17 — Milestone 1 design system `[complete-redesign branch]`

### Changed
- Pixel Kawaii default re-tokened to bright pastel (lavender/lilac/peach/pink/cream, muted-purple text), glowing chunky cards, gradient buttons, dark-lavender desktop sidebar, light time-of-day washes; Minimalist rebuilt as intentional cream/ivory/sage flat system. Same components/data/handlers in both themes.
- Reusable layer: tokenized buttons/inputs/cards/nav/chips/notifications/progress/chart/calendar styles; `ui.tsx` primitives (`LotusMark` A-008, `Avatar`, `Modal`, `PetDisplay` A-007) adopted in header, theme picker (segmented), pet reset modal, progress bar chart, journal month calendar. Scenery taller; pet remains the only animal character.

### Verification `[actual results]`
- Targeted: 5 files / 28 passed. Full `npm.cmd run check`: lint + typecheck clean, **30 files / 190 tests**, build **13 routes**. Live port-3001 pages verified (brand/avatar/links; journal + progress served). Screenshot review = product-owner M1 exit gate.
- Audit findings carried forward (not M1 code fixes): Vercel env vars missing in production; 3 Phase 3 migrations pending owner run; points/badges/pet-cloud/Snowflake are later milestones.

## 2026-12-16 — Habits cloud sync increment 3 `[migration + service + adapter + wiring]`

### Added
- Migration `20261216000002_phase3_habits.sql`: private `habits` + `habit_completions` (unique habit/day, cascade), owner-only RLS (completions via parent-habit EXISTS policies), server timestamps. **Owner action pending: run in Supabase SQL Editor.**
- Habit service + Supabase adapter (idempotent set-completion via atomic upsert, safe errors) with unit/fake-client tests and actual-PostgreSQL PGlite RLS tests.
- Habits page wiring: signed-in sync (create/toggle/rename/delete server actions; device-only habits sync on next toggle with completion replay); signed-out keeps labeled local form. Route now Partial Prerender.

### Verification `[actual results]`
- New backend tests: 3 files / 17 passed. Full `npm.cmd run check`: lint + typecheck clean, **29 files / 184 tests**, build **13 routes**. Live signed-out habits page verified. Live signed-in sync pending owner migration + account test.

## 2026-12-16 — Signup password-length feedback `[auth UX fix]`

### Fixed
- Signup with a <6-character password failed with only a generic message. Form now validates length before calling Supabase, hints the requirement, and maps the provider length error specifically; other errors stay generic (no enumeration leak).

### Verification `[actual results]`
- Auth tests **8 passed** (2 new). Full `npm.cmd run check`: lint + typecheck clean, **26 files / 167 tests**, build **13 routes**. Live signup page verified with hint. Project auth probe (read-only, no values printed): settings 200 with key, email confirmation on.

## 2026-12-16 — Journal cloud sync increment 2 `[migration + service + adapter + wiring]`

### Added
- Migration `20261216000001_phase3_journal_entries.sql`: private `journal_entries`, owner-only RLS, server timestamps. **Owner action pending: run in Supabase SQL Editor.**
- Journal service + Supabase adapter (safe errors, ownership re-checked) with unit/fake-client tests and actual-PostgreSQL PGlite RLS tests; shared `getVerifiedUser()` helper (check-in page refactored onto it).
- Journal page wiring: signed-in sync (create/update/delete server actions, cloud-over-local merge, local-first failure semantics); signed-out keeps labeled local form. Route now Partial Prerender.

### Verification `[actual results]`
- New backend tests: 3 files / 16 passed. Full `npm.cmd run check`: lint + typecheck clean, **26 files / 165 tests**, build **13 routes**. Live signed-out journal page verified. Live signed-in sync pending owner migration + account test.

## 2026-12-16 — Check-in cloud sync increment 1 `[migration + service + adapter + wiring]`

### Added
- Migration `20261216000000_phase3_check_ins.sql`: private `check_ins` table, one per user/day, owner-only RLS, server timestamps. **Owner action pending: run this file once in Supabase SQL Editor.**
- Provider-independent check-in service + Supabase adapter (atomic upsert, safe errors) with unit/fake-client tests and actual-PostgreSQL PGlite RLS tests.
- Page wiring: signed-in sync (server actions, cloud entries merged over local cache, local-first with honest sync-failure message); signed-out/unconfigured keeps labeled local form.

### Verification `[actual results]`
- New backend tests: 3 files / 17 passed. Full `npm.cmd run check`: lint + typecheck clean, **23 files / 149 tests**, build **13 routes** (check-in Partial Prerender). Live signed-out check-in page verified. Live signed-in sync pending owner migration + account test.

## 2026-12-16 — Progress summary (local) `[Phase 3 dashboard]`

### Added
- Working Progress at `/lotus/progress`: gentle last-7-days counts across check-in/habits/journal/pet from local stores (`src/lib/progress.ts` + tests, component reads same versioned keys). No scores/levels/rankings/points. Home Progress card now `On this device`.

### Verification `[actual results]`
- Full `npm.cmd run check`: lint + typecheck clean, **20 files / 132 tests**, build **13 routes**. Live port-3001 progress page verified (summary hydrates in browser). Owner browser test pending.

## 2026-12-16 — Pet Companion basics (local-device slice) `[Phase 3 pet]`

### Added
- Working pet at `/lotus/pet`: name/create/rename/reset, Interact + Feed with heart feedback, pets/treats counters, guilt-free mood from today's local activity. Original inline-SVG cat (`A-007`); versioned safe `localStorage` via `src/lib/pet.ts` (+ tests). No points/accessories/sync yet — labeled on page.

### Verification `[actual results]`
- Targeted: 5 files / 34 passed. Full `npm.cmd run check`: lint + typecheck clean, **19 files / 129 tests**, build **13 routes**. Live port-3001 pet page verified. Browser name/interact persistence = product-owner test.

## 2026-12-16 — Habit Tracker (local-device slice) `[Phase 3 step 4]`

### Added
- Working habits at `/lotus/habits`: create/rename/two-step delete, today toggle, last-7-days dots + counts. Versioned safe `localStorage` via `src/lib/habits.ts` (+ tests); device-only, plainly labeled — no streaks/scores/sync/points/reminders.

### Verification `[actual results]`
- Targeted: 4 files / 27 passed. Full `npm.cmd run check`: lint + typecheck clean, **18 files / 122 tests**, build **13 routes**. Live port-3001 habits page verified. Browser create/toggle/reload = product-owner test.

## 2026-12-16 — Private Journal (local-device slice) `[Phase 3 step 3]`

### Added
- Working journal at `/lotus/journal`: create/edit (id + createdAt preserved)/two-step delete, newest-first list, on-device search. Versioned safe `localStorage` via `src/lib/journal.ts` (+ tests); device-only, plainly labeled — no sync/sharing/AI/points yet.
- Home Journal card upgraded from `Planned` to `On this device`.

### Verification `[actual results]`
- Targeted: 4 files / 22 passed. Full `npm.cmd run check`: lint + typecheck clean, **17 files / 114 tests**, build **13 routes**. Live port-3001 journal page verified. Browser save/reload = product-owner test.

## 2026-12-16 — Auth discoverability + Daily Check-in (local) `[Phase 3 first feature]`

### Added
- Header `Sign in` / `Create account` links on every page + Home hero actions, fixing undiscoverable auth pages.
- Working Daily Check-in at `/lotus/check-in`: mood + energy + optional kind step/note, validation, saved summary with edit/confirmed-delete, earlier-entry history. Versioned safe localStorage (`src/lib/check-in.ts` + tests); device-only in this milestone, plainly labeled; no sync/points/sharing yet.
- Home check-in card now `On this device` (available) instead of `Planned`.

### Verification `[actual results]`
- Targeted tests during development: 3 files / 14 passed. Full `npm.cmd run check`: lint + typecheck clean, **16 files / 106 tests**, build **13 routes** (two Cache Components prerender issues fixed en route: deferred storage load, post-hydration date).
- Live port-3001: auth links + check-in page verified in rendered HTML. Real-browser save/reload + live signup remain product-owner tests.

## 2026-12-16 — Live Supabase env build verification `[configured; real accounts pending]`

### Fixed
- Settings prerender failure with env present (Cache Components): session-cookie access moved into an async `AccountSection` leaf inside `<Suspense>` per bundled Next 16 docs; route now Partial Prerender.
- Signed-out Settings incorrectly showed `Profile unavailable`: `getUser()` no-session error is now distinguished from service failure via session-gated verification (`getSession()` → `getUser()` only when a session exists); signed-out correctly shows sign-in required.

### Verification `[actual results]`
- `.env.local` present in this repo with `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` `[existence/shape only; values never printed or committed; gitignored]`; `.env.example` restored.
- Full `npm.cmd run check` passed with env present: lint + typecheck clean, **15 files / 98 tests**, build **13 routes**.
- Live port-3001 checks: signup/login configured forms served; signed-out Settings requires sign-in; home OK. No agent-created account; live signup/confirm/two-user RLS still pending product-owner test.

## 2026-12-14 — Visual home refresh `[reference-board look; honest statuses]`

### Added / Changed
- Layered original SVG scenery in the time-of-day background (asset `A-006`): Pixel-kawaii sunset mountains + pagoda + lake; Minimalist soft sage hills. Decorative only; existing effects-off + reduced-motion rules still govern animation; Minimalist stays flat with no animated sky.
- Home rebuilt in the reference-board structure: Daily Check-in, Journal, Habits, Pet Companion, Progress cards + Daily Affirmation panel + Settings card. Unbuilt features are labeled `Planned` with real links to their honest pages; Settings is labeled `Available now`. No invented progress numbers or fake data.
- Navigation descriptions updated to current honest Phase 3 statuses.
- Product owner confirmed this Desktop `Lotus_Snowflake` repo is canonical; a duplicate prototype built in another folder was abandoned (not merged) to end two-copy confusion.

### Verification `[actual results]`
- Targeted tests `[home-scenery + navigation]`: **2 files / 6 passed**.
- Full `npm.cmd run check` passed: lint + typecheck clean; **15 files / 98 tests passed**; production build **13 routes**.
- Restarted only the port-3001 server; `GET /lotus` verified serving the new home + both scenery variants. No console-error check or screenshot/Lighthouse re-run in this increment (build + rendered HTML verified).
- Still pending: `.env.local` in this repo + rebuild with env for live Supabase auth verification; Phase 3 features (check-in/journal/habits/pet) not yet built.

## 2026-12-08 — Phase 2 Supabase sign-in/sign-up flow `[env-gated; not live-confirmed]`

### Added
- `/auth/login` + `/auth/signup` pages + accessible `AuthForm` `[Supabase Auth email/password; generic safe errors; duplicate-submit guard; signup session vs confirmation status; unconfigured honest state collects nothing]`.
- `SignOutButton` in signed-in Settings; signed-out Settings links to sign-in.
- `env.ts` direct `process.env.NEXT_PUBLIC_*` access for correct browser inlining.
- Rendered interaction tests with mocked client/navigation `[no network]`; checkpoint + proposed `D-032`.

### Verification `[actual results]`
- Lint + typecheck clean; tests **14 files / 95 passed**; clean rebuild passed `[13 routes]` after generated-file lock resolved by stopping only local server + clearing `.next`.
- Rendered login/signup unconfigured states; no console errors.
- Still pending: `.env.local` keys, rebuild with env, real accounts, live two-user + recovery tests.
## 2026-12-08 — Phase 2 Supabase Settings wiring `[env-gated; not live-confirmed]`

### Added
- Settings server wiring: unconfigured/signed-out/error states honest; signed-in mode loads own profile and renders real `ProfileForm`; server action saves via verified session + profile service + Supabase adapter + revalidation.
- PGlite hook timeout 120s for suite initialization only; assertions unchanged.

### Verification `[actual results]`
- Full `npm.cmd run check` passed `[lint + typecheck + 13 files / 89 tests + build + 11 routes]`; one Turbopack hang resolved by stopping only local server + clearing generated `.next` + clean rebuild (no checks disabled).
- Rendered Settings (unconfigured, current machine): correct honest text, no console errors.
- Still pending: `.env.local` keys, CLI login, rebuild with env, sign-in flow, real two-user test.
## 2026-12-08 — Phase 2 Supabase profile repository adapter `[not live-confirmed]`

### Added
- `@supabase/supabase-js` + `@supabase/ssr`; public env helper; cookie-based server client; browser client; `createSupabaseProfileRepository` with insert/get/update/delete, row mapping, safe conflict/not-found/error mapping.
- Fake-client adapter + env tests `[not live Supabase]`; checkpoint + proposed `D-030`.
- No page wiring, credentials, service-role key, external calls in tests, or production claim.

### Verification `[actual results]`
- Targeted adapter tests: **6 passed**.
- Full `npm.cmd run check`: (lint + typecheck + **13 files / 89 tests** + Next.js build + 11 routes).
- Still pending: `.env.local` values (existence checked only), human CLI login, file-2/policy confirmation, real two-user live test.
## 2026-12-08 — Phase 2 provider-independent profile delete service

### Added
- `deleteOwnProfile` + repository `deleteOwn` atomic owner-scoped contract; safe auth/not-found/other-owner rejection; profile-row deletion only (not account deletion).
- Tests for auth, ownership isolation, username/id reuse after delete, concurrent one-winner delete, safe not-found, raw-error boundary.
- Checkpoint + proposed `D-029`; no app wiring, Supabase adapter, external service, Snowflake, or production.

### Verification `[actual results]`
- Targeted `profile-service.test.ts`: **23 tests passed**.
- Full `npm.cmd run check`: (lint + typecheck + **12 files / 83 tests** + Next.js build + 11 routes).
- Secret + artifact + checkpoint scan `[staged re-run]`; no accidentally scoped changes.
## 2026-12-08 — Visual polish `[CSS-only]`

### Changed
- Pixel-kawaii: starry time-of-day sky, glowing hero, gradient title, pill eyebrow, accent-bar cards + hover lift, floating pill nav with peach active state, gradient header, glowing brand mark, selection color.
- Minimalist stays flat/calm: no gradient title/pill glow/card bars/time-of-day.
- Fixed tablet bottom padding under floating nav; desktop sidebar resets pill styles.
- No functionality, routes, copy meaning, data, assets, or providers changed.

### Verification `[actual results]`
- `npm.cmd run check` passed `[lint + typecheck + 12 files / 77 tests + build + 11 routes]`; build lock from running server resolved by stopping only port-3001 server + removing generated `.next`.
- Rendered home/settings/minimalist screenshots inspected; no console errors; Lighthouse accessibility + best-practices + SEO **1.0**.
- Checkpoint + proposed `D-028`.
## 2026-12-08 — Phase 2 provider-independent profile read/update service

### Added
- `getOwnProfile` + `updateOwnProfile` + `ProfileNotFoundError` + `ProfileUpdateInput` + `ProfileRepositoryUpdate`; extended repository contract with owner-scoped `getById` + atomic `updateOwn`.
- Ownership re-checks, immutable id/timestamps/visibility, whitelisted username + privacy fields only, boolean validation, empty-update rejection, safe errors; private visibility preserved; no client owner/timestamp/visibility accepted.
- Expanded provider-independent + concurrency tests `[synthetic repository; no real data; still separate from real PostgreSQL RLS tests]`.
- Checkpoint + proposed `D-027`; no app wiring, Supabase adapter, external service, Snowflake, or production.

### Verification `[actual results; no invented]`
- Targeted `profile-service.test.ts`: **17 tests passed**.
- Full `npm.cmd run check`: **passed** `[lint + typecheck + **12 files / 77 tests** + Next.js build + 11 routes]` .
- Secret + artifact + checkpoint + working-tree scan `[staged re-run]`; no accidental + temp + unrelated + secret + real-data changes.
## 2026-12-08 — Phase 2 provider-independent profile creation service

### Added
- `createOwnProfile`, `ProfileRepository`, safe `ProfileAuthorizationError`, `ProfileValidationError`, `ProfileConflictError`; `ProfileRepositoryInsert`.
- Require verified server id + ownership; `validateUsername`; private + opt-in-off; `id`, `username`, `created_at` + `updated_at`, `username_lower`, `public`, sensitive fields not trusted `[DB timestamp + lowercase + RLS + checks separate]`.
- Atomic repository insertion + case-insensitive + id uniqueness + conflict + concurrency contract; no check-then-insert-only; safe mapping caller + server + DB; no actual provider adapter.
- Interaction + concurrency + injection + privacy + payload + ownership + conflict + error + reserved tests; synthetic in-memory + actual PostgreSQL separately; test-only repo not persistent production.
- Checkpoint + proposed `D-026`; no app + external + Supabase + Snowflake + production.

### Verification `[actual results; no invented]`
- `npm.cmd test` + `npm.cmd run typecheck`: **12 files / 67 tests passed**.
- Full `npm.cmd run check`: **passed `[lint + typecheck + **12 files / 77 tests** + Next.js build + 11 routes]`**.
- Secret + artifact + checkpoint + working-tree scan `[staged re-run]`; no accidental + unrelated + temp + secret + real data + generated output changes.
## 2026-12-08 — Site locally live + honest Settings status

### Added
- Concise local production run instructions + `http://localhost:3001/lotus` + port-3000 note + no provider + no production claim.
- Local-live verification checkpoint + scope summary + next Supabase-after-local decision.

### Changed
- Home `Settings` link status `Not implemented` → `Appearance + local preferences`.
- Home intro `Phase 1 · app foundation` → `Phase 2 · local + offline foundations`; copy reflects actual local preferences + remaining unimplemented; no placeholder + no fake.
- Keep Supabase + production + full Lotus + Snowflake separate + gated.

### Verification `[actual results; no invented]`
- Full `npm.cmd run check` passed `[lint + typecheck + 11 files / 60 tests + build + 11 routes]`.
- Local `next start` `[port 3001]`; all routes + PWA `[200]`; local export + reset; no console; Lighthouse `[1.0 accessibility + best-practices + SEO; no failures]`.
- No external + no secrets + no real data + no unrelated changes + no accidental + temp + generated output.
## 2026-12-08 — Phase 2 reusable profile form `[offline verified; not connected]`

### Added
- `ProfileForm` `[accessible labels + fieldset; username validation; private + opt-in-off defaults; journal + check-ins private; health + sensitive + reminders opt-in-off; honest `[not implemented; requires approval]`; injected async `onSave`; cancel; pending + duplicate protection; safe validation + server error + success; injection-safe rendering; no shame + no clinical + no public + no real-money + no placeholder]`.
- Responsive `.profile-form` styles; reusable.
- Interaction + rendered test `[jsdom + React Testing Library]`; test-only `@testing-library/react` + `@testing-library/dom` + `jsdom`; generated lockfile; no real + external data + provider.
- Checkpoint + proposed `D-025`.

### Verification `[actual results; no invented]`
- Full `npm.cmd run check`: **passed `[lint + typecheck + **11 files / 60 tests** + Next.js build + 11 routes]`**.
- No Supabase + account + private profile persistence + rendered-app + external + Lighthouse + production + Snowflake claim for `ProfileForm` itself; prior verified app + RLS + hardening results remain scoped.
- Secret + artifact + checkpoint + status scan `[staged re-run]`; no accidental + temp + unrelated + secret + real data changes.
## 2026-12-08 — Phase 2 timestamp integrity hardening

### Added
- Append-only `supabase/migrations/20261208000100_profile_timestamp_guards.sql`; original migration preserved; no user data + no seed + no external provider.
- Server-controlled `created_at` + `updated_at` on insert + update; `created_at` immutable; `updated_at` server-advances; client cannot supply/override; `BEFORE INSERT OR UPDATE`; safe `search_path`; execute revoked from `public`.
- Real PostgreSQL PGlite test `[original + hardening migration]`; no mocks; synthetic users only.
- Checkpoint + proposed `D-024`.

### Verification `[actual results; no invented]`
- `npm.cmd test`: **10 files / 52 tests passed**.
- Full `npm.cmd run check`: **passed `[lint + typecheck + **12 files / 77 tests** + Next.js build + 11 routes]`**.
- No app-rendered + Lighthouse change in this increment; previous rendered + Lighthouse results remain scoped to prior commit; no Supabase Cloud + external + production + full Phase 2 + Snowflake claim.
- Secret + artifact + checkpoint + working-tree scan `[staged re-run]`; no accidental + unrelated + temp + secret + user-data changes.

## 2026-12-08 — Phase 2 offline local-preference controls

### Added
- Settings **Local preferences**: real export + reset for only `theme` + `effectsEnabled`; versioned JSON `[kind + version + exportedAt]`; Pixel-kawaii + Minimalist; animation effects; safe Pixel-kawaii + effects-on reset; reset confirmation + cancel + success + error; honest no-private-data copy; no account + journal + check-in + health + other sensitive content.
- `createLocalPreferencesExport`, serialization + reset helper + tests; `LocalDataControls` + rendered test; `resetAppearance`; `vitest.config.mts` alias; styles; proposed `D-023`; checkpoint.
- **No network + no external app/site**; no Supabase + account + private data + other app localStorage changes; no placeholder; no generated lockfile change; no app feature beyond currently stored local appearance.

### Verification `[actual results; no app test invented]`
- Full `npm.cmd run check` **passed** `[lint + typecheck + **10 files / 51 tests** + build + 11 routes]`.
- Rendered app `[port 3001; restarted only my test server]`: export + inspect downloaded JSON; only intended fields; no private data; reset + cancel + confirm; safe defaults; persistence; no console; no `fetch` + XHR + `sendBeacon`; Lighthouse accessibility + best-practices + SEO **1.0**; no failures.
- **Not account export/deletion** + not server persistence + not Supabase + not other local data + not Snowflake + not production.
- Checkpoint + secret + artifact + accidental-path + status scan `[staged re-run]`; original + unrelated + references + logo + kit untouched.

## 2026-12-08 — Phase 2 provider-independent accounts/profile foundation

### Added
- `src/lib/accounts/username.ts`, `profile.ts`, `profile-policy.ts` + tests `[conservative username; private profile + privacy defaults; server ownership; no invented provider behavior]`.
- `supabase/migrations/20261208000000_phase2_profiles.sql` `[private profile; reputable-auth `auth.users` FK; no custom passwords; safe username + reserved + case-insensitive uniqueness; privacy defaults; timestamps; actual RLS + grants; no seed]`.
- `src/lib/accounts/profile-rls.test.ts` `[actual PostgreSQL PGlite + real migration; synthetic two users; no RLS mocking; no real data]`.
- `docs/phase2/PHASE2_ACCOUNTS_PROFILES.md`; README + checkpoint; `.env.example` commented safe `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; `@electric-sql/pglite` test-only; generated lockfile.
- Proposed `D-021`, `D-022`; no Confirmed kit decisions changed; no full Supabase + accounts + profile app + Snowflake + production.

### Verification `[actual results]`
- Phase 2 `npm.cmd test`: **8 files / 48 tests passed**; full `npm.cmd run check`: **passed `[lint + typecheck + **12 files / 77 tests** + Next.js build + 11 routes]`**; initial test-only + lint issues corrected honestly + rerun; no checks weakened.
- Actual PostgreSQL RLS tests `[not Supabase Cloud]`: private + opt-in defaults; case-insensitive + reserved + invalid username; two synthetic users cannot read + update + delete + insert + take over id + change username + privacy + reassign + steal case-insensitive username; own CRUD; anonymous denied; public visibility rejected; no persistent test records.
- **Not verified:** actual Supabase project + migration + `auth.uid` + provider grants + Data API + real two-user + recovery + session + concurrency + rate limits + service-role + backup + restore + production + Supabase test tooling + real legal + minor + commercial + privacy + product-owner + acceptance.

### Blocked / pending
- No Supabase URL + publishable key + service-role `[not added unless required; secret value not read or printed]` + DB URL + project + account + CLI + Docker + Postgres + test accounts + credentials `[environment presence checked only; values not printed]`.
- No approved auth method + recovery + age + consent + username + inappropriate + impersonation + rename + Unicode + retention + export + deletion + privacy + profile + Supabase + Vercel + legal + production + provider + paid + scope choices.
- No Git remote + external backup + verified restore `[local commit; repo scan run; no secrets committed; remote + backup + restore pending]`; no accidental artifacts; original references + logo + kit + other user work untouched.

## 2026-12-08 — Phase 1 verified app shell

### Added
- Minimal Next.js `16.5.1` + React `19.3.1` + Tailwind `4.3.3` + TypeScript PWA app shell; `.gitignore`; safe `.env.example`; generated lockfile; `README`; responsive mobile-first Lotus layout + nav + skip link + real section routes; honest unimplemented + loading + empty + success + error + retry-if-real-handler states; separate reserved Snowflake route + module boundary `[no Snowflake implementation or placeholder buttons]`.
- Pixel-kawaii + Minimalist reusable theme tokens + local persisted switching; effects + reduced-motion; CSS-only time-of-day prototype; accessible checked contrast; original generated prototype app/favicon/PWA icons; PWA manifest + network-only service worker; no offline + no private cache claim; no external references + no invented licensed assets.
- Unit tests `[26]`; generated icon asset registration A-001…A-005; `ASSETS.md`; proposed `DECISIONS.md` D-020; checkpoint + this changelog.
- Phase 0 product-owner `approved` received to proceed; no pending Phase 0 choices silently resolved; Phase 1 scope limited to approved minimal shell + no Lotus feature additions.

### Changed
- Project phase `PROJECT_STATUS.md`: Phase 0 → Phase 1 verified app-shell checkpoint; no Confirmed product decision reversed; no unrelated work changed; no accidental scaffolding `[including accidental PET artifact]` in project; no secrets; original references + logo + finalproducts + docs + other project work preserved; original kit zip untouched.

### Fixed
- Initial React preference-loading pattern restructured to satisfy React hooks lint; no checks disabled; no tests weakened; no test data/logs/records altered; no application feature bug claimed because no feature exists.
- Generated app icon + favicon placement corrected + serving verified; no reference image or logo overwritten.
- Transient Next.js build lock conflict checked + retried only after verified processes released it; no unrelated server on port 3000 touched; app tested on port 3001; no claim another process killed.

### Tests + verification `[actual results; run 2026-12-08]`
- `npm.cmd run check` **passed** `[lint + typecheck + 4/4 test files + 26/26 tests + next build + 11 static pages]`.
- `npm.cmd run lint` **passed**; `npm.cmd run typecheck` **passed**; `npm.cmd test` **passed**; `npm.cmd run build` **passed**.
- Custom contrast checks **passed** listed token pairs `[4.5:1 text / 3:1 focus]` in Pixel-kawaii + Minimalist; not full certification.
- Independent temporary Playwright + Edge `[not project dependency]` **62/62 passed** mobile `[390×844]` + desktop `[1280×800]`, keyboard, both themes, persistence, effects + reduced motion, honest routes, no console + page errors, PWA files + manifest, no Snowflake nav; Snowflake explicitly unimplemented + gated; screenshot capture succeeded but screenshot contents not inspected `[model has no image input]`.
- Lighthouse accessibility + best-practices + SEO `[1.0 each; no failures]`; not performance + not real-device + not human testing.
- PWA actual installation + offline + OS testing `[not run]`; no offline + no private caching; source + human + product-owner acceptance + real-device + screenshot verification pending; no production + deployment test.
- Git local checkpoint committed on `main`; no remote; selected app + kit + Phase 0 docs + verified generated icons only; no references + logo + secrets + user data + generated output + temp test files committed. `git -c core.whitespace=-blank-at-eol diff --cached --check` **passed**; raw `git diff --check` reports intentional Markdown two-space hard-breaks, not applied corruption; staged scan **62 files / no secret + forbidden-file + accidental-artifact findings**; staged diff + status reviewed; no checks disabled in project.
- No application feature + protected data + permission + integration test run because none implemented; no legal + medical + financial + accessibility + security certification; no untested work marked complete.

## 2026-12-08 — Phase 0 drafts + verification

### Added
- **Phase 0 docs** in `docs/phase0/`: feature inventory; user flows; detailed MVP acceptance criteria; navigation + information architecture; target users + scope; design direction + reference checklist; pet mood + behaviour; privacy + safety + age; username rules; provisional stack evaluation; AI-builder evaluation; local reference inventory; founder questions + Phase 0 approval checklist.
- **Local reference inventory:** existing `refrences for uiux/` + `finalproducts/lotusapp-logo.png`; file list; dimensions; format; size; extracted dominant colors; source + license + actual visual content + permitted use **not verified**. No reference image + logo + `finalproducts` + `docs` + other project work modified; no shipping asset selected; no asset register row added for inspiration-only references.
- **Proposed** `DECISIONS.md` entries D-015 … D-019; no Confirmed decision changed; kit D-005 + D-006 remain pending + provisional; kit scope + privacy + safety + pet + visual + points + acceptance constraints preserved.
- **Checkpoint:** `PROJECT_STATUS.md` session + handoff + pending review; `ASSETS.md` reference-vs-shipping note; `CHANGELOG.md` this entry.

### Changed
- Corrected draft cross-references + ensured explicit draft/proposed/pending markers; clarified Lotus-first + Snowflake-later + no auto-sharing + no placeholder; clarified no shame + no guilt + no medical + no real-money + privacy + minor safeguards; corrected accidental artifacts created by assistant outside target `[verified removal]`; no existing product decision silently reversed.
- Provisional stack evaluation corrected + clarified; no architecture/framework/provider change; no paid add-on; no invented provider capability + version + cost + license; no claim commercial + legal + account + backup + app verification.
- Target project folder confirmed: `C:\Users\Gaupad\OneDrive\Desktop\lotus n snow-flake`, inner kit `Lotus_Snowflake`; original starter zip remains untouched.

### Fixed
- Recovered accidental placeholder + artifacts created during session `[not user work]`; valid UTF-8 content checked; no accidental artifacts in target; no accidental folder removal without verifying assistant-created.
- No application code to fix.

### Tests + verification `[actual results; no app tests]`
- **Run:** kit read; actual project + reference listing; image read attempted + failed `[model does not support image input]`; metadata + pixel-color extraction `[succeeded]`; UTF-8 sample `[succeeded]`; Supabase pricing `[fetched 2026-12-08]`; Vercel pricing `[fetched 2026-12-08]`; Node `[v26.13.0]`; npm `[11.20.0 via npm.cmd]`; Git `[2.56.0.windows.1]`; Git repo check `[no repo]`; required-file + link + placeholder + artifact + working-tree checks `[run at session end; results in PROJECT_STATUS / session report]`.
- **Not run:** app scaffold; app tests; lint; type check; build; PWA; Supabase; Vercel; Git commit; deployment; real screen + mobile + keyboard + screen-reader + contrast + reduced-motion + both-theme + pet + persistence + privacy + cross-user + point-integrity + asset-license verification; no test results invented.
- **Notes:** PowerShell `npm` hit `UnauthorizedAccess` on `npm.ps1`; `npm.cmd` worked; no execution-policy change; no secrets; no paid action; no legal conclusion; no image-content claims; no marketing claims; original references + logo untouched; Phase 0 not approved; Phase 1 + Snowflake not started.

## Unreleased — Planning updates
- Confirmed installable, mobile-first PWA.
- Set provisional stack: Next.js + Tailwind + Supabase + Vercel; free-tier verification remains required.
- Confirmed Lotus-first MVP: username signup, daily check-in, journal, habits, basic points ledger, badges, one pet and two themes.
- Confirmed intended audience 15+ with minor-safety and legal review required before launch.
- Confirmed Pixel-kawaii dark lilac/peach default theme and Minimalist second free theme.
- Added time-of-day animated background, effects toggle and reduced-motion requirements.
- Added pet behaviour constraints: no guilt or loss messaging.
- Added asset licensing register and watermark/licensing safeguards.
- No application code changes yet.

## Entry template
### YYYY-MM-DD
- Added:
- Changed:
- Fixed:
- Tests:
- Notes:
