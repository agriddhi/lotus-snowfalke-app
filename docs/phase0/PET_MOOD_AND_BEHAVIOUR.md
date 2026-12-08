# Pet Mood + Behaviour — Draft Proposal

**Status:** Draft for product-owner review; pending kit D-013 finalization; no invented art/names; not implemented.  
**Date:** 2026-12-08  
**Source:** kit D-007, D-013, D-014, D-012; `AGENTS.md` Phase 3; `PROJECT_STATUS.md` pending; `ASSETS.md`.

## Confirmed constraints (kit)

- **One pet at launch.** Kit MVP lists "one virtual pet"; Phase 3 says "One optional pet companion"; acceptance says interact with the one pet; product scope says pet optional for user; confirm whether user can disable module `[PROPOSED]`.
- **Gentle animation/mood changes** can reflect habits/progress; **no guilt or loss copy**; kit D-013 notes **sad animation allowed if non-shaming**; no punishment; no streak-loss; no shame; no medical inference; no sensitive data.
- Pet is part of shared customization `[later]`; initial release includes one pet; no additional pets in MVP; no public social pet sharing; no ads; no mini-games; no guilt-based mechanics; no real-world reward value.
- **Effects toggle** + **reduced-motion** + accessibility required; pet content readable/understandable when effects disabled; static fallback; no flashing; no heavy animation; no reliance on animation.
- **Assets** must be registered in `ASSETS.md`; sprite sheets require frame dimensions, rows, columns, frame count, timing, alignment, animation states + triggers, source + creator + tool + license + terms + attribution + modifications + permitted use + clean exports; no watermark removal; verify commercial + modification + redistribution; no invented existing assets.

## Local pet references discovered `[not visually inspected; no pet type or licensing confirmed]`

Existing `refrences for uiux` contains `catpetref1.jpg`, `catpetref2.jpg`, `catrefsprite1.jpg`, `frogpetref1.jpg`, `refspitedog.jpg`. Basic metadata + extracted colors are in `REFERENCE_INVENTORY.md`. Filenames *suggest* cat/frog/dog references; they don't prove actual content. `catrefsprite1.jpg` + `refspitedog.jpg` *may* contain sprite sheets, but frame grid + frame count + states + timing + alignment + animation + source + rights aren't verified. No reference is silently selected; no claim to match art; no shipping asset; product owner + image-capable review + licensing check needed. Conflicts with kit D-013 or kit confirmed scope need explicit approval; don't silently change pet type, name, style, triggers or no-guilt constraints.

## Proposed pet identity (placeholder proposals; not invented final assets)

- **Name:** pending. Do not name final pet without product-owner choice. Working label for docs only: "Companion."
- **Type/style:** pending references; pixel-kawaii-friendly small companion `[PROPOSED]`; render in Pixel-kawaii + Minimalist; no claim asset exists; no claimed generated art.
- **Personality:** kind, calm, curious, non-judgmental, encouraging without pressure; no shame; no scolding; no guilt; no fake clinginess; no pressure to care for pet to protect it (no Tamagotchi loss); no gambling/scarcity; no social pressure.
- **Interaction:** tap/click greet `[PROPOSED]`; optional petting `[PROPOSED]`; view mood; calm idle; no requirement; no points prerequisite; no sensitive content; no forced sharing; no ads; no sounds `[if any, verify + register + toggle]`.
- **Optionality:** pet can be disabled `[PROPOSED]`; core check-in/journal/habits/points/themes still work; no placeholder when disabled; data minimization.

## Proposed mood states (draft; needs product-owner + accessibility review)

**Safe non-punitive states** (names + visuals pending):

| State | Meaning | Possible triggers `[PROPOSED; verify]` | What it must NOT mean |
|---|---|---|---|
| `idle` / `calm` | Quiet baseline; no recent signal | App opened; no recent event; reduced motion; no activity | Not sad for missed days; not punishing; not implying user failed |
| `happy` | Warm acknowledgement | Check-in saved; habit completed; journal saved `[if approved]` | Not exaggerated pressure; not public display; not based on sensitive content |
| `proud` / `encouraged` | Gentle recognition | Valid point earned; valid badge; returning after break `[if approved]`; habit completion | Not shaming others; not shame for not earning; not real-world reward claim; not sensitive achievement sharing |
| `celebrate` | Brief non-essential celebration | Badge earned; user-defined habit milestone `[if approved]`; streak `[only if non-shaming + not streak-loss; verify kit no streak-loss pressure]` | Not flashing; not manipulative; not "must continue or lose"; effects toggle + reduced motion; content readable when off |
| `sleepy` | Resting | No recent activity; late/quiet time `[if approved]`; module idle | Not punishment; not implying user laziness; no shame; no message saying you haven't done enough |
| `attentive` / `listening` | Ready for interaction | User opens pet; user starts check-in `[PROPOSED]` | No surveillance; no claim monitoring private content; no pressure |
| `calm-support` `[PROPOSED]` | Supportive presence | Missed days; low mood selected `[user-entered + approved]`; rest `[PROPOSED]` | No medical inference; no diagnosis; no saying user is sad/unwell; no emergency replacement; crisis resources if distress-related `[PENDING LEGAL]` |

