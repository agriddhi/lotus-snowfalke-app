# Lotus MVP — Draft Detailed Acceptance Criteria

**Status:** Draft for product-owner review. Nothing is verified, implemented, or marked complete.  
**Date:** 2026-12-08  
**Source:** `AGENTS.md` Phase 3 + §8 + privacy/safety; `PROJECT_PLAN.md` Phase 3 + gate; kit scope.  
**Rule (kit):** A feature is complete only when acceptance criteria pass and results have been tested; never mark untested work complete.

## Exit-gate mapping (from kit, verbatim intent)

The Lotus MVP acceptance gate (kit Phase 3) requires a test user to be able to:

1. **AC-MVP-01** Sign up with a username. *(Details: see AC-ACCOUNT-*; auth method + username rules pending product-owner approval.)*
2. **AC-MVP-02** Complete a daily check-in.
3. **AC-MVP-03** Create, edit, and delete a private journal entry.
4. **AC-MVP-04** Manage habits.
5. **AC-MVP-05** Earn valid points and badges.
6. **AC-MVP-06** Interact with the one pet without guilt-based mechanics.
7. **AC-MVP-07** Switch between both themes (Pixel-kawaii + Minimalist).
8. **AC-MVP-08** See data persist after refreshing or signing back in.
9. **AC-MVP-09** Disable effects (effects can be disabled).
10. **AC-MVP-10** Have reduced-motion respected.
11. Plus kit requirement: **AC-MVP-11** Mobile-friendly screens.
12. Plus kit requirement: **AC-MVP-12** Private-by-default behaviour.
13. Plus kit requirement: **AC-MVP-13** Tests for record ownership + core flows.
14. Plus kit requirement: **AC-MVP-14** Basic progress dashboard.

Only after these + product-owner approval may Snowflake begin.

---

## Accounts + onboarding

### AC-ACCOUNT-01 — Unique username signup `[P0]`
- [ ] Fresh eligible test user can register with a unique username; approved auth method `[PROPOSED]`; no custom password storage; reputable provider.
- [ ] Username format rules shown before submission; violations produce specific safe errors; no silent truncation.
- [ ] Uniqueness enforced server-side + at database; concurrent registration attempts can't create duplicates (case sensitivity rule `[PROPOSED]`; verify); reserved names `[PROPOSED]`; PII-in-username policy `[PROPOSED]`; inappropriate names `[PROPOSED]`.
- [ ] Signup doesn't reveal whether an account exists in unsafe ways; rate limiting + brute-force + anti-enumeration where supported.
- [ ] Signup failure leaves no half-created inaccessible account; safe retry; no secrets in logs/URLs.
- [ ] **Verify:** create two users; attempt duplicate; invalid names; network failure; concurrent attempts; session created only on success.

### AC-ACCOUNT-02 — Login + logout + session `[P0]`
- [ ] Registered user can log in + out; session persists across refresh per provider; expired session returns to login safely; logout clears sensitive local session + cached data `[PROPOSED]`.
- [ ] **Verify:** login; refresh; sign out; sign back in; shared-device test; session expiry test.

### AC-ACCOUNT-03 — Profile + username management `[P0 basic]`
- [ ] User can view own profile; username uniqueness rules; username change `[PROPOSED]`; reserved + inappropriate names `[PROPOSED]`; no exposure of private auth data; no public profile fields until Snowflake.
- [ ] **Verify:** own profile; rename attempt if supported; cross-user isolation.

### AC-ACCOUNT-RECOVERY-01 — Account recovery `[P1]`
- [ ] Recovery path exists per provider; anti-enumeration; rate limits; recovery can't silently take over another account; no secrets in URLs/logs; user notified `[PROPOSED]` if supported.
- [ ] **Verify:** recovery request; invalid account; reused token; expired token; rate-limit.

### AC-PRIVACY-01 — Age + consent onboarding `[P0 requirement; PENDING LEGAL]`
- [ ] Minimum-age check for 15+ `[PENDING LEGAL]`; age-appropriate defaults; minor-safety (15–17) protections; guardian/consent requirements determined by legal; no targeted advertising or unnecessary profiling; no exposure of minors' precise location or sensitive details; no legal assumption that "15+" alone satisfies obligations.
- [ ] Under-age / unverified users are blocked safely if legally required; no sensitive data collected; clear privacy notice; community safeguards before any public social (Snowflake separately reviewed).

