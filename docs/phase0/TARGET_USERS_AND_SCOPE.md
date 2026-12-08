# Target Users, First Use Case + Scope (Draft Proposal)

**Status:** Draft for product-owner review; only audience 15+ + high-level Lotus MVP + exclusions are known from kit; detailed user validation pending.  
**Date:** 2026-12-08  
**Source:** kit D-001, D-007, D-010, D-011; `AGENTS.md`; `PROJECT_PLAN.md`.

## Confirmed (kit, not re-litigated)

- Product **Lotus + Snowflake**: cohesive self-development + social wellbeing; kind, intentional relationship with self + others; no shame; no competition over wellbeing; no claim to replace professional medical or mental-health care; not therapist/doctor/financial adviser/emergency service.
- **Lotus:** personal reflection, healing, habits, goals, wellbeing, progress; **Snowflake:** connection, creativity, sharing, community; shared identity/profile/points/achievements/challenges/customization + appropriate notifications.
- **Product principle:** Lotus is where people work on themselves. Snowflake is where they connect + express themselves. Related but distinct.
- **Platform:** installable mobile-first PWA; native/Expo only later if justified; mobile-first then desktop.
- **Audience:** ages 15+; ages 15–17 may be minors; legal + minor safety + age + consent + privacy + community review before launch; no targeted advertising/profiling minors; no sensitive data exposure; private by default.
- **Sequence + scope:** Lotus MVP first; Snowflake only after Lotus passes + product-owner approves; smallest end-to-end; no building every feature; explicitly out-of-scope lists; no silent scope expansion; no placeholder; no untested complete claims.
- **Confirmed Lotus MVP:** username-based signup; daily check-in; private journal; habit tracker; basic points ledger; badges; one virtual pet; Pixel-kawaii + Minimalist; basic progress dashboard; user-controlled reminders `[P1]`; effects + reduced motion; gentle no-guilt progress; server-side authorization; persistence; privacy/safety.
- Confirmed points are **internal non-cash rewards**; no real-money purchases/cash-out/conversion; no duplicates; immutable ledger; server validation + atomicity; transparent rewards; no transfers in initial MVP; no sensitive activity rewards.
- Confirmed Pixel-kawaii: dark lilac/peach; time-of-day animated background; Minimalist; reusable tokens; other themes later `[incl. points-purchased themes in kit P5+; verify]`; no invented assets; `ASSETS.md`.

## Draft target users `[PROPOSED; needs product-owner + user validation]`

### Primary

- **Who:** Ages 15+; mobile-first; users who want calm personal reflection + habit building + gentle progress; self-development beginners; privacy-conscious users; people who find shame/streak-loss counterproductive; users who want a kind companion; users who prefer Lotus without public sharing in MVP.
- **Needs:** simple check-ins; private writing; small habits; understandable progress; valid rewards without pressure; kind pet; calm + playful themes; accessible + responsive; data persistence + privacy; no medical/clinical claims; no pressure; no hidden data use; control over optional modules + effects.
- **First use case:** A new eligible user signs up with a username + approved auth; sees calm empty Lotus; completes first check-in; writes one private journal note; creates + completes one small habit; earns only explicitly approved points + badge; interacts with pet; chooses theme + effects; returns later; data persists; nothing public. (Also in `USER_FLOWS.md`.)
- **Success for user:** feels safe + encouraged + in control; can make progress without perfection; can stop; can disable; can delete; can understand points; can trust private data; can return without shame.
- **Success for product owner:** MVP acceptance gate passes with real tests + privacy + accessibility + ownership; no shame/guilt/medical/financial/privacy violations; clear scope; safe maintainable implementation; Lotus approved before Snowflake.

### Secondary `[later; not MVP requirement]`

- **Snowflake:** creative + social users; sharing with chosen visibility; community + groups; moderation needs; not assumed to overlap Lotus private users; extra safety + legal + privacy review for minors; no auto-sharing Lotus data.
- **Support + admin:** verified role-based admins/moderators `[if any]`; not public; no implied access to private journals; moderation scope only for shared Snowflake content later; audit.

### Not assumed

- No clinical patient persona; no requirement to disclose diagnosis; no requirement to share sensitive data; no requirement to check in daily; no requirement to use pet; no requirement to earn rewards to benefit; no requirement to use social; no requirement for premium; no real-money user; no targeted advertising; no location tracking; no AI analysis; no school/employer surveillance; no children under 15 without separate legal review; no specific menstrual/cycle/budget/sleep/health use case in MVP.

## First-release scope `[draft recommendation mapped to kit]`

### Confirmed MVP `[kit]`

