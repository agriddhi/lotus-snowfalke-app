# LOTUS + SNOWFLAKE — AI Development Agent Guide

> **Project status:** Planning / pre-development  
> **Document purpose:** Persistent instructions for AI coding agents working on this project.  
> **Product owner:** Project founder  
> **Development approach:** Prompt-driven / AI-assisted development  
> **Important:** This document is the source of truth for project intent and working rules. Update it when decisions are finalized.

---

## 1. Mission

Build **Lotus + Snowflake**, a cohesive self-development and social wellbeing application.

- **Lotus** is the quieter, personal space for reflection, healing, habits, goals, wellbeing and personal progress.
- **Snowflake** is the expressive, social and playful space for connection, creativity, sharing and community.
- Shared systems connect them: accounts, profiles, points, achievements, challenges, customization and (where appropriate) notifications.

The product should help people build a kinder, more intentional relationship with themselves and others. It must not shame users for missed days, turn wellbeing into a competition, or imply that it replaces professional medical or mental-health care.

### Product principle

**Lotus is where people work on themselves. Snowflake is where they connect and express themselves.**

The two experiences should feel related but have distinct visual identities and interaction styles.

---

## 2. How the team works

The project is built through AI-assisted, prompt-driven development.

| Role | Responsibility |
|---|---|
| Product owner | Sets priorities, approves scope and design, tests the product and makes final decisions |
| Planning assistant | Helps clarify requirements, architecture, prompts, test plans and project decisions |
| AI coding agent/builder | Inspects the codebase, implements approved tasks, runs checks and reports changes |
| Human tester | Verifies real behaviour, especially privacy, permissions, mobile usability and edge cases |

### Default workflow for every feature

1. **Resume:** Read this file and the project status/checkpoint files before doing work.
2. **Inspect:** Examine the existing repository, architecture, dependencies and current implementation. Do not assume.
3. **Clarify:** Identify missing requirements. Ask only essential questions; otherwise state safe assumptions.
4. **Plan:** Propose the smallest useful implementation and list files/systems likely to change.
5. **Approve:** Wait for approval before broad, destructive, expensive or security-sensitive changes.
6. **Implement:** Work in small, coherent increments. Reuse existing patterns and components.
7. **Verify:** Run relevant tests, linting, type checks and build checks. Test the actual user flow when possible.
8. **Report:** Summarize what changed, what was tested, what remains broken and any manual setup needed.
9. **Checkpoint:** Update `PROJECT_STATUS.md`, `DECISIONS.md` and `CHANGELOG.md` before ending the session.

Do not claim a feature is complete merely because code was generated. It is complete only when its acceptance criteria pass and the result has been tested.

### AI agent behaviour rules

- Never rebuild or replace the application just because a new prompt asks for a feature.
- Never delete, overwrite, rename or migrate existing data without explicit approval and a recovery plan.
- Never change frameworks, major dependencies, database providers or project architecture without proposing the reason and getting approval.
- Do not silently change established product decisions.
- Do not invent API keys, credentials, environment variables, endpoints, provider capabilities or successful test results.
- Do not put secrets in source code, prompts, screenshots, client-side bundles or Git.
- Prefer small, reversible changes over large rewrites.
- Keep the code understandable, modular, accessible and maintainable.
- Explain technical terms briefly when reporting to the product owner.
- If a task cannot be completed, stop safely and report the blocker rather than faking functionality.
- Do not add placeholder buttons that look functional but do nothing. Clearly label prototypes and unfinished features.
- Avoid unnecessary paid services. Before adding a paid dependency, explain the free-tier alternative, its limits and likely future costs.
- Do not introduce analytics, advertising, tracking or AI processing of private user content without explicit product approval and a clear privacy explanation.

---

## 3. Product scope

The following is the vision, not a commitment to build every feature in the first release. Features are prioritized by the roadmap in `PROJECT_PLAN.md`.

### 3.1 Lotus — personal development

**Initial Lotus MVP:** username-based signup, daily check-in, private journal, habit tracker, basic points ledger, badges, one virtual pet and two themes (Pixel-kawaii and Minimalist). Snowflake development begins only after the Lotus MVP passes its acceptance gate.

