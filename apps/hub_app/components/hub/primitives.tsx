// S3-UI-01 hub primitives: buttons, alerts, tags, counters, progress bars.
import { Pressable, Text, View, type ViewProps, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme, AnimatedBar, PressScale } from '@skydrop/ui-native';

const h = theme.hub;

export type HubButtonVariant = 'primary' | 'outline' | 'destructive' | 'disabled';
export function HubButton({ label, onPress, variant = 'primary', xl }: {
  label: string; onPress?: () => void; variant?: HubButtonVariant; xl?: boolean;
}) {
  const disabled = variant === 'disabled';
  const bg = { primary: h.marigold, outline: h.bgCard, destructive: h.rose, disabled: h.bgSand }[variant];
  const fg = { primary: h.ink, outline: h.ink, destructive: '#FFFFFF', disabled: h.slate }[variant];
  return (
    <PressScale
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      style={{
        height: xl ? 64 : 56, borderRadius: 16, backgroundColor: bg,
        alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20,
        borderWidth: variant === 'outline' ? 2 : 0, borderColor: h.ink,
      }}
    >
      <Text style={{ color: fg, fontSize: xl ? 19 : 18, fontWeight: '700', fontFamily: theme.fonts.bold }}>{label}</Text>
    </PressScale>
  );
}

export function HubAlert({ kind, children }: { kind: 'error' | 'warning' | 'info'; children: ViewProps['children'] }) {
  const map = {
    error: { bg: h.roseTint, fg: h.rose }, warning: { bg: h.amberTint, fg: h.amber }, info: { bg: h.skyTint, fg: h.skyStrong },
  }[kind];
  return (
    <View style={{ backgroundColor: map.bg, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', gap: 10 }}>
      {kind === 'error' && <Ionicons name="alert-circle-outline" size={22} color={map.fg} />}
      <Text accessibilityRole={kind === 'error' ? 'alert' : undefined} style={{ color: map.fg, fontFamily: theme.fonts.regular, fontSize: 15, lineHeight: 20, flex: 1 }}>{children}</Text>
    </View>
  );
}

export function StatusCounter({ label, value, selected, onPress }: { label: string; value: number; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={{
      flex: 1, backgroundColor: selected ? h.ink : h.bgCard, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 6,
      borderWidth: 2, borderColor: selected ? h.ink : h.lineStrong, alignItems: 'center',
    }}>
      <Text style={{ fontSize: 22, fontWeight: '800', color: selected ? '#FFFFFF' : h.ink, fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Text style={{ fontSize: 12, fontWeight: '600', color: selected ? '#FFFFFF' : h.slate }}>{label}</Text>
    </Pressable>
  );
}

export function ModeTag({ mode }: { mode: 'drone' | 'bike' }) {
  const m = mode === 'drone'
    ? { fg: h.droneText, bg: h.droneTint, shape: '◆', word: 'Drone' }
    : { fg: h.bikeText, bg: h.bikeTint, shape: '●', word: 'Bike' };
  return (
    <View style={{ height: 32, borderRadius: 16, backgroundColor: m.bg, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Text style={{ color: m.fg, fontSize: 14, fontWeight: '700' }}>{m.shape} {m.word}</Text>
    </View>
  );
}

export function WaitingChip({ label }: { label: string }) {
  return (
    <View style={{ minHeight: 32, borderRadius: 12, backgroundColor: h.bgSand, paddingHorizontal: 10, justifyContent: 'center' } as ViewStyle}>
      <Text style={{ color: h.slate, fontSize: 14, fontWeight: '600' }}>⏱ {label}</Text>
    </View>
  );
}

export function WeightOkChip() {
  return (
    <View style={{ height: 44, borderRadius: 22, backgroundColor: h.leafTint, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ color: h.leaf, fontSize: 16, fontWeight: '700' }}>✓ Weight OK</Text>
    </View>
  );
}

export function PackProgress({ picked, total }: { picked: number; total: number }) {
  return (
    <View style={{ gap: 6 }}>
      <AnimatedBar progress={total ? picked / total : 0} color={h.sky} trackColor={h.bgSand} height={10} />
      <Text style={{ color: h.slate, fontSize: 15 }}>{picked} of {total} picked</Text>
    </View>
  );
}

export function PayloadBar({ weightG, maxG }: { weightG: number; maxG: number }) {
  const progress = Math.min(1, maxG ? weightG / maxG : 0);
  return <AnimatedBar progress={progress} color={h.droneText} trackColor={h.bgSand} height={16} />;
}
