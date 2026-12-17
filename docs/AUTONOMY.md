# Drones are autonomous

SkyDrop drones fly themselves. Nobody steers them with a joystick. The AI plans the flight, and the drone's autopilot flies it. People **supervise**: one supervisor watches the whole fleet and steps in only in rare cases.

## What the drone does by itself (simulator now, PX4 autopilot later)

| Situation | Automatic behaviour |
| --- | --- |
| Order assigned | Pre-flight check (battery ≥ needed + 25% reserve, GPS fix, no active hold), then takes off on its own |
| En route | Follows the planned waypoints; re-plans around new no-fly zones within one cycle |
| Wind or gusts over the limit mid-flight | Gusts > 16 m/s → returns to hub by itself. Otherwise finishes the current delivery, and no new take-offs happen |
| Low battery | Below reserve → returns to the nearest hub or charger; the order moves to a bike |
| Lost link to the server (> 10 s) | Keeps flying the last approved route to the drop. Lost > 60 s → returns to hub. GPS lost → lands at the nearest pre-approved safe spot |
| Arrival | Lowers or drops at the locker, confirms the locker closed, returns |
| Kite mode (Uttarayan) | Flies at the kite-season altitude and corridors from settings, or doesn't fly if they're disabled |

Every automatic action is logged as `actor=system` in `audit_log`, with the reason code.

## What people can do (supervisor overrides)

Pause (hover), Resume, Return to hub, Emergency land (reason required), and Reassign before take-off. Each one:
- is logged with `actor=user` and the reason
- shows a toast
- never needs flying skill

The UI calls these **"Supervisor overrides"**, never "controls" or "pilot".

## Rules for the code

- No manual flight controls anywhere: no joystick, no heading or altitude inputs.
- Every flight shows "Autonomous" in the dashboard and the customer app ("Drone Garud-3 · autonomous").
- **The simulator owns the failsafes.** Overrides are commands to it (`/ops/drones/{id}/command`), and the simulator decides how to carry them out safely.
- **The dashboard shows one supervisor on duty** (KPI "Supervisor"). Rules in India and Canada still need a certified, responsible person who can step in. That person is the supervisor.
- **Later (real drones):** the same command interface maps to MAVLink/MAVSDK mission commands on a PX4 autopilot. No other code changes.
