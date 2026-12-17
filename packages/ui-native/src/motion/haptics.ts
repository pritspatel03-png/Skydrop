// Haptics + sound. Haptics use expo-haptics (works in Expo Go and dev builds; a
// no-op shim on web). Sound still awaits expo-av. Both stay ON in reduced mode.
import * as Haptics from 'expo-haptics';

export const haptics = {
  light() { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); },
  success() { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); },
  error() { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}); },
  heavy() { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}); },
};

let lastPlay = 0;
export const sound = {
  // 3s cooldown for the hub new-order ding (S3-M1).
  play(name: 'newOrder') {
    if (name !== 'newOrder') return;
    const now = Date.now();
    if (now - lastPlay < 3000) return;
    lastPlay = now;
    // expo-av Sound.playAsync(...) goes here once installed.
  },
};
