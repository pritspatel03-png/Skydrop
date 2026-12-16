# SkyDrop brand

## The mark
A quadcopter seen from above. Four rotors with propellers, short arms, and a **kite-diamond body**: the same diamond we use for drones on every map. The body carries a **drop**: the medicine (and the "Drop" in SkyDrop).

Files: `assets/brand/` (SVG is the source; PNGs are exports).

| Use | File |
|---|---|
| Logo on light (cream / white) | `logo/skydrop-logo-horizontal-light.svg` |
| Logo on dark (ink / night) | `logo/skydrop-logo-horizontal-dark.svg` |
| Stacked (splash, about screen) | `logo/skydrop-logo-stacked-{light,dark}.svg` |
| Hub / Ops lockups | `logo/skydrop-logo-hub-*.svg`, `logo/skydrop-logo-ops-*.svg` |
| Mark only | `logo/skydrop-mark-{light,dark}.svg` |
| **Under 40 px** (headers, favicons, tab icons) | `logo/skydrop-mark-small-*.svg`: thicker rotors, no propellers |
| One colour (print, stamps, themed icons) | `logo/skydrop-mark-mono-{ink,white}.svg` |
| Wordmark only | `logo/skydrop-wordmark-{ink,white}.svg` (Plus Jakarta Sans 800, outlined) |

## Colours per surface
| Surface | Background | Rotors, arms, body | Drop |
|---|---|---|---|
| Customer app | ink #0E1B2C | marigold #FF9F1C | cream #FAF8F4 |
| Hub app (tablet) | marigold #FF9F1C | ink #0E1B2C | white |
| Ops dashboard | #111C2E | drone violet #7C6CF2 | marigold #FF9F1C |
| Print / light pages | cream or white | ink | marigold |

The background colour also appears as a thin cut around the body. On a different background, use the matching file or the mono version.

## Rules
- **Clear space:** at least one rotor's width on every side.
- **Minimum size:** detailed mark 40 px; below that, use the small mark (works down to 16 px).
- **Don't** rotate the mark, recolour single parts, add shadows or outlines, put the full-colour mark on photos (use mono white), or stretch the wordmark.
- **The app name** in text is "SkyDrop" (capital S and D, no space). The tablet is "SkyDrop Hub"; the dashboard is "SkyDrop Ops".

## Icon checklist
| Where | File | Notes |
|---|---|---|
| iOS / App Store | `apps/*/icon.png` 1024 | square, no transparency; iOS rounds the corners |
| Android adaptive | `apps/{customer,hub}/adaptive-icon.png` + background colour | mark sits inside the 66% safe zone |
| Android 13+ themed | `apps/{customer,hub}/monochrome-icon.png` | |
| Android notifications | `apps/{customer,hub}/notification-icon.png` 96 | white on transparent only |
| Splash | `apps/{customer,hub}/splash-icon.png` + background colour | |
| Expo web favicon | `apps/{customer,hub}/favicon.png` | |
| Dashboard | `apps/dashboard/public/*` | favicon.svg + .ico, apple-touch-icon, PWA 192/512/maskable, manifest, sidebar-logo.svg |
| Play Store | `store/play-icon-512.png`, `store/play-feature-graphic-1024x500.png` | |
| Link previews | `social/og-image-1200x630.png` | |
| Pitch deck | `pitch/title-slide-dark-1920x1080.png`, PNG logos in `logo/png/` | |

## Brand motion
See the "Brand motions" section in `docs/motion.md` (B-M1 to B-M4). `assets/brand/motion/skydrop-loader.svg` is a ready-made spinning loader.
