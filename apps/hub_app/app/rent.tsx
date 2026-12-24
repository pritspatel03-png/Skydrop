// S9-FE-10 · S9x-10, S9x-09 rider pickup: rentals out, back and cleaned. The rider sees size and handling only.
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { theme, haptics } from '@skydrop/ui-native';
import { HubAlert, HubButton, HubScreenTopBar, HubTabBar, useHubLayout, type HubTab } from '../components/hub';
import { HubCheckIn, PhonePickup, type Result } from '../components/design/S9x10';
import { api, apiBaseUrl } from '../lib/api';
import { useHubStore } from '../lib/store';
import { enqueue, flush, getRentals, sameTag, type Queued, type RentalTask } from '../lib/s9';

const h = theme.hub;
const base = (id: string) => `/api/v1/hub/rentals/${id}`;
const NEXT: Record<string, string> = {
  paid: 'Check out', checked_out: 'Hand to rider', delivering: 'Delivered', return_booked: 'Rider pickup', late: 'Rider pickup',
  picked_up: 'Check in', delivery_failed: 'Check in',
};
const RESULTS = [
  ['fine', 'Fine', 'Deposit goes back today'], ['dirty', 'Dirty', 'Cleaned, deposit goes back'],
  ['missing', 'Missing', 'A second person decides'], ['damaged', 'Damaged', 'A second person decides'],
] as const;

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
/** The phone pickup and the tablet check-in are whole screens of their own; the other steps are cards. */
const fullScreen = (task: RentalTask, wide: boolean) =>
  ['return_booked', 'late'].includes(task.status) || (wide && ['picked_up', 'delivery_failed'].includes(task.status));