Potential modules:

- Daily check-in: mood, energy, day reflection and optional notes.
- Journaling: private entries, prompts, search, tags and optional attachments.
- Habits: recurring habits, flexible schedules, completion history and gentle progress views.
- Goals and tasks: goal breakdown, milestones, task lists and progress.
- Productivity: focus sessions and personal activity summaries.
- Wellbeing: user-entered sleep, movement, hydration or other simple logs.
- Personal rhythm/cycle tracker: optional tracking of energy, mood, sleep, motivation, creativity, rest and productivity patterns over time. This is not a literal menstrual-cycle-only feature.
- Optional menstrual/period tracker: only if deliberately enabled by the user; sensitive data, private by default, with clear deletion/export controls. Do not infer pregnancy, fertility, diagnosis or medical conditions.
- Budget tracker: basic personal income/expense records and category summaries; not banking or investment advice.
- Moodboards and personal inspiration boards.
- Affirmations, calming activities and curated content, with clear sourcing and rights checks.
- Reminders and progress summaries controlled by the user.

### 3.2 Snowflake — social and creative

Potential modules:

- Public/private user profiles and usernames.
- Posts, captions, photos and reactions.
- Comments and replies.
- Following/friends and activity feed.
- Private groups, invite codes and group roles.
- Community spaces around encouragement, learning and shared interests.
- Wish/rant corner with explicit visibility controls and reporting tools.
- Photo editing basics, introduced only after upload/sharing foundations are reliable.
- Mini-games and scoreboards, avoiding manipulative engagement loops.
- User-generated or curated avatars and profile customization.
- Optional community challenges.

### 3.3 Shared systems

- Authentication and account recovery.
- Usernames and profile identity.
- Points ledger and reward rules.
- Badges, achievements and challenges.
- Avatar, pet and theme customization.
- Notification preferences and in-app notifications.
- User settings, privacy and accessibility.
- Moderation, reporting, blocking and administrative tools.

### 3.4 Visual direction

Lotus should default to calm, readable and low-stimulation design. Snowflake can be more expressive and playful.

Potential later themes include:
- Vintage / scrapbook
- Y2K
- Cyberpunk
- Ancient India-inspired
- Additional kawaii / pixel-art variants

Initial release themes: Pixel-kawaii (default) and Minimalist (free).

Build a reusable design-token/theme system rather than hardcoding a separate application for every theme. Themes must preserve readability, contrast, keyboard focus and accessible controls. Do not use cultural or historical motifs carelessly; review visual references with the product owner.

---

## 4. Product and UX principles

### Audience and age safeguards

- Intended audience: ages **15 and older**, subject to legal and platform-policy review before launch.
- Because users aged 15–17 may be minors, design age-appropriate defaults, privacy protections, community safeguards, reporting and moderation from the start.
- Before public release, obtain appropriate legal review for age eligibility, parental/guardian requirements where applicable, privacy notices, data handling, community features and applicable local laws. Do not assume that selecting 15+ alone satisfies legal obligations.
- Avoid targeted advertising or unnecessary profiling of minors. Do not expose minors' precise location or sensitive personal details.


1. **Private by default:** Journals, health-related logs, budgets and personal reflections are never public by default.
2. **User control:** Users can choose what to share, with whom, and can revoke access.
3. **Gentle progress:** No punishment, shame, streak-loss pressure or guilt-based copy.
4. **Optionality:** Users can disable modules they do not want, especially sensitive trackers and reminders.
5. **Accessible design:** Responsive layouts, readable typography, adequate contrast, keyboard navigation and reduced-motion support.
6. **Mobile-first:** Design for small screens first, then expand gracefully to desktop.
7. **Clear boundaries:** The app is a self-development and community tool, not a therapist, doctor, financial adviser or emergency service.
8. **No dark patterns:** No deceptive notifications, forced sharing, manipulative scarcity or hidden privacy settings.
9. **Performance:** Avoid heavy animation, huge images and unnecessary client-side work.
10. **Localization-ready:** Avoid hardcoded text scattered through components; plan for future language support.

---

## 5. Security, privacy and safety requirements

These requirements are foundational and must not be postponed until public launch.

