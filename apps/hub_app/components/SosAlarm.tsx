// S9-FE-06 · S9x-08, S9x-09: nobody can miss an SOS, and the next step is always one button.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, Vibration, View, useWindowDimensions } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { theme, haptics } from '@skydrop/ui-native';
import { useHubStore } from '../lib/store';
import { getAlerts, kitChecked, loadDuty, ringing, saveDuty, setDuty, sosAction, type SosAlert } from '../lib/s9';

const h = theme.hub;

function Big({ label, onPress, outline }: { label: string; onPress: () => void; outline?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.button, outline ? s.outline : s.primary]}>
      <Text style={[s.buttonText, outline && { color: theme.colors.surface }]}>{label}</Text>
    </Pressable>
  );
}

export function SosAlarm() {
  const user = useHubStore((x) => x.user);
  const qc = useQueryClient();
  const { width } = useWindowDimensions();
  const staff = user?.role === 'hub_staff' || user?.role === 'admin';
  const [duty, setOnDuty] = useState(false);
  const [dutyFailed, setDutyFailed] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const [frame, setFrame] = useState(true);

  const alerts = useQuery({ queryKey: ['hub-sos'], queryFn: getAlerts, enabled: !!staff && duty, refetchInterval: 2000 });
  const items = alerts.data?.items ?? [];
  const alarm = duty ? ringing(items, user?.id) : undefined;
  const current: SosAlert | undefined = alarm ?? items.find((r) => r.id === openId);

  const deaf = duty && (dutyFailed || alerts.isError);
  useEffect(() => { setPhone(''); setError(''); setConfirm(''); }, [current?.id]);

  // Opening the app again must not quietly take this hub off duty.
  useEffect(() => { void loadDuty().then(setOnDuty, () => {}); }, []);
  const switchDuty = (on: boolean) => { setOnDuty(on); void saveDuty(on).catch(() => {}); };

  // The server forgets a hub 90 s after its last "on duty".
  useEffect(() => {
    if (!duty || !staff) return;
    const beat = () => void setDuty(true).then(() => setDutyFailed(false), () => setDutyFailed(true));
    beat();
    const t = setInterval(beat, 30_000);
    // Never sends "off": that would silence the whole hub. A hub with no heartbeat expires by itself.
    return () => clearInterval(t);
  }, [duty, staff]);

  useEffect(() => {
    if (!alarm) return;
    Vibration.vibrate([0, 500, 500], true);
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    const tone = createAudioPlayer(require('../assets/alarm.wav'));
    tone.loop = true;
    tone.play();
    AccessibilityInfo.announceForAccessibility(`SOS request. ${alarm.item.name}`);
    let reduced = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => { reduced = v; });
    const t = setInterval(() => { setNow(Date.now()); }, 250);
    const blink = setInterval(() => setFrame((f) => reduced || !f), 500); // 1 Hz, well under 3 flashes a second
    return () => { Vibration.cancel(); tone.pause(); tone.remove(); clearInterval(t); clearInterval(blink); };
  }, [alarm?.id]);

  if (!staff) return null;

  const run = (path: string, body: object = {}, leave = false) => {
    setError('');
    void sosAction<{ phone?: string }>(current!.id, path, body)
      .then((out) => {
        if (path === 'call') setPhone(out.phone ?? 'No number');
        if (leave) setOpenId(null);
        return qc.invalidateQueries({ queryKey: ['hub-sos'] });
      })
      .catch((e: Error) => setError(e.message));
  };

  // Ending a request takes two taps, and the screen stays until the server agrees.
  const end = (path: string, label: string, body: object = {}) => (
    <Big outline label={confirm === path ? `Tap again: ${label}` : label}
      onPress={() => { if (confirm !== path) return setConfirm(path); setConfirm(''); run(path, body, true); }} />
  );

  if (!current) {
    const mine = items.filter((r) => !['closed', 'cancelled'].includes(r.status));
    return (
      <View style={s.strip} pointerEvents="box-none">
        {mine.map((r) => (
          <Pressable key={r.id} accessibilityRole="button" style={s.chip} onPress={() => { setOpenId(r.id); setPhone(''); }}>
            <Text style={s.chipText}>Open {r.id}</Text>
          </Pressable>
        ))}
        {alerts.data?.used_kits?.map((kit) => (
          <Pressable key={kit} accessibilityRole="button" style={s.chip}
            onPress={() => { if (confirm !== kit) return setConfirm(kit); setConfirm(''); void kitChecked(kit).then(() => qc.invalidateQueries({ queryKey: ['hub-sos'] }), () => {}); }}>
            <Text style={s.chipText}>{confirm === kit ? `Checked and packed? Tap again: ${kit}` : `Restock ${kit}`}</Text>
          </Pressable>
        ))}
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: duty }} style={[s.chip, duty && s.onDuty, deaf && { backgroundColor: h.rose }]}
          onPress={() => { if (!duty) { Vibration.vibrate(800); haptics.heavy(); } switchDuty(!duty); }}>
          <Text style={s.chipText}>{deaf ? 'NOT receiving SOS alerts. Check the connection.' : duty ? 'SOS duty on' : 'SOS duty off: tap to check the alarm'}</Text>
        </Pressable>
      </View>
    );
  }

  const seconds = Math.max(0, Math.floor((now - Date.parse(current.sent_at)) / 1000));
  const unpacked = current.kits.filter((k) => k.status === 'assigned');
  const phoneLayout = width < 700;
  return (
    <View style={[s.alert, { borderWidth: alarm && frame ? 12 : 0 }]} accessibilityViewIsModal>
      <ScrollView contentContainerStyle={{ padding: phoneLayout ? 20 : 40, gap: 16 }}>
        {current.demo && <Text style={s.demo}>Demonstration. No help will be sent.</Text>}
        {alarm && <Text style={[s.seconds, phoneLayout && { fontSize: 96, lineHeight: 108 }]}>{seconds} s</Text>}
        {current.status === 'cannot_deliver' && <Text style={s.error}>Nothing could be sent. Ring them back.</Text>}
        <Text style={s.title}>{current.first_name ?? 'Someone'} asks for {current.kind === 'hospital' ? `${current.qty} ${current.item.name}` : current.item.name}</Text>
        <Text style={s.where}>{[current.place.label, current.place.landmark].filter(Boolean).join(', ') || current.id}</Text>
        <Text style={s.text}>
          {current.call_choice === 'cannot_call' ? 'They cannot call 112. Ring them now.' : current.call_choice === 'someone_calling' ? 'Someone there is calling 112.' : current.call_choice === 'called' ? 'They say they have called 112.' : ''}
        </Text>
        {alarm && (
          <View style={s.track} accessible={false}>
            <View style={[s.fill, { width: `${Math.min(100, (seconds / 30) * 100)}%` }]} />
          </View>
        )}
        {current.kits.map((k) => (
          <View key={k.kit_id} style={s.kit}>
            <Text style={s.code}>{k.kit_id === 'box' ? 'Cold box' : k.kit_id}</Text>
            <Text style={[s.text, { flex: 1 }]}>{k.vehicle === 'drone' ? 'Drone' : 'Rider'} {k.name}</Text>
            {!alarm && k.status === 'assigned'
              ? <Pressable accessibilityRole="button" style={s.kitButton} onPress={() => run('packed', k.kit_id === 'box' ? {} : { kit_id: k.kit_id })}><Text style={s.buttonText}>Packed</Text></Pressable>
              : <Text style={s.text}>{k.status === 'assigned' ? 'to pack' : k.status}</Text>}
          </View>
        ))}
        {!!error && <Text style={s.error} accessibilityRole="alert">{error}</Text>}
        {!!phone && <Text style={s.where}>{phone}</Text>}
        {alarm ? (
          <>
            <Big label="I’ve got this" onPress={() => { setOpenId(current.id); run('acknowledge'); }} />
            <Big outline label="I can’t. Keep ringing on the others" onPress={() => switchDuty(false)} />
          </>
        ) : (
          <>
            <Text style={s.text}>{unpacked.length ? 'Take the kit from the shelf, scan its code and press Packed.' : 'Everything has left. Ring back to check it is in hand.'}</Text>
            <Big outline label="Ring back" onPress={() => run('call')} />
            <Big outline label="It is in their hand" onPress={() => run('in-hand')} />
            {end('close', 'Close the request')}
            {end('cannot-deliver', 'We can’t bring this', { reason: 'HUB_CANNOT' })}
            <Big label="Back to my work" onPress={() => setOpenId(null)} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  strip: { position: 'absolute', right: 12, bottom: 76, alignItems: 'flex-end', gap: 8 },
  chip: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 16, borderRadius: theme.radius.pill, backgroundColor: h.ink },
  onDuty: { backgroundColor: h.leaf },
  chipText: { fontFamily: theme.fonts.bold, fontSize: 15, color: theme.colors.surface },
  alert: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: h.ink, borderColor: theme.colors.surface },
  demo: { backgroundColor: h.navInactive, color: h.ink, textAlign: 'center', padding: 10, fontFamily: theme.fonts.semibold, fontSize: 16 },
  seconds: { fontFamily: theme.fonts.headingX, fontSize: 168, lineHeight: 184, color: theme.colors.surface },
  title: { fontFamily: theme.fonts.heading, fontSize: 40, lineHeight: 48, color: theme.colors.surface },
  where: { fontFamily: theme.fonts.semibold, fontSize: 26, color: theme.colors.surface },
  text: { fontFamily: theme.fonts.regular, fontSize: 18, color: theme.colors.surface },
  error: { fontFamily: theme.fonts.bold, fontSize: 18, color: theme.colors.surface, backgroundColor: h.rose, padding: 12 },
  track: { height: 12, borderRadius: 6, backgroundColor: h.slate },
  fill: { height: 12, borderRadius: 6, backgroundColor: h.marigold },
  kit: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 72 },
  code: { fontFamily: theme.fonts.headingX, fontSize: 40, color: theme.colors.surface },
  kitButton: { minHeight: 56, justifyContent: 'center', paddingHorizontal: 20, borderRadius: 16, backgroundColor: h.marigold },
  button: { minHeight: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primary: { backgroundColor: h.marigold, minHeight: 128 },
  outline: { borderWidth: 2, borderColor: theme.colors.surface },
  buttonText: { fontFamily: theme.fonts.headingX, fontSize: 24, color: h.ink, textAlign: 'center' },
});
