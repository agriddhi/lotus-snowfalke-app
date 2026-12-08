# Provisional Stack Evaluation + Cost + Portability (Draft)

**Status:** Discovery draft; kit stack remains **Provisional**, not re-confirmed; no provider account test; no production commitment.  
**Date checked:** 2026-12-08  
**Public sources checked (current at check time; pricing + terms can change):**  
- Supabase pricing: https://supabase.com/pricing  
- Supabase self-hosting note on pricing page + docs links: https://supabase.com/docs/guides/self-hosting/docker ; CLI https://github.com/supabase/cli  
- Vercel pricing: https://vercel.com/pricing  
- Vercel Fair Use (referenced by pricing; **not fetched in this session**): https://vercel.com/docs/limits/fair-use-guidelines  
**Do not rely on cached numbers; re-verify immediately before commitment.**

## Confirmed kit direction vs verification status

- Kit **D-006:** Next.js + Tailwind CSS + Supabase (authentication, PostgreSQL, storage) + Vercel; verify current free-tier quotas, commercial terms, deployment constraints + scaling costs; provider-specific code isolated; document migration risks; data portability + self-host/migration; source-control + previews.
- Kit **D-004:** installable mobile-first PWA; native later only if justified.
- Kit **D-003:** prefer free + low-cost/self-hostable; document quotas + future costs; **no paid service** without explicit product approval + explanation of free-tier alternative, limits + likely future costs; no assumption any provider remains free.
- Kit **D-009 + safety:** sensitive private data; server/database authorization; no secrets; privacy + minor + legal review; no external AI; no tracking; no unnecessary paid services; export/deletion; backups + restore; verify data location + provider data-processing + commercial + privacy terms.
- Phase 0 does not approve architecture change; retain provisional stack unless product owner approves alternatives; **no code scaffold** in this phase.

## Requirements checklist applied

1. Product requirements: calm + kawaii + minimal themes; mobile-first responsive; accessibility + reduced motion + effects; private journal + check-ins; habits; points; badges; pet assets; PWA; no ads/AI/social MVP; localization-ready; safe media/assets `[later]`; reliable builds + tests; simple maintainable app for beginner; reversible checkpoints.
2. AI builder compatibility + source-code export: verify selected AI builder `[D-005 pending; see AI_BUILDER_EVALUATION.md]`; local/source-code export; repo integration; Git; generated lockfiles; framework support; no proprietary lock-in; inspect existing + verify; don't invent.
3. Free-tier limits + storage/bandwidth + costs: verify actual account quotas; no assumption "free forever"; no huge images; no heavy animation; no unnecessary client work; storage only needed; backups + egress + logs + functions + build minutes + image transforms + bandwidth + database + auth + paused projects + retention + commercial + scale; verify Vercel + Supabase current.
4. Data portability + self-host/migrate: PostgreSQL; SQL migrations; provider isolation; standard auth considerations; storage portability; app code portable; data export; no vendor-specific sensitive data without review; verify Supabase self-host but **self-host adds ops/security/maintenance + cost**; verify backups + restore + migration; don't silently migrate.
5. Security + access control: reputable auth; no custom password; RLS + server-side checks; least privilege; service-role keys server-only; env vars + `.env.example` placeholders; no secrets in client/Git/logs; session + account recovery; rate limits `[where supported]`; injection safety; secure uploads `[later]`; audit `[where required]`; backups; incident; no claims untested.
6. Mobile/PWA: Next.js + Tailwind responsive; PWA manifest + icons + install + service worker + offline scope `[Phase 1 verify; no offline private sync claimed]`; mobile testing; asset weights; effects + reduced motion; accessibility; no native assumption.
7. Ease of maintenance for beginner: conventional Next.js + Tailwind + Supabase + Vercel; TypeScript; migrations; clear folder structure; components; tests; docs; checkpoints; local setup; env; deployment previews; no framework soup; no major change without approval; no invented current versions; verify current docs when scaffolding.

## Option A — Provisional recommendation `[retain pending verification + product-owner approval]`

**Next.js + Tailwind CSS + Supabase + Vercel**

### Why it fits

- Next.js: React app shell; routing; server + client rendering where appropriate; API/server boundary; TypeScript-compatible; PWA `[plugin/config verify; don't invent]`; Vercel native deployment + previews; mobile responsive; good AI-builder familiarity `[not verified for selected builder]`; source in Git + local folder.
- Tailwind: utility styling; reusable design tokens + theme architecture; Pixel-kawaii + Minimalist; responsive; reduced motion; no requirement for separate app per theme; no claim current version; verify plugin setup.
- Supabase: reputable hosted auth `[verify settings]`; PostgreSQL; SQL migrations; Row Level Security; server-side checks; storage `[MVP likely unused; verify]`; user-owned records; immutable ledger + transactions + unique constraints; database portability; self-host `[ops verify]`; community; TypeScript tooling `[verify]`; account + profile; secrets server-only.
- Vercel: web + PWA hosting; automatic CI/CD + previews + rollback `[verify account]`; environment; responsive app; no claim commercial/free until verify; Hobby `[free tier checked public]`; Pro `[paid verify]`.

