# AI Builder Evaluation (Draft) + Selection Checklist

**Status:** D-005 in kit remains **Pending**; no product-owner selection; no invented quotas, pricing, capabilities, licenses, or test results.  
**Date:** 2026-12-08  
**Current environment checked in session:** OpenCode harness; local files + shell + Git availability; not a claim about account-specific allowances or underlying model.  
**Source:** kit D-002, D-005, D-010, `AGENTS.md` §2 + §6 + §8 + §9; `PROJECT_PLAN.md` Phase 0/1; `STACK_EVALUATION.md`.

## What must not be claimed

- No invented API keys, credentials, environment variables, endpoints, provider capabilities, account quotas, commercial terms, version support, test results, generated art, secrets, paid access, or successful app scaffold.
- No secrets in source, prompts, screenshots, client bundles, Git, logs, notes. No private journal/health/user data in prompts. No removing watermarks. No silently changing architecture. No untested "works."
- No claim which underlying model this environment runs on or who made it; irrelevant to kit evaluation; product-owner evaluates tool/product on evidence.
- No claim Supabase + Vercel + Next.js are verified in a real scaffold; currently **public pricing + docs links checked only**; app not created; no tests run on app.
- No marking Phase 0 complete until product owner approves; Phase 1 only after Phase 0 gate; no placeholder app.

## Kit criteria from Phase 0 + AGENTS

The coding agent should recommend stack + workflow based on product requirements; **AI builder compatibility + source-code export**; **free-tier limits + storage/bandwidth + likely costs**; **data portability + self-host/migration**; **security + access-control**; **mobile/PWA**; **ease of maintenance for beginner**; repo integration + project editing + integrations + current terms; verify source-code ownership/export; avoid lock-in; reversible changes; run tests + lint + type + build; report honestly; checkpoint. Product owner final decision.

### AI builder evaluation rubric

