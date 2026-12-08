# Username Rules — Draft Proposal (Pending Approval)

**Status:** Kit pending decision; draft proposal only; **not confirmed**; legal + moderation + technical review pending.  
**Date:** 2026-12-08  
**Source:** kit F-001 analog in `MVP_FEATURE_INVENTORY.md`; `AGENTS.md`; `PROJECT_PLAN.md`; D-009, D-011, D-013; kit social safety for later; no invented existing rules.

## What kit confirms

- **Username-based signup/profile flow**; unique username rules to define; usernames + profile identity shared; reputable authentication provider; no insecure custom password handling; account enumeration / brute force / spam / abuse protection `[where supported]`; privacy; minor safeguards; no unnecessary PII; no public profile in Lotus MVP; Snowflake public/private profiles + usernames later; no invented provider capabilities.
- Pending kit checkpoint: **"Define username rules and age/consent onboarding requirements."**
- Kit doesn't already fix character set, length, case sensitivity, reserved names, rename policy, namespace for Snowflake, impersonation rules, username recovery, display name separation, moderation, etc. Proposals below are **not silently added product requirements**.

## Proposed baseline for product-owner review

### Namespaces `[PROPOSED]`

- **Username** = unique stable handle; verify whether separate **display name** exists. Kit says username-based signup/profile; no separate display name confirmed.
- **Case-insensitive uniqueness** to prevent impersonation/confusion; preserve user-entered casing for display `[PROPOSED]`; matching normalization verify (Unicode vs ASCII); store canonical form + display form `[if supported]`.
- **Unicode policy** unresolved. **Conservative recommendation for initial MVP:** ASCII letters + digits + `_` only; reject Unicode lookalikes + mixed-script confusion; verify product-owner + legal + accessibility + localization; kit doesn't confirm ASCII-only. If Unicode is wanted, require confusable detection + normalization (e.g. review current Unicode recommendations) rather than inventing.
- Username doesn't need to be email; don't require real name; don't collect precise location/sensitive personal data; don't put PII in username policy unless product owner explicitly accepts privacy risk; encourage pseudonymous handles; no implication anonymity if auth provider stores email; explain privacy accurately.

### Length + format `[PROPOSED]`

- Length **3–24 characters** `[PROPOSED; product-owner choose; verify DB + provider + UI + localization]`; no whitespace; no leading/trailing punctuation; allowed `[PROPOSED]` `a-z A-Z 0-9 _`; perhaps hyphen `[not in baseline]`; no consecutive separators `[PROPOSED]`; username must not be empty; no emoji; no `@`; no `.` unless verified; no slash/backslash; no control/invisible chars; no newline; no URL injection; no HTML injection; no JS injection; safe rendering anyway.
- Character count should match actual Unicode policy; byte length not accidentally applied to Unicode; DB collation + uniqueness verified.
- If length choices differ, shorter/longer handles need migration + reserved-name re-check before implementation; no destructive rename of existing user work without approval + recovery.

### Reserved + inappropriate names `[PROPOSED]`

- Block reserved system names + route/security/impersonation conflicts; verify list with product owner; no invented complete list. Candidate reserved categories: `admin`, `administrator`, `root`, `system`, `support`, `help`, `moderator`, `mod`, `staff`, `official`, `lotus`, `snowflake`, `lotus_snowflake`, `api`, `auth`, `login`, `logout`, `signup`, `settings`, `profile`, `me`, `you`, `null`, `undefined`, `deleted`, `deleted_user`, `anonymous`, `guest`, `test` `[some test names allowed in safe test env only]`, product + protected brand names `[verify]`, role names, `everyone`, `here`, `channel`, `user`, `username`, `password`, `security`, `billing`, `payment`, `legal`, `privacy`, `terms`.
- Block inappropriate / hateful / harassing / impersonating / deceptive names per community guidelines; prevent impersonation of product owner, staff, known users, officials, organizations `[verify]`; no claim to verify official status unless implemented; no celebrity list invented; verify safeguards for minors; no profanity list sourced/licensed yet; don't silently censor user work; explain rejection safely + kindly.
- **Impersonation check:** uniqueness alone doesn't prevent confusion; verified-badge `[Snowflake; not in MVP]`; reserved official namespaces `[PROPOSED]`; case + confusable checks; rename restrictions `[PROPOSED]`.