### Known trade-offs / risks

- Vendor + provider dependency; free-tier pauses + quotas + egress + billing; commercial terms; data residency + processing + minors + privacy; provider changes; scaling; vendor lock-in; need backups + restore + migration; secrets; auth configuration; RLS correctness; server-side reward correctness; testing; beginner ops; OneDrive + Git nested considerations `[no repo yet]`; no legal approval; no guarantee references/assets licensed; no guarantee Next.js current version; no guarantee PWA plugin; no guarantee offline; no production test.
- Vercel + Supabase both have paid scaling; no cost guarantee; verify **spend caps** + limits + alerts + Hobby restrictions + Pro budget + Supabase spend cap + project pausing + backups; no runaway costs.
- Self-host Supabase possible per public docs `[checked reference on pricing; not tested]`, but requires secure ops + maintenance + backups + upgrades + monitoring; don't present as beginner-free; verify.

### Supabase Free checked `[public pricing page, 2026-12-08; not account-specific]`

- **Price:** $0/month.
- **Unlimited API requests.**
- **MAUs:** 50,000 monthly active users included.
- **Database:** 500 MB database size per project; shared CPU; 500 MB RAM `[listed]`.
- **Egress:** 5 GB included; 5 GB cached egress included.
- **Storage:** 1 GB file storage; basic CDN; max upload 50 MB `[listed; MVP no uploads; verify if later]`.
- **Projects:** limit of 2 active projects; unlimited paused projects per page `[verify account]`; first project? `[Pro notes not relevant to Free]`.
- **Inactivity:** Free projects are paused after **1 week of inactivity**; user can pause + unpause; verify behavior + data retention + what counts as inactivity; no claim private data persists across pause without test; avoid inactivity issue in prototyping if possible.
- **Backups:** Feature comparison says automatic backups **not included** on Free; no point-in-time recovery on Free; verify; create separate recovery point for kit; no claim Free backups.
- **Support:** community support.
- **Not checked / not assumed:** exact current Next.js/Supabase versions; provider ToS + DPA + privacy + commercial use + acceptable use; legal restrictions for minors; regional availability + data location; SLA; HIPAA/FERPA etc.; account-specific quota; edge function/realtime/storage use unless needed; Free project restoration + export; soft-delete retention.
- **Pro reference `[not commitment]`:** from $25/month + per-project compute + included quotas; verify 8 GB disk + $10 compute credit + project costs + backups + limits; no numeric recommendation without real usage.

### Vercel Hobby checked `[public pricing page, 2026-12-08; not account-specific]`

