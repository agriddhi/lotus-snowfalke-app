# Lotus

**Current phase:** Phase 3 Lotus MVP in progress — local slices complete (check-in, journal, habits, pet, progress), cloud sync built for check-ins/journal/habits (owner migration + live tests pending), accounts/profiles live locally; Milestone 1 design system on `complete-redesign` branch.  
**Approved scope:** responsive mobile-first Lotus shell; honest unimplemented routes; Pixel-kawaii + Minimalist; effects + reduced-motion; CSS-only time-of-day prototype; PWA basics; checks; reserved Snowflake boundary; Phase 2 username validation + private profile model + reusable profile form + ownership checks + Supabase-ready migration + PostgreSQL RLS + timestamp tests + local preference export/reset.  
**Not implemented:** points ledger/badges; pet cloud sync/accessories; Snowflake social (reserved page only); budget/period/photos/moodboards; account export/deletion + recovery UI; production deployment env (Vercel Supabase vars + redeploy pending).  
**Phase 2 detail:** `docs/phase2/PHASE2_ACCOUNTS_PROFILES.md`.

## Local setup

Requirements: Node.js `v26.13.0` used in verification; npm `11.20.0`; Git `2.56.0.windows.1`. Next.js `16.5.1`; React `19.3.1`; Tailwind CSS `4.3.3`; TypeScript `5.x`; Vitest `4.x`; ESLint `10.x`. Check current project requirements before upgrading; no claim other versions are tested.

```powershell
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:3000`; it redirects to `/lotus`. No environment variables are required. `.env.example` contains placeholders only. Do not create or commit `.env`, secrets, keys, private user data, or database dumps.

### Make the site locally live `[production server; no external provider]`

```powershell
npm.cmd run check
npm.cmd run start -- -p 3001
```

Open **`http://localhost:3001/lotus`**. Root `/` redirects to `/lotus`. **Port 3000 may already serve another app; don't stop it.** Stop only this app's port-3001 server when finished. No Supabase, external account, network service, paid service, or production deployment is required for the implemented local shell + local preferences. Supabase-only account/profile work is separate + gated.

On this Windows machine, plain PowerShell `npm` can hit an execution-policy error for `npm.ps1`; use `npm.cmd`. No system policy change is required.

## Checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

Or run `npm.cmd run check`. See actual verified results in `PROJECT_STATUS.md` + `CHANGELOG.md`. **Do not mark work complete unless checks + manual flow have actually passed.** Current Phase 1 verification does not imply feature acceptance.

## Product boundaries

Read `AGENTS.md`, `PROJECT_STATUS.md`, `DECISIONS.md`, `PROJECT_PLAN.md`, and `docs/phase0/*`. Lotus MVP comes first; Snowflake only after Lotus acceptance + product-owner approval. Keep Lotus private content private; no placeholders pretending functionality; no invented assets/results; no shame/guilt; no medical/financial claims; accessible + reduced-motion + effects; reusable tokens; no unapproved scope.

## Recovery

No Git remote is configured. A local Git repository + verified checkpoint commit may exist; inspect `git status`, `git diff`, `git log`. Original project + kit references are not license-cleared; generated app icons are original prototype assets pending product-owner/legal review; see `ASSETS.md`. Recovery point before Phase 1 = original `Lotus_Snowflake_Project_Starter_Kit_v2.zip` + existing Desktop project + Phase 0 checkpoint; verify backups before destructive changes.
