// S3-UI-01 overlays: CenterDialog, ReasonRadio, HubToast, CameraScanner (S3-M6 scan line).
import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, ScrollView, useWindowDimensions, StyleSheet, Text, View, type ViewProps } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from 'react-native-reanimated';
import { theme } from '@skydrop/ui-native';
import { useReduceMotion } from './motion';

const h = theme.hub;

export function HubActionSheet({ children, onClose }: {
  children: ViewProps['children']; onClose: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width >= 900 && width > height;
  const reduced = useReducedMotion();
  return (
    <Modal visible transparent animationType={reduced ? 'none' : wide ? 'fade' : 'slide'} onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: wide ? 'center' : 'flex-end', alignItems: 'center', paddingTop: insets.top }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: h.scrim }]} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={{ width: wide ? 560 : '100%', maxHeight: '96%', backgroundColor: h.bgCard, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: wide ? 28 : 0, borderBottomRightRadius: wide ? 28 : 0 }}>
          <ScrollView bounces={false} contentContainerStyle={{ padding: wide ? 24 : 16, paddingBottom: wide ? 24 : insets.bottom + 12, gap: wide ? 12 : 10 }}>
            {!wide && <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: h.lineInput }} />}
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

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

export function CameraScanner({ hint = 'Point at the box QR', onTypeInstead, onScanned }: {
  hint?: string;
  onTypeInstead?: () => void;
  onScanned?: (data: string) => void;
}) {
  const reduce = useReduceMotion();
  const y = useRef(new Animated.Value(0)).current;
  const [permission, requestPermission] = useCameraPermissions();
  const lockRef = useRef(false);

  // Ask for camera access once when the scanner first mounts.
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) void requestPermission();
  }, [permission, requestPermission]);

  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: 1, duration: 1400, useNativeDriver: true }),
      Animated.timing(y, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduce, y]);

  // Debounce: a QR in frame fires many times a second; take the first, then
  // re-arm after a moment so a corrected box can be scanned again.
  const handle = (data: string) => {
    if (lockRef.current) return;
    lockRef.current = true;
    onScanned?.(data);
    setTimeout(() => { lockRef.current = false; }, 1500);
  };

  const corner = (pos: object) => (
    <View style={{ position: 'absolute', width: 56, height: 56, borderColor: h.marigold, ...pos }} />
  );
  const granted = permission?.granted ?? false;

  return (
    <View testID="camera" style={{ borderRadius: 16, backgroundColor: '#0B1420', padding: 20, alignItems: 'center', gap: 16 }}>
      <View style={{ width: 300, height: 300, justifyContent: 'center', borderRadius: 14, overflow: 'hidden' }}>
        {granted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={onScanned ? ({ data }) => handle(data) : undefined}
          />
        ) : null}
        {corner({ top: 0, left: 0, borderTopWidth: 6, borderLeftWidth: 6, borderTopLeftRadius: 14 })}
        {corner({ top: 0, right: 0, borderTopWidth: 6, borderRightWidth: 6, borderTopRightRadius: 14 })}
        {corner({ bottom: 0, left: 0, borderBottomWidth: 6, borderLeftWidth: 6, borderBottomLeftRadius: 14 })}
        {corner({ bottom: 0, right: 0, borderBottomWidth: 6, borderRightWidth: 6, borderBottomRightRadius: 14 })}
        <Animated.View style={{ height: 3, backgroundColor: h.marigold, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [-140, 140] }) }] }} />
      </View>
      {!granted ? (
        <Pressable onPress={() => void requestPermission()}>
          <Text style={{ color: h.marigold, fontSize: 15, fontWeight: '700', textAlign: 'center' }}>
            {permission && !permission.canAskAgain ? 'Enable camera in Settings to scan' : 'Allow camera to scan'}
          </Text>
        </Pressable>
      ) : null}
      <View style={{ backgroundColor: 'rgba(14,27,44,0.7)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 16 }}>{hint}</Text>
        <Pressable onPress={onTypeInstead}><Text style={{ color: h.marigold, fontSize: 16, fontWeight: '700' }}>Type code instead</Text></Pressable>
      </View>
    </View>
  );
}