### AC-PRIVACY-02 — Privacy + optionality `[P0/P1]`
- [ ] Journals, check-ins, health-related logs, budgets, personal reflections, distress-related content are private by default; only owner access; no public profile exposure; no analytics; no ads; no tracking; no external AI; no training/personalization of external services; no medical/mental-health predictions; no sensitive values in logs/URLs/error reports/public APIs.
- [ ] Optional modules can be disabled; sensitive trackers opt-in; reminders user-controlled; effects toggle independent.
- [ ] What data is stored + why is explained; data minimization; user-accessible export + deletion `[P1 pre-launch]`; recovery plan before destructive operations; no silent deletion.

### AC-PRIVACY-EXPORT-01 — Export + deletion `[P1]`
- [ ] User-accessible export of own data; user-accessible deletion; account + record deletion verified; retention policy verified; backups verified; no deletion without explicit approval + recovery plan; deletion doesn't leak existence; confirmation; errors safe.
- [ ] **Verify:** seed data; export contents; delete record; delete account; verify inaccessible + storage + backups per policy; verify other users unaffected.

---

## Daily check-in

### AC-CHECKIN-01 — Complete daily check-in `[P0]`
- [ ] User can provide mood + energy; optional day reflection + optional note; verify whether mood/energy are required `[PROPOSED]`; "prefer not to say" `[PROPOSED]`; input validation; max lengths `[PROPOSED]`; safe rendering; private; no diagnostic scoring; no clinical language.
- [ ] Save requires explicit action `[PROPOSED]`; clear saving / saved / validation / server-error states; double-submit safe; loading + empty + success + error states; mobile + keyboard.
- [ ] **Verify:** valid full check-in; minimal check-in; invalid input; empty optional fields; duplicate submit; server error; session expiry.

### AC-CHECKIN-02 — One per day + time `[P0 details pending]`
- [ ] Time-zone + local-day rule verified `[PROPOSED]`; at most one check-in per user per local day `[PROPOSED]`; day rollover; time-zone change `[PROPOSED]`; existing check-in shown + editable today `[PROPOSED]`.
- [ ] **Verify:** second check-in same day; check-in after midnight; time-zone; concurrent submissions.

### AC-CHECKIN-03 — Check-in can be edited `[P0 exit gate requires journal edit; check-in edit PROPOSED]`
- [ ] Kit acceptance for check-in says "complete"; kit potential says check-ins; **product owner to confirm check-in editing for MVP.** If supported: edit today's check-in `[PROPOSED]`; validation; no duplicate rewards; reversal rules; updated timestamp; no shame; past-day editing verified `[PROPOSED]`.
- [ ] **Verify:** edit own today's check-in; attempt edit other user's; reward not duplicated; data updated; error recovery.

### AC-CHECKIN-04 — Missed days cause no punishment `[P0]`
- [ ] Missed days aren't marked shamefully; no streak-loss; no lost previously earned points; no guilt copy; no punitive pet; no punitive notifications; no fake urgency; can check in after missed days; app remains calm + accurate.
- [ ] Copy reviewed for shaming words ("failed", "you broke", "don't lose", "you missed", etc.); neutral + encouraging alternatives.
- [ ] **Verify:** account with missed days; empty account; check-in after missed days; copy + pet + dashboard checks.

### AC-CHECKIN-05 — Check-in privacy `[P0]`
- [ ] Only owner can read/write; server-side authorization; database access policies; no sensitive content in logs/URLs; no public sharing; no analytics; no AI processing; no medical inference.
- [ ] **Verify:** two test accounts; attempt cross-user read/update/delete; inspect logs/URLs; API error responses don't leak.

---

## Private journal

### AC-JOURNAL-01 — Create private journal entry `[P0]`
- [ ] User can create own entry; required fields verified `[PROPOSED title + body]`; input validation client + server; max lengths `[PROPOSED]`; safe rendering; created timestamp; private; loading + empty + success + error; mobile + keyboard.
- [ ] **Verify:** create; invalid; empty; too long; injection-like content safe; duplicate submit; error; session expiry.

