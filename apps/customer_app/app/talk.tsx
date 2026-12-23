// S7-FE-02 · S7x-01: talk to order. Motion S7-M1 to S7-M4.
import { CallButton } from '../components/SosParts';
import { callNumber, getSosConfig, useSos } from '../lib/sos';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeIn,
  Keyframe,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';
import { formatPaise } from '@skydrop/shared';
import { BackButton, Body, Button, Caption, H1, RollingNumber, Screen, haptics, theme, useMotion } from '@skydrop/ui-native';
import { applyChanges, audioUrl, sendMessage, type AssistantReply } from '../lib/assistant';
import { cartSubtotalPaise, useAppStore } from '../lib/store';
import { useT } from '../lib/i18n';

const MAX_S = 30;
const WARN_S = 25;

type Message =
  | { id: number; from: 'me'; text: string; voice: boolean }
  | { id: number; from: 'bot'; text: string; audio: string | null; refused: boolean; emergency?: boolean };

export default function Talk() {
  const router = useRouter();
  const sosNumber = useSos((x) => x.number) ?? '112';
  const t = useT();
  const { reduced } = useMotion();
  const name = useAppStore((s) => s.user?.name?.split(' ')[0]);
  const cart = useAppStore((s) => s.cart);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [recording, setRecording] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const session = useRef<string | undefined>(undefined);
  const counter = useRef(0);
  const holding = useRef(false);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const meter = useAudioRecorderState(recorder, 50);
  const seconds = recording ? Math.floor(meter.durationMillis / 1000) : 0;
  const player = useAudioPlayer();
  const playing = useAudioPlayerStatus(player).playing;

  useEffect(() => {
    void AccessibilityInfo.isScreenReaderEnabled().then(setScreenReader);
    return () => void Speech.stop();
  }, []);

  const say = useCallback(
    (reply: { text: string; audio: string | null }) => {
      if (reply.audio) {
        player.replace({ uri: audioUrl(reply.audio) });
        player.play();
      } else Speech.speak(reply.text, { language: 'en-IN' });
    },
    [player],
  );

  async function send(input: { text?: string; audioUri?: string }) {
    setBusy(true);
    setError('');
    const mine = ++counter.current;
    setMessages((m) => [...m, { id: mine, from: 'me', text: input.text ?? '…', voice: !!input.audioUri }]);
    try {
      const reply: AssistantReply = await sendMessage({ ...input, sessionId: session.current });
      session.current = reply.session_id;
      setMessages((m) => [
        ...m.map((x) => (x.id === mine ? { ...x, text: reply.transcript } : x)),
        { id: ++counter.current, from: 'bot', text: reply.reply_text, audio: reply.reply_audio_url, refused: reply.refused, emergency: reply.actions?.includes('emergency') },
      ]);
      say({ text: reply.reply_text, audio: reply.reply_audio_url });
      await applyChanges(reply.cart_changes);
      if (reply.cart_changes.length) haptics.light();
    } catch (e) {
      const code = (e as { code?: string }).code;
      setMessages((m) => m.filter((x) => x.id !== mine));
      if (input.text) setText(input.text);
      setError(t(code === 'TOO_MANY_REQUESTS' ? 'talkTooMany' : code === 'AUDIO_TOO_LONG' ? 'talkTooLong' : 'talkFailed'));
    } finally {
      setBusy(false);
    }
  }

  async function startRecording() {
    if (busy || recording) return;
    holding.current = true;
    setError('');
    const permission = await AudioModule.requestRecordingPermissionsAsync();
    if (!permission.granted) return setError(t('talkNoMic'));
    Speech.stop();
    player.pause();
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    if (!holding.current) return; // let go before the mic was ready
    recorder.record();
    setRecording(true);
  }

  async function stopRecording() {
    holding.current = false;
    if (!recording) return;
    setRecording(false);
    const long = meter.durationMillis >= 600;
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    haptics.light();
    if (long && recorder.uri) void send({ audioUri: recorder.uri });
  }

  useEffect(() => {
    if (recording && meter.durationMillis >= MAX_S * 1000) void stopRecording();
  }, [recording, meter.durationMillis]);

  const refused = [...messages].reverse().find((m) => m.from === 'bot')?.refused === true;
  const typed = () => {
    const value = text.trim();
    if (!value || busy) return;
    setText('');
    void send({ text: value });
  };

  return (
    <Screen avoidKeyboard>
      <View style={styles.header}>
        <BackButton onPress={() => router.back()} />
        <H1 style={{ fontSize: 24 }}>{t('talkTitle')}</H1>
      </View>

      <ScrollView
        ref={scroller}
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
        onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: !reduced })}
      >
        <View style={styles.bot}>
          <Body>{t('talkHello', { name: name ?? t('friend') })}</Body>
        </View>
        {messages.map((m) =>
          m.from === 'me' ? (
            <Animated.View key={m.id} entering={reduced ? FadeIn.duration(150) : rise(300)} style={styles.me}>
              {m.voice && <Waveform />}
              <Words text={m.text} animate={m.voice} />
            </Animated.View>
          ) : (
            <View key={m.id} style={{ gap: 8 }}>
              <Animated.View entering={reduced ? FadeIn.duration(150) : grow} style={styles.bot}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('talkPlay')}
                  hitSlop={16}
                  onPress={() => say(m)}
                  style={{ marginBottom: 2 }}
                >
                  {playing && m.id === counter.current ? (
                    <Equalizer />
                  ) : (
                    <Ionicons name="volume-medium-outline" size={18} color={theme.colors.primary} />
                  )}
                </Pressable>
                <Body>{m.text}</Body>
              </Animated.View>
              {m.emergency ? (
                <View style={{ gap: 8 }}>
                  <CallButton number={sosNumber} onPress={() => void getSosConfig()
                    .then((c) => callNumber(sosNumber, router, c.demo), () => callNumber(sosNumber, router))} />
                  <Button label={t('talkSos')} variant="secondary" onPress={() => router.push('/(tabs)/sos')} />
                </View>
              ) : m.refused && <PharmacistHandoff />}
            </View>
          ),
        )}
        {busy && <Typing />}
      </ScrollView>

      {!!error && (
        <Caption accessibilityRole="alert" style={{ color: theme.colors.error, marginBottom: 8 }}>
          {error}
        </Caption>
      )}

      {!!cart.length && !recording && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
          {cart.map((item) => (
            <Animated.View
              key={item.product_id}
              entering={reduced ? FadeIn.duration(150) : popIn}
              style={[styles.chip, refused && styles.chipQuiet]}
            >
              <Body style={[styles.chipText, refused && { color: theme.colors.ink }]}>
                {(refused ? '' : '✓ ') + `${item.name} × ${item.qty}`}
              </Body>
            </Animated.View>
          ))}
        </ScrollView>
      )}

      {recording && (
        <Body
          accessibilityLiveRegion="polite"
          style={[styles.listening, seconds >= WARN_S && { color: theme.colors.warningText }]}
        >
          {t('talkListening', { time: `0:${String(seconds).padStart(2, '0')}` })}
        </Body>
      )}
      <View style={[styles.inputRow, recording && { justifyContent: 'center' }]}>
        {!recording && (
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            onSubmitEditing={typed}
            returnKeyType="send"
            placeholder={t('talkType')}
            placeholderTextColor={theme.colors.muted}
            accessibilityLabel={t('talkType')}
            maxLength={500}
          />
        )}
        <Mic
          recording={recording}
          level={meter.metering}
          disabled={busy}
          label={t(screenReader ? (recording ? 'talkTapStop' : 'talkTapStart') : 'talkHold')}
          onPressIn={screenReader ? undefined : startRecording}
          onPressOut={screenReader ? undefined : stopRecording}
          onPress={screenReader ? () => (recording ? stopRecording() : startRecording()) : undefined}
        />
      </View>
      {recording ? (
        <Caption style={{ textAlign: 'center', marginTop: 8 }}>{t('talkLetGo')}</Caption>
      ) : cart.length && !refused ? (
        <Pressable accessibilityRole="button" style={styles.viewCart} onPress={() => router.push('/cart')}>
          <Body style={{ fontFamily: theme.fonts.bold, fontSize: 17 }}>{t('talkViewCart')}</Body>
          <RollingNumber value={formatPaise(cartSubtotalPaise(cart))} style={{ fontFamily: theme.fonts.bold, fontSize: 17, color: theme.colors.ink }} />
        </Pressable>
      ) : null}
    </Screen>
  );
}

