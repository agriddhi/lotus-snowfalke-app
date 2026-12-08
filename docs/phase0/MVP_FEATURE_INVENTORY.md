# Lotus MVP — Feature Inventory (Draft)

**Status:** Draft for product-owner review. Nothing here is approved, built, or verified.  
**Date:** 2026-12-08  
**Source:** `AGENTS.md`, `PROJECT_PLAN.md`, `PROJECT_STATUS.md`, `DECISIONS.md` (kit v2).  
**Scope:** Lotus MVP only. Snowflake is a separate later phase (Phase 4); it must not begin until the Lotus MVP exit gate passes and the product owner approves.

## Priority labels (from `PROJECT_PLAN.md`)

- **P0:** Required for the current milestone to work safely.
- **P1:** Important for a useful first release.
- **P2:** Valuable enhancement; can wait.
- **P3:** Future idea / experimental.

## Confirmed MVP boundaries (from kit)

**In scope (high-level confirmed):** username signup, daily check-in, private journal, habit tracker, basic points ledger, badges, one virtual pet, two themes (Pixel-kawaii + Minimalist); effects toggle; reduced-motion support; mobile-first; privacy/safety for ages 15+; server-side authorization; data persistence.

**Explicitly deferred until separately approved:** native iOS/Android; real-money purchases / cash-outs / point conversion; banking; clinical diagnosis / therapy claims / medical predictions; AI analysis of private journals or health records; complex photo/video editing; public leaderboards based on sensitive or health-related behaviour; large-scale realtime chat; advanced trackers (menstrual, cycle, budget, sleep, etc.); external integrations; AI-generated personal insights; Pinterest; mini-games; user-to-user transfers; public social features; public sharing of Lotus content.

---

## Feature inventory

| ID | Area | Feature | Priority | MVP status | Acceptance ref | Notes / privacy |
|---|---|---|---|---|---|---|
| F-001 | Accounts | Unique username + profile; signup; login; logout | P0 | Confirmed direction; details pending | `MVP_ACCEPTANCE_CRITERIA.md` AC-ACCOUNT-* | Reputable auth provider; no custom password storage; no account enumeration; verify auth method (email/password vs passwordless vs OAuth); username rules pending (`PHASE0_QUESTIONS_FOR_FOUNDER.md`) |
| F-002 | Accounts | Account recovery | P1 | Kit requirement; scope for MVP pending | AC-ACCOUNT-RECOVERY-* | Phase 2 requires recovery; verify whether MVP acceptance needs it; protect against abuse |
| F-003 | Accounts | Age 15+ onboarding + safeguards | P0 | Requirement; legal review pending | AC-PRIVACY-* | Ages 15–17 are minors; safeguards + legal review before launch; exact check/consent pending legal |
| F-004 | Accounts | Privacy + notification preferences; disable optional modules | P1 | Requirement (kit); details pending | AC-PRIVACY-* | Sensitive trackers opt-in; effects toggle confirmed; reminders user-controlled; no ads/analytics/tracking |
| F-005 | Accounts | Account export + deletion | P1 | "Design" in Phase 2; required before public launch | AC-PRIVACY-EXPORT-* | Not confirmed for Lotus MVP acceptance; verify; sensitive data must be removable; deletion recovery plan required |
| F-006 | Check-in | Daily check-in: mood, energy, optional day reflection + optional notes | P0 | Confirmed | AC-CHECKIN-* | One per local day (pending time-zone rule); can edit today's entry (proposed); missed days cause no penalty; private by default; no diagnostic scoring |
| F-007 | Check-in | Gentle progress display for check-ins | P0 (via dashboard) | Confirmed | AC-DASHBOARD-* | Neutral, non-shaming copy; no streak-loss pressure; no public comparison |
| F-008 | Journal | Private journal entries: create, view, edit, delete | P0 | Confirmed | AC-JOURNAL-* | Never public; user-only access enforced server-side; confirmation before delete; no external AI processing; no sensitive values in logs/URLs |
| F-009 | Journal | Journal prompts | P2 | Potential; not MVP-required | — | Only if product owner approves; sourcing + rights checks; no clinical content; no invented quotes |
| F-010 | Journal | Search + tags | P2 | Potential; not MVP-required | — | Search must not leak data; verify scope |
| F-011 | Journal | Optional attachments | P2 | Potential; not MVP-required | — | Photo uploads are Snowflake Phase 4 first; file validation + license checks; skip for Lotus MVP |
| F-012 | Habits | Create / edit habit; recurring schedule; completion history | P0 | Confirmed | AC-HABIT-* | Schedule details pending (daily/weekly/custom; verify); schedule stored per user; no shame for missed days |
| F-013 | Habits | Mark habit complete / view progress; un-mark or correct (proposed) | P0 | Confirmed (mark complete); correction details pending | AC-HABIT-* | Points for valid completion only; duplicate-reward prevention; server-side validation; reversal rules pending approval; never silently delete ledger history |
| F-014 | Points | Basic points ledger; server-side reward rules; immutable transactions | P0 | Confirmed | AC-POINTS-* | Points are internal, non-cash; no client editing; atomic; no duplicate rewards; no replay; no negative balance; no self-transfer; no transfers in MVP; exact reward amounts + which actions earn points pending approval; no real-world monetary value claims |
| F-015 | Points | Transparent point-earning rules display | P0 (basic) | Kit requirement (Phase 5 expanded); MVP scope pending | AC-POINTS-* | User should see rules; no hidden dark patterns; no scarcity pressure; no claims of value |
| F-016 | Badges | Badges for clearly defined achievements | P0 | Confirmed | AC-BADGES-* | Badge list + exact trigger conditions pending approval; server-validated; no shame for locked badges; no guilt copy; no sensitive activity exposure; no invented existing assets |
| F-017 | Pet | One optional virtual pet; gentle mood/animation changes based on progress signals | P0 | Confirmed (one pet at launch; optional per kit) | AC-PET-* | No guilt / loss / shame; no punishment for missed days; pet name + art + sprite requirements pending; effects toggle; reduced motion; state still conveyed when animation off; no pet interaction requirement to earn core value |
| F-018 | Themes | Pixel-kawaii (default) + Minimalist; switch; persist | P0 | Confirmed | AC-THEME-* | Dark lilac/peach palette for Pixel-kawaii; reusable design tokens; accessible contrast; keyboard focus; readable text; no hardcoded per-theme rewrite; no unlicensed assets |
| F-019 | Background | Pixel-kawaii time-of-day animated background | P0 (Pixel-kawaii) | Confirmed direction; details pending | AC-THEME-* / AC-A11Y-* | Layered assets must be registered in `ASSETS.md`; effects toggle; `prefers-reduced-motion`; performance; content readable when effects disabled; time-of-day boundaries pending; mobile/desktop alignment |
| F-020 | Dashboard | Basic progress dashboard | P0 | Confirmed | AC-DASHBOARD-* | Empty / loading / success / error states; no shame; no social comparison; sensitive data not exposed; user-owned data only |
| F-021 | Reminders | User-controlled reminders | P1 | "if practical within budget/platform" | AC-REMINDERS-* | Opt-in; schedule + content user-controlled; can disable; no dark patterns; verify PWA push vs in-app; privacy review; not required for MVP acceptance |
| F-022 | App shell | Responsive mobile-first layout + navigation | P0 | Kit requirement | AC-A11Y-* / AC-NAV-* | Separate Lotus + Snowflake architecture boundary in Phase 1; no nonfunctional placeholder buttons; no Snowflake UI in Lotus MVP |
| F-023 | App shell | PWA installability + offline/error resilience (basic) | P0 | Confirmed platform; details pending | AC-PWA-* | Private data sync rules pending; verify browser install checks; no claim until tested; no service-worker caching of sensitive content without review |
| F-024 | Accessibility | Keyboard, focus, contrast, reduced motion, readable type; loading/empty/success/error states | P0 | Kit requirement | AC-A11Y-* | WCAG-oriented checks (target version pending); no auto-played non-essential animation; respect system reduced motion; localization-ready copy |
| F-025 | Settings | Theme + privacy + module toggles + account controls | P1 | Kit requirement | AC-PRIVACY-* | Sensitive features opt-in; users can revoke; no hidden settings; no placeholder controls |
| F-026 | Safety | Crisis / emergency disclaimers; no clinical claims | P0 (copy review) | Kit requirement | AC-SAFETY-COPY-* | Lotus + Snowflake are not therapist/doctor/emergency service; if distress-related features are introduced, crisis/emergency + local support info; verify localization before launch |
| F-027 | Snowflake (reserved) | Social/creative space boundary | — | Deferred to Phase 4 | — | Architecture reserve only; do not build Snowflake in Lotus MVP; no placeholder buttons; no auto-sharing Lotus content; safety review for 15+ minors required |

