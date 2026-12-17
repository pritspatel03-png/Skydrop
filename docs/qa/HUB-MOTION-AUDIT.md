# Hub app motion audit

Date: 2026-12-16. Branch: `feature/SKY-S3-FE-screens`.

## Step 1 — why motions looked dead

| Check | Result | Action |
|---|---|---|
| **Reanimated installed** | `react-native-reanimated` 4.7.1 in hub app. OK. | none |
| **Babel plugin** | `babel.config.js` lists `react-native-worklets/plugin` (Reanimated 4 moved the plugin into `react-native-worklets`; the old `react-native-reanimated/plugin` is wrong for v4). It is the last plugin. **Setup is correct** — animations were *not* silently dead. | none |
| **Metro cache** | Clear once after these changes: `npx expo start -c`. | do on next start |
| **Reduce motion** | Shared helpers honor it: `useMotion()` (ui-native) and `useReduceMotion()` (hub `components/hub/motion.ts`) both read the OS flag; every shared primitive skips to final state when reduced. Haptics stay on. | none |
| **Haptics** | **ROOT CAUSE of "nothing feels alive".** `expo-haptics` was **not installed**; `packages/ui-native/src/motion/haptics.ts` was a no-op stub, so every `haptics.light/success/error` did nothing. | **Fixed:** installed `expo-haptics` (~58.0.8, works in Expo Go), wired all four haptics to real calls. |
| **Hooks used** | Before: only `components/hub/{orders,overlays,primitives,weigh}.tsx` had motion. Every new phone screen (board tab bar, inventory, restock, prescriptions, login) and `HubButton` had **no** press/entrance motion. | Built the set below. |
| **Web vs native** | Reanimated layout/worklet motions must be verified on Android/iOS, not Expo web. Not verified on a device in this session. | see "Not done" |

## Step 2 — motions built this session (shared helpers, reduce-motion safe)

| Id | Moment | File |
|---|---|---|
| M3 (basic) | Every hub button scales 0.96 + light haptic on press | `components/hub/primitives.tsx` → `HubButton` now wraps `PressScale` |
| — | Real haptics everywhere (light/success/error/heavy) | `packages/ui-native/src/motion/haptics.ts` |
| S3-M4 | Pick-row tick **pops** (0.6→1 spring) + light haptic; last tick already wakes the Packed button | `components/hub/orders.tsx` → `PickRow` |
| HM-M1 | Active tab **pill pops** in + light haptic on tab press | `components/hub/HubTabBar.tsx` |
| S4-M2 | Stock selection action-bar **slides up** from the bottom | `app/inventory.tsx` |
| S4-M4 | Restock "✓ sent" banner **slides down**; success haptic on send | `app/restock.tsx` |
| S5-M7 | Low-confidence Rx line **pulses amber ×2**; success haptic on Approve | `app/prescriptions/[id].tsx` |

Already present before this session (verified in code): S3-M1 NEW-card border pulse + counter, S3-M5 weight-shake, S3-M6 scan line (`components/hub/{orders,weigh,overlays}.tsx`).

## Not done / cannot run here

- **No device/emulator recordings, no Maestro flows, no jest reduced-motion tests** (Step 3 Motion Lab + Step 4 proofs). This machine has no booted emulator; `adb`/`xcrun` recording and Maestro were not run. These remain open.
- **Registry gap:** `docs/motion/registry.json` only contains rows **S3-M1…S3-M11**. S4-M2, S4-M4, S5-M7 and HM-M1 have **no rows**, so their status is tracked here, not there. Only `S3-M4` was flipped to `done` in the registry. Adding S4/S5/HM rows is a separate docs task.
- Full parity for S3-M2 (cross-column move), S3-M3 (cancel collapse), S3-M7/M8 (load success/error polish), S4-M1/M3 (low-stock toast, edit flash) not built — the highest-felt subset was prioritized.
- Sound (S3-M1 ding) still a no-op: needs `expo-av`/`expo-audio` (deprecated/changed in SDK 58) — left alone.
