# LOTUS + SNOWFLAKE — DECISION LOG

Record decisions here so future AI sessions do not silently reverse them.

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-001 | Product identity | Lotus is the personal development space; Snowflake is the social/creative space | Confirmed | Shared ecosystem, distinct experiences |
| D-002 | Development method | Primarily AI-assisted / prompt-driven coding | Confirmed | AI generates code; product owner reviews and tests |
| D-003 | Cost | Prefer free tiers and low-cost/self-hostable options | Confirmed | Document quotas and future scaling costs |
| D-004 | Platform | Installable, mobile-first PWA | Confirmed | Native/Expo later only if needed; free, instant updates, AI tools strongest on web |
| D-005 | AI builder | Not selected | Pending | Compare free limits, code export, repo integration and editing workflow |
| D-006 | Stack | Next.js + Tailwind + Supabase (auth, PostgreSQL, storage) + Vercel | Provisional | Verify free-tier limits and terms in Phase 1 |
| D-007 | MVP | Username signup, daily check-in, journal, habits, basic points ledger and badges, one pet, two themes | Confirmed | Snowflake starts only after Lotus works |
| D-008 | Points | Initial concept is an internal reward currency, not real money | Provisional | Ledger and abuse prevention required before transfers |
| D-009 | Privacy | Journals, health-related data and budgets private by default | Product principle | Enforce access on backend/database |
| D-010 | Release strategy | Build and test in phases | Confirmed | Do not attempt the entire app in one prompt |
| D-011 | Audience | Ages 15+ | Confirmed | Requires minor-safety rules and legal review before launch |
| D-012 | Visual | Pixel-kawaii default, dark lilac/peach, time-of-day animated background; Minimalist second free theme; other themes unlockable with points | Confirmed | Effects toggle and reduced-motion support required |
| D-013 | Pet | One pet at launch; mood/habits may change its animation | Confirmed | No guilt or loss copy; sad animation allowed if non-shaming |
| D-014 | Assets | Layered backgrounds, sprite sheets and particles; track each asset's license in `ASSETS.md` | Confirmed | Use clean assets/exports only when license and provider terms permit; never remove watermarks to bypass restrictions |

## Phase 2 session — provider-independent accounts/profile foundation `[2026-12-08; no Confirmed product choices silently changed]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-021 | Phase 2 scope | Smallest verified increment = conservative username + private profile model + server ownership checks + Supabase-ready PostgreSQL migration + actual PostgreSQL RLS testing `[PGlite]` + two synthetic users; verify real Supabase + app auth + profile persistence + cross-user + production separately; no full Phase 2 claim | Confirmed scope; provider verification pending | Product owner `move to phase 2`; Phase 1 `06a56cd`; kit Phase 1 + Phase 2 + privacy + safety + no custom passwords + server/database checks + RLS + unique username + private + ownership + safe test data + migration; no Snowflake; no real-money; no ads; no medical; no production; no paid; no invented provider + legal + scope; no Confirmed changes |
| D-022 | Username + privacy baseline `[proposed only]` | Username `[3–24; ASCII letters + numbers + single internal `_`; no leading/trailing/repeated `_`; no surrounding whitespace; reserved; case-insensitive; reject not trim; no invented inappropriate + impersonation + Unicode + rename + recovery rules]`; private profile `[username only; profileVisibility private; journal + check-ins private; health + sensitive + reminders opt-in-off; no sharing; no separate display name]` | Proposed; product-owner + legal + provider + moderation review pending | `docs/phase0/USERNAME_RULES.md`, `docs/phase2/PHASE2_ACCOUNTS_PROFILES.md`; schema + app tests verify implemented proposed checks, not approval; no public profile in Phase 2; no account recovery + export/deletion + age + consent claimed; no inappropriate content lexicon invented |

## Phase 2 offline checkpoint `[2026-12-08; verified; no external service; no Confirmed kit change reversed]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-023 | Local preferences | Settings can **export + reset only actual local appearance preferences** `[theme + effectsEnabled]` + versioned JSON; reset = Pixel-kawaii + effects on; no account/data + private content + server persistence; confirmation; no external + network | Confirmed scope; verified app + tests + Lighthouse; separate `phase-2-offline-portions` | Product owner `lets just do portions that don't require other site/app`; kit private-by-default + no placeholder + no unrelated data + user control + reversible + verification; no account export/deletion claimed; no Supabase + Snowflake + production; no Confirmed changes |

