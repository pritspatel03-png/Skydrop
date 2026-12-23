import { preview as galleryScene } from '../../visual/seed';
import Animated, { FadeIn } from 'react-native-reanimated';
import { theme, ScanLine, haptics, useMotion } from '@skydrop/ui-native';
import { useEffect, useRef, useState } from 'react';
import { View, Image, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { getDocumentAsync } from 'expo-document-picker';
import { useMutation } from '@tanstack/react-query';
import { Scene } from '@skydrop/ui-native/src/art';
import { RxView } from '../../components/design/RC05';
import { scenes } from '../../components/design/scenes-rc05';
import { formatPaise } from '@skydrop/shared';
import { useT } from '../../lib/i18n';
import { usePrescription } from '../../lib/rx';
import { useAppStore } from '../../lib/store';
import { api, apiBaseUrl } from '../../lib/api';

export default function Prescriptions() {
  const t = useT();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { defaultDropPoint: drop, setRxId, accessToken, addToCart, setQty } = useAppStore();
  const query = usePrescription();
  const rx = query.data;
  const [error, setError] = useState('');
  const { reduced } = useMotion();
  const [preview, setPreview] = useState<{ id: string; uri: string } | null>(() =>
    galleryScene('S5x-02--reading', 'S5x-02--read')
      ? { id: 'rx', uri: 'http://10.0.2.2:18080/test.png' }
      : null,
  );
  const [progress, setProgress] = useState<number | null>(null);
  const previous = useRef(rx);
  useEffect(() => {
    if (
      rx?.status === 'approved' &&
      previous.current?.id === rx.id &&
      previous.current.status !== 'approved'
    )
      haptics.success();
    previous.current = rx;
  }, [rx]);
  const upload = useMutation({
    mutationFn: async () => {
      setError('');
      if (!drop) return router.push('/drop-point');
      const pick = await getDocumentAsync({
        type: ['image/jpeg', 'image/png', 'application/pdf'],
        copyToCacheDirectory: true,
      });
      if (pick.canceled) return;
      const asset = pick.assets[0];
      if ((asset.size ?? 0) > 5242880) return setError(t('rxLarge'));
      const form = new FormData();
      form.append('hub_id', drop.hub_id);
      form.append('file', {
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType,
      } as unknown as Blob);
      const res = await new Promise<XMLHttpRequest>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open('POST', apiBaseUrl + '/api/v1/uploads/prescriptions');
        request.setRequestHeader('Authorization', 'Bearer ' + accessToken);
        request.timeout = 90000;
        request.upload.onprogress = (e) => {
          if (e.lengthComputable && e.total) setProgress(e.loaded / e.total);
        };
        request.onerror =
          request.ontimeout =
          request.onabort =
            () => reject(new Error('Upload failed'));
        request.onload = () => resolve(request);
        setProgress(0);
        request.send(form);
      }).finally(() => setProgress(null));
      if (res.status < 200 || res.status >= 300)
        return setError(t(res.status === 413 ? 'rxLarge' : 'rxError'));
      const id = JSON.parse(res.responseText).file_id;
      setPreview(asset.mimeType?.startsWith('image/') ? { id, uri: asset.uri } : null);
      setRxId(id);
    },
  });
  const consent = useMutation({
    mutationFn: (body: { item_id: string; accepted: boolean }) =>
      api.post('/api/v1/prescriptions/' + rx!.id + '/consent', body),
    onSuccess: async () => {
      await query.refetch();
    },
  });
  const addToOrder = () => {
    for (const item of rx!.items) {
      const choice = item.accepted && item.generic_offer ? item.generic_offer : item;
      setQty(item.product_id, 0);
      if (item.generic_offer) setQty(item.generic_offer.product_id, 0);
      addToCart(
        { product_id: choice.product_id, name: choice.name, price_paise: choice.price_paise },
        item.qty,
      );
    }
    router.push('/cart');
  };
  const accepted = (item: NonNullable<typeof rx>['items'][number]) =>
    item.accepted && item.generic_offer ? item.generic_offer : item;
  const open = !!rx && !rx.order_id;
  const offers = rx?.items.filter((i) => i.generic_offer && !rx.order_id) ?? [];
  const undecided = offers.some((i) => i.accepted == null);
  const plain = rx?.items.filter((i) => !offers.includes(i)) ?? [];
  const sum = (price: (item: (typeof plain)[number]) => number) =>
    rx!.items.reduce((total, i) => total + price(i) * i.qty, 0);
  const total =
    rx?.status === 'approved' && open && !undecided && rx.items.length
      ? sum((i) => accepted(i).price_paise)
      : null;
  const saved = total === null ? 0 : sum((i) => i.price_paise) - total;

  const status = rx?.status;
  const reading = progress !== null || status === 'uploaded';
  const refused = status === 'needs_info' || status === 'rejected';
  const title = !rx
    ? t(progress !== null ? 'rxReading' : 'rxHeader')
    : reading
      ? t('rxReading')
      : rx.order_id
        ? t('rxLinked')
        : status === 'approved'
          ? t('rxApproved')
          : status === 'rejected'
            ? t('rxRejected')
            : status === 'needs_info'
              ? t('rxMore')
              : rx.lines?.length
                ? t('rxReadLines', { n: rx.lines.length })
                : t('rxWaiting');

  const page =
    preview && preview.id === rx?.id ? (
      <Animated.View
        entering={reduced ? undefined : FadeIn.duration(150)}
        style={[styles.preview, { height: reading ? 430 : 260 }]}
      >
        <Image source={{ uri: preview.uri }} resizeMode="contain" style={styles.image} />
        {reading && <ScanLine height={430} />}
      </Animated.View>
    ) : null;
  const lines = status === 'pending_review' ? rx?.lines : undefined;

  const pick = () => upload.mutate();
  const another = { label: t('rxAnother'), disabled: upload.isPending, onPress: pick };
  const choose = {
    label: t(drop ? 'rxFile' : 'rxChoose'),
    disabled: upload.isPending,
    onPress: pick,
  };

  return (
    <RxView
      dark={reading}
      header={t('rxTitle')}
      onBack={router.canGoBack() ? () => router.back() : undefined}
      hero={
        status === 'approved' && !reading ? (
          <Scene xml={scenes.counter} width={width} height={214} fit="slice" />
        ) : undefined
      }
      title={title}
      sub={
        reading
          ? t('rxOnlyReads')
          : rx && !refused
            ? (rx.pharmacist_note ?? (lines?.length ? t('rxWaiting') : undefined))
            : undefined
      }
      art={
        !rx && !reading ? (
          <Scene xml={scenes.needPhoto} width={width} height={(width * 286) / 390} fit="slice" />
        ) : lines?.length ? (
          <View style={styles.lines}>
            {page}
            <Text style={styles.readNote}>{t('rxRead')}</Text>
            {lines.map((line, i) => (
              <Text key={i} style={styles.line}>
                {line}
              </Text>
            ))}
          </View>
        ) : (
          page
        )
      }
      body={
        reading
          ? undefined
          : !rx
            ? `${t('rxLay')} ${t('rxDisclaimer')}`
            : status === 'pending_review'
              ? t('rxNoAdvice')
              : undefined
      }
      quote={
        refused && rx?.pharmacist_note
          ? {
              avatar: <Scene xml={scenes.pharmacist} width={56} height={56} />,
              text: rx.pharmacist_note,
              by: t('rxPharmacist'),
            }
          : undefined
      }
      offers={offers.map((item) => {
        const offer = item.generic_offer!;
        const top = Math.max(item.price_paise, offer.price_paise, 1);
        const choice = (value: boolean, label: string, price: number) => ({
          key: String(value),
          label,
          price: formatPaise(price),
          share: price / top,
          on: item.accepted === value,
          disabled: consent.isPending,
          onPress: () => consent.mutate({ item_id: item.id, accepted: value }),
        });
        return {
          key: item.id,
          title: `${item.name} × ${item.qty}`,
          hint: t('rxSameSalt'),
          choices: [
            choice(true, `${t('rxGeneric')}: ${offer.name}`, offer.price_paise),
            choice(false, t('rxBrand'), item.price_paise),
          ],
        };
      })}
      items={plain.map((i): [string, string] => [
        `${accepted(i).name} × ${i.qty}`,
        formatPaise(accepted(i).price_paise * i.qty),
      ])}
      total={
        total === null
          ? undefined
          : {
              value: formatPaise(total),
              saving: saved > 0 ? t('rxSaving', { amount: formatPaise(saved) }) : undefined,
            }
      }
      progress={progress}
      error={
        error || upload.error || query.error
          ? error || t('rxError')
          : consent.error
            ? t('rxConsentError')
            : undefined
      }
      primary={
        status === 'approved' && open && !reading
          ? {
              label: total === null ? t('rxAdd') : t('rxAddTotal', { total: formatPaise(total) }),
              disabled: consent.isPending || undecided,
              onPress: addToOrder,
            }
          : !rx || refused
            ? choose
            : undefined
      }
      secondary={rx && !refused ? [another] : undefined}
      note={!rx && !reading ? t('rxTypes') : undefined}
    />
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', overflow: 'hidden', backgroundColor: theme.colors.sandSoft },
  image: { width: '100%', height: '100%' },
  lines: { backgroundColor: theme.colors.sandSoft, paddingVertical: 12 },
  readNote: {
    fontFamily: theme.fonts.semibold,
    color: theme.colors.muted,
    fontSize: 14,
    marginHorizontal: 20,
    marginVertical: 6,
  },
  line: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.ink,
    fontSize: 17,
    lineHeight: 23,
    marginHorizontal: 20,
    paddingVertical: 8,
  },
});
