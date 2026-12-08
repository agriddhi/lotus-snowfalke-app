# Privacy, Safety + Age Requirements (Draft)

**Status:** Draft requirements for product-owner review; legal + minor-safety review required before launch; not verified compliance; not legal advice.  
**Date:** 2026-12-08  
**Source:** `AGENTS.md` §§4–5, D-009, D-011; `PROJECT_PLAN.md`; kit scope.

## Boundaries (kit)

- Lotus + Snowflake: self-development + community tool; **not a therapist, doctor, financial adviser or emergency service**; no medical or mental-health predictions; no diagnosis; no therapy claims; no clinical assessments; no real-money rewards; no advertising/profiling; no targeted ads; no external AI processing of private content; no analytics/tracking without explicit product approval + clear privacy explanation; no secrets.
- **Crisis safeguard:** If someone seems to be at real risk of harming themselves now, they come before the task; respond directly + with care; point to people who can help, e.g. crisis line / emergency help. Product crisis copy for any distress-related features needs **localized emergency + crisis resources + escalation** + legal review; don't invent contacts.

## Audience + age safeguards

**Confirmed direction (kit):** intended audience **ages 15+**, subject to legal + platform-policy review before launch; because **15–17 may be minors**, design age-appropriate defaults, privacy protections, community safeguards, reporting + moderation from start; avoid targeted advertising + unnecessary profiling; no precise location or sensitive personal details; appropriate legal review for age eligibility, parental/guardian requirements, privacy notices, data handling, community features, applicable local laws; selecting "15+" alone isn't assumed sufficient.

**MVP/Lotus-only currently:** No public Snowflake in MVP; still apply minor-safe privacy + safety defaults. Social features in Snowflake Phase 4 require appropriate safety/legal review + age-appropriate defaults + minor-safeguards + clear minimum-age + consent policy + reporting + blocking + moderation + rate limits + anti-spam + community guidelines + escalation **before public social**.

### Proposed onboarding checks (not legal conclusions)

- [ ] Truthful minimum-age check for 15+ `[exact mechanism pending legal]`; don't collect date of birth unless required; no unnecessary sensitive data; no precise location; no ads/profiling; clear privacy notice; no hidden consent; no pressure; safe handling if under-age `[if verification required]`.
- [ ] Guardian/parental consent for 15–17 where legally required `[PENDING LEGAL]`; verify jurisdiction; not assume self-consent; verify guardian can request deletion/export; verify data-processing terms; verify community guidelines for minors.
- [ ] Age-appropriate defaults; safe language; private journals/check-ins; no shaming; no social sharing in Lotus MVP; no adult content; no sensitive topic pressure; menstrual/cycle tracking only separately approved + heightened privacy + opt-in + deletion/export `[deferred]`; no inferring pregnancy, fertility, diagnosis, medical conditions; no menstrual-only assumption.
- [ ] Account + identity safety; username policy incl. PII `[PROPOSED]`; reserved + inappropriate names `[PROPOSED]`; no impersonation; no real names required; verify profile fields; no secrets.

## Privacy principles (kit + draft requirements)

### Private by default

- Journals, check-ins, health-related logs, budgets, personal reflections, period data, private messages, distress-related posts/content, sensitive user-entered data: **private by default**; never public; not shared with Snowflake; no auto-publishing; no hidden sharing; no public profiles in Lotus MVP; users choose what to share, with whom, can revoke `[Snowflake/later]`; separate explicit visibility `[Snowflake]`.
- Sensitive tracking opt-in; disable modules; no advanced trackers in MVP; no medical/mental-health predictions; no diagnosis; no fertility/pregnancy inference; no shame; no clinical claims.

### Data minimization + accuracy + retention

- Collect minimum data; purpose limitation; only user-entered information unless separately reviewed integration approved; no invented data; don't expose sensitive values in logs, URLs, analytics, error reports, public profile APIs, screenshots, prompts, client-side bundles, Git; no secrets; environment variables + safe `.env.example` placeholders `[Phase 1]`; no service-role keys in client; no `.env`, private keys, user data, database dumps committed.
- Clear explanation what data is stored + why; retention + backup policy `[PENDING]`; correction; export + deletion `[P1 pre-launch]`; account + record deletion verified; reversal of points via immutable corrections per approved rules; no silent data loss; no unrelated data overwritten; safe recovery; no destructive changes without explicit approval + recovery plan.

### Access control + system security (kit foundational)

- Reputable authentication provider; no custom password storage; account recovery; anti-enumeration; brute-force + spam + abuse protection `[where supported]`; rate limits; safe session; logout clears sensitive local state `[PROPOSED]`.
- **Server/database authorization, not UI hiding.** Every protected read/write checks auth + ownership + role; users only access own private records unless explicitly shared; verify user B can't access user A; no trusting client IDs / ownership / points / timestamps / rewards; unique constraints; atomic transactions; no replay; no duplicate rewards; no negative balance; no self-transfer; no race; no privilege escalation.
- Admin + moderator permissions role-based + verified server-side `[if any]`; invite codes unguessable + revocable + rate-limited + scoped `[Snowflake]`; least privilege; no secrets shared; security test cases; logs privacy-conscious + no sensitive values; audit `[where required]`; secure rendering; input validation client + server; output encoding; injection safety; upload validation + limits `[Snowflake]`; rate limits; secure deployment; backups + restore test `[pre-launch]`; incident + escalation `[pre-launch]`.
- No AI processing of private journals/health records; no training/personalization of external AI; no analytics/advertising; no hidden tracking; no new paid services without explicit approval + free-tier + privacy explanation; provider-specific code isolated; migration risks documented; no vendor lock-in silently.