## Phase 2 offline hardening checkpoint `[2026-12-08; actual PostgreSQL verified; no external provider; no Confirmed kit change reversed]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-024 | Profile timestamps | Server controls `created_at` + `updated_at`; insert timestamps server-set; `created_at` immutable; `updated_at` server-advances; client cannot override; append-only `20261208000100_profile_timestamp_guards.sql`; actual PostgreSQL RLS + timestamp test | Confirmed scope; verified in PGlite; Supabase Cloud separately pending | `phase-2-offline-hardening`; preserve original migration + history; no user data + no seed; no external + account + legal + production; full checks passed; not silently change Confirmed product |

## Phase 2 offline profile-form checkpoint `[2026-12-08; verified component; no Confirmed kit change; not connected]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-025 | Reusable profile form | `ProfileForm` uses actual `validateUsername`, private + opt-in-off + no-public-sharing defaults; injected async `onSave`, cancel, pending + duplicate protection, safe validation + error + success + injection-safe rendering; no fake persistence + no provider + no placeholder; responsive + accessible; test-only jsdom + RTL | Confirmed scope; verified `[11 files / 60 tests + full check]`; app + provider + legal separately pending | `phase-2-offline-profile-form`; no account + Supabase + Snowflake + production; no silently changed Confirmed kit + proposed D-022; caller must enforce server + database + uniqueness + privacy + age + consent + recovery + retention + deletion + inappropriate + impersonation + rate-limit + concurrency + replay + service-role + legal |
## Phase 2 offline profile-service checkpoint `[2026-12-08; verified; provider-independent; not connected]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-026 | Profile creation service | `createOwnProfile` requires verified server id + ownership; safe username; private + opt-in-off + no public + no extra; `ProfileRepository` atomic insertion + DB id + case-insensitive username + conflict + concurrency + server + RLS + validation; safe errors; no check-then-insert-only + no raw provider output + no client id trust + no invented provider + no placeholder + no app connection | Confirmed scope; verified `[12 files / 67 tests + full check]`; actual Supabase separately pending | `phase-2-offline-profile-service`; kit Phase 2 + privacy + safety + no custom auth + no invented + server checks + RLS + safe test data; no Confirmed kit reversal; no production + Snowflake + full Lotus + external |
## Phase 2 offline profile read/update checkpoint `[2026-12-08; verified; provider-independent; not connected]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-027 | Profile read/update service | `getOwnProfile` + `updateOwnProfile` derive owner only from verified server id; whitelisted username + privacy fields; immutable id/timestamps/visibility; `profileVisibility=private`; atomic owner-scoped repository get/update; safe not-found/conflict/auth errors; DB + RLS + server checks remain authoritative | Confirmed scope; verified `[targeted 17; full 12 files / 77 tests]`; actual Supabase separately pending | `phase-2-offline-profile-read-update`; preserves D-021/D-022/D-024/D-025/D-026 history; no app wiring + provider adapter + external + Snowflake + production + full Lotus; no Confirmed kit reversal |
## Visual polish checkpoint `[2026-12-08; CSS-only; verified rendered]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-028 | Visual polish | Pixel-kawaii gets richer CSS-only sky/stars/glows, gradient title, pill eyebrow, accent-bar cards, floating pill nav; Minimalist stays flat; reduced-motion/effects/contrast/focus preserved; no external assets or functionality change | Confirmed scope; verified `[77 tests + build + rendered + Lighthouse 1.0]` | `visual-polish`; preserves D-012/D-020; no Confirmed reversal; no provider + Snowflake + production |
## Phase 2 offline profile-delete checkpoint `[2026-12-08; verified; provider-independent; not account deletion]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-029 | Profile-row deletion | `deleteOwnProfile` deletes only authenticated owner's profile row via atomic owner-scoped repository; safe not-found/auth/conflict handling; does NOT delete auth account/sessions/backups/ledger; separate account-deletion approval required | Confirmed scope; verified `[targeted 23; full 12 files / 83 tests]`; actual provider separately pending | `phase-2-offline-profile-delete`; completes provider-independent CRUD (create/read/update/delete); preserves D-021..D-028; no app wiring + Supabase + Snowflake + production |
## Phase 2 Supabase adapter checkpoint `[2026-12-08; code verified with fake client; live connection pending]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-030 | Supabase adapter | Public env helper + cookie server client + browser client + `createSupabaseProfileRepository`; RLS-scoped session client only; safe error mapping; no service-role in client; service ownership checks remain | Confirmed scope; verified `[adapter 6 tests + full check]`; live Supabase test pending user `.env.local` + login | `phase-2-supabase-adapter`; preserves D-021..D-029; no page wiring/auth UI/production/Snowflake claim; never request secrets in chat |
## Phase 2 Supabase Settings wiring `[2026-12-08; env-gated; live pending keys/session]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-031 | Settings profile wiring | Settings loads/saves profile only with configured Supabase + verified session; unconfigured/signed-out/error states honest, no placeholder form; server action re-verifies user and uses profile service + adapter | Confirmed scope; verified `[build + rendered unconfigured + 89 tests]`; live pending `.env.local` + sign-in flow | `phase-2-supabase-settings-wiring`; preserves D-021..D-030; no secrets in chat; rebuild with env before live test |
## Phase 2 Supabase auth flow `[2026-12-08; env-gated; live pending keys]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-032 | Auth flow | Login/signup via Supabase Auth browser client; passwords never stored by app; generic safe errors; unconfigured honest unavailable state; sign-out in Settings; env inlining fixed | Confirmed scope; verified `[95 tests + clean build + rendered unconfigured]`; live pending `.env.local` + real accounts | `phase-2-supabase-auth-flow`; preserves D-021..D-031; no custom password storage; rebuild with env before live use |
## Visual home refresh checkpoint `[2026-12-14; verified; canonical repo confirmed]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-033 | Canonical repo + visual home | Desktop `Lotus_Snowflake` is the single canonical repository (product owner: "desktop main, go ahead"); duplicate prototype elsewhere abandoned, not merged. Home follows the product owner's reference boards (Pixel-kawaii default + Minimalist, same structure) with original layered SVG scenery `A-006`; unbuilt Phase 3 features stay honestly labeled `Planned` with no fake progress/data; Settings `Available now` | Confirmed scope; verified `[98 tests + build + rendered /lotus]` | Preserves D-001..D-032, D-012 visual direction + D-028 minimalist-flat rule; no Supabase live claim (`.env.local` still to add in this repo + rebuild), no Snowflake, no production |