| ID | Criterion | What to verify `[not assumed]` | Evidence required | Weight notes |
|---|---|---|---|---|
| AB-01 | Free usage | Current free allowances; token/credit/message + generation limits; reset; rate limits; hard caps + overage + paid add-ons + trial expiry; account type; commercial restrictions; team seats; model availability; no claim permanently free | Published pricing + Fair Use + terms + actual account dashboard + founder account type; current check date; re-check before commitment | Kit says prefer free tiers for prototyping, but no paid service without approval; free tier doesn't imply production safe |
| AB-02 | Code ownership + export | Who owns generated code; export entire source; download repo; no proprietary required runtime; no locked-in database/schema; no hidden injected code; license/ToS; attribution `[asset separate]`; source availability offline; format; no watermark restrictions `[assets separate]`; data export | Contract/ToS + actual export test in scratch project; inspect generated files; build exported copy independently; verify no secrets bundled; source backed up in Git | Confirmed kit Phase 1 check + D-004 note |
| AB-03 | Repository integration | Connect GitHub/GitLab/local repo; clone/push permissions; branch + commit + diff + rollback; protected main; deployment previews; conflict handling; no overwriting user work; OneDrive sync caution; nested repo; secret scanning `[if available]`; no silently rewriting shared history | Connect scratch repo; inspect diff; branch; commit; revert; restore; verify existing user files not overwritten; `.gitignore`; secrets check; permissions | No repo currently; no Git branch/commit yet |
| AB-04 | Project editing | Read/write files; inspect before editing; targeted changes; multi-file; preserve architecture + completed features; no rebuild; no unrelated rewrites; no deleting/overwriting/renaming/migrating without explicit approval + recovery; search; test + fix loops; no placeholder; safe state on interruption; context + checkpoints; no hidden changes; no scope expansion; conflicts stopped + explained | Run small verified increment in scratch; inspect diff; run tests; revert; recover; verify unrelated files; checkpoint; interrupted session test `[if supported]` | Kit AI agent behaviour rules |
| AB-05 | Framework + stack compatibility | Current Next.js + React + Tailwind + TypeScript + Supabase + PWA + Vercel; App Router `[verify current]`; server + client boundaries; auth + RLS; SQL migrations; storage `[MVP?]`; env vars + `.env.example`; lint + type + test + build; deployment; not invent packages; verify generated lockfile + versions; no provider-specific sprawl | Current official docs; scratch scaffold; verify actual build + PWA + responsive + reduced motion + Supabase auth test + RLS + two users + points atomic + Vercel preview; no invented results | Provisional stack not final |
| AB-06 | Mobile + PWA output | Responsive + mobile-first; small screens + desktop; touch + keyboard + screen reader + contrast + reduced motion + effects; installable PWA + manifest + icons + service worker + offline scope; no heavy assets; actual mobile testing; build output; safe-area; viewport; performance; no reliance on hover; no inaccessible animation | Lighthouse/axe `[if installed; not run]`; real mobile + desktop; browsers `[as feasible]`; PWA install + refresh + offline `[only if scoped + tested]`; theme checks; no claim untested | Kit Phase 1 + MVP checks |
| AB-07 | Security + privacy | No secrets in prompts/source/Git/client; env secrets; server-only keys; authorization server/database; least privilege; no custom passwords; no sensitive output in logs/URLs; no private journal/health AI processing; no analytics/ads; no invented external calls; safe rendering + input validation; no placeholder; injection safety; secret scanning; rate limits `[where supported]`; incident safe state; provider data-processing + privacy + retention + location; minor safeguards; no session leakage `[logout local caches proposed]`; no output leaking private content | Review generated code + network + logs + client bundle + repo; test cross-user; test injection + XSS + CSRF as applicable `[when implemented]`; provider review; no secrets shared in evaluation | Foundational kit requirements |
| AB-08 | Ease for beginner | Clear setup; local instructions; safe `.env.example`; no complex infra; understandable folder structure; comments + docs; modular components; debugging + errors; build fixes; generated code readable; no over-engineering; no unexplained jargon; cost clarity; support; recovery; no hidden paid service; verify OS Windows/PowerShell `[this machine]` + OneDrive paths + shell execution policy `[observed]` + Git + Node + npm; no requirement for secrets just to inspect scaffold | Founder can review diff + test user flow; scratch verification; docs; time estimate from actual test `[not invented]`; Windows + mobile test `[as feasible]` | Kit product-owner reviews/tests |
| AB-09 | Integrations | Shell + MCP + tools `[verify actual permissions]`; Supabase CLI + Vercel CLI `[check installed + version + auth + account; no secrets printed]`; GitHub; Supabase MCP `[not assume]`; Vercel deployment `[not assume]`; image tools `[not use; references can't be read by this model]`; test/build tools; no external AI processing; no unnecessary paid integrations; no data leakage; account permissions; no access beyond task | Check installed commands without reading secrets; list MCP servers `[if appropriate]`; verify Supabase/Vercel CLI + login + project + safe env; no unauthorized access; no printing tokens; no other user's work; verify no tracking; no paid add-ons | "Access is a loan"; least privilege; no other agents' work |
| AB-10 | Safety + human oversight | Visible actions + reasoning; verified checks; no hidden changes; no weakening checks; no test data tampering; no logs/asset/test deletion to fake complete; honest reports; reversible; stop + report blockers; ask essential questions; product-owner approval for broad/destructive/expensive/security-sensitive; no privacy-unsafe suggestions; no harmful output; crisis safeguard for user at real risk; no claims of complete untested; no finalizing legal/medical/financial | Review tool calls + diffs + test output; inspect failed checks; verify no skipped tests removed; checkpoint accuracy; no auto-deploy/pay/push without permission; verify no other user's work touched | Kit + policy safeguards |
| AB-11 | Cost + scaling | Current prototype + expected usage `[unknown; don't invent]`; Supabase + Vercel + AI builder costs; storage + bandwidth + DB + auth + egress + builds + functions + logs + image + backup + add-ons; free-tier caps + pause + scaling + spend caps + alerts + budget; commercial + legal; no hidden paid; likely future costs + migration; no real-money features; verify no paid service | Founder budget + actual provider dashboard + usage projections `[only if evidence]`; current pricing + terms; free alternative + limits + likely costs required if proposing paid | D-003 + kit cost policy |
| AB-12 | Checkpoint + workflow | `PROJECT_STATUS` + `DECISIONS` + `CHANGELOG` + `ASSETS`; session handoff; current phase + last verified + next single + resume + Git recovery; read kit + inspect before editing; verify actual repo over status discrepancy; small tasks; prompt format; tests actual; no mark untested; no invented results; session docs; no restart completed; no scope creep | Review checkpoint + Git status `[no repo currently]` + original zip recovery + tests + known limitations + product-owner questions; update docs at session end | Kit §9 + §10 |

