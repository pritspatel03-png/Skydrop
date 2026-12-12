// S3-UI-01 StepList (shared done/now/next) + ResultPanel (success/error).
import { Text, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { stepStatus } from '@skydrop/shared';

const h = theme.hub;

export function StepList({ steps, current }: { steps: string[]; current: number }) {
  return (
    <View style={{ gap: 12 }}>
      {steps.map((label, i) => {
        const st = stepStatus(i, current);
        const circle = st === 'done' ? h.leafTint : st === 'now' ? h.marigold : h.bgSand;
        return (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: circle, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontWeight: '800', color: st === 'done' ? h.leaf : h.ink }}>{st === 'done' ? '✓' : i + 1}</Text>
            </View>
            <Text style={{ fontSize: 17, color: st === 'next' ? h.slate : h.ink }}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function ResultPanel({ kind, title, body }: { kind: 'success' | 'error'; title: string; body: string }) {
  const ok = kind === 'success';
  return (
    <View style={{
      alignItems: 'center', gap: 12, padding: 24, borderRadius: 16,
      backgroundColor: ok ? h.leafTint : h.roseTint, borderWidth: 2, borderColor: ok ? h.leaf : h.rose,
    }}>
      <Text style={{ fontSize: 96 }}>{ok ? '✓' : '✕'}</Text>
      <Text style={{ fontSize: 32, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>{title}</Text>
      <Text style={{ fontSize: 19, lineHeight: 28, color: h.slate, textAlign: 'center' }}>{body}</Text>
    </View>
  );
}