## Live env verification checkpoint `[2026-12-16; env-present build verified]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-034 | Settings dynamic rendering + signed-out state | Per-user Settings section renders inside `<Suspense>` (session-cookie access in a leaf `AccountSection`); signed-out (no session) is distinct from service unavailable — verify with `getUser()` only when a session exists, then load profile; saves still server-verify ownership + RLS | Confirmed scope; verified `[98 tests + env-present build + live signed-out rendering]` | Fixes env-present Cache Components prerender failure + false `Profile unavailable`; preserves D-031/D-032/D-033; live account creation + two-user tests pending product owner |

## Auth discoverability + local check-in checkpoint `[2026-12-16; verified build + rendered]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-035 | Auth entry points + first Phase 3 slice | Account entry must be visible from the shell header + Home hero (product-owner feedback: auth pages undiscoverable). First Phase 3 feature = Daily Check-in as an honest local-device slice: mood/energy/kind-step/note with validation, edit, confirmed delete, history; versioned safe localStorage only, labeled device-only; server persistence (migration + RLS + ownership/two-user tests) is a separate approved increment; no points/streaks in this slice | Confirmed scope; verified `[106 tests + build + live rendered links/page]`; browser save/reload + live signup pending owner test | Preserves D-009 private-by-default, D-010 phased builds, D-032 auth; follows repo offline-increment pattern (cf. local preferences) |

## Private journal local slice checkpoint `[2026-12-16; verified build + rendered]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-036 | Build-complete-first sequencing | Per product-owner direction ("build this whole thing 1st and then we'll change it"), continue Phase 3 features as honest local-device slices (check-in D-035 pattern) before look refinement and before bulk server persistence; each slice labeled device-only with no sync/points claims. Journal slice: create/edit/delete/search, versioned safe localStorage, newest-first; server persistence (migration + RLS + two-user) deferred to its own approved hardening increment covering check-ins/journal/habits | Confirmed scope; verified `[114 tests + build + live page]`; browser save/reload pending owner test | Preserves D-009/D-010/D-035; no scope invention beyond Phase 3 list in AGENTS.md |

