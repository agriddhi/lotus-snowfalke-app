# Design Direction + Reference Checklist (Draft)

**Status:** Draft for product-owner review; no references invented; no shipping assets selected; nothing verified against real screens. Local reference files found; contents not visually inspectable in this model.  
**Date:** 2026-12-08  
**Source:** kit D-012, D-014, §3.4, §4, Phase 0; `ASSETS.md`; `PROJECT_PLAN.md`; existing `refrences for uiux/` + `finalproducts/`.

## Confirmed direction (from kit — not re-litigated here)

- **Platform:** installable, mobile-first PWA.
- **Product identities:** Lotus calm / readable / low-stimulation; Snowflake expressive / playful (later); distinct visual identities + interaction styles; shared accessible tokens.
- **Initial release themes:** **Pixel-kawaii** (default; **dark lilac/peach** palette; **time-of-day animated background**); **Minimalist** (second free theme). Other themes (Vintage/scrapbook, Y2K, Cyberpunk, Ancient India-inspired, kawaii/pixel variants, unlockable/points-purchased themes in P5+) **not in initial release**; no careless cultural or historical motifs; product-owner review.
- **Requirements:** reusable design-token/theme system; preserve readability, contrast, keyboard focus, accessible controls; **effects toggle**; **`prefers-reduced-motion` + reduced-motion support**; no heavy animation / huge images / unnecessary client work; responsive; adequate contrast; keyboard; readable typography; no dark patterns; no placeholder; localization-ready.
- **Pet:** one gentle pet; pixel/kawaii direction likely; sprite requirements to verify; no guilt/loss; no invented licensed assets.
- **Asset register:** `ASSETS.md` for every image/sprite/sound/animation/font/icon/illustration/background/particle; source/creator/tool; license + terms; attribution; modifications; date obtained; permitted use; file path; frames/dimensions; layers; effects toggle; verify commercial use + modification + redistribution + attribution; no watermark removal to bypass restrictions; clean permitted exports only.

## Visual direction for Pixel-kawaii (draft elaboration, pending references + approval)

- **Mood:** kind, playful, cozy, calm; self-development not childish shaming; low-stimulation enough for wellbeing; "pixel-kawaii" accents rather than overwhelming sensory noise; calm readable content above decorative layers.
- **Palette baseline (kit):** dark lilac / peach; verify contrast; derive accent + surface + text + error + success + focus tokens; light/dark not automatically required; Minimalist separate; test contrast both themes; no color-only meaning; sensitive content readable; user contrast preferences `[PROPOSED]`.
- **Typography:** readable body; pixel/display fonts only for accents if licensed + legible; verify font license; adequate size; line height; scaling; no tiny pixel text for content; localization; no huge fonts shipped unnecessarily; system fallbacks.
- **Background:** time-of-day animated background; candidate boundaries pending (morning / day / dusk / night `[PROPOSED]`); layered parallax + particles `[if kit D-014 implies; verify product owner]`; slow gentle motion; content remains readable; effects toggle; reduced motion; performance; battery; mobile + desktop alignment; fallback static frame; asset dimensions + layer order + source recorded; no invented source.
- **Components:** soft pixel-kawaii buttons/cards; accessible focus ring; calm check-in controls; habit checkboxes; progress badges; pet; theme picker; reminders `[P1]`; journal editor; empty + error + loading; no auto-played non-essential animation; no flashing; no punishing animation; no ads; no scarcity.
- **Pet style:** sprite sheet candidate; frame width/height; rows/columns; frame count; timing; states; alignment; no clipping; source + license + attribution; pixel-kawaii + Minimalist rendering; reduced motion static frame; calm fallback; name pending. (Details in `PET_MOOD_AND_BEHAVIOUR.md`.)

## Minimalist direction (draft elaboration, pending references + approval)

- Clean readable; generous spacing; quiet accents; same information + actions; no expressive noise; low-stimulation; accessible; responsive; no reliance on background; no animation required; simple icons verified + registered; no invented logo; theme switching doesn't change content/layout meaning; no feature differences unless product-owner approves (Minimalist is styling, not reduced safety/privacy).

## References already discovered in existing project folders `[not visually inspected; inventory + metadata in REFERENCE_INVENTORY.md]`