function Task({ task, done, onBack, wide }: { task: RentalTask; done: (queued: number) => void; onBack: () => void; wide: boolean }) {
  const stage = task.status === 'paid' ? 'out' : ['return_booked', 'late'].includes(task.status) ? 'pickup' : ['picked_up', 'delivery_failed'].includes(task.status) ? 'in' : null;
  const [tag, setTag] = useState('');
  const [ticked, setTicked] = useState<string[]>([]);
  const [shot, setShot] = useState<string | null>(null);
  const [result, setResult] = useState<Result>();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const run = async (...jobs: Queued[]) => {
    setBusy(true);
    setError('');
    try {
      const waiting = await enqueue(...jobs);
      haptics.success();
      done(waiting);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const photo: Queued[] = shot && stage ? [{ path: `${base(task.id)}/photos`, photo: { uri: shot, stage } }] : [];
  const tagOk = sameTag(tag, task.tag);
  // A photo always; "fine" or "dirty" also means every part is there.
  const ready = (result: string) => !!shot && (result === 'missing' || result === 'damaged' || ticked.length === task.parts.length);
  const before = task.photos.find((p) => p.stage === 'out');

  const wrongTag = tag.length >= task.tag.length && !tagOk ? `Wrong tag. This booking is for ${task.tag}.` : undefined;
  const parts = task.parts.map((p) => ({
    label: p, on: ticked.includes(p), onToggle: () => setTicked((all) => (all.includes(p) ? all.filter((x) => x !== p) : [...all, p])),
  }));
  const takePhoto = () => {
    if (!permission?.granted) return void requestPermission();
    if (shot) return setShot(null);
    void camera.current?.takePictureAsync({ quality: 0.6 }).then((p) => p && setShot(p.uri)).catch(() => setError('The photo did not work. Try again.'));
  };
  const view = shot ? <Image accessibilityLabel="Your photo" source={{ uri: shot }} style={StyleSheet.absoluteFill} />
    : permission?.granted ? <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" /> : null;

  if (stage === 'pickup') {
    return (
      <PhonePickup
        title={`Pickup ${task.id}`}
        onBack={onBack}
        note={`${task.item} only. No people, no rooms. ${(task.weight_g / 1000).toFixed(1)} kg, longest side ${task.max_side_mm / 10} cm.`}
        tag={{ value: tag, onChange: setTag, ok: tagOk, error: wrongTag }}
        parts={parts}
        photo={view}
        code={code}
        onCode={setCode}
        error={error}
        primary={shot
          ? { label: busy ? 'Sending…' : 'Collected', disabled: busy || code.length !== 4, onPress: () => void run(...photo, { path: `/api/v1/rider/rentals/${task.id}/pickup`, body: { tag, parts: ticked, code } }) }
          : { label: permission?.granted ? 'Take photo' : 'Allow camera', camera: true, onPress: takePhoto }}
        extra={
          <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 10 }}>
            {shot && <HubButton label="Retake" variant="outline" xl onPress={takePhoto} />}
            <HubButton label="Customer not there" variant="outline" xl onPress={() => void run({ path: `/api/v1/rider/rentals/${task.id}/absent` })} />
          </View>
        }
      />
    );
  }
  if (stage === 'in' && wide) {
    return (
      <HubCheckIn
        title={`Check in ${task.tag}`}
        sub={`${task.item}, booking ${task.id}`}
        corner={tagOk ? { label: 'Rescan', onPress: () => setTag('') } : { label: 'Back', onPress: onBack }}
        scan={tagOk ? undefined : (
          <View style={{ width: 456, paddingTop: 32, gap: 12 }}>
            <Text style={s.label}>Scan or type the tag</Text>
            <TextInput autoFocus style={s.input} value={tag} onChangeText={setTag} autoCapitalize="characters" accessibilityLabel="Asset tag" placeholder="Tag on the item" />
            {wrongTag && <HubAlert kind="error">{wrongTag}</HubAlert>}
          </View>
        )}
        before={{
          label: before ? `Before, ${day(before.at)}` : 'No photo from before',
          view: before && (
            <Image accessibilityLabel="Before the rental" style={StyleSheet.absoluteFill}
              source={{ uri: before.url.startsWith('/api/') ? apiBaseUrl + before.url : before.url, headers: { Authorization: `Bearer ${useHubStore.getState().accessToken}` } }} />
          ),
        }}
        now={{
          label: `Now, ${day(new Date().toISOString())}`,
          view: <>{view}<View style={s.shutter}><HubButton label={shot ? 'Retake' : permission?.granted ? 'Take photo' : 'Allow camera'} onPress={takePhoto} /></View></>,
        }}
        parts={parts}
        result={result && ready(result) ? result : undefined}
        blocked={(r) => !ready(r)}
        onResult={setResult}
        note={!shot ? 'Take the photo first.' : RESULTS.find(([r]) => r === result)?.[2] ?? 'Choose one.'}
        error={error}
        save={{ label: busy ? 'Sending…' : 'Save', disabled: busy || !result || !ready(result), onPress: () => void run(...photo, { path: `${base(task.id)}/inspect`, body: { result, parts: ticked } }) }}
      />
    );
  }

  if (!stage) {
    return (
      <View style={s.card}>
        <Text style={s.h2}>{task.tag} {task.item}</Text>
        {!!error && <HubAlert kind="error">{error}</HubAlert>}
        {task.status === 'checked_out'
          ? <HubButton label="Hand to rider" xl onPress={() => void run({ path: `${base(task.id)}/dispatch` })} />
          : (
            <View style={{ gap: 10 }}>
              <HubButton label="Delivered" xl onPress={() => void run({ path: `${base(task.id)}/delivered`, body: { ok: true } })} />
              <HubButton label="Could not deliver" variant="outline" xl onPress={() => void run({ path: `${base(task.id)}/delivered`, body: { ok: false } })} />
            </View>
          )}
      </View>
    );
  }
  return (
    <View style={s.card}>
      <Text style={s.h2}>{NEXT[task.status]} {task.id}: {task.item}</Text>
      <Text style={s.label}>1. Scan or type the tag</Text>
      <TextInput style={s.input} value={tag} onChangeText={setTag} autoCapitalize="characters" accessibilityLabel="Asset tag" placeholder="Tag on the item" />
      {tag.length >= task.tag.length && !tagOk && <HubAlert kind="error">Wrong tag. This booking is for {task.tag}.</HubAlert>}
      {tagOk && (
        <>
          <Text style={s.label}>2. Tick the parts</Text>
          {task.parts.map((p) => {
            const on = ticked.includes(p);
            return (
              <Pressable key={p} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={s.part}
                onPress={() => setTicked(on ? ticked.filter((x) => x !== p) : [...ticked, p])}>
                <Text style={s.text}>{on ? '☑' : '☐'} {p}</Text>
              </Pressable>
            );
          })}
          <Text style={s.label}>3. Photo, now</Text>
          {stage === 'in' && before && (
            <Image accessibilityLabel="Before the rental" style={s.photo}
              source={{ uri: before.url.startsWith('/api/') ? apiBaseUrl + before.url : before.url, headers: { Authorization: `Bearer ${useHubStore.getState().accessToken}` } }} />
          )}
          {!permission?.granted ? <HubButton label="Allow camera" xl onPress={() => void requestPermission()} /> : (
            <>
              <View style={s.photo}>{shot ? <Image source={{ uri: shot }} style={StyleSheet.absoluteFill} /> : <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" />}</View>
              <HubButton label={shot ? 'Retake' : 'Take photo'} variant="outline" xl
                onPress={() => { if (shot) setShot(null); else void camera.current?.takePictureAsync({ quality: 0.6 }).then((p) => p && setShot(p.uri)); }} />
            </>
          )}
          {!!error && <HubAlert kind="error">{error}</HubAlert>}
          {stage === 'out' && (
            <HubButton label={busy ? 'Sending…' : 'Check out'} xl variant={shot && ticked.length === task.parts.length && !busy ? 'primary' : 'disabled'}
              onPress={() => void run(...photo, { path: `${base(task.id)}/check-out`, body: { tag, parts: ticked } })} />
          )}
          {stage === 'in' && (
            <View style={s.results}>
              {RESULTS.map(([result, label, what]) => (
                <Pressable key={result} accessibilityRole="button" disabled={busy || !ready(result)}
                  accessibilityState={{ disabled: busy || !ready(result) }} style={[s.result, !ready(result) && { opacity: 0.4 }]}
                  onPress={() => void run(...photo, { path: `${base(task.id)}/inspect`, body: { result, parts: ticked } })}>
                  <Text style={s.h2}>{label}</Text>
                  <Text style={s.text}>{what}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

export default function Rent() {
  const router = useRouter();
  const qc = useQueryClient();
  const { page, wide } = useHubLayout();
  const user = useHubStore((x) => x.user);
  const [openId, setOpenId] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(0);
  const q = useQuery({
    queryKey: ['hub-rentals'], refetchInterval: 15000,
    queryFn: async () => { setWaiting(await flush().catch(() => 0)); return getRentals(); },
  });
  const [error, setError] = useState('');
  const unitAction = (tag: string, path: string) => void api.post(`/api/v1/hub/assets/${tag}/${path}`, {})
    .then(() => qc.invalidateQueries({ queryKey: ['hub-rentals'] })).catch((e: Error) => setError(e.message));
  const open = q.data?.items.find((x) => x.id === openId);
  const onTab = (k: HubTab) => router.replace(k === 'stock' ? '/inventory' : k === 'rx' ? '/prescriptions' : '/orders');
  const finish = (n: number) => { setWaiting(n); setOpenId(null); void qc.invalidateQueries({ queryKey: ['hub-rentals'] }); };
  if (open && fullScreen(open, wide)) {
    return (
      <View style={page}>
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          <Task key={open.id + open.status} task={open} wide={wide} onBack={() => setOpenId(null)} done={finish} />
        </SafeAreaView>
        <HubTabBar active="rent" onPress={onTab} isPharmacist={user?.is_pharmacist ?? false} />
      </View>
    );
  }
  return (
    <View style={page}>
      <HubScreenTopBar title={open ? open.tag : 'Rentals'} sub="Simulated data" onBack={() => (open ? setOpenId(null) : router.replace('/orders'))} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        {waiting > 0 && <HubAlert kind="error">{`Offline: ${waiting} steps will be sent when you are back online.`}</HubAlert>}
        {q.isLoading && <Text style={s.text}>Loading…</Text>}
        {q.isError && <><HubAlert kind="error">{(q.error as Error).message}</HubAlert><HubButton label="Try again" onPress={() => void q.refetch()} /></>}
        {!!error && <HubAlert kind="error">{error}</HubAlert>}
        {open ? (
          <Task key={open.id + open.status} task={open} wide={wide} onBack={() => setOpenId(null)} done={finish} />
        ) : (
          <>
            {q.data && !q.data.items.length && <Text style={s.text}>Nothing to send out or check in.</Text>}
            {q.data?.items.map((x) => (
              <Pressable key={x.id} accessibilityRole="button" style={s.card} onPress={() => setOpenId(x.id)}>
                <Text style={s.h2}>{NEXT[x.status] ?? x.status}: {x.tag} {x.item}</Text>
                <Text style={s.text}>{x.id}, {x.from} to {x.to}</Text>
              </Pressable>
            ))}
            {!!q.data?.units.length && <Text style={s.label}>Cleaning and repair</Text>}
            {q.data?.units.map((u) => (
              <View key={u.tag} style={s.card}>
                <Text style={s.h2}>{u.tag} {u.item}: {u.needs_check ? 'needs safety check' : u.status}</Text>
                {u.status === 'cleaning' && <HubButton label="Cleaned" xl onPress={() => unitAction(u.tag, 'cleaned')} />}
                {u.needs_check && <HubButton label="Safety check done" variant="outline" xl onPress={() => unitAction(u.tag, 'safety-check')} />}
              </View>
            ))}
          </>
        )}
      </ScrollView>
      <HubTabBar active="rent" onPress={onTab} isPharmacist={user?.is_pharmacist ?? false} />
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: h.bgCard, borderRadius: 16, borderWidth: 1, borderColor: h.lineCard, padding: 16, gap: 10, minHeight: 56 },
  h2: { fontFamily: theme.fonts.heading, fontSize: 20, color: h.ink },
  label: { fontFamily: theme.fonts.bold, fontSize: 18, color: h.ink },
  text: { fontFamily: theme.fonts.regular, fontSize: 16, color: h.slate },
  input: { minHeight: 56, borderWidth: 1, borderColor: h.lineInput, borderRadius: 14, paddingHorizontal: 14, fontSize: 20, color: h.ink, backgroundColor: h.bgCard },
  part: { minHeight: 56, justifyContent: 'center' },
  photo: { height: 260, borderRadius: 8, overflow: 'hidden', backgroundColor: h.bgSand },
  shutter: { position: 'absolute', left: 0, right: 0, bottom: 14, alignItems: 'center' },
  results: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  result: { minWidth: 252, flexGrow: 1, minHeight: 104, borderRadius: 18, borderWidth: 2, borderColor: h.ink, padding: 14, gap: 4 },
});
