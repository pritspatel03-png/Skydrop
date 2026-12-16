// Haptics + sound. These are no-ops until the native modules are installed, so the
// primitives can call them safely today. Metro resolves `require` at build time, so
// we cannot reference an uninstalled module here — wire the real calls after:
//   npx expo install expo-haptics expo-av   (then rebuild the dev client)
// Replace each body below with the expo-haptics / expo-av call. Haptics and sound
// intentionally stay ON in reduced mode.

export const haptics = {
  light() {},
  success() {},
  error() {},
  heavy() {},
};

let lastPlay = 0;
export const sound = {
  // 3s cooldown for the hub new-order ding (S3-M1).
  play(_name: 'newOrder') {
    const now = Date.now();
    if (now - lastPlay < 3000) return;
    lastPlay = now;
    // expo-av Sound.playAsync(...) goes here once installed.
  },
};
