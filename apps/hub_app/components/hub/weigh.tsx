// S3-UI-01 NumPad + WeightField (shared input rules; S3-M5 shake on error).
import { useEffect } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { applyNumKey, parseKg, weightStatus, kgToG, type WeightStatus } from '@skydrop/shared';
import { useShake } from './motion';

const h = theme.hub;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back'];

export function NumPad({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {KEYS.map((k) => (
        <Pressable
          key={k}
          onPress={() => onChange(applyNumKey(value, k))}
          style={{
            width: '31%', height: 56, borderRadius: 14, borderWidth: 2, borderColor: h.lineStrong,
            alignItems: 'center', justifyContent: 'center', backgroundColor: h.bgCard,
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: '700', color: h.ink }}>{k === 'back' ? '⌫' : k}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function WeightField({ label, value, expectedG, onStatus }: {
  label: string; value: string; expectedG: number; onStatus?: (s: WeightStatus) => void;
}) {
  const actualG = value === '' ? null : kgToG(parseKg(value));
  const status = weightStatus(expectedG, actualG);
  const error = status === 'under' || status === 'over';
  const { x, shake } = useShake();
  useEffect(() => { onStatus?.(status); if (error) shake(); }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 16, fontWeight: '600', color: h.slate }}>{label}</Text>
      <Animated.View style={{
        height: 76, borderRadius: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'baseline', gap: 6,
        backgroundColor: error ? h.roseTint : h.bgCard, borderWidth: error ? 3 : 2, borderColor: error ? h.rose : h.lineStrong,
        transform: [{ translateX: x }],
      }}>
        <Text style={{ fontSize: 48, fontWeight: '800', color: h.ink }}>{value || '0'}</Text>
        <Text style={{ fontSize: 24, fontWeight: '700', color: h.slate }}>kg</Text>
      </Animated.View>
    </View>
  );
}