Project root: `C:\Users\Gaupad\OneDrive\Desktop\lotus n snow-flake`. Reference images are in `refrences for uiux\`; candidate logo is `finalproducts\lotusapp-logo.png`. Local reference filenames + basic image dimensions + extracted dominant colors are recorded in `REFERENCE_INVENTORY.md`; **source + license + attribution + permitted modification + commercial + redistribution + watermark + clean-export status remain unknown**; no asset has been approved or registered in `ASSETS.md`; no reference has been copied; no palette change silently overrides kit confirmed dark lilac/peach. Because this model cannot read image input, don't infer style/content from pixels; need product-owner summary or image-capable review.

**Discovered candidates `[what file name suggests; verify actual content + purpose + licensing; don't infer confirmed product decisions]`:**

- **App logo:** `finalproducts/lotusapp-logo.png`; `applogoref1.jpg`; `applogoref2.jpg`.
- **Backgrounds:** `refbg1.jpg` … `refbg8.jpg`; `refhouse1.jpg`; `videorefbg1.png`; `videorefbg2.png`.
- **Pet references:** `catpetref1.jpg`; `catpetref2.jpg`; `catrefsprite1.jpg` `[possible sprite; verify grid + frames + states + timing + alignment; can't inspect]`; `frogpetref1.jpg`; `refspitedog.jpg` `[spelling as on disk; verify]`. Filenames don't prove pet type; no change to kit D-013 pet confirmed + pet type pending.
- **Progress + UI:** `progressbar1.jpg`; `progressbar2.jpg`; `borderframeref1.jpg`; no claim exact components until viewed.
- **Snowflake-specific:** no reliable local mapping found; don't invent; Snowflake deferred.
- **Lotus-specific:** no reliable local mapping found beyond logo/product name; don't invent.

## References still requested + checklist `[some local refs found; rest + verification pending]`

**General:**

- [ ] Visual references + inspiration links / screenshots; what specifically to extract (navigation, layout, palette, typography, interactions, animations, components, pet, backgrounds, icons).
- [ ] What to copy vs what to avoid; reference rights; screenshots are references only, not licensed assets; no watermark removal; no copying protected art.
- [ ] Preferred brand name (kit calls product Lotus + Snowflake; verify app display name); logo status; icons; palette adjustments; tone (calm / playful / cozy / etc.); accessibility expectations; language; RTL `[future]`.
- [ ] Target device screenshots; mobile-first breakpoints; desktop; small phones; tablets; safe areas; keyboard; reduced motion; contrast; screen-reader needs.
- [ ] Confirm which discovered files are inspiration vs permitted assets; source/creator/tool; license + terms; attribution; modifications; commercial + redistribution + modification; clean permitted export; no watermark; replace uncertain assets.

**Navigation + layout references:**

- [ ] Bottom nav vs sidebar vs top; number + order of tabs; Pet placement; Progress placement; Settings; check-in; journal; habits; pet screens; Snowflake relationship `[future]`; empty states; error states; loading; modals; onboarding; login; profile; dashboard; theme picker.

**Pixel-kawaii references:**

- [ ] Pixel art style; kawaii character; palette; line style; roundedness; shadows; texture; backgrounds; icons; pet; buttons; cards; time-of-day styles (morning/day/dusk/night); particle styles; animation style; intensity; anything that feels too noisy/shaming.
- [ ] Confirm dark lilac/peach remains accurate; adjust shades while preserving contrast; verify no cultural/historical motifs added carelessly; product-owner references.

**Minimalist references:**

- [ ] Minimalist screenshots; palette; type; spacing; icons; layout; interactions; contrast; reduced clutter; no animation requirement.

**Pet references:**

- [ ] Pet species/type; name; personality; allowed progress signals; mood states; animation clips; sprite sheet source; frames; timing; interactions; sounds `[if any]`; sleepy/calm/happy/proud/celebrate; any sad state only if non-shaming per kit; no guilt/loss; disable; sprite + audio licensing; reduced-motion static frame; pet optional.

**Background + asset references:**

- [ ] Layered backgrounds; sprite sheets; particles; icons; illustrations; generated vs licensed vs original; source; creator; license URL; attribution requirement; allowed modification + commercial use + redistribution; date obtained; file formats; editable sources; intended parallax/animation; dimensions; export paths; whether provider terms permit intended use; replace uncertain assets.

**Time-of-day + effects references:**

- [ ] Desired morning/day/dusk/night imagery; schedule; local time-zone; effects toggle label; reduced-motion label; what disappears when disabled; static fallback; performance budget `[PROPOSED]`.

**Snowflake references `[later; not to design/build in MVP unless approving Phase 0 relationship only]`:**

- [ ] Expressive visual references; posts; profiles; reactions; comments; groups; safety; moderation; theme customization; minor-safety considerations; avoid public sharing of Lotus sensitive content.

## Reference review process (proposed)

1. Collect references + licensing + notes.
2. Extract patterns only (don't copy unlicensed art); mark inspiration vs permitted asset.
3. Convert approved direction into design tokens + component inventory + sample screens for product-owner review.
4. Verify accessibility contrast + keyboard + reduced motion + mobile; test real licensed assets before shipping.
5. Register every real asset in `ASSETS.md`; preserve editable sources + attribution + modifications; verify provider terms + product use + commercial status.
6. Present before Phase 1 theme foundations + Phase 3 Pixel-kawaii/Minimalist + time-of-day work.

## Explicitly avoid

- Inventing references, assets, sprites, fonts, logos, screenshots, generated art already existing, or license claims.
- Shame/guilt/streak-loss copy; punitive pet; punitive animation; medical or diagnostic framing; real-money rewards; hidden sharing; ads; tracking; dark patterns.
- Hardcoded separate app per theme; inaccessible contrast; animation-only information; removing watermarks; unclear-license assets; cultural motifs without review; heavy animation; no effects-toggle path.
- Building Snowflake; adding placeholder buttons; marking anything complete untested.

## Phase 0 approval checklist for this section

- [ ] Product owner supplies references + says what to extract + what to avoid.
- [ ] Product owner approves Pixel-kawaii + Minimalist scope + Pixel-kawaii details + Minimalist details.
- [ ] Product owner approves pet style + pet states + optionality + name `[PET_MOOD_AND_BEHAVIOUR.md]`.
- [ ] Product owner confirms no additional initial themes + no unlicensed assets + accessibility expectations + time-of-day details.
- [ ] `ASSETS.md` will be filled only when real permitted assets are obtained; no shipping uncertain assets.
