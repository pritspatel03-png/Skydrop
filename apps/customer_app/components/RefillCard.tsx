// S8x-03 home card. Motion S8-M3: slides down once a day; Reorder shrinks toward the cart; Not now collapses.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { RotateCcw } from 'lucide-react-native';
import { Button, enterSlideDown, haptics, theme, useMotion } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { cardBody, cardTitle, type Suggestion } from '../lib/refill';

export function RefillCard({ suggestion, animateIn, onReorder, onNotNow, now }: {
  suggestion: Suggestion; animateIn?: boolean; onReorder: () => void; onNotNow: () => void; now?: Date;
}) {
  const { reduced } = useMotion();
  const [leaving, setLeaving] = useState(false);
  const gone = useSharedValue(0);
  const fly = useSharedValue(0);
  const height = useSharedValue(0);
  const shrink = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - gone.value,
    transform: [{ translateY: fly.value * 320 }, { scale: 1 - fly.value * 0.85 }],
    ...(shrink.value > 0 && height.value > 0 ? { height: height.value * (1 - shrink.value), overflow: 'hidden' as const } : {}),
  }));

  const leave = (reorder: boolean) => {
    if (leaving) return;
    setLeaving(true);
    const duration = reduced ? 150 : reorder ? 400 : 250;
    if (reorder) haptics.light();
    if (reorder && !reduced) fly.value = withTiming(1, { duration });
    if (!reorder && !reduced) shrink.value = withTiming(1, { duration });
    gone.value = withTiming(1, { duration });
    setTimeout(reorder ? onReorder : onNotNow, duration);
  };

  return (
    <Animated.View testID="refill-card" onLayout={(e) => { if (!leaving) height.value = e.nativeEvent.layout.height; }} entering={animateIn && !reduced ? enterSlideDown : undefined} style={[styles.card, style]}>
      <View style={styles.row}>
        <View style={styles.icon}>
          <RotateCcw size={22} color={theme.colors.primary} strokeWidth={2} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{cardTitle(suggestion, now)}</Text>
          <Text style={styles.body}>{cardBody(suggestion)}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Button label="Not now" variant="secondary" style={styles.action} onPress={() => leave(false)} />
        <Button label={`Reorder · ${formatPaise(suggestion.price_paise)}`} style={styles.action} onPress={() => leave(true)} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.surface, borderWidth: 2, borderColor: theme.colors.primary, borderRadius: theme.radius.card, padding: 14, gap: 8 },
  row: { flexDirection: 'row', gap: 12 },
  icon: { width: 44, height: 44, borderRadius: 12, backgroundColor: theme.colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: theme.fonts.bold, fontSize: 16, lineHeight: 20, color: theme.colors.ink },
  body: { fontFamily: theme.fonts.regular, fontSize: 14, lineHeight: 20, color: theme.colors.muted, marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1, height: 48, paddingHorizontal: 6 },
});