### AC-JOURNAL-02 — View own entries `[P0]`
- [ ] List + detail; only own entries; empty + loading + error + success; sort `[PROPOSED newest first]`; no accidental public access; no sensitive values in URLs/logs; safe rendering; content persists.
- [ ] **Verify:** list; view; long content; special characters; cross-user ID access; refresh + re-login.

### AC-JOURNAL-03 — Edit private journal entry `[P0]`
- [ ] User can edit own entry; validation; updated timestamp; saved confirmation; unsaved-change protection `[PROPOSED]`; no accidental overwrite `[PROPOSED]`; no duplicate reward re-crediting; no public sharing; conflict rules `[PROPOSED]`.
- [ ] **Verify:** edit; clear; invalid; save; refresh; cross-user edit attempt; concurrent edit `[PROPOSED]`; error recovery.

### AC-JOURNAL-04 — Delete private journal entry `[P0]`
- [ ] User can delete own entry; explicit confirmation; server checks ownership; confirmed deletion removes it from reads + lists; cannot retrieve via API; no attachments in MVP; point/badge handling per **approved** reversal rules `[PROPOSED]`; immutable point ledger not silently erased; safe error + retry; no shame; deletion persists refresh + re-login; no other user's records affected; backup/retention policy `[PENDING]`.
- [ ] **Verify:** delete; confirm; cancel confirmation; delete twice; cross-user delete; error; ledger checks; persistence checks.

### AC-JOURNAL-05 — Journal privacy + sensitive data `[P0]`
- [ ] Private by default; no sharing; no public profiles; no ads/analytics; no external AI; no medical/mental-health predictions; no clinical inference; no sensitive logs; no URLs containing content; no secrets; server/database enforced; disclaimers; no use for harassment or harm; distress-related content handled per safety policy + crisis resources if in scope.
- [ ] **Verify:** two accounts; inspect API + DB policies + logs + URLs + client bundle; check no external calls for journal content; no placeholder sharing.

---

## Habits

### AC-HABIT-01 — Create + manage habits `[P0]`
- [ ] User can create own habit; name validation; description `[PROPOSED]`; schedule `[PROPOSED daily / weekdays / weekly / custom; verify MVP scope]`; start date `[PROPOSED]`; user-only ownership; list; edit `[PROPOSED per "manage"]`; pause/archive `[PROPOSED]`; delete `[PROPOSED per "manage"]`; no shame; no placeholder controls; loading + empty + success + error; mobile + keyboard.
- [ ] **Verify:** create; invalid; schedule; edit; pause; delete `[as scoped]`; cross-user; refresh + re-login; empty state.

### AC-HABIT-02 — Completion + history `[P0]`
- [ ] User can mark scheduled habit complete; completion history persists; accurate counts; scheduled-day rules `[PROPOSED]`; local-day + time-zone `[PROPOSED]`; duplicate completion can't create duplicate history; no shaming missed days; progress view not competitive; no medical claims.
- [ ] **Verify:** complete scheduled; complete unscheduled `[if allowed]`; complete twice; concurrent complete; missed day; history; refresh + re-login; cross-user.

### AC-HABIT-03 — Correction `[PROPOSED]`
- [ ] Product owner decides un-mark / edit-completion / correction for MVP; if supported, server reconciles points + badges per approved reversal; immutable ledger; no hidden rewriting; correction + error states; transparent copy; no punitive language.
- [ ] **Verify:** mark then un-mark; rewards not double-credited; reversals correct; duplicate checks; history accuracy.

### AC-HABIT-04 — Deletion + retention `[PROPOSED]`
- [ ] Delete/pause habit rules verified; history retention verified; point reversal verified; no silent ledger erase; confirmation; user can disable reminders `[P1]`; no other user's data affected.

---

## Points ledger

### AC-POINTS-01 — Valid points earning `[P0; reward amounts + triggers pending approval]`
- [ ] Points are internal, non-cash; not purchasable; not withdrawable; not convertible to cash; no real-world monetary value promises; no client-side point editing; server-authoritative; reward rules transparent + explicitly approved; which actions earn + amounts configured server-side; no invented reward schedule in this draft; no sensitive activity exposure.
- [ ] **Verify:** earn for each approved action; inspect transaction; verify amount + source + reason; verify no extra points; no public claims.

