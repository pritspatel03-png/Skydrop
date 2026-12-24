// S7-FE-02 · S7x-01: talk to order. Motion S7-M1 to S7-M4.
import { CallButton } from '../components/SosParts';
import { callNumber, getSosConfig, useSos } from '../lib/sos';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, KeyboardAvoidingView, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import * as Speech from 'expo-speech';
import { Body, Button, Caption, haptics, theme, useMotion } from '@skydrop/ui-native';
import { Art, Icon, Scene } from '@skydrop/ui-native/src/art';
import { HoldBar, Listening, Ordering, Refusal, SmallMic, TalkPage } from '../components/design/S7x01';
import { scenes } from '../components/design/scenes-s7x01';
import { packArt, rupees } from '../lib/shop';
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

  const name = useAppStore((s) => s.user?.name?.split(' ')[0]);
  const cart = useAppStore((s) => s.cart);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [recording, setRecording] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const [soundOn, setSoundOn] = useState(false); // replies can name a medicine
  const [tapMode, setTapMode] = useState(false);
  const [typing, setTyping] = useState(false);
  const [undo, setUndo] = useState<Record<string, number>>({}); // product id → qty before the last reply
  const [askOpen, setAskOpen] = useState(false);
  const session = useRef<string | undefined>(undefined);
  const counter = useRef(0);
  const holding = useRef(false);

  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const meter = useAudioRecorderState(recorder, 50);
  const seconds = recording ? Math.floor(meter.durationMillis / 1000) : 0;
  const player = useAudioPlayer();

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
      if (soundOn) say({ text: reply.reply_text, audio: reply.reply_audio_url });
      setAskOpen(false);
      const before = useAppStore.getState().cart;
      await applyChanges(reply.cart_changes);
      setUndo(Object.fromEntries(reply.cart_changes.filter((c) => c.op === 'add')
        .map((c) => [c.product_id, before.find((i) => i.product_id === c.product_id)?.qty ?? 0])));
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

  useEffect(() => {
    if (!Object.keys(undo).length) return;
    const timer = setTimeout(() => setUndo({}), 6000);
    return () => clearTimeout(timer);
  }, [undo]);

  const tap = tapMode || screenReader;
  const bot = [...messages].reverse().find((m) => m.from === 'bot');
  const refused = bot?.from === 'bot' && bot.refused;
  const typed = () => {
    const value = text.trim();
    if (!value || busy) return;
    setText('');
    void send({ text: value });
  };

  const micPress = {
    disabled: busy,
    label: t(tap ? (recording ? 'talkTapStop' : 'talkTapStart') : 'talkHold'),
    onPressIn: tap ? undefined : startRecording,
    onPressOut: tap ? undefined : stopRecording,
    onPress: tap ? () => (recording ? stopRecording() : startRecording()) : undefined,
  };
  const input = typing && (
    <TextInput
      style={styles.input}
      value={text}
      onChangeText={setText}
      onSubmitEditing={typed}
      returnKeyType="send"
      autoFocus
      placeholder={t('talkType')}
      placeholderTextColor={theme.colors.muted}
      accessibilityLabel={t('talkType')}
      maxLength={500}
    />
  );
  const alert = !!error && (
    <Caption accessibilityRole="alert" style={styles.error}>
      {error}
    </Caption>
  );
  const listening = recording || !bot;
  const bar = (
    <HoldBar
      label={t(tap ? 'talkMoreTap' : 'talkMore')}
      mic={<SmallMic {...micPress} />}
    />
  );
  const typeLink = (
    <Pressable accessibilityRole="button" onPress={() => setTyping((v) => !v)} style={styles.typeLink}>
      <Body style={styles.typeLinkText}>{t('talkTypeLink')}</Body>
    </Pressable>
  );
  const emergency = bot?.from === 'bot' && bot.emergency;

  let body: React.ReactNode;
  if (listening) {
    body = (
      <Listening
        title={t('talkAsk')}
        hint={name ? t('talkHello', { name }) : t('talkTry')}
        wave={<Wave recording={recording} level={meter.metering} />}
        status={recording ? t('talkListen') : busy ? '…' : t('talkHoldStatus')}
        warn={seconds >= WARN_S}
        time={recording ? `0:${String(seconds).padStart(2, '0')}` : undefined}
        mic={<Mic recording={recording} level={meter.metering} {...micPress} />}
        action={recording ? t(tap ? 'talkTapStop' : 'talkRelease') : micPress.label}
        note={t('talkPrivacy')}
        links={[
          { label: t(tapMode ? 'talkHoldMode' : 'talkTapMode'), onPress: () => setTapMode((v) => !v) },
          { label: t('talkTypeLink'), onPress: () => setTyping((v) => !v) },
        ]}
      />
    );
  } else if (refused) {
    body = (
      <Refusal
        said={quoted(messages, 1)}
        title={t('talkRefuseTitle')}
        body={t('talkRefuseBody')}
        ask={{ label: t('talkAskPharmacist'), onPress: () => setAskOpen(true) }}
        extra={
          <View style={styles.extra}>
            <Body>{bot!.text}</Body>
            {askOpen && <Caption>{t('talkPharmacistHub')}</Caption>}
            {emergency && (
              <>
                <CallButton number={sosNumber} onPress={() => void getSosConfig()
                  .then((c) => callNumber(sosNumber, router, c.demo), () => callNumber(sosNumber, router))} />
                <Button label={t('talkSos')} variant="secondary" onPress={() => router.push('/(tabs)/sos')} />
              </>
            )}
            {typeLink}
          </View>
        }
        kept={cart.length ? {
          art: <View style={styles.keptArt}>{cart.slice(0, 2).map((i) => <Art key={i.product_id} name={artFor(i.name)} width={40} />)}</View>,
          text: cart.length === 1 ? t('talkKeptOne') : t('talkKept', { n: cart.length }),
          view: { label: t('talkView'), onPress: () => router.push('/cart') },
        } : undefined}
        bar={bar}
      />
    );
  } else {
    const total = rupees(cartSubtotalPaise(cart));
    body = (
      <Ordering
        said={[
          ...(quoted(messages, 1) ? [{ me: true, strong: true, text: quoted(messages, 1) }] : []),
        ]}
        reply={busy ? '…' : bot!.text}
        bar={bar}
        listTitle={t('talkOrder')}
        items={cart.map((i) => ({
          id: i.product_id,
          art: <Art name={artFor(i.name)} width={64} />,
          name: i.name,
          sub: t('talkQty', { qty: i.qty, price: rupees(i.price_paise) }),
          price: rupees(i.qty * i.price_paise),
          undo: i.product_id in undo ? () => {
            useAppStore.getState().setQty(i.product_id, undo[i.product_id]!);
            setUndo((u) => Object.fromEntries(Object.entries(u).filter(([id]) => id !== i.product_id)));
          } : undefined,
        }))}
        totalLabel={t('talkItems')}
        total={total}
        totalNote={t('talkDelivery')}
        cta={{ label: t('talkViewCartTotal', { total }), onPress: () => router.push('/cart') }}
      />
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <TalkPage
        onBack={() => router.back()}
        sound={{
          on: soundOn,
          label: t(soundOn ? 'talkSoundOn' : 'talkSilent'),
          a11y: t(soundOn ? 'talkSoundOffA11y' : 'talkSoundOnA11y'),
          onPress: () => {
            if (soundOn) {
              Speech.stop();
              player.pause();
            } else if (bot?.from === 'bot') say(bot);
            setSoundOn(!soundOn);
          },
        }}
      >
        {body}
        {alert}
        {input}
        {!listening && !refused && !typing ? typeLink : null}
      </TalkPage>
    </KeyboardAvoidingView>
  );
}

