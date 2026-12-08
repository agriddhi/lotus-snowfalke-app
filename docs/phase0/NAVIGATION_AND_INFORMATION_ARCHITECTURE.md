# Navigation + Information Architecture (Draft Proposal)

**Status:** Draft for product-owner review; not approved, not implemented.  
**Date:** 2026-12-08  
**Source:** kit D-001, D-004, D-007, D-012; `AGENTS.md` Phase 0/1; `PROJECT_PLAN.md`.  
**Confirmed from kit:** installable mobile-first PWA; distinct Lotus + Snowflake visual identities + interaction styles; shared systems; Lotus MVP first; Snowflake only after Lotus gate + approval; no placeholder buttons.

## Product principle (kit)

**Lotus is where people work on themselves. Snowflake is where they connect and express themselves.**  
Shared ecosystem; distinct experiences. Lotus = calm, readable, low-stimulation; Snowflake = more expressive/playful (later).

---

## Recommended top-level structure (proposed)

```
/                     → redirect /lotus (or landing? pending; app installed opens /lotus proposed)
/auth/login
/auth/signup
/auth/recover           [P1 pending]
/lotus                 → Lotus home / dashboard
/lotus/check-in
/lotus/journal
/lotus/journal/new
/lotus/journal/[id]    → view/edit (edit mode pending)
/lotus/habits
/lotus/progress        → or home-embedded progress (pending)
/lotus/pet             → or home-embedded pet (pending)
/lotus/settings
  /lotus/settings/theme
  /lotus/settings/privacy
  /lotus/settings/reminders   [P1]
  /lotus/settings/account
  /lotus/settings/modules     [proposed]
/snowflake             → RESERVED architecture boundary only; NO user-facing UI in Lotus MVP;
                         no placeholder button; gated until Phase 4 + approvals
```

Route names are proposals, not commitments. Kit Phase 1 requires separate Lotus + Snowflake entry points + reserved clean architecture boundary, but says **do not build Snowflake**; reconcile `/snowflake` reservation with "no placeholder buttons" (no link until real).

## Lotus MVP navigation (proposed)

**Mobile (small screens):** bottom navigation is the leading proposal (mobile-first; thumb-reachable; short labels + icons + accessible names). Keep tab count small.

**Option A (recommended for review): 4 bottom tabs**

1. **Home** — `/lotus` dashboard; today's check-in shortcut; habit summary; points; badge; pet peek; progress; calm empty state.
2. **Check-in** — `/lotus/check-in`.
3. **Journal** — `/lotus/journal`.
4. **Habits** — `/lotus/habits`.

- **Pet:** accessed from Home + optional `/lotus/pet`; not a fifth tab in Option A; pet interaction must remain discoverable + keyboard accessible; if pet module disabled, Home degrades gracefully.
- **Progress:** embedded in Home; `/lotus/progress` only if product owner wants a separate view; points + badges + rules reachable from Home/progress.
- **Settings + theme + effects:** top-bar / header menu or Home quick controls; not a permanent tab unless testing shows need; theme + effects + reduced-motion discoverable; account/privacy in Settings.

**Option B: 5 tabs** — Home / Check-in / Journal / Habits / Pet; Progress on Home; Settings in header. Choose after references + user testing.

**Desktop:** persistent left sidebar or top nav; same destinations; responsive content; no mobile-only traps; keyboard + focus order; content width readable. No reliance on hover. Bottom tabs may transform to side nav on larger screens.

**Headers per screen:** page title; back navigation; save/cancel where relevant; clear private indicator `[PROPOSED]`; no clutter; no animation-required info; no ads; no public sharing controls in Lotus MVP; no placeholder.

## Pet placement (proposed)

- Pet shouldn't crowd check-in/journal forms; place on Home as calm companion; separate `/lotus/pet` for interaction + mood + settings `[PROPOSED]`; pet animation obeys effects + reduced-motion; optional module; no guilt copy; no social sharing.

## Theme + effects placement (proposed)

- Theme picker in Settings + quick toggle `[PROPOSED]`; show current Pixel-kawaii vs Minimalist; effects toggle always findable; reduced-motion explanation; preference persisted; no dark pattern; effects off must not reduce information; reduced motion honored.
- Pixel-kawaii time-of-day background in app shell `[Pixel-kawaii only]`; disabled in Minimalist; disabled when effects off; static fallback; content readability.

## Lotus ↔ Snowflake relationship (draft)

### Separate but shared

