# LOTUS + SNOWFLAKE — PROJECT PLAN

This roadmap is intentionally phased. Build and verify one small milestone at a time. The detailed agent rules are in `AGENTS.md`.

## Confirmed direction

- **Platform:** Installable, mobile-first PWA. Native/Expo may be considered later if justified.
- **Provisional stack:** Next.js + Tailwind + Supabase (auth, PostgreSQL, storage) + Vercel. Verify current free-tier limits and terms in Phase 1.
- **Audience:** Ages 15+, subject to legal review and minor-safety requirements before launch.
- **MVP:** Username signup, daily check-in, journal, habits, basic points ledger, badges, one pet and two themes.
- **Theme:** Pixel-kawaii default, dark lilac/peach palette, time-of-day animated background; Minimalist as second free theme. Other themes may be unlocked with points.
- **Pet:** One pet; gentle animation/mood changes can reflect habits/progress. No guilt or loss messaging.
- **Asset management:** Layered backgrounds, sprite sheets and particles must be tracked in `ASSETS.md` with license/terms and attribution details.
- **Sequence:** Lotus MVP must work before Snowflake development begins.

## Phase 0 — Discovery and product definition
**Outcome:** An approved, realistic first-release plan.

- Collect visual references and identify design language.
- Compare AI coding tools based on free usage, code ownership/export, project editing, integrations and ease of use.
- Confirm detailed PWA behaviour and install experience.
- Define target users, first user journeys and MVP boundaries.
- Define Lotus navigation and future Snowflake relationship.
- Define privacy, safety and 15+ audience requirements.
- Define the pet's allowed progress signals and non-guilt-based behaviour.
- Document asset sources and licensing requirements.
- Create feature inventory, user stories and initial wireframes.

**Gate:** Product owner approves AI builder, detailed MVP scope, visual references, navigation and provisional technical approach.

## Phase 1 — Repository and application foundation
**Outcome:** A working, maintainable PWA shell.

1. Create/connect repository and verify source-code ownership/export.
2. Set up Next.js and Tailwind if still suitable after tool verification.
3. Configure PWA manifest, icons, installability and mobile-first layout.
4. Establish routing, layouts and reusable components.
5. Build Lotus entry point and reserve a clean architecture boundary for Snowflake (do not build Snowflake yet).
6. Add design tokens and theme architecture.
7. Implement Pixel-kawaii and Minimalist theme foundations.
8. Add time-of-day background prototype, effects toggle and reduced-motion support.
9. Set up lint/type/build checks and deployment preview.
10. Verify free-tier quotas, terms, deployment limits and storage/bandwidth costs for Supabase and Vercel.

**Gate:** PWA runs on mobile and desktop layouts, installability is verified where supported, themes render accessibly, animation can be disabled, build checks pass and source is backed up in Git.

## Phase 2 — Accounts and data foundation
**Outcome:** Secure identity and data ownership.

1. Configure Supabase authentication.
2. Implement username signup/profile flow and username uniqueness rules.
3. Define database schema and migrations.
4. Implement server-side authorization and Supabase Row Level Security policies.
5. Create user settings and privacy defaults.
6. Plan account export and deletion.
7. Test that one user cannot access another user's private records.
8. Document age-related privacy and safety requirements for the intended 15+ audience.

**Gate:** Authentication and authorization tests pass; two test accounts cannot access each other's private records; secrets are not exposed to the client.

## Phase 3 — Lotus MVP
**Outcome:** Deliver a complete, useful Lotus experience before Snowflake.

Build in small sub-milestones:
1. Daily check-in.
2. Private journaling: create, view, edit, delete.
3. Habit tracking and completion history.
4. Basic points ledger with server-side reward rules and duplicate-reward protection.
5. Badges for defined achievements.
6. One optional pet companion with gentle mood/animation changes based on progress signals.
7. Two themes: Pixel-kawaii default (dark lilac/peach, time-of-day background) and Minimalist.
8. Effects toggle and reduced-motion support.
9. Basic progress dashboard.
10. User-controlled reminders if practical within the MVP budget and platform constraints.

Defer advanced trackers, budget tools, external integrations, complex photo editing and AI-generated personal insights.