## Habit tracker local slice checkpoint `[2026-12-16; verified build + rendered]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-037 | Habit tracker slice | Phase 3 step 4 built as honest local-device slice per D-036 sequencing: create/rename/delete habits, toggle daily completion (local date keys), last-7-days gentle view; no streak-loss, scores, reminders, sync, or points; versioned safe localStorage with invalid-data dropping; server persistence deferred with check-ins/journal to one hardening increment | Confirmed scope; verified `[122 tests + build + live page]`; browser toggle/reload pending owner test | Preserves D-009/D-010/D-035/D-036 + AGENTS no-guilt rules |

## Pet companion local slice checkpoint `[2026-12-16; verified build + rendered]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-038 | Pet basics slice | One named pet as honest local-device slice per D-036 sequencing (brought before server points/badges D-008 full ledger): create/rename/reset, interact/feed counters, guilt-free mood labels derived from today's local check-in/habits/journal activity; original inline-SVG cat prototype `A-007` pending owner art review; no points/accessories/sync/removal mechanics | Confirmed scope; verified `[129 tests + build + live page]`; browser persistence pending owner test | Preserves D-013 one-pet/no-guilt + D-014 asset register; accessories + animation richness deferred to points/server increments |

## Progress local slice checkpoint `[2026-12-16; verified build + rendered]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-039 | Progress slice + sequencing | Last Phase 3 local slice before server hardening: read-only aggregate of existing local stores (today + last 7 days counts, journal total, pet counters) with guilt-free headline; counts only — no scores/levels/rankings/streaks/points/sync. Next increment is server persistence for check-ins (migration + RLS + service/adapter + PGlite tests, profiles pattern), keeping labeled local fallback when signed out | Confirmed scope; verified `[132 tests + build + live page]`; browser aggregation pending owner test with seeded local data | Preserves D-009/D-010/D-035–D-038; all Home cards now built local slices |

## Check-in cloud sync checkpoint `[2026-12-16; code + PGlite verified, live pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-040 | Check-in server persistence | First hardening increment (D-039): `check_ins` migration (unique user+day, owner-only RLS, check constraints, server timestamps) + provider-independent service (verified-session ownership, full input validation, safe errors) + Supabase adapter (atomic upsert) + PGlite RLS tests, mirroring profiles pattern. Wiring is local-first: device save always happens; signed-in also syncs via server actions; failures are honest and non-destructive. Cloud application of the migration is a product-owner dashboard step — agent never receives credentials | Confirmed scope; verified `[149 tests + env-present build + live signed-out page]`; signed-in live sync pending owner migration + account test | Preserves D-009/D-031/D-032/D-039; journal/habits/pet cloud increments follow the same pattern next |

## Journal cloud sync checkpoint `[2026-12-16; code + PGlite verified, live pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-041 | Journal server persistence | Increment 2 of D-040 pattern: `journal_entries` migration (owner-only RLS, text checks, server timestamps) + provider-independent service (verified ownership, unknown-input validation, no content in errors) + adapter (no raw provider messages). Wiring local-first with cloud merge-over-cache and server-returned row replacement on sync; signed-out/unconfigured stays labeled local. Shared verified-user helper extracted; check-in page refactored onto it without behavior change | Confirmed scope; verified `[165 tests + env-present build + live signed-out page]`; signed-in live sync pending owner migration + account test | Preserves D-009/D-040; habits + pet cloud follow next |

## Signup password feedback checkpoint `[2026-12-16; verified]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-042 | Auth error specificity | Password-length failures are safe to explain specifically (no account-existence leak): client-side ≥6 check on signup + visible hint + mapped provider length message. Every other auth error stays generic per D-032 anti-enumeration design | Confirmed scope; verified `[167 tests + live signup hint]` | Triggered by product-owner screenshot showing a 3-character password rejected generically; project/key pair separately probe-verified healthy (200s, confirmation on) |

