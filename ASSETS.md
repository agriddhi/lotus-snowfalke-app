# LOTUS + SNOWFLAKE — ASSET REGISTER

Record every visual/audio asset used in the product, including generated backgrounds, sprite sheets, particles, icons, fonts, illustrations and sounds.

Do not use assets unless the applicable license and provider terms permit the intended product use, modification and distribution. Do not remove or obscure watermarks to bypass licensing or attribution requirements. Obtain a clean, permitted export or replace the asset.

| Asset ID | Asset name / description | File path | Source / creator / tool | License / terms URL or reference | Attribution required? | Modifications | Date obtained | Used in |
|---|---|---|---|---|---|---|---|---|
| A-001 | Original generated pixel-kawaii L app icon; 512×512 PNG; prototype `[visual output not independently inspected; product-owner + legal review pending]` | `public/icons/icon-512.png` | Assistant-generated original; no external source or licensed reference | No external license claimed; product-owner + legal confirmation required before shipping; no watermark | Not known; verify | Generated + saved; source SVG separate A-005; no reference art used; superseded as icon source by owner-logo derivatives (A-009) 2026-12-17 | 2026-12-08 | PWA 512 icon + app icon |
| A-002 | Original generated pixel-kawaii L app icon; 192×192 PNG `[prototype; review pending]` | `public/icons/icon-192.png` | Assistant-generated original; no external source | No external license claimed; product-owner + legal confirmation required before shipping | Not known; verify | Resized/generated from original 512 icon; no reference art used | 2026-12-08 | PWA 192 icon + app icon |
| A-003 | Original generated apple-touch icon; 180×180 PNG `[prototype; review pending]` | `public/icons/apple-touch-icon.png` | Assistant-generated original; no external source | No external license claimed; product-owner + legal confirmation required before shipping | Not known; verify | Flattened transparency + resized; no reference art used | 2026-12-08 | Apple touch icon |
| A-004 | Original generated favicon; ICO `[prototype; review pending]` | `public/favicon.ico` | Assistant-generated original; no external source | No external license claimed; product-owner + legal confirmation required before shipping | Not known; verify | Generated + resized; no reference art used | 2026-12-08 | Browser favicon `[verify Next serving]` |
| A-005 | Original generated vector app icon; SVG `[prototype; review pending]` | `public/icons/icon.svg` | Assistant-authored original SVG; no external source | No external license claimed; product-owner + legal confirmation required before shipping | Not known; verify | Source vector created; no reference art used; PNG renditions separate | 2026-12-08 | App icon + PWA vector icon `[in-app L mark is separate CSS/text, not this file]` |

| A-006 | Original layered scenery SVG pair `[prototype; product-owner + legal review pending]`: Pixel-kawaii sunset mountains/pagoda/lake + Minimalist sage hills; inline SVG, viewBox 1440×420 / 1440×320 | `src/components/time-of-day-background.tsx` (inline, no image file) | Assistant-authored original SVG code; no external source or licensed reference art copied | No external license claimed; product-owner + legal confirmation required before shipping; no watermark | Not known; verify | Created in code from the approved reference boards' layout/palette only; decorative, aria-hidden, behind content | 2026-12-14 | Time-of-day background on all AppShell pages; one variant per theme via CSS |

| A-007 | Original inline-SVG pet cat `[prototype; product-owner + legal review pending]`: white sitting cat with pink ears/cheeks, stroke currentColor; no image file | `src/components/ui.tsx` (`PetDisplay`, moved from pet-companion in M1) | Assistant-authored original SVG code; no external source or licensed reference art copied | No external license claimed; product-owner + legal confirmation required before shipping; no watermark | Not known; verify | Created in code from the approved reference boards' layout/palette only; decorative + role="img" label; Pixel-only bob animation gated by effects/reduced-motion | 2026-12-16 | Pet Companion page (`/lotus/pet`) |
| A-008 | Original inline-SVG lotus brand mark `[prototype; product-owner + legal review pending]`: pink/peach/lilac petals + sage base; no image file | `src/components/ui.tsx` (`LotusMark`) | Assistant-authored original SVG code; no external source or licensed reference art copied | No external license claimed; product-owner + legal confirmation required before shipping; no watermark | Not known; verify | Created in code for M1 design system; used in header brand + avatar fallback | 2026-12-17 | App header on all AppShell pages |

| A-009 | Product-owner-supplied app logo `[rights confirmation by product owner; legal review pending]`: pixel-art pink lotus on pond at sunrise, rounded-square artwork on white; source 1254×1254 PNG, 1.1 MB | Source: `finalproducts/lotusapp-logo.png` (outside repo); derivatives in `public/icons/` | Product owner (supplied 2026-12-17); no external source | Product-owner supplied for this app; no external license claimed; confirm ownership/terms before public/commercial release | Not known; verify | Auto-cropped to artwork bounds (1044×1044) + resized derivatives: `lotus-logo-512.png`, `icon-512.png`, `icon-192.png`, `apple-touch-icon.png`, `favicon.ico` (AI-001–A-004 icon files regenerated from this source; A-005 SVG retained as fallback) | 2026-12-17 | Header brand logo, browser/PWA/apple icons, favicon |

## Asset pipeline notes

For layered backgrounds:
- Record each layer and its intended parallax/animation role.
- Preserve editable source files where possible.
- Record dimensions, aspect ratio and export format.
- Ensure foreground/background layers align at mobile and desktop sizes.

For sprite sheets:
- Record frame width/height, rows, columns, frame count and animation timing.
- Keep frames aligned and avoid unintended margins or clipping.
- Document animation states and trigger conditions.

For particles and animated effects:
- Provide an effects toggle.
- Respect `prefers-reduced-motion`.
- Avoid excessive CPU/GPU use and battery drain.
- Ensure content remains understandable when effects are disabled.

For every asset, confirm that the license allows:
- use in an application,
- modification/derivative work,
- commercial use if the project may later be commercial,
- redistribution as part of the app.

If any of these are unclear, do not ship the asset until clarified.

## Phase 0 references — not shipping assets `[2026-12-08]`

Existing local reference images + logo were inventoried in `docs/phase0/REFERENCE_INVENTORY.md`; no reference has been copied into product assets, no shipping asset has been selected, no source/creator + license + terms + attribution + modifications + permitted use + clean-export status have been verified, and no placeholder row has been added for inspiration-only files. Basic dimensions + extracted dominant colors in that inventory are **not** licensing or visual verification. **Register real shipping assets in the table above only when permitted source + license + rights + attribution + modifications + asset pipeline requirements are known.** Candidate pet sprites + time-of-day layers + Pixel-kawaii + Minimalist + logo + PWA icons still need verification; no watermark removal; no invented asset.