## Current environment snapshot `[verified only where stated]`

### What was actually checked in session `[2026-12-08]`

- [x] Kit zip read; kit extracted to Desktop project's `Lotus_Snowflake`; original zip untouched; existing Desktop references + logo discovered; no application code found in `Lotus_Snowflake`; no Git repo found at project root or inner kit folder.
- [x] **Node.js:** `node --version` → `v26.13.0`.
- [x] **npm:** `npm.cmd --version` → `11.20.0`. On this Windows PowerShell machine, plain `npm` invocation hit `UnauthorizedAccess` because `npm.ps1` can't load under execution policy; **`npm.cmd` works**; this is a machine setup note, not a project blocker. No execution-policy change made.
- [x] **Git:** `git --version` → `git version 2.56.0.windows.1`; `git status` checked; no repo; no commit; no remote; no secrets inspected.
- [x] Public Supabase pricing + Vercel pricing pages fetched + read on 2026-12-08; findings in `STACK_EVALUATION.md`; no account login; no private data sent; no paid action.
- [x] Local reference images listed; basic dimensions + dominant colors extracted; **image contents cannot be read by this model**; no claim visual inspection; `REFERENCE_INVENTORY.md`.
- [ ] Verify actual generated app; no app scaffold; no tests; no lint; no type check; no build; no PWA test; no deployment; no Supabase + Vercel account check; no AI-builder quota check; no source-export test `[only this environment's file read/write + shell are known; verify exact permissions if needed]`.
- [ ] Verify Supabase CLI + Vercel CLI installed + authenticated + safe project selection `[no secrets printed]`.
- [ ] Verify actual selected AI builder separately if it isn't this current session; no invented findings for other tools.

### Fit of current environment `[hypothesis + verified local basics; product-owner selection pending]`

**Current environment = OpenCode**, an AI coding agent harness in this session. Based only on verified local checks + kit requirements, it appears capable of inspecting + editing local source, running shell commands + Git, reading/writing docs, running checks **if installed**, and maintaining checkpoint files. But **not verified**: account-specific usage, provider quotas, plan terms, deployment integrations, external service auth, image input, production suitability, or full app correctness. Fit can't be marked confirmed until product owner selects it + scratch verification passes.

- **Project files location:** user says **`C:\Users\Gaupad\OneDrive\Desktop\lotus n snow-flake`**; actual kit + Phase 0 docs under inner **`Lotus_Snowflake`**; references + logo in sibling folders. Accidental empty scaffolding created by assistant in working directory will be removed if verified; no user files there pre-existed. No changes to references + logo + final products except reads + metadata; original user files not overwritten.
- **Source code export:** source would be ordinary local files in project; verify backup + Git export + no secrets; no claim app export tested.
- **Repo integration:** Git executable available; no repo; create/connect only after product-owner approval + repo target + backup; no push; no rewriting shared history; no deletion of unrelated work.
- **Mobile/PWA + stack:** no inherent claimed blocker; actual verification pending `[AB-05 + AB-06]`.
- **Privacy:** no private content sent to external services in session; no claim provider privacy for future app; evaluate selected tool + Supabase + Vercel data terms + minor + legal; **image read failed**; no invented image descriptions.
- **Image capability limitation:** tell user plainly — **this model does not support image input**; can inventory file names + metadata + extracted pixel colors but cannot see references; need image-capable review or founder descriptions + key screenshots `[without sending sensitive data]`; no invented style conclusions. **User should be informed.**

