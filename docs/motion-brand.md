## Brand motions (add to docs/motion.md and docs/motion/registry.json)

| Id | Name | Where | What moves | Timing | Reduced motion |
|---|---|---|---|---|---|
| B-M1 | Rotor spin loader | Every full-screen or panel loading state (replaces generic spinners on all 3 surfaces) | Propellers rotate 360° per 450 ms (linear, loop); whole drone hovers ±3 px over 1.6 s (ease-in-out, loop) | loop | Static mark + "Loading…" text |
| B-M2 | Splash lift-off | Customer + hub app start (after the native splash) | Native splash (static mark, same position) → propellers spin up over 300 ms → drone lifts 24 px and scales 1→0.9 over 350 ms (ease-out-cubic) while the drop detaches and falls 16 px, fading → screen cross-fades to the first screen (200 ms) | ≤ 900 ms total; never blocks if the app is ready sooner | Cross-fade only (200 ms) |
| B-M3 | Pull-to-refresh drone | Customer orders list, hub order queue | Pull distance 0→64 px maps to rotor speed 0→1 and drone scale 0.6→1; on release propellers spin (B-M1) until data arrives, then the drone rises out (200 ms) | follows the finger | Standard platform spinner |
| B-M4 | Order delivered drop | Customer "Delivered" moment (C-screens with the delivered state) | Small mark flies in from top-right along an arc (500 ms), drop releases and lands on the drop-point pin with a 1-bounce spring (damping 14), then the confirmation card rises | ~1.1 s, once | Instant state + haptic only |

All brand motions go through `useMotion()` (customer/hub) or the web motion helpers (dashboard), appear in the Motion Lab, and honour the in-app motion override.