## Habits cloud sync checkpoint `[2026-12-16; code + PGlite verified, live pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-043 | Habits server persistence | Increment 3 of D-040 pattern: normalized `habits` + `habit_completions` (unique habit/day, cascade, parent-ownership RLS) + service (verified ownership, unknown-input validation, idempotent set-completion semantics) + adapter composing completions. Wiring local-first; device-only habits sync on next toggle via create + completion replay; no streaks/scores/points/reminders introduced | Confirmed scope; verified `[184 tests + build + live signed-out page]`; signed-in live sync pending owner migration + account test | Preserves D-009/D-040/D-041; pet cloud follows next |

## Milestone 1 design system checkpoint `[2026-12-17; verified build + live, owner theme review pending]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-044 | Complete redesign M1 | On branch `complete-redesign` off `visual-home-refresh`: Pixel default becomes bright pastel light system (not dark lilac — dark may return as later unlockable theme); Minimalist is an intentional cream/sage flat system; shared component structure + tokens, theme switching/persistence/reduced-motion preserved; no business features added/removed in M1; reusable primitives (`LotusMark` A-008, `Avatar`, `Modal`, `PetDisplay`) adopted in header/theme-picker/pet-reset/progress-chart/journal-calendar. M1 exit = product-owner review of both themes before M2 | Confirmed scope (product-owner Milestone 1 instruction); verified `[190 tests + build + live markers]`; visual approval pending | Preserves D-012/D-028 intent with updated tokens (contrast pairs re-checked by construction; re-verify in M7 QA); audit findings (Vercel env, pending migrations, main-branch lag) tracked as M0/owner actions, not hidden |

## Branding + leftover patches checkpoint `[2026-12-17; verified build]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-045 | App display name + logo | Public app name is simply **Lotus** (metadata, manifest, header brand, README title updated); "Snowflake" remains the reserved internal space/route name for the later social phase, not the product name. Product-owner logo (`lotusapp-logo.png`, asset A-009) integrated: cropped/resized derivatives now power header brand, PWA/browser/apple icons + favicon; generated SVG mark A-008 retained as avatar fallback. Leftover code patches cleared: outdated Settings hero copy corrected; stray untracked shortcut removed. Still owner-pending (not code): Vercel env vars + redeploy, 3 Phase 3 migrations, live 2-account sync tests | Confirmed (product-owner instruction); verified `[full check + live brand/icon markers + push]` | Historical docs/commits retain old "Lotus + Snowflake" name as history; repo/package internal slug unchanged |

## Pet cloud sync checkpoint `[2026-12-17; code + PGlite verified, live pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-046 | Pet server persistence | Increment 4 of D-040 pattern: one-row-per-user `pets` table (owner-only RLS, counter checks, server timestamps) + atomic RPC increments pinned to auth.uid() (no client-set counters after create; creation may seed local counters once) + service (verified ownership, safe errors). Wiring local-first with cloud-wins merge; device-only pets sync on first welcome/interact/feed/rename/delete action | Confirmed scope; verified `[203 tests + build + live signed-out page]`; signed-in live sync pending owner migration + account test | Preserves D-009/D-013/D-040/D-044 branding era; points ledger is next increment 5 |

## Points + badges checkpoint `[2026-12-17; code + PGlite verified, live pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-047 | Points ledger + badges (earn) | Server-authoritative earning only: append-only ledger with SELECT-own only (no client insert/update/delete grants), SECURITY DEFINER award RPC pinned to auth.uid() with fixed reason amounts (10/5/5/2/2), unique (user,key) idempotency, 50/day cap by reference date; balance always derived in SQL; badges granted in SQL from real activity counts (6 definitions seeded in migration, mirrored in TS for display). Feature actions award best-effort AFTER core save succeeds (same key replays safely); unticking a habit never revokes earned points. Spending/accessories are the next increment via a separate atomic spend RPC — no client-editable balances ever | Confirmed scope; verified `[221 tests + build + live signed-out panel]`; signed-in earning pending owner migration + account test | Preserves D-008/D-040/D-046; points are internal-only, never purchasable/withdrawable/cash-convertible |

## Accessories spending checkpoint `[2026-12-17; code + PGlite verified, live pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-048 | Points spending + accessories | First spending increment: catalogue + ownership tables (SELECT-own only), ledger extended with `accessory_purchase`, atomic `spend_accessory()` RPC (auth.uid()-pinned balance check + debit + ownership in one transaction, idempotent per accessory, fixed safe error phrases). Owned accessories are worn by the pet all at once (no separate equip state — simpler and matches the 4-item catalogue); equip toggles can refine later. Points remain internal-only: never purchasable, withdrawable, or cash-convertible | Confirmed scope; verified `[235 tests + build + live signed-out pet page]`; live purchase pending owner migration + account test | Preserves D-040/D-046/D-047; reminders + export/deletion are next evaluations |

