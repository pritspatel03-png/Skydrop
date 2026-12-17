# English only

Decision (Dec 2026): SkyDrop ships in **English only**. Gujarati and Hindi are dropped from the customer app, the hub app, voice, and prescription reading.

## What this means for the code

- **Keep string keys:** all copy stays in `locales/en.json` (one file per app). Keeping keys is cheap and lets us add a language later, but there is no language picker anywhere.
- **Remove:**
  - the language screen (C02) from onboarding: after the splash, go straight to phone sign-in (C03)
  - the language option in Profile
  - the `gu.json` / `hi.json` files
  - the Noto Gujarati / Devanagari font loading
  - `Accept-Language` handling beyond `en`
  - `language` from `PATCH /me`: the field stays in the database, ignored and defaulted to `en`
- **Lint:** keep `eslint-plugin-i18next` (no-literal-string), so copy stays in `en.json`.
- **Tests and visual references:** remove gu/hi tests and fixtures; visual references are English.
- **Later sprints:** voice and the assistant (Sprint 7) are English only. Prescriptions are read in English and Latin script.
