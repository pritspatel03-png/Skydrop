// S3-UI-01 overlays: CenterDialog, ReasonRadio, HubToast, CameraScanner (S3-M6 scan line).
import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, Text, View, type ViewProps } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { useReduceMotion } from './motion';

const h = theme.hub;

export function CenterDialog({ visible, title, onClose, children }: {
  visible: boolean; title: string; onClose: () => void; children: ViewProps['children'];
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: h.scrim, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 560, maxWidth: '92%', borderRadius: 28, padding: 28, backgroundColor: h.bgCard, gap: 16 }}>
          <Text style={{ fontSize: 26, lineHeight: 32, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>{title}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function ReasonRadio({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={{
      height: 60, borderRadius: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12,
      borderWidth: selected ? 3 : 2, borderColor: selected ? h.skyStrong : h.lineStrong, backgroundColor: selected ? h.skyTint : h.bgCard,
    }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: selected ? h.skyStrong : h.lineStrong, alignItems: 'center', justifyContent: 'center' }}>
        {selected && <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: h.skyStrong }} />}
      </View>
      <Text style={{ fontSize: 17, color: h.ink }}>{label}</Text>
    </Pressable>
  );
}

export function HubToast({ title, note }: { title: string; note?: string }) {
  return (
    <View style={{ position: 'absolute', bottom: 24, alignSelf: 'center', height: 64, borderRadius: 16, backgroundColor: h.ink, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 12 }}>
      <Text style={{ fontSize: 22, color: h.marigold }}>🔔</Text>
      <Text style={{ fontSize: 18, fontWeight: '700', color: '#FFFFFF' }}>{title}</Text>
      {note ? <Text style={{ fontSize: 16, color: h.navInactive }}>{note}</Text> : null}
    </View>
  );
}

export function CameraScanner({ hint = 'Point at the box QR', onTypeInstead }: { hint?: string; onTypeInstead?: () => void }) {
  const reduce = useReduceMotion();
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: 1, duration: 1400, useNativeDriver: true }),
      Animated.timing(y, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduce, y]);
  const corner = (pos: object) => (
    <View style={{ position: 'absolute', width: 56, height: 56, borderColor: h.marigold, ...pos }} />
  );
  return (
    <View testID="camera" style={{ borderRadius: 16, backgroundColor: '#0B1420', padding: 20, alignItems: 'center', gap: 16 }}>
      <View style={{ width: 300, height: 300, justifyContent: 'center' }}>
        {corner({ top: 0, left: 0, borderTopWidth: 6, borderLeftWidth: 6, borderTopLeftRadius: 14 })}
        {corner({ top: 0, right: 0, borderTopWidth: 6, borderRightWidth: 6, borderTopRightRadius: 14 })}
        {corner({ bottom: 0, left: 0, borderBottomWidth: 6, borderLeftWidth: 6, borderBottomLeftRadius: 14 })}
        {corner({ bottom: 0, right: 0, borderBottomWidth: 6, borderRightWidth: 6, borderBottomRightRadius: 14 })}
        <Animated.View style={{ height: 3, backgroundColor: h.marigold, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [-140, 140] }) }] }} />
      </View>
      <View style={{ backgroundColor: 'rgba(14,27,44,0.7)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{hint}</Text>
        <Pressable onPress={onTypeInstead}><Text style={{ color: h.marigold, fontSize: 16, fontWeight: '700' }}>Type code instead</Text></Pressable>
      </View>
    </View>
  );
}