**Gate:** A test user can sign up with a username, complete a daily check-in, create/edit/delete a private journal entry, manage habits, earn valid points and badges, interact with the pet without guilt-based mechanics, switch between both themes, and see data persist after refresh/sign-in. Effects can be disabled and reduced-motion is respected. Product owner approves Lotus before Snowflake begins.

## Phase 4 — Snowflake social MVP
**Outcome:** Introduce social functionality safely, only after Lotus MVP approval.

1. Profile visibility settings.
2. Text posts.
3. Photo uploads with validation and storage limits.
4. Feed and pagination.
5. Reactions and comments.
6. Friends/following.
7. Private groups and invite codes.
8. Reporting, blocking, muting and moderation.

Because the intended audience includes 15–17-year-olds, complete an appropriate safety/legal review and implement age-appropriate defaults before enabling public social features.

**Gate:** Visibility and access rules are verified with multiple test accounts; unauthorized users cannot view private content; reporting/blocking works.

## Phase 5 — Shared rewards and gamification expansion
**Outcome:** Expand the reward system without compromising trust.

1. Refine transparent point-earning rules.
2. Add a customization catalogue/store.
3. Add additional avatars and pet customization.
4. Add community challenges.
5. Consider additional pets/collectibles.
6. Consider user-to-user point transfers only after fraud controls, limits, reversals and transaction tests are ready.

**Gate:** Clients cannot forge points; duplicate rewards are prevented; transfers (if enabled) are atomic and auditable.

## Phase 6 — Advanced Lotus tools
**Outcome:** Expand personal-development capabilities based on user value.

1. Human rhythm/cycle tracker (energy, mood, sleep, motivation, creativity, rest).
2. Optional menstrual tracker with heightened privacy.
3. Basic budget tracker.
4. Additional wellness logs.
5. Moodboards and saved inspiration.
6. More detailed personal progress views.

**Gate:** Each module has clear privacy controls, data ownership, deletion behaviour and tests.

## Phase 7 — Snowflake creative expansion
**Outcome:** More self-expression and community engagement.

1. Expand theme catalogue (unlockable themes).
2. Add photo editing basics.
3. Add wish/rant corner with explicit visibility controls.
4. Add mini-games and personal scoreboards.
5. Add group challenges and activities.
6. Expand avatars, pets and collectibles.
7. Evaluate Pinterest or other external integrations only if API access and terms permit.

**Gate:** Features are mobile-friendly, accessible and safe; social content has moderation paths.

## Phase 8 — Beta and launch readiness
**Outcome:** A reliable product suitable for a limited real-user test.

- Functional regression tests.
- Security and authorization review.
- Age suitability and legal review for the 15+ audience.
- Privacy policy, terms and community guidelines.
- Account export/deletion verification.
- Backup and restore test.
- Performance and accessibility checks.
- Abuse/reporting workflow test.
- Mobile device/browser testing.
- Hosting/storage/cost review.
- Beta feedback and fixes.
- Rollback and release plan.

**Gate:** No unresolved critical privacy/security defects; core flows, backups, moderation and age-related safeguards are ready.

## Phase 9 — Ongoing maintenance
**Outcome:** Sustainable improvement.

- Review bugs and feedback.
- Patch dependencies and security issues.
- Test backups.
- Monitor free-tier usage and costs.
- Review moderation/abuse.
- Improve accessibility and performance.
- Update release notes and project documentation.
- Prioritize evidence-backed improvements.

---

## How to work within a phase

Do not treat a phase as one giant prompt. Break it into tasks that can be implemented and tested independently.

For each task:
1. State the user problem and expected behaviour.
2. Inspect the existing code.
3. Agree on the smallest implementation.
4. Generate code with the AI agent.
5. Run checks and manually test.
6. Fix defects before starting dependent work.
7. Update `PROJECT_STATUS.md` and `CHANGELOG.md`.

## Priority labels

- **P0:** Required for the current milestone to work safely.
- **P1:** Important for a useful first release.
- **P2:** Valuable enhancement; can wait.
- **P3:** Future idea / experimental.

## Scope guardrails

Do not implement all ideas at once. Keep advanced integrations, native apps, real-money features, clinical claims, AI analysis of private journals, complex photo/video editing and large-scale chat out of the initial MVP unless explicitly approved.