## Check-in reminders checkpoint `[2026-12-17; verified build + live]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-049 | Reminders (local) | Phase 3 item 10 as honest local slice: device-only preferences (versioned safe storage), explicit permission request, scheduling only while app/tab is open (SW registration → Notification fallback), daily re-arm. Closed-app/server push (VAPID + subscriptions + server scheduler) is a separate future increment with cost/privacy review — never implied by this slice | Confirmed scope; verified `[245 tests + build + live settings]`; firing pending owner browser test | Preserves D-009 privacy-by-default; no reminder data leaves the device |

## Account export/deletion checkpoint `[2026-12-17; verified build, live pending owner env]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-050 | Export + account deletion | Export: one JSON combining device stores + verified cloud records (profile, check-ins, journal, habits, pet, full ledger ≤1000, badges, accessories); cloud failure falls back to device-only with honest message. Deletion: true auth-identity deletion via server-only service-role Admin API (cascades all owned rows incl. append-only ledger — row-wise deletion would resurrect balance, so identity deletion is the only correct path), gated behind `SUPABASE_SERVICE_ROLE_KEY` + type-DELETE modal; unconfigured deployments show an honest unavailable state instead of a fake button. Service key is server-only env, never NEXT_PUBLIC_, never logged | Confirmed scope; verified `[248 tests + build + live settings]`; live export/delete pending owner env + account test | Preserves D-009/D-040; deletion requires explicit typed confirmation + verified session, local stores cleared client-side after success |

## Milestone 2 shell checkpoint `[2026-12-17; verified build + live, owner visual review pending]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-051 | Shell + navigation (M2) | Desktop persistent sidebar (brand, route-aware Lotus/Snowflake switcher, 11 icon sections, profile + real points + collapse-to-icon-rail at bottom) and separate mobile bottom bar (Home, Journal, quick-add sheet, Habits, More sheet incl. Snowflake Explore) — sidebar never squeezed into mobile. Header gains greeting/date/breadcrumb, honest notifications menu, and a server-derived points pill (sign-in prompt signed-out; never invented). Goals/Wellness/Budget are honest Phase 6 reserved pages (real routes, no dead buttons); Rewards is a real page reusing the extracted PointsPanel; Snowflake preview lives inside the shell. This supersedes the earlier no-Snowflake-link navigation expectation/test per product-owner M2 instruction | Confirmed scope (product-owner Milestone 2 instruction); verified `[253 tests + build 17 routes + live shell probes]`; visual approval pending owner review | Preserves D-044 design system + all feature handlers/data; M1 review can still request tweaks during M3 |

## Milestone 3 onboarding/auth checkpoint `[2026-12-17; verified build + live, mail delivery pending owner test]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-053 | Welcome + auth + onboarding (M3) | Root becomes themed welcome (logo/tagline/Get Started/Log In/no-account path, time-of-day scenery, no social buttons since no providers configured). Signup collects validated username into Supabase metadata (Settings profile create prefills from it after first sign-in — canonical username rules remain server truth), confirm password, visibility toggle, terms/privacy acknowledgement against new draft legal pages. Login gains anti-enumeration forgot-password + `/auth/reset` completion via recovery session. Onboarding is a skippable 6-step device-only prefs flow (display name → header greeting, avatar → header Avatar, real theme switching, real pet naming, interests) with no sensitive questions | Confirmed scope (product-owner Milestone 3 instruction); verified `[262 tests + build 21 routes + live pages]`; real signup/confirm/reset mail flow pending owner live test | Preserves D-032/D-042 auth security (generic errors except safe length guidance); display name/avatar/interests are device-local by design — cloud profile still has no display_name column |