// ---- motion pieces ----
const rise = (ms: number) => new Keyframe({ 0: { opacity: 0, transform: [{ translateY: 40 }] }, 100: { opacity: 1, transform: [{ translateY: 0 }] } }).duration(ms);
const grow = new Keyframe({ 0: { opacity: 0, transform: [{ scale: 0.92 }] }, 100: { opacity: 1, transform: [{ scale: 1 }] } }).duration(220);
const popIn = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  70: { opacity: 1, transform: [{ scale: 1.1 }] },
  100: { opacity: 1, transform: [{ scale: 1 }] },
}).duration(300);

function Mic({ recording, level, disabled, label, ...press }: {
  recording: boolean; level?: number; disabled: boolean; label: string;
  onPressIn?: () => void; onPressOut?: () => void; onPress?: () => void;
}) {
  const { reduced, spring } = useMotion();
  const scale = useSharedValue(1);
  const ring = useSharedValue(0);
  useEffect(() => {
    scale.value = reduced ? 1 : withSpring(recording ? 1.12 : 1, { ...spring(), damping: 12 });
  }, [recording, reduced, scale, spring]);
  useEffect(() => {
    // Metering is in dB: about -60 is silence, 0 is as loud as it gets.
    const loud = recording ? Math.max(0, Math.min(1, ((level ?? -60) + 60) / 60)) : 0;
    ring.value = reduced ? 0 : withTiming(loud, { duration: 50 });
  }, [recording, level, reduced, ring]);
  const button = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ scale: 1.15 + ring.value * 0.35 }] }));
  const outer = useAnimatedStyle(() => ({ transform: [{ scale: 1.3 + ring.value * 0.7 }] }));
  const size = recording ? 84 : 56;
  const circle = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View style={recording ? { marginVertical: 14 } : undefined}>
      {recording && !reduced && <Animated.View style={[styles.ring, circle, outer, { opacity: 0.12 }]} />}
      {recording && <Animated.View style={[styles.ring, circle, inner, { opacity: 0.25 }]} />}
      <Animated.View style={button}>
        <Pressable
          {...press}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={[circle, styles.mic, recording && { backgroundColor: theme.colors.error }, disabled && { opacity: 0.4 }]}
        >
          <Ionicons name="mic" size={recording ? 32 : 24} color={recording ? theme.colors.surface : theme.colors.ink} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const WAVE = [6, 12, 18, 9, 22, 16, 8, 18, 24, 12, 6, 16, 10];