| Lotus (personal) | Snowflake (social/creative; later) | Shared systems (where appropriate) |
|---|---|---|
| Private check-ins | Public/private profiles `[P4]` | Account + username identity |
| Private journal | Posts + captions + photos `[P4]` | Profile customization |
| Habits + goals + progress | Reactions + comments `[P4]` | Points ledger + reward rules |
| Wellbeing logs (opt-in later) | Community + groups `[P4]` | Badges + achievements + challenges |
| Pet companion | Pet customization `[P5+]` | Pet + avatar customization `[P5]` |
| Pixel-kawaii + Minimalist | Expressive themes `[P5+]` | Design-token theme system |
| Private reminders | Notifications `[P4+]` | Notification preferences + in-app notifications |
| Privacy + safety | Blocking + reporting + moderation `[P4]` | Account safety + privacy settings |

### Boundaries

- **No automatic sharing.** Lotus journals, check-ins, health-related logs, budgets, personal reflections, distress content are never public by default; nothing from Lotus is shared to Snowflake unless user explicitly chooses per item + visibility + appropriate product approval; Lotus MVP has no sharing.
- **Separate visual identity + interaction style**, shared accessible components + tokens; Lotus calm; Snowflake expressive.
- **Snowflake does not gate Lotus MVP.** Lotus must work + be approved first; Snowflake features start in Phase 4 only after Lotus exit gate + product-owner approval + safety/legal review for audience incl. minors.
- **Privacy boundary:** shared points/badges/customization must not expose sensitive source activity (e.g. journal/health); reward reasons must be safe; no public leaderboards based on sensitive/health behaviour; no ads/analytics/tracking; no AI processing private content.
- **Data ownership:** shared identity doesn't mean shared content; per-feature permissions; server/database enforce; users can revoke sharing `[Snowflake]`; account export/deletion covers both `[pre-launch]`.
- **Terminology:** "Snowflake" here means product space, not security anti-pattern; no implication content is insecure.
- **Reserved namespaces** in code (e.g. `modules/snowflake`, `app/snowflake`, shared `modules/shared`) `[Phase 1 proposal]`; keep provider-specific code isolated; no Snowflake scaffolding until approved.

## Navigation copy principles

- Calm, clear, short; no shame; no streak-loss; no scarcity; no hidden privacy; no punishment; no medical/financial claims; no invented features; no placeholder; localization-ready; accessible names; empty states kindly orient; errors explain recovery; no auto-animation in nav; reduced motion.
- Missed check-ins/habits don't change nav to punitive state; pet reaction non-shaming; badges not publicly ranked; progress accurate not inflated.

## Information hierarchy per core screen (proposed)

**Home:** today status (neutral); check-in CTA; one next gentle action `[PROPOSED]`; habits today; points + badges; pet; progress; private; settings. No forced sharing; no guilt; no ads; no fake urgency.
**Check-in:** question + controls + optional notes; save; private; feedback; return. No requirement to fill everything.
**Journal:** list; new; entry; edit; delete confirmation; private; no sharing; no AI; search `[P2]`; empty + error.
**Habits:** today; schedule; complete; history; add/edit; no punitive missed state; points rules link.
**Pet:** pet; mood; interaction; effects; disable; no shame; no loss; no ads.
**Progress:** accurate points + badges + check-ins + habits; rules; empty; no public compare; no sensitive detail.
**Settings:** account; username; privacy; theme; effects; reminders `[P1]`; modules; data export/deletion `[P1]`; logout; no hidden controls; no placeholder.

## Questions for product owner

1. Confirm Option A (4 tabs + pet on Home) vs Option B (5 tabs) vs custom; desktop nav style.
2. Confirm root routing + `/lotus` vs `/` landing; installed PWA start URL.
3. Confirm Pet separate tab + route vs Home-only; pet name + module toggle.
4. Confirm Progress embedded vs separate; exact sections; no public comparison.
5. Confirm Snowflake entry reservation vs fully hidden until Phase 4; no placeholder buttons in either case.
6. Confirm which pending Lotus features (account recovery, reminders, export/deletion, check-in edit, habit corrections, journal title, tags, search) are MVP vs later; don't invent.
7. Provide visual references for nav patterns, pet placement, theme switcher, mobile + desktop, Lotus + Snowflake motifs (future); verify accessibility + licensing.
8. Confirm localization approach `[Phase 1+]`; copy tone; terminology; time-zone + day boundary.