## Milestone 4 home sanctuary checkpoint `[2026-12-17; verified build + live, owner review pending]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-054 | Home sanctuary (M4) | Home becomes a modular widget dashboard (check-in, overview, pet, goals/milestones, progress chart, inspiration) fed only by real local stores merged with signed-in cloud copies; feature-page handlers remain the source of truth (home check-in/pet actions reuse the same server-action patterns + points awards). Personalization (order/hide/restore) persists device-only via versioned safe layout storage; desktop positional grid follows user order. No tasks row (no tasks feature), no invented stats or points — Goals widget honestly derives from habits + computed local milestones and links to the reserved Phase 6 Goals page | Confirmed scope (product-owner Milestone 4 instruction); verified `[266 tests + build + live home]`; visual approval pending owner review | Preserves D-009/D-040s data patterns; M5 feature-page polish folds in owner M1–M4 tweaks |

## Milestone 8 Snowflake foundation checkpoint `[2026-12-18; verified build + live previews]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-058 | Snowflake space foundation | Snowflake gets its visual/navigation structure now (shared AppShell + scoped icy identity + tab bar; 11 real preview routes + draft guidelines) **without** implementing the social platform: every screen carries the shared “Preview — coming soon” notice, mock layouts are decorative labelled skeletons with no fake people/posts/controls, and the profile preview shows only the signed-in user's own identity shell (public view explicitly inactive). Public social launch remains gated on implementing privacy controls, report, block, mute, moderation, rate limits, age-appropriate safeguards, and community guidelines (listed as Planned on-screen); Customize embeds the real shared ThemeToggle so the one working control there actually works | Confirmed scope (product-owner Milestone 8 instruction); verified `[331 tests + build + live routes]`; owner visual review pending | No SQL/social backend in M8; Lotus private data is never copied into Snowflake by default |

## Milestone 7 pet sanctuary/points checkpoint `[2026-12-18; verified build + live, migration 11 pending owner]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-057 | Pet Sanctuary + points economy | Pet becomes a dedicated sanctuary screen with a large original pixel-art cat (A-011; A-007 remains the small mark elsewhere), 7 CSS animations (Idle/Blink/Walk/Jump/Happy/Sleep/Interaction) gated by theme/effects/reduced-motion, and the cat confined to the sanctuary panel. Catalogue extends to outfits/backgrounds/decorations/room-objects (migration 11) bought only with earned points via the atomic `spend_accessory()` RPC; selections persist on the pet and are server-validated against ownership, auto-equipped on purchase. Points stay backend-awarded (`award_points()` + idempotency keys + daily cap, never client-set), lifetime totals come from SQL (`get_points_totals()`), rewards page splits Available/Locked/Collection, and there are **no user-to-user transfers** and no punishment/loss mechanics anywhere | Confirmed scope (product-owner Milestone 7 instruction); verified `[328 tests + build + live pages]`; signed-in buy/equip/sync pending owner migration 11 + live tests | Preserves D-046/D-047/D-048; free items (meadow/cozy-room/none slots) need no ownership row |

## Milestone 6 wellness/rhythm/budget checkpoint `[2026-12-18; verified build + live, cloud tables pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-056 | Wellness / My Rhythm / Budget sections | Three dedicated sections ship local-first with owner-only-RLS cloud backends (migrations 08/09/10): wellness = check-in mood/energy history + per-day sleep/wellness notes + 7d/30d summaries + calendar; rhythm = optional daily 1–5 self-ratings with descriptive weekday averages, and period tracking as a **separate opt-in table/panel** (off by default, gaps between recorded starts only — no diagnosis/prediction anywhere); budget = integer-cents income/expense CRUD, category charts, savings target/progress, month comparison. Sensitive health/financial data is protected by database RLS + service ownership checks (PGlite-verified), never by frontend hiding, and never exposed via profiles/social; points remain separate from money | Confirmed scope (product-owner Milestone 6 instruction); verified `[320 tests + build + live pages]`; signed-in sync/isolation pending owner migrations 08–10 + live tests | Preserves D-009/D-040s/D-055 patterns; legacy rows default safely; no bank connection, no financial/medical advice claims |

## Milestone 5 journal/habits/goals checkpoint `[2026-12-18; verified build + live, cloud fields pending owner migration]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-055 | Journal/habits extension + goals slice | Journal gains mood/tags/collection/favourite/prompts/filters locally + cloud columns (migration 06, service-validated); habits gain category/frequency/scheduled-days/reminder with scheduled-aware dots, consistency stats, heatmap and monthly calendar locally + cloud columns (migration 07, full-update service). Goals & Tasks ship as a real local-first feature (milestones, one-off + recurring tasks, target/priority/calendar) with cloud persistence deferred to its own increment — labeled device-only in UI. No punishment/streak language anywhere; reminderTime on habits is a saved preference (firing rides the check-in reminder) and copy says so | Confirmed scope (product-owner Milestone 5 instruction); verified `[281 tests + build + live pages]`; signed-in field sync pending owner migrations 06+07 + live tests | Preserves D-009/D-040s patterns; legacy local/cloud rows default new fields safely |