const quoted = (messages: Message[], back: number) => {
  const mine = messages.filter((m) => m.from === 'me');
  const m = mine[mine.length - back];
  return m ? `“${m.text}”` : '';
};
const artFor = (name: string) => packArt({ name, pack_size: null, needs_prescription: false });

// The design's string; while recording it rises with the mic level.
function Wave({ recording, level }: { recording: boolean; level?: number }) {
  const { reduced } = useMotion();
  const loud = recording ? Math.max(0, Math.min(1, ((level ?? -60) + 60) / 60)) : 0;
  const v = useSharedValue(1);
  useEffect(() => {
    v.value = reduced ? 1 : withTiming(recording ? 0.3 + loud : 0.15, { duration: 80 });
  }, [recording, loud, reduced, v]);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: v.value }] }));
  return (
    <Animated.View style={style}>
      <Scene xml={scenes.wave} width={390} height={300} />
    </Animated.View>
  );
}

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
  const size = 88;
  const circle = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View>
      {recording && !reduced && <Animated.View style={[styles.ring, circle, outer, { opacity: 0.12 }]} />}
      {recording && <Animated.View style={[styles.ring, circle, inner, { opacity: 0.25 }]} />}
      <Animated.View style={button}>
        <Pressable
          {...press}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={[circle, styles.mic, disabled && { opacity: 0.4 }]}
        >
          <Icon name="mic" size={32} color={theme.colors.ink} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  mic: { alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.accent },
  ring: { position: 'absolute', backgroundColor: theme.colors.error },
  input: { height: 48, marginHorizontal: 20, marginBottom: 8, borderRadius: theme.radius.input, paddingHorizontal: 16, borderWidth: 1, borderColor: theme.colors.border, backgroundColor: theme.colors.surface, fontFamily: theme.fonts.regular, fontSize: 15, color: theme.colors.ink },
  error: { color: theme.colors.error, marginHorizontal: 20, marginVertical: 8 },
  typeLink: { minHeight: theme.spacing.minTapTarget, alignItems: 'center', justifyContent: 'center' },
  typeLinkText: { fontFamily: theme.fonts.semibold, fontSize: 15 },
  keptArt: { flexDirection: 'row', gap: 6 },
  extra: { gap: 8, marginTop: 12, marginHorizontal: 20 },
});
