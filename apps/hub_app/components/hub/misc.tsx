import { useEffect, useState } from 'react';
// S3-UI-01 DroneCard + HubLoginLayout.
import { KeyboardAvoidingView, Platform, ScrollView, Keyboard, useWindowDimensions, Pressable, Text, View, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme, Logo } from '@skydrop/ui-native';

const h = theme.hub;

// HM-04/05 phone top bar: back button + title + sub.
export function HubScreenTopBar({ title, sub, onBack }: { title: string; sub?: string; onBack: () => void }) {
  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: h.bgScreen }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
        <Pressable onPress={onBack} accessibilityLabel="Back" style={{ width: 48, height: 48, borderRadius: 14, borderWidth: 2, borderColor: h.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: h.bgCard }}>
          <Ionicons name="chevron-back" size={24} color={h.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: h.ink, fontFamily: theme.fonts.heading }} numberOfLines={1}>{title}</Text>
          {sub ? <Text style={{ fontSize: 14, color: h.slate }}>{sub}</Text> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

export function DroneCard({ name, bay, batteryPct, state }: { name: string; bay: string; batteryPct: number; state: string }) {
  return (
    <View style={{ borderWidth: 2, borderColor: h.lineStrong, borderRadius: 16, padding: 14, gap: 10, backgroundColor: h.bgCard }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 64, height: 64, borderRadius: 14, backgroundColor: h.droneTint, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 28 }}>🛸</Text>
        </View>
        <View>
          <Text style={{ fontSize: 26, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>{name}</Text>
          <Text style={{ fontSize: 16, color: h.slate }}>{bay} · battery {batteryPct}% · {state}</Text>
        </View>
      </View>
    </View>
  );
}

// HM-01 frame: dark navy header (logo + slogan + subtitle) over a light body.
export function HubLoginLayout({ slogan, subtitle, children }: { slogan: string; subtitle: string; children: ViewProps['children'] }) {
  const { width, height } = useWindowDimensions();
  const wide = width >= 900 && width > height;
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  const compact = typing || height < 660;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, flexDirection: wide ? 'row' : 'column', backgroundColor: h.ink }}>
      <SafeAreaView edges={['top', 'left', ...(wide ? ['bottom' as const] : [])]} style={wide ? { width: '35.18%', paddingHorizontal: 40, paddingBottom: 22 } : { paddingHorizontal: 20, paddingBottom: compact ? 8 : 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: wide ? 24 : 4 }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: h.marigold, alignItems: 'center', justifyContent: 'center' }}>
            <Logo variant="mark" tone="mono-ink" size={26} />
          </View>
          <Text style={{ fontSize: wide ? 24 : 19, fontFamily: theme.fonts.bold, color: '#FFFFFF' }}>SkyDrop Hub</Text>
        </View>
        {wide && <View style={{ flex: 1 }} />}
        {(!compact || wide) && <Text style={{ marginTop: wide ? 0 : 66, fontSize: 30, lineHeight: 36, color: '#FFFFFF', fontFamily: theme.fonts.heading }}>{slogan}</Text>}
        <Text style={{ fontSize: wide ? 16 : 13, marginTop: wide ? 16 : 3, fontFamily: theme.fonts.regular, color: '#9FB0C7' }}>
          {wide && subtitle === 'For hub staff and pharmacists' ? 'For hub staff and pharmacists. Use the phone number your hub manager added.' : subtitle}
        </Text>
      </SafeAreaView>
      <SafeAreaView edges={wide ? ['top','right','bottom'] : ['left','right','bottom']} style={{ flex: 1, backgroundColor: h.bgScreen }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingHorizontal: wide ? 72 : 16, paddingTop: wide ? 40 : 12, paddingBottom: wide ? 32 : 0 }}>{children}</ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
