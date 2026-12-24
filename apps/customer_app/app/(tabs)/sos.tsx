// S9-FE-03 · S9x-02: call first, choose, confirm the place. No hold, slide or countdown anywhere.
import { ApiError } from '@skydrop/shared';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin } from 'lucide-react-native';
import { Screen, theme } from '@skydrop/ui-native';
import { MapPicker } from '../../components/MapPicker';
import { Scene } from '@skydrop/ui-native/src/art';
import { SosCallFirst, SosItems, SosPlace, SosTop } from '../../components/design/S9x02';
import { scenes } from '../../components/design/scenes-s9x02';
import { SosFollow } from '../../components/SosFollow';
import { CallButton, Choice, DemoNotice } from '../../components/SosParts';
import { useT } from '../../lib/i18n';
import { useAppStore } from '../../lib/store';
import { nearbyDropPoints } from '../../lib/catalog';
import { ASK_AGAIN_MS, callNumber, cancelRequest, DEMO_BUILD, flushPending, getRequest, getSosConfig, useSos } from '../../lib/sos';
import { currentPosition } from '../../lib/position';

const ITEMS = [
  { id: 'aed', name: 'AED', sub: 'sosAedSub', art: 'aed' },
  { id: 'first_aid_kit', name: 'First-aid kit', sub: 'sosKitSub', art: 'kit' },
  { id: 'foil_blanket', name: 'Foil blanket', sub: 'sosBlanketSub', art: 'blanket' },
  { id: 'face_shield', name: 'CPR face shield', sub: 'sosShieldSub', art: 'shield' },
] as const;
const AHMEDABAD = { lat: 23.03, lng: 72.56 };