- Username + auth account; unique username; profile; login/logout; privacy + age safeguards `[details pending legal]`.
- Daily check-in: mood + energy + optional reflection + optional note `[fields per kit; requiredness pending]`; no punitive missed days; valid + private; edit `[proposed]`.
- Private journal create/view/edit/delete; no attachments/sharing/AI; safe rendering; validation; ownership.
- Habits: create/manage; schedule `[exact scope pending]`; complete; history; no shame; correction `[proposed]`; optional reminders `[P1]`.
- Basic server-authoritative points + immutable transactions + transparent rules; **exact reward amounts + triggers pending approval**; no duplicate + replay + race + negative + self-transfer; no transfers.
- Badges; **exact list + triggers pending approval**; no shame; no sensitive exposure; no invented art; persistence.
- One optional pet; gentle non-guilt mood + animation `[exact triggers pending]`; no loss; effects + reduced motion; no invented name/art; register assets.
- Pixel-kawaii + Minimalist; persisted switch; accessible + responsive; Pixel-kawaii time-of-day animated background; effects + reduced motion; fallbacks; design tokens; register assets; no invented references.
- Home/dashboard + accurate empty/loading/success/error; no public comparison; no sensitive content.
- PWA shell + responsive + accessible + routing + Lotus + reserved Snowflake architecture boundary `[Phase 1]`; tests + docs; no placeholder.
- Account recovery `[P1]`; export + deletion + reminders `[P1 pending]`; user-controlled privacy `[P0/P1 per kit]`.

### Explicitly out of scope for initial MVP `[kit + confirm product owner]`

- Build Snowflake before Lotus gate + approval; no public posts/photos/profiles/comments/reactions/follow/friends/groups/challenges/community/moderation `[Snowflake later]`; no public sharing of Lotus; no private messages; no public leaderboards; no social comparison; no group challenges.
- Native iOS/Android; real-money purchases; cash-outs; point conversion; points purchasing; paid real-world rewards; banking; financial transactions; financial advice; clinical diagnosis; therapy; medical predictions; emergency service; AI analysis of private journals/health; AI-generated personal insights; advanced trackers `[menstrual/cycle, sleep, hydration, movement, budget, etc.]`; menstrual-only tracking; optional period tracking `[separately approved later]`; moodboards; productivity suites; attachments; journal search/tags `[P2]`; photo editing; mini-games; ads; analytics/tracking; external integrations `[incl. Pinterest]`; large-scale realtime; complex editing; extra pets; extra themes `[P2+]`; public social safety features not needed until Snowflake but required before it; native sync complexity `[verify offline scope]`.
- No invented backend; no mock data as persistent production; no placeholder functionality; no unverified feature; no unapproved paid service; no architecture change `[Next.js + Tailwind + Supabase + Vercel provisional pending verification]`; no secrets; no sensitive test data; no unlicensed assets; no medical/financial/social claims.

## Lotus ↔ Snowflake scope + relationship `[draft; details in NAVIGATION...]`

- Shared **identity + username + profile**; **points + immutable ledger**; **badges + achievements**; **challenges `[P4/P5+]`**; **pet/avatar/profile customization `[P5+]`**; **theme/design tokens**; **notifications prefs + in-app notifications `[where appropriate]`**; privacy + account safety; session.
- **No automatic cross-posting.** Separate content stores; explicit per-item sharing + visibility + permissions in Snowflake; revocable; no private Lotus content leakage; points reward reasons + public displays must not reveal sensitive source; shared rewards cannot reward/expose sensitive activity.
- Snowflake can reserve clean module/route boundary `[Phase 1]`, but no Snowflake placeholder UI + no Snowflake feature development until gate.

## Phase 0 discovery inputs still needed

- Validate target users + first journeys + pain points + language + tone + first-release boundaries with real users / product-owner references.
- Review local + other references `[REFERENCE_INVENTORY.md]`; choose extract vs inspiration vs reject; verify source + licensing; pet type + sprite; palette + typography + nav + background + interactions; Lotus + Snowflake distinction `[Snowflake only future]`.
- Finalize exact acceptance + reward + badge + pet + habit + check-in + username + age + privacy + accessibility details; don't infer from this draft.
- Product-owner **Phase 0 exit approval**: MVP scope; platform; design references; provisional stack; navigation; relationship; safety + privacy; acceptance; repository + deployment `[some pending verification]`.
- Choose AI builder `[D-005 pending; AI_BUILDER_EVALUATION.md]`; verify stack `[D-006 provisional; STACK_EVALUATION.md]`; verify current free tiers + terms `[checked public pricing 2026-12-08; account/commercial/legal checks pending]`.
- Confirm repo + Git + deployment + backups + environment + test plan `[Phase 1 after approval]`.
