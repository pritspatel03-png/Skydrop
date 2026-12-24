// RH-04 quiet hub: nothing waiting, or no connection. Sizes and colours are the design's.
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { Icon, Scene } from '@skydrop/ui-native/src/art';
import { scenes } from './scenes-rh04';

const c = theme.colors;
const f = theme.fonts;
const rule = '#D9D0BF';

export function HubQuiet(p: {
  /** Set only when the hub cannot be reached. */
  offline?: { message: string; retrying: string };
  title: string;
  body: string;
  primary?: { label: string; onPress: () => void };
  secondary: { label: string; onPress: () => void };
  side: { title: string; text: string }[];
}) {
  const { width } = useWindowDimensions();
  const art = width - 104;
  return (
    <ScrollView style={s.page} contentContainerStyle={s.grow}>
      {p.offline && (
        <View accessibilityRole="alert" style={s.banner}>
          <Icon name="offline" color={c.surface} />
          <Text style={s.bannerText}>{p.offline.message}</Text>
          <Text style={s.bannerNote}>{p.offline.retrying}</Text>
        </View>
      )}
      <View style={s.top}>
        <View style={s.main}>
          <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={s.title}>{p.title}</Text>
          <Text style={s.body}>{p.body}</Text>
          <View style={s.buttons}>
            {p.primary && (
              <Pressable accessibilityRole="button" onPress={p.primary.onPress} style={[s.button, s.primary]}>
                <Text style={s.primaryText}>{p.primary.label}</Text>
              </Pressable>
            )}
            <Pressable accessibilityRole="button" onPress={p.secondary.onPress} style={[s.button, s.secondary]}>
              <Text style={s.secondaryText}>{p.secondary.label}</Text>
            </Pressable>
          </View>
        </View>
        <View style={s.side}>
          {p.side.map((x, i) => (
            <View key={x.title} style={i > 0 && s.sideNext}>
              <Text style={s.sideTitle}>{x.title}</Text>
              <Text style={s.sideText}>{x.text}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={s.grow} />
      <Scene xml={scenes.counter} width={art} height={(art * 452) / 1090} />
    </ScrollView>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...nums, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  grow: { flexGrow: 1 },
  banner: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 24, backgroundColor: c.ink },
  bannerText: { ...nums, flex: 1, fontFamily: f.semibold, color: c.surface, fontSize: 19, lineHeight: 28 },
  bannerNote: { ...text, color: '#E8EEF7', fontSize: 17, lineHeight: 28 },
  top: { flexDirection: 'row', paddingHorizontal: 24, paddingTop: 36 },
  main: { flex: 1 },
  title: { ...head, fontSize: 64, lineHeight: 72, letterSpacing: -1.28 },
  body: { ...text, fontSize: 22, lineHeight: 32, marginTop: 14, maxWidth: 640 },
  buttons: { flexDirection: 'row', gap: 16, marginTop: 56 },
  button: { width: 250, height: 72, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: c.accent },
  primaryText: { ...text, fontFamily: f.bold, fontSize: 21, lineHeight: 26 },
  secondary: { borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface },
  secondaryText: { ...text, fontFamily: f.bold, fontSize: 19, lineHeight: 24 },
  side: { width: 286, borderLeftWidth: 1, borderColor: rule, paddingLeft: 27, marginTop: 8, height: 230 },
  sideNext: { marginTop: 54 },
  sideTitle: { ...head, fontSize: 18, lineHeight: 26, letterSpacing: -0.36, marginTop: -4 },
  sideText: { ...text, fontSize: 17, lineHeight: 25, marginTop: 6 },
});
