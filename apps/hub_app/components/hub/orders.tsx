// S3-UI-01 OrderCard (with S3-M1 NEW pulse) and PickRow (with S3-M4 tick).
import { Animated, Pressable, Text, View, type ViewProps } from 'react-native';
import { theme, Pop, haptics } from '@skydrop/ui-native';
import { usePulse } from './motion';

const h = theme.hub;

export function OrderCard({ id, meta, lines, variant = 'default', children }: {
  id: string; meta?: string; lines?: string[]; variant?: 'default' | 'new' | 'priority'; children?: ViewProps['children'];
}) {
  const pulse = usePulse(variant === 'new');
  const borderColor = variant === 'new'
    ? pulse.interpolate({ inputRange: [0, 1], outputRange: [h.marigold, '#FFD591'] })
    : variant === 'priority' ? h.rose : h.lineStrong;
  return (
    <Animated.View style={{
      borderWidth: 2, borderColor, borderRadius: 16, padding: 14, gap: 10,
      backgroundColor: variant === 'new' ? h.bgCream : h.bgCard,
    }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 20, fontWeight: '700', color: h.ink }}>{id}</Text>
        {meta ? <Text style={{ fontSize: 15, color: h.slate }}>{meta}</Text> : null}
      </View>
      {variant === 'new' && <Text style={{ color: h.marigold, fontSize: 13, fontWeight: '800' }}>NEW · now</Text>}
      {variant === 'priority' && (
        <View style={{ alignSelf: 'flex-start', backgroundColor: h.rose, borderRadius: 11, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>PRIORITY</Text>
        </View>
      )}
      {lines?.map((l, i) => <Text key={i} style={{ fontSize: 17, color: h.ink }}>{l}</Text>)}
      {children}
    </Animated.View>
  );
}

export function PickRow({ label, shelf, ticked, current, onToggle }: {
  label: string; shelf: string; ticked?: boolean; current?: boolean; onToggle?: () => void;
}) {
  return (
    <Pressable onPress={() => { if (!ticked) haptics.light(); onToggle?.(); }} style={{
      height: 64, borderRadius: 14, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12,
      backgroundColor: ticked ? h.leafTint : current ? '#FFFDF5' : h.bgCard,
      borderWidth: current ? 2 : 0, borderColor: h.skyStrong,
    }}>
      <View style={{
        width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: h.leaf,
        backgroundColor: ticked ? h.leaf : 'transparent', alignItems: 'center', justifyContent: 'center',
      }}>
        {ticked && <Pop key="tick"><Text style={{ color: '#FFFFFF', fontWeight: '800' }}>✓</Text></Pop>}
      </View>
      <Text style={{ flex: 1, fontSize: 18, color: h.ink }}>{label}</Text>
      <View style={{ backgroundColor: h.bgCard, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: h.lineStrong }}>
        <Text style={{ fontSize: 15, fontWeight: '700', color: h.ink }}>{shelf}</Text>
      </View>
    </Pressable>
  );
}