### Accounts and access

- Use a reputable authentication provider; never implement custom password storage.
- Enforce authorization on the server/database, not only by hiding UI controls.
- Users must only access their own private records unless they explicitly share them.
- Admin and moderator permissions must be role-based and verified server-side.
- Invite codes must be unguessable, revocable, rate-limited and scoped to the intended group.
- Protect against account enumeration, brute force, spam and abuse where supported by the chosen stack.

### Sensitive information

- Treat journal entries, period data, health logs, budgets, private messages and distress-related posts as sensitive.
- Collect the minimum data needed.
- Do not expose sensitive values in logs, URLs, analytics, error reports or public profile APIs.
- Explain what data is stored and why.
- Provide user-accessible export and deletion workflows before public launch.
- Do not use private entries to train or personalize external AI services unless the user has explicitly opted in after clear disclosure.
- Do not make medical or mental-health predictions from personal logs.

### Social safety

Before enabling public social features, implement:
- Report content/user/group.
- Block and mute.
- Remove or restrict abusive content.
- Group owner/moderator roles.
- Rate limits and anti-spam controls.
- Community guidelines and an escalation process.
- Age-appropriate safeguards and a clear minimum-age policy, to be decided before launch.

### Points and transactions

Points are an **internal, non-cash reward system** unless the product owner explicitly approves a different model after legal and security review.

- Points cannot be edited directly by a client.
- Every credit, debit, transfer, reversal or reward must be recorded in an immutable transaction ledger.
- Use server-side validation and atomic database transactions.
- Prevent duplicate task rewards, replay attacks, negative balances, self-transfer abuse and race conditions.
- Define transfer limits, eligibility, expiry (if any), reversals and fraud handling before enabling transfers.
- Never describe points as money or promise real-world monetary value.
- Initially, points should not be purchasable, withdrawable or convertible to cash.

### Health and wellbeing

- Track only user-entered information unless a separate, reviewed integration is approved.
- Make sensitive tracking opt-in and easy to disable.
- Use neutral, non-diagnostic language.
- Provide clear crisis/emergency disclaimers and relevant local support information if distress-related features are introduced.
- Do not present automated scores as clinical assessments.

---

## 6. Technical decision policy

**Approved platform direction:** Installable, mobile-first Progressive Web App (PWA). Native/Expo development may be reconsidered later only if product needs justify it.

**Provisional stack:** Next.js + Tailwind CSS + Supabase (authentication, PostgreSQL database and storage) + Vercel. Verify current free-tier quotas, commercial terms, deployment constraints and likely scaling costs during Phase 1 before committing production data.

Use Git-based source control and deployment previews. Keep provider-specific code isolated where practical and document migration risks.

The coding agent must first inspect the existing project and recommend a stack based on:
- Product requirements.
- AI builder compatibility and source-code export.
- Free-tier limits and likely storage/bandwidth costs.
- Data portability and ability to self-host or migrate.
- Security and access-control capabilities.
- Mobile/PWA support.
- Ease of maintenance by a beginner.

Do not assume any provider remains free forever. Keep provider-specific code isolated where practical and document migration risks.

### Asset management

- Maintain `ASSETS.md` with each image, sprite sheet, sound or animation: asset name, source/tool, creator, license/terms, attribution requirements, date obtained, permitted use, modifications and file path.
- Use only assets whose licenses and provider terms permit the intended use and modification. Do not remove or obscure watermarks to bypass licensing, attribution or provider restrictions. If an asset has a watermark, obtain a properly licensed clean export or replace it with an asset that permits use.
- Prefer original assets, properly licensed assets or generated assets whose applicable terms allow the intended product use.
- For layered backgrounds, sprite sheets and particles, preserve source files and document layer/frame dimensions and intended usage.

### Required engineering practices

- Use environment variables for secrets and provide a safe `.env.example` with placeholders only.
- Keep generated lockfiles and dependency versions consistent.
- Use TypeScript or an equivalent type-safe approach if supported by the chosen stack.
- Use database migrations for schema changes.
- Add seed/demo data that is clearly separate from real user data.
- Validate input on both client and server.
- Handle loading, empty, success and error states.
- Add automated tests for important business logic and permissions.
- Keep a clear folder structure and reusable components.
- Use Git commits or equivalent checkpoints after verified milestones.
- Never commit `.env`, private keys, service-role keys, user data or database dumps.