## Social safety `[Snowflake Phase 4+; requirements not built in MVP]`

Before public social:

- Report content / user / group; block; mute; remove/restrict abusive content; group owner + moderator; rate limits; anti-spam; community guidelines; escalation; age-appropriate safeguards; clear minimum-age + consent; harassment + safety policy; moderation/admin tools; audit; no forced sharing; no hidden sharing; privacy visibility; sensitive data not exposed; no public leaderboards based on sensitive or health-related behaviour; no ads/profiling minors; no precise location; safe media handling; photo validation + storage limits; no unlicensed assets; no impersonation; no scams; no self-harm encouragement; no hate; no harassment; no illegal content; minor safeguards; legal review `[PENDING]`.
- Lotus private data is not social content; no accidental bridge; shared points/badges/customization must not reveal sensitive source.

## Health + wellbeing safeguards

- Neutral, non-diagnostic language; no shame; no guilt; no streak-loss; no punitive pet; no wellbeing scoring presented as clinical; no inferred conditions; no recommendations presented as medical/financial/therapy; no emergency replacement; user can disable sensitive modules; no sensitive reminders; no forced reflection; no data sale; no ads; no external AI; no hidden insights; clear boundaries; localized crisis + emergency info `[if distress-related features in scope; PENDING LEGAL]`.
- Sensitive trackers (menstrual, cycle, period, sleep, hydration, movement, budget, etc.) only separately approved; opt-in; private; minimum data; clear deletion/export; no medical inference; no advanced trackers in initial MVP.

## Points + transaction safeguards

- Points are internal, non-cash; not real money; not purchasable; not withdrawable; not convertible; no claims of real-world value; server-authoritative; no client editing; immutable ledger; atomic; duplicate + replay prevention; no negative; no self-transfer; transfers disabled; if ever enabled, transfer limits + eligibility + expiry + reversals + fraud + audit + legal + product-owner approval; reward rules transparent; no sensitive activity in rewards; no manipulative dark patterns; no shame; no scarcity; no public leaderboard; no punitive point loss for missed days; no invented reward schedule.

## Gentle product + copy safeguards

- No shame; no guilt; no streak-loss pressure; no punishment; no fake scarcity; no dark patterns; no deceptive notifications; no forced sharing; no hidden privacy; no manipulative engagement loops; no pressure; no aggressive reminders; no exploitation; no flattery-as-manipulation; no addictive mechanics; no harmful recommendations; no exclusionary content; no shame for rest / missed days / slower progress; no diagnostic language; no clinical outcome claims.
- Honest + accurate; no invented test results; no placeholder functionality; no mock data as persistent production; no unlicensed assets; no cultural/historical motifs added carelessly; accessible + readable; user-controlled notifications + modules + data; clear terms + privacy; kind tone; localization.

## Required accessibility + privacy checks across flows

- [ ] Keyboard; focus; screen reader; contrast; responsive; reduced motion; effects toggle; no animation-only info; no shaming error copy; clear consent; private indicators; sensitive-content screenshots avoided; no private values in URLs/logs; no secrets in screenshots; no client secrets; safe error messages; loading + empty + success + error; session expiry; offline `[if supported]`; data ownership; export/deletion `[as scoped]`.
- [ ] No sensitive screenshots in prompts or Git per kit; asset + content licensing; safe test accounts + synthetic test data separate from real user data; no real private user data in tests/seeds/logs; verify no regressions.

## Open questions `[PENDING LEGAL + PRODUCT OWNER]`

1. Confirm target jurisdictions + applicable privacy + minor + commercial + accessibility laws; verify localization; legal + platform-policy review; crisis resources if needed.
2. Confirm minimum-age verification + guardian/consent + age-appropriate policy + privacy notice + terms + community guidelines; no legal conclusions in this draft.
3. Confirm data categories + retention + backups + subprocessors + data location + export + deletion + incident response; verify Supabase/Vercel data-processing terms + privacy; verify provider compliance features; no HIPAA/FERPA/etc. assumption.
4. Confirm authentication method + account recovery + username policy + admin access + abuse reporting; verify no custom passwords.
5. Confirm whether any health/distress/sensitive features will ever be enabled; if so, separate privacy review + heightened safeguards + crisis resources + opt-in + disable + deletion; none in MVP.
6. Confirm reminders + notifications + pet progress signals privacy; no sensitive content; opt-in.
7. Confirm no ads/analytics/AI/external integrations; no data used to train/personalize external services; no social sharing until Phase 4 + reviews.