export default function Sos() {
  const t = useT();
  const router = useRouter();
  const qc = useQueryClient();
  const user = useAppStore((s) => s.user);
  const drop = useAppStore((s) => s.defaultDropPoint);
  const { number: chosen, open, pending, resetCount, setNumber, setOwner, queue, renew, clear } = useSos();
  const [step, setStep] = useState<'call' | 'item' | 'place'>('call');
  const [choice, setChoice] = useState('called');
  const [item, setItem] = useState<(typeof ITEMS)[number]>(ITEMS[0]);
  const [pin, setPin] = useState<{ lat: number; lng: number; moved: boolean }>({ ...AHMEDABAD, moved: false });
  const [landmark, setLandmark] = useState('');
  const [phone, setPhone] = useState('');
  useEffect(() => setStep('call'), [resetCount]); // tapping the tab again goes to its first screen

  // Ask for the position only when a place is needed. Refused or slow: the pin still works by hand.
  const gps = useQuery({ queryKey: ['sos-gps'], enabled: step === 'place', retry: false, staleTime: 30_000, queryFn: currentPosition }).data;

  const config = useQuery({ queryKey: ['sos-config'], queryFn: getSosConfig, retry: false });
  // The saved drop point is only a starting view; the person moves the pin.
  const points = useQuery({ queryKey: ['sos-drop-points'], enabled: !!drop && step === 'place', queryFn: () => nearbyDropPoints(AHMEDABAD.lat, AHMEDABAD.lng, 20) });
  const home = points.data?.items.find((p) => p.id === drop?.id)?.location;

  const serverDemo = config.data?.demo ?? false;
  const demo = DEMO_BUILD || serverDemo;
  const number = chosen ?? (config.data?.emergency_number as '112' | '911' | undefined) ?? '112';
  const call = () => callNumber(number, router, serverDemo);

  // Offline: keep trying with the same key until it goes, or ask after 10 minutes.
  const [, tick] = useState(0);
  const [refused, setRefused] = useState('');
  useEffect(() => {
    if (!pending) return;
    const go = () => {
      tick((n) => n + 1);
      void flushPending().catch((e: unknown) => {
        // Offline or a busy server: keep trying. A refusal will never change by repeating it: say why.
        if (!(e instanceof ApiError) || e.status < 400 || e.status >= 500 || e.status === 401 || e.status === 429) return;
        clear();
        setRefused(e.message);
        setStep('place');
      });
    };
    go();
    const timer = setInterval(go, 5000);
    return () => clearInterval(timer);
  }, [pending?.key, pending?.since]);

  const request = useQuery({
    queryKey: ['sos-request', open?.id], enabled: !!open,
    queryFn: () => getRequest(open!.id, open!.token), refetchInterval: 3000, // shortcut: polls; use the sos:{id} socket if this gets heavy
  });
  useEffect(() => { if (request.data) setOwner(request.data.owner?.name ?? null); }, [request.data, setOwner]);

  const finish = () => { clear(); setStep('item'); };
  let body;
  if (open && request.data) {
    body = (
      <SosFollow r={request.data} onDone={finish}
        onCancel={() => void cancelRequest(open.id, open.token).then((r) => qc.setQueryData(['sos-request', open.id], r)).catch(() => {})} />
    );
  } else if (open) {
    body = (
      <View style={s.body}>
        <Text style={s.title}>{t(request.isError ? 'sosError' : 'sosSent')}</Text>
        <CallButton number={number} onPress={call} />
        {request.isError && <Choice label={t('retry')} onPress={() => void request.refetch()} />}
        {/* An old request this phone can no longer read must not block a new one. */}
        {request.isError && <Choice label={t('sosStartNew')} onPress={clear} />}
      </View>
    );
  } else if (pending) {
    const old = Date.now() - pending.since > ASK_AGAIN_MS;
    body = (
      <View style={s.body}>
        <Text style={s.title} accessibilityRole="header">{t('sosNotSent')}</Text>
        <Text style={s.lead}>{old ? t('sosStillSend') : t('sosRetrying', { number })}</Text>
        <CallButton number={number} onPress={call} />
        {old && <Choice label={t('sosSendNow')} onPress={renew} />}
        <Choice label={t('sosDrop')} onPress={clear} />
      </View>
    );
  } else if (config.data && !config.data.requests) {
    body = (
      <View style={s.body}>
        <Text style={s.title} accessibilityRole="header">{t('sosCallFirst', { number })}</Text>
        <Text style={s.lead}>{t('sosOff')}</Text>
        <CallButton number={number} onPress={call} />
      </View>
    );
  } else if (step === 'call') {
    const answer = (value: string) => () => { setChoice(value); setStep('item'); };
    body = (
      <SosCallFirst
        title={t('sosCallFirst', { number })}
        sub={t('sosNotAmbulance')}
        call={{ label: t('sosCall', { number }), onPress: call }}
        demoNote={demo ? t('sosDemoCall') : undefined}
        then={t('sosThenTell')}
        answers={[
          { label: t('sosCalled'), onPress: answer('called') },
          { label: t('sosSomeoneCalling'), onPress: answer('someone_calling') },
          { label: t('sosCantCall'), onPress: answer('cannot_call') },
        ]}
        hospital={{ label: t('sosHospital'), onPress: () => router.push('/hospital') }}
        number={{
          label: t(number === '911' ? 'sosNumberCanada' : 'sosNumberIndia'),
          change: t('sosChange'),
          onPress: () => setNumber(number === '112' ? '911' : '112'),
        }}
      />
    );
  } else {
    const top = (
      <SosTop
        back={{ label: t('sosBack'), onPress: () => setStep(step === 'place' ? 'item' : 'call') }}
        call={{ label: t('sosCall', { number }), onPress: call }}
      />
    );
    const ready = (pin.moved || !!gps || !!home) && (!!user || phone.trim().length >= 8);
    body = step === 'item' ? (
      <SosItems
        top={top}
        title={t('sosWhat')}
        items={ITEMS.map((it) => ({ id: it.art, name: it.name, sub: t(it.sub), label: it.name, onPress: () => { setItem(it); setStep('place'); } }))}
        free={t('sosFree')}
      />
    ) : (
      <SosPlace
        top={top}
        title={t('sosBringHere')}
        map={
          <>
            <MapPicker key={gps ? 'gps' : home ? 'home' : 'city'} lat={(gps ?? home ?? AHMEDABAD).lat} lng={(gps ?? home ?? AHMEDABAD).lng}
              focus={home && !gps && !pin.moved ? home : null} onCenterChange={(lat, lng) => setPin({ lat, lng, moved: true })} />
            <View pointerEvents="none" style={s.pin}><MapPin size={36} color={theme.colors.primary} /></View>
          </>
        }
        place={pin.moved || gps ? t('sosPinned') : (drop?.name ?? t('sosPinned'))}
        accuracy={gps && !pin.moved ? t('sosGps', { m: gps.accuracy_m ?? '?' }) : drop && !pin.moved ? t('sosSavedPlace') : t('sosMovePin')}
        extra={
          <View style={s.fields}>
            <TextInput style={s.input} value={landmark} onChangeText={setLandmark} placeholder={t('sosLandmark')} accessibilityLabel={t('sosLandmark')} maxLength={120} />
            {!user && <TextInput style={s.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder={t('sosPhone')} accessibilityLabel={t('sosPhone')} maxLength={20} />}
            {!!refused && <Text accessibilityRole="alert" style={s.lead}>{refused}</Text>}
          </View>
        }
        item={{ art: <Scene xml={item.art === 'aed' ? scenes.aedSmall : scenes[item.art]} width={70} height={65.53} />, name: item.name, change: t('sosChange'), onPress: () => setStep('item') }}
        send={{
          label: t('sosSend'),
          // Nothing is sent from a place the person has not seen: wait for the map or the saved point.
          disabled: !ready,
          onPress: () => {
            const at = pin.moved ? pin : gps ?? home!;
            setRefused('');
            queue({ item_id: item.id, call_choice: choice, place: { lat: at.lat, lng: at.lng, accuracy_m: pin.moved ? undefined : gps?.accuracy_m,
              label: pin.moved || gps ? t('sosPinned') : (drop?.name ?? t('sosPinned')) },
              landmark: landmark.trim() || undefined, phone: user ? undefined : phone.trim() });
            setStep('call');
          },
        }}
      />
    );
  }
  return (
    <Screen padded={false}>
      {demo && <DemoNotice />}
      {body}
    </Screen>
  );
}

const s = StyleSheet.create({
  body: { padding: 20, gap: 16 },
  title: { fontFamily: theme.fonts.headingX, fontSize: 36, lineHeight: 42, color: theme.colors.ink },
  lead: { fontFamily: theme.fonts.bold, fontSize: 20, lineHeight: 28, color: theme.colors.ink },
  pin: { position: 'absolute', top: '50%', left: '50%', marginLeft: -18, marginTop: -36 },
  fields: { gap: 8, marginTop: 12, marginHorizontal: 20 },
  input: { minHeight: 52, borderWidth: 1, borderColor: theme.colors.borderInput, borderRadius: theme.radius.input, paddingHorizontal: 14, fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.ink, backgroundColor: theme.colors.surface },
});