---

## 7. Roadmap and phase gates

Work in the following phases. Each phase has an objective and a gate. A phase is not considered complete until the gate is met and the project status is updated.

### Phase 0 — Discovery and product definition

**Goal:** Turn the idea into an agreed product specification before coding.

Tasks:
- Review user-provided visual references and inspiration.
- Define target users and the first use case.
- Decide PWA/web/native direction.
- Decide the initial AI coding environment.
- Agree on the first-release scope and what is explicitly out of scope.
- Define navigation and the relationship between Lotus and Snowflake.
- Define initial design direction and accessibility expectations.
- Evaluate stack options and cost limits.
- Create initial product requirements and decision log.

Deliverables:
- `AGENTS.md`
- `PROJECT_PLAN.md`
- `PROJECT_STATUS.md`
- `DECISIONS.md`
- Initial feature inventory and user flows.

**Exit gate:** Product owner approves the MVP scope, platform direction, design references and provisional stack.

### Phase 1 — Repository and application foundation

**Goal:** Establish a working, maintainable application shell.

Tasks:
- Create/connect repository and verify source-code ownership/export.
- Set up the chosen framework and development environment.
- Establish environment configuration and `.env.example`.
- Create responsive app shell and navigation.
- Create separate Lotus and Snowflake entry points.
- Add design tokens, typography, spacing and theme foundations.
- Add routing and reusable layout/component patterns.
- Add accessible loading, empty and error states.
- Configure basic linting, type checking and build verification.
- Create deployment preview if a free option is suitable.

Deliverables:
- Running application shell.
- Responsive navigation.
- Initial Lotus and Snowflake landing/dashboard placeholders.
- Setup instructions.

**Exit gate:** App runs reliably on desktop and mobile-sized screens; build checks pass; source is backed up in Git.

### Phase 2 — Accounts, profiles and data foundation

**Goal:** Establish identity and safe data ownership.

Tasks:
- Configure authentication and account recovery.
- Define user profile and unique username rules.
- Define database schema and migrations.
- Define server-side authorization and row-level access policies where supported.
- Create user settings and privacy defaults.
- Add account deletion/export design.
- Add safe test accounts and test data.
- Test that one user cannot access another user's private records.

Deliverables:
- Registration/login/logout flows.
- Profile and username management.
- Initial database schema and access policies.
- Security test cases.

**Exit gate:** Authentication and authorization tests pass; private data is isolated between test users.

### Phase 3 — Lotus MVP

**Goal:** Deliver the approved first release of Lotus before beginning Snowflake.

Build in small sub-milestones:
1. Username-based signup/profile flow (built on the approved authentication provider; do not create insecure custom password handling).
2. Daily check-in.
3. Private journaling.
4. Habit tracking and completion history.
5. Basic points ledger with server-side reward rules.
6. Badges for clearly defined achievements.
7. One optional virtual pet with gentle mood/animation changes based on progress signals.
8. Two themes: Pixel-kawaii default (dark lilac/peach, time-of-day background) and Minimalist.
9. Basic progress dashboard and user-controlled reminders.

The MVP must include an effects toggle and reduced-motion support for animation. Defer advanced trackers, budget tools, external integrations and AI-generated personal insights.

Deliverables:
- Working Lotus MVP.
- Data persistence.
- Private-by-default behaviour.
- Mobile-friendly screens.
- Tests for record ownership and core flows.

**Exit gate:** A test user can sign up with a username, complete a daily check-in, create/edit/delete a private journal entry, manage habits, earn valid points and badges, interact with the one pet without guilt-based mechanics, switch between both themes, and see data persist after refreshing or signing back in. Effects can be disabled and reduced-motion is respected. Only after this gate is approved may Snowflake implementation begin.

### Phase 4 — Snowflake social MVP

**Goal:** Introduce social functionality safely, after the Lotus MVP has passed its exit gate and the product owner has approved moving on.