### AC-POINTS-02 — Immutable ledger + atomicity `[P0]`
- [ ] Every credit / debit / reversal / reward / correction recorded immutably; corrections add entries, don't rewrite; server-side validation; atomic database transactions; race conditions prevented; no duplicate rewards; replay prevented; no negative balances; no self-transfer; transfers disabled; transfer limits + eligibility + expiry + reversals + fraud handling required *if ever enabled*; audit trail; no client-created transactions.
- [ ] **Verify:** replay request; concurrent completions; duplicate event; atomicity; inspect ledger history; failed transaction rollback; no partial updates; attempt client-side point manipulation; attempt SQL/client forgery `[as test environment allows]`.

### AC-POINTS-03 — Points access control `[P0]`
- [ ] Only owner reads own balance + transactions; server-side + database checks; no sensitive source content in ledger; no user-to-user visibility; no public leaderboards; admin/moderator permissions role-based + verified server-side if any.
- [ ] **Verify:** two accounts; cross-user read; unauthorized create/update/delete; admin test `[if any]`; logs + error leakage.

### AC-POINTS-04 — Transparent rules + non-shame `[P0 basic]`
- [ ] User can see earning rules; no hidden rules; no shame; no guilt; no streak-loss; no punitive copy; no missed-day point punishment; no scarcity/forced sharing; no dark patterns; points aren't used to manipulate vulnerable users; missed days don't imply failure.
- [ ] **Verify:** empty; earned; missed; locked; no transactions states; copy review; mobile.

---

## Badges

### AC-BADGES-01 — Badge list + award `[P0; badge list + conditions pending approval]`
- [ ] Badges are for **clearly defined** achievements; name + description + exact condition shown; no invented list in this draft; server-validated award; earned date; no duplicates; no shaming locked badges; no missed-day punishment; no sensitive activity exposure; no public leaderboard; asset registered in `ASSETS.md` if any; no watermark removal; license verified.
- [ ] **Verify:** not earned; earned; repeated trigger; concurrent trigger; invalid event; missed day; asset check; copy check.

### AC-BADGES-02 — Badge privacy + persistence `[P0]`
- [ ] Badges persist; refresh + re-login; only owner's data; no sensitive conditions shown; no external sharing; no AI; no ads; server-side checks.
- [ ] **Verify:** earn; refresh; re-login; cross-user; delete source `[as approved]`; correction `[as approved]`.

---

## Pet

### AC-PET-01 — One pet; gentle non-guilt mechanics `[P0]`
- [ ] One pet at launch; optional per kit; user can interact; no requirement to interact; no guilt; no shame; no loss; no punishment; no shrinking/dying/abandoned; no streak-loss messaging; no sad-for-missed-day; if any sad/low mood exists it is non-shaming per kit D-013 + product-owner approval; no public comparison; no ads; no sensitive inference.
- [ ] **Verify:** fresh; active; missed days; interaction; disabled; no shame copy review; no medical claims.

### AC-PET-02 — Mood + progress signals `[P0 details pending]`
- [ ] Mood/animation changes reflect only **approved non-sensitive progress signals**; which signals + priority verified `[PROPOSED]`; triggers non-punitive; neutral baseline; calm fallback; no journal/health content analyzed; no AI; no clinical inference; no rewards required for core value; no invented pet name/art.
- [ ] **Verify:** each proposed trigger; no trigger; missed days; rapid triggers; signal correctness; no sensitive data reads beyond approved.

### AC-PET-03 — Effects + reduced motion + a11y `[P0]`
- [ ] Effects toggle; `prefers-reduced-motion`; user reduced-motion `[PROPOSED]`; animation disabled leaves pet + mood + interactions usable; screen-reader labels + state; no color-only meaning; no flashing; no auto-played non-essential animation when reduced motion/effects off; no heavy animation; battery/CPU checks; no animation-required content.
- [ ] **Verify:** effects on/off; system reduced motion; slow device; asset load failure; keyboard; screen reader; contrast; mobile + desktop.

### AC-PET-04 — Pet persistence + disable `[P0/P1]`
- [ ] Pet state persists if required `[PROPOSED]`; pet choice/name persists if supported `[PROPOSED]`; pet module can be disabled `[PROPOSED per kit optionality; pet itself optional at launch per kit]`; rest of app works; no placeholder; privacy review; sprite frames + licensing tracked in `ASSETS.md`.
- [ ] **Verify:** refresh + re-login; disable; enable; cross-user; error + offline; asset checks.