## Comparison worksheet `[product-owner; nothing prefilled as verified]`

Use a separate row per candidate; verify current source + date; don't invent capabilities. Candidate names are **checklist placeholders**, not recommendations or claims.

| Candidate tool | Current checked version/pricing? | Free limits + overage | Ownership + export | Repo + diff + rollback | Editing + multi-file + tests | Stack + PWA + Supabase + Next.js | Security + privacy + secrets | Data + code portability | Mobile output test | Beginner ease + docs + support | Cost + scaling | Blockers / notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **OpenCode (current environment)** `[verified local basics; rest pending]` | Local Node + npm + Git verified; account pricing **unchecked** | **Unchecked** | Local files verified; export test pending; no claim contractual ownership | Git executable; no repo; test pending; no push | Verified doc reads/writes + shell in this session; app testing pending | Hypothesis; verify scaffold + deploy + Supabase | No secrets inspected; provider policy pending; no image input | Local + Git possible; verify | No; need test | PowerShell `npm.ps1` policy observed; `npm.cmd` works; OneDrive path; verify | **Unchecked** | No image input; no app test; no claim other model details |
| Candidate AI builder `[name pending]` |  |  |  |  |  |  |  |  |  |  |  |  |
| Candidate AI builder `[name pending]` |  |  |  |  |  |  |  |  |  |  |  |  |
| Candidate AI builder `[name pending]` |  |  |  |  |  |  |  |  |  |  |  |  |

## Recommendation `[draft; not final]`

1. **Retain current OpenCode session for Phase 0 documentation work; don't confirm D-005.** It has verified local editing + shell + Git basics, but no need to test app until Phase 0 approval.
2. **Shortlist 2–3 product-owner-preferred AI builders**; verify current official docs + terms + actual account + export + repo + editing + build + test + PWA + Supabase + Vercel + pricing + privacy + image `[if separate image-capable review available]`; test a tiny reversible scratch app only after approval; compare actual results, not marketing.
3. **Do not select based on unverified pricing**; checked Supabase + Vercel public pricing doesn't verify AI builder costs; no paid service without approval + free-tier + likely cost + reason.
4. **Keep provisional Next.js + Tailwind + Supabase + Vercel**; don't change stack merely because another tool seems easier; verify current docs + product needs + privacy + legal + portability + maintenance + costs + approval.
5. **Create Git repo + safe backup + `.env.example` + scaffold + tests only in Phase 1 after Phase 0 product-owner approval.**

## Product-owner decision record template `[fill only with evidence + approval]`

- **D-005 status:** Pending → Confirmed / Superseded `[only product owner; don't edit Confirmed silently]`.
- **Candidate + version checked:** `[name; date; source; not invent]`.
- **Why chosen:** `[requirements + evidence + trade-offs]`.
- **Free + paid cost + likely scaling + limits:** `[checked + alerts + caps + approval if paid]`.
- **Code ownership + export test result + repo test + edit test + build/test test + PWA + privacy/security test:** `[actual results only]`.
- **Data + vendor + migration + lock-in + operations + legal + minor + privacy + accessibility review:** `[verified + unresolved]`.
- **Free-tier alternative + limits + likely future costs if paid:** `[required if paid proposed + approval]`.
- **Source + checkpoint + assets + secrets + backup + rollback + repo + branch + commit:** `[actual recovery point; no secrets]`.
- **Approval:** product-owner `[name/date; not inferred]`.
