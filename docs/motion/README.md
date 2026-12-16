# Motion: how it's organised

- `docs/motion.md` is the spec: the 36 motions (M1–M10, S1-M1–S1-M6, S2-M1–S2-M9, S3-M1–S3-M11), tokens and reduce-motion rules.
- `docs/motion/registry.json` lists the same 36 as data: id, name, where, spec, how to build, which apps, and status (todo / done). Tests check that the code matches it.
- `docs/motion/AUDIT.md` is written by MOTION-00: why animations weren't playing, and the fixes.
- `docs/motion/videos/` holds recordings of every motion in normal and reduced mode (MOTION-06).
- `docs/motion/DEVICE-CHECK.md` is the checklist for a real phone (MOTION-06).
- The Motion Lab is the dev route `/dev/motion` in each app, with a replay button for every motion.