---

## Themes

### AC-THEME-01 — Pixel-kawaii default + Minimalist + switch + persist `[P0]`
- [ ] Pixel-kawaii is default; Minimalist second free; switch both ways; both render accurately; selection persists refresh + re-login; mobile + desktop; responsive; no layout break; no unrelated themes in MVP; no points-purchased themes; no invented assets.
- [ ] Pixel-kawaii direction: dark lilac/peach palette; calm readable; pixel-kawaii accents; time-of-day animated background `[confirmed direction]`; not at expense of contrast; no cultural/historical motifs added carelessly; product-owner review.
- [ ] Minimalist: clean low-stimulation; readable; accessible; distinct but shared product.
- [ ] Reusable design-token/theme system; not hardcoded separate app; no hardcoded styles blocking switching.
- [ ] **Verify:** fresh user default; switch; persist; both themes; content readability; keyboard focus; contrast; reduced motion; effects off; asset failure; empty + error + loading.

### AC-THEME-02 — Time-of-day background `[P0 for Pixel-kawaii per kit; details pending]`
- [ ] Background reflects time of day `[PROPOSED schedule + local time-zone]`; layered assets if used; sources + licenses + attribution + modifications + dimensions + frames recorded in `ASSETS.md`; aligned mobile + desktop; responsive; effects toggle; reduced motion; static/readable fallback; performance; no watermark removal; content readable when disabled; safe time fallback.
- [ ] **Verify:** each time band `[PROPOSED]`; mobile + desktop; effects off; reduced motion; slow device; asset failure; contrast; screenshot checks; battery checks.

---

## Effects + reduced motion `[P0]`

### AC-A11Y-MOTION-01
- [ ] Effects can be disabled (explicit requirement); reduced-motion supported (explicit requirement); system `prefers-reduced-motion` respected; user override `[PROPOSED]` persisted; non-essential animation disabled; pet + background + transitions + celebrations + particles disabled; content readable; no motion-required info; no flashing; no heavy animation; no reliance on animation; no auto-revert.
- [ ] **Verify:** system reduced motion on/off; in-app effects on/off; keyboard; screenshots; no content lost; pet; theme background; badge; dashboard.

---

## Navigation + app shell + PWA

### AC-NAV-01 — Lotus navigation `[P0]`
- [ ] Responsive mobile-first; bottom nav / mobile pattern `[PROPOSED]`; desktop pattern `[PROPOSED]`; keyboard; current location; accessible names; no nonfunctional placeholder buttons; no Snowflake placeholder; separate Lotus + Snowflake architecture boundary `[Phase 1 reserve]`; clear relationship documented (`NAVIGATION_AND_INFORMATION_ARCHITECTURE.md`).
- [ ] **Verify:** mobile + desktop; keyboard; screen reader; empty + error + loading; navigation persistence; route protection; cross-user.

### AC-PWA-01 — Installable PWA + resilience `[P0 platform; detailed checks pending]`
- [ ] PWA manifest + icons `[Phase 1]`; installability verified where supported; responsive; mobile + desktop; app shell; routing; basic offline/error resilience `[PROPOSED scope]`; no claiming offline data sync unless verified; sensitive data not cached insecurely `[PROPOSED]`; source backed up in Git; build checks; setup instructions `[Phase 1]`.
- [ ] **Verify:** install; open installed; refresh; mobile + desktop; offline `[as scoped]`; error recovery; no sensitive leakage; build + lint + type checks `[when code exists]`.

---

## Dashboard

### AC-DASHBOARD-01 — Basic progress dashboard `[P0]`
- [ ] Shows own check-ins; habits; points; badges; pet `[as scoped]`; progress; accurate non-shaming copy; no public comparison; no sensitive exposure; no fabricated data; no clinical/financial/health claims; no streak-loss; no scarcity; no dark patterns; loading + empty + success + error; mobile + keyboard; private-by-default.
- [ ] **Verify:** fresh empty; partial; active; missed days; error; refresh + re-login; cross-user; contrast; reduced motion; effects off; responsive.

---

## Reminders `[P1 pending]`

