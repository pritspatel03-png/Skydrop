# Exact design tokens (Patang + Night Watch)

These values were measured from the design files in `docs/screens/html/`. They are the only colours, sizes and radii the screens use. Put them in `packages/shared/tokens.json`; the customer app (`packages/ui-native`) and the dashboard read them from there. **Never type a hex value or a font size inside a screen file.**

## Colours: customer app (light, "Patang")

| Token | Hex | Used for |
| --- | --- | --- |
| `bg.screen` | `#FAF8F4` | Every screen background (cream) |
| `bg.card` | `#FFFFFF` | Cards, sheets, back button, secondary buttons, the "+91" pill |
| `bg.sand` | `#EFEAE1` | Inputs, search bar, chips, skeletons, disabled buttons, states frame |
| `bg.sandSoft` | `#F6F3EE` | Disabled radio card |
| `bg.map` | `#F3EFE7` | Map stand-in background |
| `line.card` | `#ECE8E1` | 1 px card border, back button border, bottom bars |
| `line.divider` | `#F1EDE6` | Dividers inside cards |
| `line.strong` | `#D9D3C8` | 1.5 px secondary button and chip border |
| `line.input` | `#E3DED4` | OTP box border, sheet handle |
| `ink` | `#0E1B2C` | Main text, dark cart bar, toast, offline banner |
| `slate` | `#4A5568` | Secondary text, disabled button text |
| `sky` | `#1E6BF0` | Pins, illustrations |
| `sky.strong` | `#1659D6` | Links, focus ring, selected radio |
| `sky.tint` | `#EAF2FF` | Info cards, selected chip/radio background, icon tiles |
| `marigold` | `#FF9F1C` | THE main button (one per screen), steppers, badge. **Text on it is always `ink`, never white** |
| `marigold.tint` | `#FFF6E8` | Soft "Add" button |
| `leaf` / `leaf.tint` | `#0B7A5A` / `#E3F5EE` | Success, generic tag, delivered |
| `amber` / `amber.tint` | `#8A5300` / `#FFF1D6` | Warnings, prescription tag, packing |
| `rose` / `rose.tint` | `#C62F3A` / `#FDECEC` | Errors, destructive buttons |
| `mode.drone` / text / tint | `#7C6CF2` / `#5B4BD6` / `#F3F1FE` | Drone: kite-diamond shape |
| `mode.bike` | `#FFC53D` (text `#8A5300`) | Bike: circle shape |
| `mode.walk` | `#12B886` | Walk: rounded square shape |
| `scrim` | `rgba(14,27,44,0.45)` | Behind bottom sheets |

**Rule for statuses and delivery modes:** always show colour + shape/icon + a word, never colour alone.

## Colours: dashboard (dark, "Night Watch")

| Token | Hex | Used for |
| --- | --- | --- |
| `d.bg` | `#0A1320` | Page |
| `d.panel` | `#111C2E` | Nav rail, panels, KPI cards, drawer |
| `d.raised` | `#18263B` | Inputs, keys, selected row, inner cards |
| `d.line` | `#24344D` | Borders |
| `d.rowLine` | `#1B2A40` | Table row lines |
| `d.text` / `d.muted` | `#E8EEF7` / `#9FB0C7` | Text |
| `d.link` | `#5B9BFF` | Links, focus, selected chip border |
| Status tags (text on fill) | In flight `#9D90FF` on `#1F1A4A` · Packing `#FFC24D` on `#2B2210` · Delivered `#3DD68C` on `#0F2A20` · On hold `#FF6B6E` on `#2A1620` · Placed `#5B9BFF` on `#13233D` · Arrived `#34D3A0` on `#0F2A24` | |
| Error | text `#FFB3B5` on `#2A1620`, border `#FF6B6E` | |
| Main button | `#FF9F1C` with `#0E1B2C` text (same as the app) | |

## Type

The fonts are **Plus Jakarta Sans** (headings) and **Inter** (everything else), loaded with `@expo-google-fonts/*` in the app and `@fontsource/*` in the dashboard. Noto Sans Gujarati / Devanagari are the fallbacks for gu/hi.

| Token | Font | Size / line height | Weight | Example |
| --- | --- | --- | --- | --- |
| `display` | Jakarta | 34 / 40 | 800 | "~8 min" ETA |
| `h1` | Jakarta | 28 / 34 | 700 | "Enter your mobile number" |
| `h1.compact` | Jakarta | 24 / 30 | 700 | Titles next to a back button ("Your cart") |
| `h2` | Jakarta | 22 / 28 | 700 | Sheet titles, empty states |
| `h3` | Jakarta | 18–20 / 24–26 | 700 | Dashboard page titles, card titles |
| `body.lg` | Inter | 17 / 24 | 400 | Subtitles, input text |
| `body` | Inter | 16 / 22 | 400 · 600 · 700 | Rows, buttons (600) |
| `body.sm` | Inter | 15 / 20–22 | 400 · 600 · 700 | Card text, prices (700) |
| `label` | Inter | 14 / 20 | 400 · 600 | Labels, alerts, links |
| `caption` | Inter | 13 / 18 | 400 · 600 | Meta lines ("4 min walk from you") |
| `micro` | Inter | 12 / 16 | 600 · 700 | Tags, badges, KPI labels |
| `tiny` | Inter | 11 / 14 | 600 · 700 | Stepper labels |
| `phone` | Inter | 20 / 24 | 600 | Phone number in the field |

Numbers that change (ETA, prices, timers, counts) use `fontVariant: ['tabular-nums']`.

## Size, radius, spacing

| Token | Value |
| --- | --- |
| Screen padding | top 16–20, sides 20, bottom 28 (above home indicator) |
| Gap between blocks | 12 (lists) · 14 (forms) · 16 (sections) |
| Card padding | 12 vertical / 14 horizontal |
| Radius | card 20 · small card/alert in sheet 16 · input/tile 14 · chip 18 (h36) or 20 (h40) · button 26 (h52) · cart bar 28 (h56) · sheet top 28 · tag 11–12 · back button 22 · dashboard panel 20 / KPI 12 |
| Heights | main button 52 · input 56 · search bar 52 · back button 44 · stepper 44 (product detail 48) · tag 22–28 · chip 36–44 · cart bar 56 · tab bar 72 · dashboard row 48 · KPI 56 · keypad key 72 |
| Tap target minimum | 48 px customer (use hitSlop where a visual is 44) · 44 px dashboard · hub app 56 (later) |
| Shadow (sheet only) | `0 -16 40 rgba(14,27,44,0.14)`; elevation 12 on Android |
| Icons | Stroke icons, 2 px, 18–22 px (lucide-react-native / lucide-react). No emoji |