Build in this order:
1. Public profile fields and privacy settings.
2. Text posts.
3. Photo upload with file validation and storage limits.
4. Feed and pagination.
5. Reactions and comments.
6. Follow/friend model.
7. Private groups and invite codes.
8. Report, block, mute and moderation tools.

Deliverables:
- Functional social feed.
- Profiles and basic connections.
- Private groups.
- Reporting and moderation controls.
- Storage and upload restrictions.

**Exit gate:** Users can share content according to visibility settings; unauthorized users cannot view private content; reporting/blocking works.

### Phase 5 — Shared rewards and gamification

**Goal:** Connect personal progress with playful identity and community participation.

Tasks:
- Define transparent point-earning rules.
- Build server-authoritative points ledger.
- Add badges and achievements.
- Add challenges with clear completion rules.
- Add avatar and profile customization.
- Add a simple customization catalogue.
- Add optional virtual pet companion.
- Design and test point transfers only after anti-abuse controls are ready.

Deliverables:
- Reward rules documentation.
- Transaction ledger and audit trail.
- Badges, challenges and customization.
- Fraud/abuse tests.

**Exit gate:** Points cannot be forged or duplicated; transfers are atomic and auditable if enabled; rewards do not expose sensitive activity.

### Phase 6 — Personalization and advanced Lotus modules

**Goal:** Expand the personal toolkit based on actual user value.

Potential order:
1. Human rhythm/cycle tracker.
2. Optional menstrual tracker with heightened privacy.
3. Basic budget tracker.
4. Additional wellness logs.
5. Moodboards and saved inspiration.
6. More detailed progress views.
7. Additional reminders and user-configurable summaries.

Each module must have its own requirements, data model, privacy review and acceptance tests.

**Exit gate:** Each released module has clear user controls, accurate data handling and tested access restrictions.

### Phase 7 — Creative and community expansion

**Goal:** Add expressive and entertaining experiences to Snowflake.

Potential order:
1. Theme catalogue and customization.
2. Photo editing basics.
3. Wish/rant corner with visibility controls.
4. Mini-games and personal scoreboards.
5. Community challenges and group activities.
6. Additional avatars, pets and collectibles.
7. Moodboard sharing and external integrations, subject to API permissions.

**Exit gate:** Features work on mobile, are accessible, respect content rights and include moderation/privacy controls where needed.

### Phase 8 — Hardening, beta and launch

**Goal:** Prepare for real users.

Tasks:
- Full functional regression testing.
- Security and authorization review.
- Privacy policy, terms and community guidelines.
- Account export and deletion verification.
- Backup and recovery test.
- Performance and accessibility review.
- Abuse/reporting workflow test.
- Error monitoring with privacy-conscious settings.
- Mobile browser/device testing.
- Cost and free-tier capacity review.
- Beta feedback and prioritized fixes.
- Release checklist and rollback plan.

**Exit gate:** No unresolved critical security/privacy defects; core flows pass; support, moderation, backups and rollback procedures are ready.

### Phase 9 — Ongoing maintenance

**Goal:** Maintain and improve the product responsibly.

Recurring tasks:
- Review bug reports and user feedback.
- Patch dependencies and security issues.
- Test backups and restores.
- Monitor hosting/storage limits and cost.
- Review moderation and abuse trends.
- Improve performance and accessibility.
- Update documentation and release notes.
- Plan features based on evidence rather than adding everything requested.

---

## 8. Definition of done

A feature is done only when all applicable checks pass:

- [ ] Acceptance criteria are met.
- [ ] Works at mobile and desktop breakpoints.
- [ ] Loading, empty, success and error states exist.
- [ ] Data persists correctly where required.
- [ ] Authentication and authorization are enforced server-side.
- [ ] Inputs are validated and errors are understandable.
- [ ] Sensitive data is not accidentally exposed.
- [ ] Keyboard/accessibility basics are checked.
- [ ] Relevant automated checks pass.
- [ ] Manual user flow has been tested.
- [ ] No unrelated features were broken.
- [ ] Documentation and project status are updated.
- [ ] Known limitations are recorded.

---

## 9. Prompt format for implementation tasks

Every implementation prompt should include:

1. **Context:** What the product is and which area is being changed.
2. **Current state:** What already exists; instruct the agent to inspect before editing.
3. **Objective:** One clearly bounded feature or task.
4. **User flow:** What the user does and what should happen.
5. **Design requirements:** Layout, responsive behaviour, states and visual references.
6. **Data requirements:** Fields, relationships, validation and persistence.
7. **Security requirements:** Ownership, permissions, privacy and abuse cases.
8. **Constraints:** Existing stack, dependencies, no unrelated rewrites, cost limits.
9. **Acceptance criteria:** Observable behaviours that must pass.
10. **Verification:** Tests, lint, type check, build and manual test instructions.
11. **Report format:** Files changed, decisions made, tests run, limitations and next steps.

### Reusable implementation prompt

> Read `AGENTS.md`, `PROJECT_PLAN.md`, `PROJECT_STATUS.md` and `DECISIONS.md` first. Inspect the existing codebase before making changes. Implement only the task described below. Preserve the existing architecture and completed features. Do not invent backend behaviour or use mock data as if it were persistent production data. Enforce authorization on the server/database for protected data. Do not expose secrets. Keep the implementation modular, responsive and accessible. If a requirement conflicts with existing decisions, stop and explain the conflict before changing architecture. After implementation, run relevant tests, linting, type checks and build checks. Report files changed, behaviour implemented, checks run and their actual results, known limitations, manual setup steps and suggested next task. Update the project checkpoint files.

---

## 10. Resuming work after a break

At the beginning of every new session, the AI coding agent must:

1. Read this `AGENTS.md`.
2. Read `PROJECT_STATUS.md` to identify the current phase, last completed task and next task.
3. Read `DECISIONS.md` before making architectural or product choices.
4. Read the relevant section of `PROJECT_PLAN.md`.
5. Inspect Git status and recent changes before editing.
6. Inspect the actual code for the feature being continued.
7. Summarize the current state and proposed next action.
8. Continue from the last verified checkpoint; do not restart completed work.

If the status file and code disagree, the actual repository state takes precedence for implementation. Report the discrepancy and update the status file after verification.

### End-of-session checkpoint template

Update `PROJECT_STATUS.md` with:

- Current phase:
- Current milestone:
- Last completed task:
- Work completed in this session:
- Files/components changed:
- Tests/checks run and actual results:
- Known bugs or incomplete work:
- Decisions awaiting product-owner approval:
- Next single task:
- Exact steps to resume:
- Git branch/commit or recovery point:

Never mark untested work as complete. If interrupted, leave the repository in a safe state and record the unfinished work.

---

## 11. Scope control

The vision is intentionally ambitious. Do not try to build every feature in one generation or one prompt.

For each phase:
- Keep a prioritized backlog.
- Separate MVP requirements from later ideas.
- Build the smallest end-to-end usable version.
- Avoid adding integrations until the core workflow works.
- Reassess priorities after testing.
- Do not expand scope without product-owner approval.

### Explicitly deferred until separately approved

- Native iOS/Android apps if the first release is a PWA.
- Real-money purchases, cash-outs or conversion of points.
- Banking integrations and financial transactions.
- Clinical diagnosis, therapy claims or medical predictions.
- AI analysis of private journals or health records.
- Direct Pinterest integration.
- Complex photo/video editing.
- Public leaderboards based on sensitive or health-related behaviour.
- Large-scale realtime chat before moderation, privacy and cost implications are understood.

---

## 12. Current project status

This project is currently in **Phase 0 — Discovery and product definition**.

Confirmed: installable mobile-first PWA; AI/vibe-coding approach; Lotus-first MVP; audience 15+ (subject to legal review); Pixel-kawaii dark lilac/peach default theme with time-of-day background; Minimalist as the second free theme; one gentle pet; and an asset register. Provisional stack: Next.js + Tailwind + Supabase + Vercel, with free-tier verification required in Phase 1.

The AI coding tool, visual references, detailed user flows and final technical configuration are not yet finalized.

**Do not begin a full implementation until the Phase 0 exit gate is approved.**

The next task is to collect the founder's references and constraints, compare AI coding environments, and finalize detailed MVP acceptance criteria.