- **Price:** $0/month.
- **CDN requests:** 1M / month included.
- **Fast Data Transfer:** 100 GB / month included.
- **Vercel Functions:** 1M function invocations / month included; Fluid compute; 4 hours Fluid Active CPU / month; 360 GB-hrs Fluid Provisioned Memory / month; verify current units + regional pricing + included credit details `[Hobby]`.
- **Image optimization:** 5K transformations + 300K cache reads + 100K cache writes `[listed; verify]; MVP should avoid huge images; no claim need.**
- **Deployments / builds:** automatic CI/CD; unlimited deployments listed; 10 GB deployment storage; verify build minutes + machine type + retention + account; deployment previews.
- **Scope:** Hobby intended starting place; **cannot purchase additional usage** on Hobby per pricing FAQ; Hobby limited to usage caps; verify **commercial-use restrictions** + Fair Use + acceptable use + platform policy; don't assert commercial permission. Kit doesn't yet confirm commercial launch; evaluate **Pro $20/month + usage** `[not commitment]`; verify team + commercial + spend + legal.
- **Cron / middleware / PWA:** Cron included listed `[not needed]`; middleware supported; verify PWA service worker + caching + headers + routing; no claim actual PWA tested.
- **Not checked / not assumed:** Fair Use page contents in this session; account quotas; commercial terms; regional pricing + data transfer overages on Hobby; domains; SSL + custom domain `[not needed prototype]`; team; SLA; log retention details `[not relevant until code]`; function memory + runtime + duration; image pipeline actual need; build output actual size; bandwidth actual; screenshots + monitoring actual; Vercel Drop temporary `[not needed]`.

### Suggested verification checklist `[before Phase 1 + production]`

- [ ] Confirm provisional stack with product owner; no framework/provider change without approval; verify actual source export + ownership + Git + repo permissions + license + OneDrive sync + nested repo + branch + backups.
- [ ] Create throwaway scratch project only after Phase 0 + Phase 1 approval; verify **current** Next.js + Tailwind + Supabase + PWA + Vercel docs + supported versions + TypeScript + ESLint + tests + build + CI + lockfile; no invented package names + capabilities.
- [ ] Check Supabase Free + Vercel Hobby commercial + legal + privacy + data processing + minor + acceptable use + retention + export + deletion + account + region + SLA + security; verify current account quotas + spend caps + alerts + pause + backups + restore + inactivity + migration + provider recovery; no secrets in repo; `.env.example`.
- [ ] Confirm auth method + email/SMTP + recovery + account enumeration + rate limit + session + consent + username + RLS + test two users + server-side checks + no service-role exposure; verify point ledger atomic + idempotency + unique + no replay + no negative + no client tampering; test backups + restore + rollback; test privacy + deletion + export; test PWA + mobile + accessibility + reduced motion + performance + battery + asset licensing; no untested claims.
- [ ] Verify no paid services added; if paid required, explain free-tier alternative + limits + likely future costs + reason + get explicit product-owner approval; document rejected alternatives + migration + vendor risks + data portability + self-host + costs + security + scaling.

## Alternatives comparison `[not verified; needs current docs + product-owner choice]`

| Option | Possible fit | Trade-offs / verification | Recommendation for Phase 0 |
|---|---|---|---|
| **React + Vite + Supabase + Vercel/Netlify/Cloudflare + separate PWA** | Simpler SPA; PWA; no SSR requirement in MVP | No SSR unless added; server checks still required in Supabase; PWA verify; hosting quotas; route rendering; no Next.js benefits; AI builder + legal verify | Consider if Next.js isn't needed; **don't change without approval** |
| **SvelteKit + Supabase + Vercel** | Lightweight; good DX | New framework + AI + maintenance learning curve; Tailwind + PWA verify; ecosystem; not kit provisional | Consider only as explicit stack review; **don't change silently** |
| **Vue + Nuxt + Supabase + Vercel** | Full-stack alternative | Framework change; learning + verification + AI compatibility; no advantage proven | Not recommended absent product-owner reason |
| **Astro + React islands + Supabase + Vercel** | Content-heavy + selective interactivity | App interactivity + PWA + server checks; not obvious benefit for this app; verify | Not recommended for confirmed MVP unless approved |
| **Firebase + React + Vercel/Firebase Hosting** | Hosted BaaS + auth + DB + storage | NoSQL + access-rule differences; Postgres + Supabase RLS provisional; vendor lock; Firestore transactions + ledger verify; current terms; portability; privacy; AI builder; no invented capabilities | Consider only after explicit re-evaluation; **not default** |
| **React Native + Expo + Supabase** | Native mobile | Kit defers native; PWA first; stores + app store + minors + testing + cost + review; no justification verified | Not recommended now |
| **Plain HTML + CSS + JS + Supabase + static host** | Minimal | No framework scaling + PWA + type safety + component reuse + app complexity; server checks; no Tailwind/Next.js; still need backend; no reason | Not recommended for Lotus MVP |
| **Django + PostgreSQL + templates + Supabase?** | Full-stack Python + Postgres; self-host | Supabase unnecessary if own Postgres; PWA + Tailwind + mobile; deployment + ops + AI verify; not kit | Consider self-host alternative only with approval + ops plan |
| **Laravel + PostgreSQL + Vite + Tailwind** | Full-stack PHP + Postgres | Deployment + Supabase replaced; auth + RLS replacement verify; hosting + AI; not kit | Consider only explicit alternative review |
| **Self-hosted Supabase + VPS** | Control + self-host + Postgres | Ops + security + backups + upgrades + patching + monitoring + cost + expertise; verify; not beginner | Later migration path, not MVP default |
| **Self-hosted app + Postgres + object storage** | Portability + control | More infra + security + maintenance + backups + auth + RLS + PWA + Vercel replacement; verify | Migration reserve, not MVP default |
| **CMS + no-code + Supabase** | Faster prototype | Privacy + server checks + points + export + accessibility + vendor + source + no-code limits; no invented capabilities; not kit | Not recommended unless product owner pivots + approval |

## Decision log handling

- Keep kit **D-006 Provisional**, not mark Confirmed from public pricing checks. Add **Proposed** verification notes only; no superseding without product-owner + verified replacement + approval. No provider capability invented. No current version invented. No free-tier guarantee.
- If another stack is selected, **do not silently change frameworks, major dependencies, database provider or architecture**; propose reason + trade-offs + migration + verification + get approval; mark D-006 Superseded + add new entry only after confirmed; preserve history.
- AI builder selection remains **D-005 Pending**; see `AI_BUILDER_EVALUATION.md`.
- Source + docs + checkpoint updated; no application code generated; no Git commit yet; recovery point = original kit zip + existing Desktop project + no overwriting user files; **verify original references + logo + finalproducts + other folders untouched**.