**Possible sad / low mood (not required):** Kit permits sad animation if non-shaming; this proposal **avoids a sad-for-missed-progress state**. If product owner wants `sad`/`low`, require explicit non-shaming copy + triggers + accessibility + review; it must not mean user failed; no repeated nagging; no loss; no punishment; no inference of mental-health condition; no medical claims. Prefer `calm`, `sleepy`, `encouraged`, `happy`, `proud`, `celebrate`.

## Proposed progress-signal mapping (needs approval + privacy review)

Allowed candidate signals (non-sensitive aggregate progress only; verify exact list):

- Daily check-in completed `[not contents]`.
- Habit completion `[not habit name unless approved + not sensitive; no health inference]`.
- Private journal created/edited `[event only; never read/sent content; verify if even event should count]`.
- Valid points earned `[reason only; no public display]`.
- Badge earned `[badge ID; no sensitive source]`.
- Returning after inactivity `[non-punitive; no shame; no repeated pressure]`.
- Time-of-day `[if pet background/mood schedule approved; no location tracking; local time-zone verified]`.
- User interaction `[ephemeral; no logging sensitive content]`.
- User-selected mood `[only if explicitly entered + approved; no diagnostic inference; no external sharing; check-in mood can influence calm expression only if privacy-approved; kit says progress signals, verify user-entered mood eligibility]`.

**Explicitly not allowed:** journal content analysis; health/medical inference; mental-health prediction; period/cycle inference; budget analysis; social/activity scraping; location; private message content; sensitive check-in details; shame triggers; missed-day punishment; streak-loss punishment; clinical scoring; ads/personalization; external AI; hidden tracking.

**Priority rules `[PROPOSED]`:** user safety + reduced motion > accuracy + clarity > calm baseline > brief celebration; no negative state overrides user need; no repeated nagging; no shame; no false impression; states accurately reflect approved signals; no invented state if no signal.

## Non-guilt copy principles

**Use:**

- "Nice — one small step." / "Thanks for checking in." / "Your note is saved privately." / "Ready when you are." / "Rest is okay." / "You can start small." / "Progress, not perfection." `[subject to product-owner tone + localization]`
- Neutral state labels + screen-reader labels; no false claims; no medical advice; no external value.

**Avoid:**

- "You failed"; "You broke your streak"; "You lost points"; "Your pet is sad because you didn't…"; "You haven't done enough"; "Catch up"; punishment; guilt; shame; fake scarcity; aggressive reminders; "You must…"; blame; pet neglect; pet death/loss; pet shrinking; public comparison; shaming missed days.

## Animation + accessibility requirements

- [ ] Static + animated versions; reduced-motion static frame per state; effects toggle; system reduced-motion; no auto-played non-essential animation when reduced motion/effects off; no flashing; no rapid loops; no heavy CPU/GPU; no battery drain; asset-load fallback; no animation-only information; screen-reader label + state; not relying on color/animation; keyboard interaction; touch target; contrast; no timing requirement; responsive; mobile + desktop; both themes; reduced-stimulation calm baseline.
- [ ] No pet animation leaks sensitive info; no sound without user control; no ads; no tracking.
- [ ] Pet can be disabled; no guilt if disabled; no shame if inactive; no nagging.

## Sprite + asset requirements `[when real assets are chosen]`

- [ ] Source / creator / tool; original vs generated vs licensed; license + terms URL; attribution; allowed use + modification + commercial + redistribution; date obtained; file path; modifications; clean export; no watermark; preserve editable source.
- [ ] Frame width/height; rows; columns; frame count; timing; animation states + triggers; alignment; no clipping/margins; intended rendering scale; background; transparency; dimensions; export format; fallback; register in `ASSETS.md`; test actual asset.

## Product-owner questions

1. Confirm pet optional vs required; name; species/type; personality; style references; Minimalist + Pixel-kawaii rendering; interaction; disable.
2. Confirm mood-state list + exact triggers + priority; remove/rename states; verify no sad-for-missed-day; verify user-entered mood eligibility; verify streaks not used or not punished.
3. Confirm pet asset source + licensing + attribution + sprite requirements + sounds `[if any]`; provide permitted references.
4. Confirm effects + reduced-motion details; static frames; no shame; crisis boundaries if any supportive copy relates to distress.
5. Confirm which progress signals are acceptable + privacy review; verify no sensitive journal/health inference; confirm no AI.
6. Confirm reminders/notifications related to pet `[P1]`; no guilt; no sensitive content; opt-in.
