# Lotus MVP — User Flows (Draft)

**Status:** Draft for product-owner review; not verified against any implementation.  
**Date:** 2026-12-08  
**Principles from kit:** private by default; no shame / guilt / streak-loss pressure; gentle progress; user control; accessible; mobile-first; not medical or therapeutic; no placeholder buttons; server-side authorization.

Notation: `[P0]` required for MVP · `[P1]` important · `[PROPOSED]` detail needing product-owner decision · `[PENDING LEGAL]` needs legal/minor-safety review. Steps marked *(proposed)* are drafts, not confirmed requirements.

---

## Flow 1 — Onboarding + username signup `[P0]`

**Goal:** New 15+ user creates an account with a unique username + approved auth method and reaches a calm empty Lotus home.

**Entry:** App install / open; `/auth/signup`.

**Steps:**

1. User opens app; sees concise purpose + privacy explanation (what is stored, nothing public, no ads, no medical claims); no dark patterns; no pre-ticked optional sharing.
2. User confirms age 15+ `[PENDING LEGAL]`; exact verification + guardian/consent rules for 15–17 need legal review; do not collect unnecessary data (e.g. date of birth only if legally required); `[PROPOSED]` simple truthful self-attestation is *not* assumed sufficient.
3. User chooses a username.
   - Live availability check (without revealing other users' data; account-enumeration protections).
   - Validation errors are specific but safe; reserved/inappropriate names blocked `[PROPOSED]`; case-insensitive uniqueness `[PROPOSED]`; rules shown up front (see `PHASE0_QUESTIONS_FOR_FOUNDER.md`).
4. User authenticates with the approved Supabase-supported method `[PROPOSED]`: email + password, passwordless email, or OAuth; **app never implements custom password storage**; password, if used, is handled by reputable auth provider; rate limits + brute-force protection.
5. User creates profile; username uniqueness enforced server-side + in database.
6. User picks starting theme (Pixel-kawaii default; Minimalist available); effects toggle shown; reduced-motion from system respected.
7. Optional modules (pet, reminders, etc.) are opt-in `[PROPOSED]`; sensitive trackers are not enabled.
8. User lands on Lotus home.

**Empty state:** No check-ins / journal / habits yet. Friendly invitations ("When you're ready…"), no implication anything was missed; no guilt; clearly show what is private.

**Recovery:** Forgot authentication → provider recovery `[P1]`; protect against account enumeration; rate limiting; username recovery vs auth recovery distinction `[PROPOSED]`.

**Edge cases:** username taken / invalid / reserved; invalid email format; weak password (if used); network error; duplicate submit; session expiry; under-age / consent block `[PENDING LEGAL]`; service unavailable. No partial silent account creation; safe retry; no secrets in URLs/logs.

**Acceptance refs:** AC-ACCOUNT-*, AC-PRIVACY-*, AC-A11Y-*.

---

## Flow 2 — Return + login `[P0]`

1. User opens app; existing session restored or login shown.
2. User authenticates; server verifies; session established; app loads user-owned data.
3. Home shows today's check-in status (not a shaming "you haven't…"), recent private activity (user's own only), pet state, progress; empty/loading/error states.
4. Logout clears local session + sensitive cached data `[PROPOSED]`; private data not left in client caches; user can sign back in; all persisted data returns (not lost); ownership re-checked server-side.

**Edge cases:** expired session; revoked session; two devices *(proposed sync check)*; offline; failed load; no data; partial data; another user's session on shared device (logout + clear local sensitive state).

---

## Flow 3 — Daily check-in `[P0]`

**Goal:** User records mood, energy, optional reflection + optional note for today, gently.

**Entry:** Home "Check in" or `/lotus/check-in`.

**Steps:**

1. Screen shows today's date `[PROPOSED time zone]`, current check-in if one exists; private badge; no requirement to have checked in yesterday.
2. User selects mood + energy (scale + words; neutral language; no diagnostic labels); selects *skip* / "prefer not to say" `[PROPOSED]` rather than forcing; kit lists mood + energy; verify whether both are required or optional for MVP `[PROPOSED]`. Kit says check-in includes mood, energy; reflection + notes optional per kit "Daily check-in: mood, energy, day reflection and optional notes"; verify mood/energy optionality `[PROPOSED]`.
3. User optionally writes short reflection + optional note; input validation (length limits `[PROPOSED]`; no dangerous rendering; sensitive content stays private); autosave vs explicit save `[PROPOSED]`; **explicit save assumed**; clear saving / saved / error states.
4. On first valid check-in for the day, server applies any **approved** reward rule once (no numeric reward invented here); duplicate submissions / replays don't double-credit; check-in itself isn't rejected just because no reward rule is configured.
5. Badge evaluation runs server-side for any **defined** achievement; no invented badge list; no guilt for not earning.
6. Pet reaction (if pet enabled) reflects non-guilt progress `[PROPOSED triggers]`; no punishment.
7. Confirmation; return to home; dashboard updated; no public sharing.

**Edit (proposed for MVP):** User can edit today's check-in; point rewards are not duplicated; server reconciles any points/badges per approved reversal rules; sensitive logs avoided. Editing past days `[PROPOSED]`, not assumed; if disallowed, UI says so kindly. No requirement in kit explicitly requires check-in edit, unlike journal edit `[PROPOSED]`.

**Missed day:** No punishment; no streak-loss; no guilt copy; home shows calm invitation; points/achievements aren't reduced; pet isn't sad for missing days (or any sad state is non-shaming per kit D-013); no shame notifications.

**Edge cases:** already checked in; double-submit; offline; validation error; server error; session expired; midnight/day rollover; time-zone change; duplicate reward attempt `[P0 server check]`.

**Acceptance refs:** AC-CHECKIN-*, AC-POINTS-*, AC-PET-*, AC-DASHBOARD-*.

---

## Flow 4 — Private journal `[P0]`

**Goal:** Create, read, edit, delete private journal entries. Journal is never public.

**Create:**

1. `/lotus/journal` lists user's own entries; empty state; search/tags `[P2 not assumed]`.
2. `/lotus/journal/new`; title + body `[PROPOSED]`; kit says entries; verify title requirement; optional tags `[P2]`; no attachments in MVP; no sharing controls in Lotus MVP; no AI processing; no sensitive content in logs/URLs.
3. Validation; explicit save; saved confirmation; entry appears in list; created timestamp + updated timestamp; user-only access.

**View:** `/lotus/journal/[id]`; server checks ownership; safe rendering (no injected HTML); not-found response must not reveal whether another user's entry exists; no referrer/URL leakage of sensitive content.

**Edit:**

1. Open own entry; edit; validation; save; updated timestamp; previous version recovery `[PENDING]` not required; no accidental overwrite `[PROPOSED conflict check]`.
2. Points/badges tied to journal creation are not re-credited; reversal rules if creation-points exist `[PROPOSED]`; editing doesn't affect public (none).

**Delete:**

1. User chooses delete; clear confirmation; explains what happens `[PROPOSED hard delete vs soft delete + backup retention]`; user-accessible deletion; no silent deletion by agent; server checks ownership; removes record (+ attachments, none in MVP); points earned from the entry follow **approved reversal + immutable ledger** rules `[PROPOSED]`; ledger history itself isn't silently erased; no shame; safe error + retry; user returns to list; entry can't be viewed/edited after confirmed deletion.
2. Account-level export/deletion `[P1 pending]`; legal/data-retention review before launch.

**Privacy:** Journal contents are sensitive; private by default; only owner can read/write/delete; server/database enforces; no public profile exposure; no admin access without role-based verified permission + clear policy `[PROPOSED]`; no analytics; no training/personalization of external AI; no medical or mental-health predictions; no sharing to Snowflake.

**Edge cases:** empty title/body rules; too-long content; unsaved changes; failed save; failed delete; offline; duplicate submit; cross-user ID access attempt; session expiry.

**Acceptance refs:** AC-JOURNAL-*, AC-PRIVACY-*, AC-A11Y-*.

---

## Flow 5 — Habit tracking `[P0]`

**Goal:** Create/manage a recurring habit; mark completion; see history; gentle progress; no punishment.

**Create habit:**

1. `/lotus/habits`; list active habits; completed-today state; history summary; empty state ("Add a small habit when ready"); no shame.
2. Create habit name + description `[PROPOSED]`; schedule `[PROPOSED]`: daily, selected weekdays, weekly count, or custom; verify MVP schedule scope; start date; optional reminder `[P1 pending]`; validation; user-only ownership.
3. No requirement to create habits; no pressure.

**Complete:**

1. On a scheduled day, user marks habit complete once; server validates user owns habit; schedule + day `[PROPOSED]`; current time-zone `[PROPOSED]`; not-already-completed; atomic.
2. Completion history recorded; duplicate completion attempts don't create duplicate history or rewards; duplicate point rewards prevented server-side.
3. Any **approved** point reward + badge checks occur server-side once per valid completion; no numeric reward invented; points rules displayed transparently; no claim of real-world value.
4. Pet reaction if enabled; non-guilt; no public sharing.

**Correct / un-complete (proposed):** User can undo an accidental completion; points/badges adjusted per **approved reversal rules**; history corrected transparently or compensating transaction added; immutable ledger not silently rewritten; no punishment language; if un-complete isn't supported in MVP, say so without shame + verify correction path `[PROPOSED]`.

**Edit / pause / delete habit (proposed):** Edit name/schedule; pause; archive; delete; verify kit acceptance ("manage habits"); history retention + point reversal rules `[PROPOSED]`; no silent deletion of ledger; user can disable reminders. Deletion confirmation.

**Missed scheduled day:** History shows missed/neutral, not punitive; no streak-loss; no guilt; no lost points beyond simply not earning; no shaming pet reaction; no escalating pressure; missed days don't block progress.

**Edge cases:** duplicate completion; race conditions; schedule change; time-zone change; midnight rollover; offline; server error; deleted habit; paused habit; replay.

**Acceptance refs:** AC-HABIT-*, AC-POINTS-*, AC-DASHBOARD-*.

---

## Flow 6 — Points ledger + transparent rules `[P0]`

**Goal:** User sees valid points balance + transactions + rules; rewards can't be forged or duplicated.

**Steps:**

1. `/lotus/progress` or home shows current balance + point-earning rules + recent immutable transactions (user's own only); empty state; loading/error.
2. Transactions include type (credit/debit/correction/reversal `[PROPOSED]`), amount, reason, source, timestamp, reward-rule reference; **no monetary value claims**; no purchase; no cash-out; no transfer; no conversion; no "points = money"; no scarcity/dark patterns.
3. Server-authoritative ledger; client cannot edit balance; immutable transactions; atomic database transactions; duplicate-reward prevention; replay protection; no negative balances; no self-transfer; reward amounts + triggers **must be explicitly approved**; no invented reward schedule in this draft.
4. Corrections/reversals, if needed, are new transactions referencing originals; no erasing history; admin actions role-based + audited `[PROPOSED]`; no user admin controls.
5. Sensitive source content (journal text, health etc.) isn't exposed in ledger views; only reason/source references.

**Edge cases:** duplicate reward attempt; replay; race; concurrent completion; offline retry; partial failure; server error; invalid amount server-side; unknown reward rule; insufficient balance (shouldn't occur unless approved negative/debit scenario); user B requests user A transactions.

**Acceptance refs:** AC-POINTS-*, AC-BADGES-*, AC-PRIVACY-*.

---

## Flow 7 — Badges `[P0]`

**Goal:** Earn badges for clearly defined achievements; see progress without shame.

**Steps:**

1. Badge list shows earned + not-yet-earned `[PROPOSED]`; name; description; **exact condition**; earned date; asset registered in `ASSETS.md` if any; locked badges aren't phrased punitively; no shame for not having earned; no social leaderboard; no sensitive activity exposure.
2. Badge trigger rules are **explicitly defined + approved**; server evaluates from validated records; no invented badge list in this draft; duplicate evaluation doesn't duplicate awards; rewards (points for badge, if any) server-validated + duplicate-safe.
3. Missed days don't remove earned badges `[PROPOSED]`; no streak-loss; badge revocation only per explicit moderation/correction policy `[PROPOSED]`; reversal + ledger handling verified if points were granted.
4. Calm celebration; pet reaction if enabled; effects toggle; reduced motion; notification only if user opted in `[P1]`; no dark patterns.

**Edge cases:** retroactive evaluation `[PROPOSED]`; condition changed; duplicate event; race; correction; deleted source record (e.g. journal deleted) — badge retention rule `[PROPOSED]`; sensitive conditions not displayed; asset licensing.

**Acceptance refs:** AC-BADGES-*, AC-POINTS-*.

---

## Flow 8 — Pet companion `[P0 if pet enabled; kit says one pet at launch, optional for user]`

**Goal:** Interact with one gentle pet; see non-guilt mood/animation changes based on progress signals.

**Steps:**

1. Pet visible on home + `/lotus/pet` `[PROPOSED nav]`; name `[PENDING]`; art/sprites pending + `ASSETS.md` registration; no invented licensed assets.
2. User can interact (e.g. tap/click to greet) `[PROPOSED interaction]`; interaction doesn't require points; no pressure; no ads; no mini-games.
3. Mood states proposed in `PET_MOOD_AND_BEHAVIOUR.md`; triggers tied to **non-sensitive** progress signals; which signals + priority pending; never shame; no guilt / loss / shrinking / dying / abandoned / streak-loss; no medical inference; no sensitive journal/health analysis.
4. Animation gentle; frame-rate + performance checks; **effects toggle**; **reduced-motion** (system + user); if animation disabled, mood/state still understandable; content not dependent on animation; no heavy CPU/GPU.
5. User can disable pet module `[PROPOSED]`; rest of Lotus works; data minimization; no social sharing.

**Edge cases:** no recent activity (calm/sleepy, not punished); missed days; animation disabled; reduced motion; asset load failure (calm fallback); offline; session expiry; module disabled; accessibility (screen-reader label; not relying on color/animation alone); rapid interaction.

**Acceptance refs:** AC-PET-*, AC-A11Y-*, AC-SAFETY-COPY-*.

---

## Flow 9 — Themes + effects + reduced motion `[P0]`

**Themes:** Pixel-kawaii (default) + Minimalist. Fresh user starts Pixel-kawaii unless user/system preferences say otherwise `[PROPOSED]`; Minimalist free; no other themes in MVP; no points-purchased themes in MVP; no cultural/historical motifs added carelessly; product-owner review.

**Steps:**

1. Theme picker; current selection; preview; keyboard operable; no broken layout; saved per user; applied across app; synced server-side or local `[PROPOSED]`; persists refresh + re-login; mobile + desktop checks.
2. Both themes preserve readable typography, contrast, focus, accessible controls; no information conveyed only by color; sensitive content protected.
3. Pixel-kawaii time-of-day animated background `[P0 for Pixel-kawaii per kit]`; layered assets; time-of-day schedule pending; mobile/desktop; reduced battery/CPU; effects disabled → content readable; static fallback.
4. **Effects toggle** + **reduced-motion**; system `prefers-reduced-motion`; user override `[PROPOSED]`; persisted; disables non-essential animation + background animation + pet animation; no flashing; no reliance on animation for meaning.
5. Minimalist remains low-stimulation; Pixel-kawaii expressive but calm; Lotus + Snowflake distinct identities reserved.

**Edge cases:** asset load failure; unknown saved theme falls back Pixel-kawaii safely; reduced motion on; effects off; slow device; contrast check; theme switch while offline; user B can't read user A prefs.

**Acceptance refs:** AC-THEME-*, AC-A11Y-*.

---

## Flow 10 — Basic progress dashboard `[P0]`

1. Home/dashboard shows own check-ins, habits, points, badges, pet, theme; **user-controlled**; no public comparison; no shame; no medical scoring; no sensitive content shown unless user opens own private entry.
2. "Gentle progress," not competition; no rankings; no streak-loss pressure; no fabricated numbers; accurate counts; no claims about health/wellbeing outcomes.
3. Empty: kindly invite first check-in / journal / habit; nothing marked missed; no fake sample data presented as real; any seed/demo data clearly separate from real user data.
4. Loading; success; error; retry; partial data; session expiry; ownership rechecked server-side.

**Acceptance refs:** AC-DASHBOARD-*, AC-PRIVACY-*, AC-SAFETY-COPY-*.

---

## Flow 11 — User-controlled reminders `[P1]`

1. Reminders off by default; user opts in; chooses schedule + content scope; can disable anytime; no sensitive content in notifications `[PROPOSED]`; no guilt/shame; no "you failed"; no dark-pattern scarcity; quiet hours `[PROPOSED]`; time-zone; device permission; revoked permission; no paid service without approval + free-tier check + privacy explanation; platform PWA push vs in-app verified.
2. No reminders for sensitive journal content; reminder text can't leak private data; server notifications (if any) authorized; rate limits; unsubscribe.

**Acceptance refs:** AC-REMINDERS-*, AC-PRIVACY-*.

---

## Flow 12 — Privacy, safety + error + accessibility overlays (apply to every flow) `[P0]`

- Private journals, check-ins, health-related data, budgets, distress-related content, personal reflections: sensitive; private by default; minimum collection; no public exposure; no secrets in logs/URLs/analytics/client bundles; no AI processing; no shame copy; no medical/mental-health predictions; no real-money claims; clear app boundaries + crisis/emergency disclaimer; if distress-related features are introduced, relevant local support info + escalation + legal review.
- Authorization server/database; user can only access own private records; admin/mod roles verified server-side `[if any]`; invite codes not in MVP; injection-safe rendering; input validation client + server; output encoding; rate limits `[where supported]`.
- **If someone seems at real risk of harming themselves now, they come before the task: respond directly + with care + point to people who can help, such as crisis lines / emergency help.** *(Policy-level safeguard; product copy for distress features needs localized emergency resources.)*
- Accessibility: keyboard; visible focus; semantic structure; labels; error messages; contrast; responsive; reduced motion; no timeouts that lose content; screen-reader state; no color-only meaning; gentle tone.
- States: loading; empty; success; error; retry; offline `[PROPOSED]`; not-found; unauthorized; session expired; validation; saving; saved; deleting; deleted; disabled; pet animation off; effects off; reduced motion; no placeholder buttons.
- Localization-ready; avoid hardcoded scattered strings `[Phase 1+]`; clear terms + privacy notice `[pre-launch]`; age + consent `[PENDING LEGAL]`.
- Checkpointing in later sessions: update `PROJECT_STATUS.md`, `DECISIONS.md`, `CHANGELOG.md`; verify tests + actual results; no untested claims.