## Phase 1 session — product-owner approval + verified app-shell checkpoint `[2026-12-08]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-020 | Phase gates | Product owner `approved` proceeding from Phase 0 to Phase 1 repository + application foundation; first milestone = minimal verified app shell; Phase 1 verification complete `[not product-owner human acceptance]`; next = product-owner Phase 1 acceptance + Phase 2 approval if pending Phase 0 choices resolved | Confirmed scope; acceptance pending | Does **not** silently mark all Phase 0 pending questions answered; does **not** change kit Confirmed + Provisional + Pending entries; no full Lotus MVP; no Snowflake; no production; no paid service; no architecture change beyond already provisional Next.js + Tailwind + Supabase + Vercel direction; app scaffold uses verified Next.js + Tailwind + TypeScript `[Supabase + Vercel not connected]`; no secrets; no unlicensed references |

## Phase 0 session — Proposed drafts only `[2026-12-08; no Confirmed product decisions changed; items not separately approved remain pending]`

| ID | Area | Decision | Status | Notes |
|---|---|---|---|---|
| D-015 | MVP acceptance | Detailed Lotus MVP acceptance criteria + feature inventory + user flows drafted; maps kit exit gate; exact pending choices marked | Proposed | `docs/phase0/MVP_ACCEPTANCE_CRITERIA.md`, `MVP_FEATURE_INVENTORY.md`, `USER_FLOWS.md`; drafts not tested; Confirmed MVP unchanged; don't mark complete |
| D-016 | Navigation + scope | Mobile-first nav Options A/B + route sketch + Lotus/Snowflake shared/private boundary + target users + first-release scope drafted; no placeholder Snowflake; no auto-share | Proposed | `docs/phase0/NAVIGATION_AND_INFORMATION_ARCHITECTURE.md`, `TARGET_USERS_AND_SCOPE.md`; no new Confirmed scope; product-owner choices pending; kit scope control |
| D-017 | Username + onboarding | Baseline username-format + uniqueness + reserved-name + rename + recovery + deletion + validation proposal; age/consent + privacy + safety checklist drafted | Proposed | `docs/phase0/USERNAME_RULES.md`, `PRIVACY_SAFETY_AND_AGE_REQUIREMENTS.md`; kit pending; no real-name/PII requirement invented; legal + moderation + technical review; D-011 unchanged |
| D-018 | Pet + visual + assets | Non-guilt pet mood-state proposal + triggers + Pixel-kawaii/Minimalist + local reference inventory + asset checklist drafted; no pet type + art + shipping assets confirmed | Proposed | `docs/phase0/PET_MOOD_AND_BEHAVIOUR.md`, `DESIGN_DIRECTION_AND_REFERENCES.md`, `REFERENCE_INVENTORY.md`, `ASSETS.md`; kit D-012 + D-013 + D-014 unchanged; sad only if separately approved + non-shaming per kit; no invented assets/licenses; image contents not read |
| D-019 | Stack + AI builder verification | Provisional stack evaluation + current public pricing + portability + security + PWA + cost checklists; current OpenCode evaluation + D-005/D-006 verification checklists drafted; verified public pricing checked 2026-12-08; no provider account test | Proposed | `docs/phase0/STACK_EVALUATION.md`, `AI_BUILDER_EVALUATION.md`; kit D-005 Pending + D-006 Provisional unchanged; no framework/provider/architecture change; verify commercial + legal + free + scaling + privacy + backup + selected builder + tested scaffold; no paid add-on |

## Decision record template

### D-XXX — Decision title
- **Date:**
- **Status:** Proposed / Confirmed / Superseded
- **Context:**
- **Options considered:**
- **Decision:**
- **Reason:**
- **Trade-offs / risks:**
- **Affected phases or files:**
- **Revisit when:**

When a decision changes, do not erase history. Mark the old decision as superseded and add a new entry.