### AC-REMINDERS-01
- [ ] If in MVP: user-controlled; opt-in; schedule; content; disable; no sensitive leakage; no guilt/shame; no dark patterns; no paid service without approval + free-tier + privacy review; platform support verified; permissions; time-zone; rate limits; no reminder for missed days punishing user; no reminders containing private content `[PROPOSED]`.
- [ ] **Verify:** off by default; enable; schedule; disable; permission denied; permission revoked; offline; no private content in payload; no other user's data.

---

## Safety + copy + boundaries `[P0]`

### AC-SAFETY-COPY-01 — No shame / guilt / streak-loss
- [ ] All copy reviewed: no shame; no guilt; no streak-loss pressure; no punishment; no fake scarcity; no manipulative engagement; no forced sharing; no hidden privacy; no "you failed"; no aggressive notifications; no diagnostic language; encouraging + calm + accurate; not sycophantic; honest progress.
- [ ] No medical / mental-health predictions; no diagnosis; no therapy claims; no emergency-service replacement; no financial advice; no clinical assessments; no wellbeing outcome claims; no real-money points; no fabricated results.
- [ ] App boundary copy visible: Lotus + Snowflake are self-development + community tools, not therapist, doctor, financial adviser or emergency service; crisis/emergency disclaimer + local support if distress features in scope `[PENDING LEGAL + LOCALIZATION]`.
- [ ] **If a user seems at real risk of harming themselves now, respond to them directly + with care + point to people who can help (crisis line / emergency help); person comes before task.** Product copy for in-app distress flows needs verified local emergency + crisis resources.

### AC-SAFETY-AGE-01 — 15+ safeguards
- [ ] Age-appropriate defaults; minor protections; privacy; no targeted advertising; no unnecessary profiling; no precise location; no sensitive personal details; community safeguards before public social; legal review `[PENDING LEGAL]`; clear minimum-age + consent policy; no assumption 15+ alone satisfies legal obligations.

### AC-A11Y-01 — Accessibility baseline
- [ ] Keyboard navigation; visible focus; semantic HTML; labels; accessible name + role + state; error + validation messages; readable contrast; text scaling; responsive; reduced motion; no color-only; no keyboard trap; no inaccessible animation; no auto-advance; screen-reader checks; mobile; accessible loading + empty + success + error + disabled; clear language; localization-ready. Target WCAG version `[PROPOSED]`.
- [ ] **Verify:** keyboard-only; screen reader `[as available]`; contrast tools; zoom; reduced motion; mobile; both themes; all MVP flows.

### AC-DATA-01 — Input validation + data integrity + ownership
- [ ] Validate client + server; safe rendering; size limits; type checks; server never trusts client IDs / ownership / points / timestamps / rewards; unique constraints; transactions; migrations `[when code exists]`; seed data separate from real user data; error handling; no silent data loss; no overwriting unrelated user work; reversible changes; verified backups `[pre-launch]`.
- [ ] **Verify:** invalid + malicious input; injection-safe; cross-user; replay; race; rollback; data persistence; migration tests `[when code exists]`; no regressions.

### AC-CHECKPOINT-01 — Documentation + verification `[P0 kit]`
- [ ] Relevant automated checks run + actual results recorded; manual user flow tested; no unrelated features broken; no placeholder; known limitations recorded; `PROJECT_STATUS.md`, `DECISIONS.md`, `CHANGELOG.md`, `ASSETS.md` updated as applicable; no claim of complete without test evidence; secrets not committed; `.env.example` placeholders only `[when code exists]`; safe Git checkpoint `[Phase 1+]`.

---

## Phase 0 criteria (this draft itself)

### AC-PHASE0-01 — Draft completeness
- [x] Feature inventory drafted.
- [x] User flows drafted.
- [x] Detailed acceptance criteria drafted + mapped to kit exit gate.
- [x] Navigation + Lotus/Snowflake relationship drafted.
- [x] Design direction + reference checklist drafted (no references invented).
- [x] Pet mood + non-guilt proposal drafted.
- [x] Username rules proposal drafted (marked pending).
- [x] Privacy/safety + 15+ requirements drafted.
- [x] Provisional stack evaluation + verified public pricing checked + verification checklist.
- [x] AI-builder evaluation drafted for current environment + checklist; no unverified claims.
- [x] Founder questions list drafted.
- [ ] Product owner has reviewed + approved; nothing here implies approval.

*Checked boxes above mean "document was drafted," not that any product acceptance criteria were tested or met.*