function Waveform() {
  return (
    <View style={styles.wave} accessibilityElementsHidden>
      {WAVE.map((h, i) => (
        <View key={i} style={{ width: 2.5, height: h, borderRadius: 2, backgroundColor: theme.colors.accent }} />
      ))}
    </View>
  );
}

// The transcript arrives in one piece; show it word by word.
function Words({ text, animate }: { text: string; animate: boolean }) {
  const { reduced } = useMotion();
  const words = text.split(' ');
  const [shown, setShown] = useState(animate && !reduced ? 1 : words.length);
  useEffect(() => {
    if (!animate || reduced) return setShown(words.length);
    if (shown >= words.length) return;
    const timer = setTimeout(() => setShown((n) => n + 1), 60);
    return () => clearTimeout(timer);
  }, [shown, words.length, animate, reduced]);
  return <Body style={{ color: theme.colors.surface }}>{words.slice(0, shown).join(' ')}</Body>;
}

function Bar({ delay, low, high, style }: { delay: number; low: number; high: number; style: object }) {
  const { reduced } = useMotion();
  const v = useSharedValue(low);
  useEffect(() => {
    if (!reduced) v.value = withDelay(delay, withRepeat(withSequence(withTiming(high, { duration: 450 }), withTiming(low, { duration: 450 })), -1));
  }, [reduced, delay, low, high, v]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scaleY: v.value }] }));
  return <Animated.View style={[style, animated]} />;
}