### Rename + recovery `[PROPOSED]`

- Can user rename? Verify kit doesn't confirm; recommend username change `[P1/proposed]`; revalidate; rate-limit; prevent username sniping + account enumeration + harassment + impersonation; don't release usernames for re-registration immediately `[PROPOSED cooling-off]`; no silently changing other users' references; session + profile updates; username history privacy `[PROPOSED]`; no hidden sharing.
- **Username recovery vs account authentication recovery** separate `[proposed]`; can't use rename/recovery to take over account; verified account recovery only `[P1]`; no invented provider capability; rate limits; safe notifications `[if supported]`; no enumeration.
- No admin silently renames/deletes user identity without verified role + audit + user notification `[PROPOSED]`; moderation rename `[Snowflake/later]`; reversible correction + recovery; no deletion without approval + recovery.

### Account deletion + data retention `[P1; legal pending]`

- On account deletion, username release vs permanent reservation `[PENDING legal/product]`; avoid new user taking deleted user's identity + impersonation; anonymize + retain only legally required ledger audit records per approved retention; no sensitive content retained unnecessarily; export + deletion verified; no silent shared-history rewriting; immutable points ledger corrections per approved retention; no restore overwriting new owner.
- Since no Git repo + no app yet, no usernames have been created; no existing names constrain choice; verify production namespace before implementation.

## Validation layers `[required when implemented]`

- Client validation for friendly feedback; **server validation**; **database unique constraint** (canonical username); transaction + safe concurrency; reject race conditions; no check-then-insert-only; rate limits; anti-spam; anti-enumeration; no username in logs/URLs if sensitive `[likely usernames are profile handles; verify]`; safe errors don't reveal private account data; availability check doesn't expose other user's private details; no secrets; no sensitive content in username; input length caps before expensive checks; no regex denial-of-service; timeouts; safe trim policy `[reject or trim leading/trailing whitespace; don't silently transform without notice; PROPOSED]`.
- Prevent `\r`, `\n`, control chars, invisible Unicode, homoglyphs/confusables `[if Unicode allowed]`, `..`, `.`/`..`, separators, reserved names, inappropriate names; no URL or email injection; no impersonation; no scraping; no brute-force username enumeration; rate-limit availability checks + registration + rename + recovery; verify Supabase Auth separately from profile username uniqueness `[when implemented]`.
- Seed/demo test users clearly separate from real data; synthetic test accounts; safe test accounts; test cross-user; no real private data.

## Copy + UX `[proposed]`

- Show rules before submission; live validation; specific safe errors; availability; "username available / taken" doesn't leak private profile; no shaming; no aggressive content censorship without explanation; accessible error messages; keyboard; mobile; localization; retain user input safely; no dark patterns; no forced public profile; no social pressure; minor-safe; no ads.

## Product-owner questions

1. Confirm username-only handle vs username + display name; email/password vs passwordless vs OAuth + Supabase auth; username can be changed; recovery; deletion release.
2. Confirm length; allowed chars; Unicode; case sensitivity + normalization; separators; reserved list; inappropriate/impersonation checks; profanity + moderation + legal review; confusables; namespace shared with Snowflake.
3. Confirm validation tone + localization + accessibility; error + availability + rename + recovery + deletion + retention; rate limits; anti-enumeration; privacy notice; no real-name/PII requirement.
4. Confirm test accounts + synthetic data + cross-user + concurrency + replay + injection + rendering tests `[when implemented]`.

**No username rule in this draft is Confirmed in `DECISIONS.md`.**