---

## Smallest end-to-end first version (proposed)

A single gentle loop for a test user:

1. Sign up with a unique username (auth method TBD).
2. See an empty Lotus home with calm Pixel-kawaii (or Minimalist) theme + explanation; no guilt.
3. Complete today's check-in (mood, energy, optional reflection/note).
4. Write one private journal entry.
5. Create one simple habit for today; mark it complete once.
6. Earn only **explicitly approved** server-side points + any **explicitly approved** badge; no duplicates; see immutable transactions + transparent rules.
7. Interact with pet (if enabled); see non-guilt reaction; effects can be disabled; reduced motion respected.
8. Switch Pixel-kawaii ↔ Minimalist; refresh; sign out; sign back in; all data persists; ownership isolated.

## User stories (draft)

- As a 15+ user, I want a calm private space to check in, reflect and build habits without shame, so I can make gentle progress.
- As a privacy-conscious user, I want journal + check-ins private by default, so my personal reflections are not exposed.
- As a user, I want points + badges that reflect valid effort without shaming missed days, so progress feels encouraging, not competitive.
- As a user, I want my pet to react kindly to progress, so I feel supported; I want to disable animation.
- As a user, I want to switch between a playful pixel-kawaii theme and a minimal theme, so the app fits my comfort; accessibility must hold in both.
- As a user, I want my data to persist across refresh + sign-in, so my progress is not lost.
- As a product owner, I want server-side permissions + immutable point transactions, so users cannot forge rewards or read others' data.
- As a product owner, I want all MVP copy checked for shame/guilt/medical/financial claims, so the product stays aligned with its principles.

## Carry-over checkpoint requirements (kit)

Each feature, when implemented in later phases, must satisfy `AGENTS.md` §8 "Definition of done": acceptance criteria; mobile + desktop; loading/empty/success/error; persistence; server-side authn/authz; input validation; no sensitive exposure; keyboard/a11y; automated checks; manual user flow; no regressions; docs + status updated; known limitations recorded. **No code is part of this Phase 0 draft.**