function Equalizer() {
  return (
    <View style={{ flexDirection: 'row', gap: 2, height: 18, alignItems: 'center' }}>
      {[0, 150, 300].map((d) => (
        <Bar key={d} delay={d} low={0.35} high={1} style={{ width: 3, height: 16, borderRadius: 2, backgroundColor: theme.colors.primary }} />
      ))}
    </View>
  );
}

function Typing() {
  return (
    <View style={[styles.bot, { flexDirection: 'row', gap: 5 }]} accessibilityRole="progressbar">
      {[0, 150, 300].map((d) => (
        <Bar key={d} delay={d} low={1} high={1.8} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: theme.colors.muted }} />
      ))}
    </View>
  );
}

// S7-M4: calm hand-over. There is no in-app pharmacist chat yet, so it says where to ask.
function PharmacistHandoff() {
  const t = useT();
  const { reduced } = useMotion();
  const [open, setOpen] = useState(false);
  const glow = useSharedValue(0);
  useEffect(() => {
    if (!reduced) glow.value = withDelay(250, withSequence(withTiming(6, { duration: 400 }), withTiming(0, { duration: 400 })));
  }, [reduced, glow]);
  const ring = useAnimatedStyle(() => ({ padding: glow.value, margin: -glow.value }));
  return (
    <Animated.View entering={reduced ? FadeIn.duration(150) : rise(250)} style={{ width: '82%', gap: 6 }}>
      <Animated.View style={[{ borderRadius: 30, backgroundColor: theme.hub.leafTint }, ring]}>
        <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={styles.pharmacist}>
          <Ionicons name="chatbox-outline" size={18} color={theme.colors.surface} />
          <Body style={{ color: theme.colors.surface, fontFamily: theme.fonts.bold }}>{t('talkAskPharmacist')}</Body>
        </Pressable>
      </Animated.View>
      {open && <Caption>{t('talkPharmacistHub')}</Caption>}
    </Animated.View>
  );
}

const bubble = { paddingVertical: 10, paddingHorizontal: 14, borderRadius: theme.radius.card, maxWidth: '82%' as const };
const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  bot: { ...bubble, alignSelf: 'flex-start', backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderBottomLeftRadius: 6 },
  me: { ...bubble, alignSelf: 'flex-end', backgroundColor: theme.colors.ink, borderBottomRightRadius: 6, gap: 6 },
  wave: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 26 },
  chip: { paddingHorizontal: 12, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: theme.hub.leafTint },
  chipQuiet: { backgroundColor: theme.colors.sand },
  chipText: { fontSize: 14, fontFamily: theme.fonts.semibold, color: theme.colors.success },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { flex: 1, height: 48, borderRadius: 24, paddingHorizontal: 16, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, fontFamily: theme.fonts.regular, fontSize: 15, color: theme.colors.ink },
  mic: { alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.accent },
  ring: { position: 'absolute', backgroundColor: theme.colors.error },
  listening: { textAlign: 'center', fontFamily: theme.fonts.bold, color: theme.colors.error },
  pharmacist: { height: 48, borderRadius: 24, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.success },
  viewCart: { height: 56, borderRadius: 28, marginTop: 12, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.accent },
});
