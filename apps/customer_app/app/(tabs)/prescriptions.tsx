import { preview as galleryScene } from '../../visual/seed';
import Animated, { FadeIn, FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { theme, ScanLine, CountUp, haptics, useMotion } from '@skydrop/ui-native';
import { useEffect, useRef, useState } from 'react';
import { View, Image, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { getDocumentAsync } from 'expo-document-picker';
import { useMutation } from '@tanstack/react-query';
import { Screen, H2, Body, Button, Card, Caption } from '@skydrop/ui-native';
import { formatPaise } from '@skydrop/shared';
import { useT } from '../../lib/i18n';
import { usePrescription } from '../../lib/rx';
import { useAppStore } from '../../lib/store';
import { api, apiBaseUrl } from '../../lib/api';

export default function Prescriptions() {
  const t = useT();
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
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ gap: 14, paddingBottom: 32 }}>
        <H2>{t('rxHeader')}</H2>
        <Body>{t('rxInstructions')}</Body>
        <Caption>{t('rxDisclaimer')}</Caption>
        <Button
          label={t(drop ? 'rxUpload' : 'rxChoose')}
          loading={upload.isPending}
          onPress={() => upload.mutate()}
        />
        {progress !== null && (
          <View
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
            style={{ height: 6, borderRadius: 3, backgroundColor: theme.colors.sand }}
          >
            <View
              style={{
                backgroundColor: theme.colors.primary,
                height: 6,
                borderRadius: 3,
                width: (progress * 100 + '%') as `${number}%`,
              }}
            />
          </View>
        )}
        {!!(error || upload.error || query.error) && <Body>{error || t('rxError')}</Body>}
        {rx && (
          <Card style={{ gap: 10 }}>
            {preview?.id === rx.id && (
              <Animated.View
                entering={
                  reduced
                    ? undefined
                    : ZoomIn.withInitialValues({ transform: [{ scale: 0.9 }] }).duration(250)
                }
                style={{
                  height: rx.status === 'uploaded' ? 300 : 160,
                  overflow: 'hidden',
                  borderRadius: 14,
                  backgroundColor: theme.colors.sandSoft,
                }}
              >
                <Image
                  source={{ uri: preview.uri }}
                  resizeMode="contain"
                  style={{ width: '100%', height: rx.status === 'uploaded' ? 300 : 160 }}
                />
                {rx.status === 'uploaded' && <ScanLine height={300} />}
              </Animated.View>
            )}
            <Animated.View key={rx.status} entering={reduced ? undefined : FadeInUp.duration(250)}>
              <H2
                style={
                  rx.status === 'approved'
                    ? {
                        color: theme.colors.success,
                        backgroundColor: theme.hub.leafTint,
                        padding: 12,
                        borderRadius: 12,
                      }
                    : undefined
                }
              >
                {t(
                  rx.status === 'uploaded'
                    ? 'rxReading'
                    : rx.order_id
                      ? 'rxLinked'
                      : rx.status === 'approved'
                        ? 'rxApproved'
                        : rx.status === 'rejected'
                          ? 'rxRejected'
                          : rx.status === 'needs_info'
                            ? 'rxMore'
                            : 'rxWaiting',
                )}
              </H2>
            </Animated.View>
            {rx.pharmacist_note && <Body>{rx.pharmacist_note}</Body>}
            {rx.status === 'pending_review' && !!rx.lines?.length && (
              <Caption>{t('rxRead')}</Caption>
            )}
            {rx.status === 'pending_review' &&
              rx.lines?.map((line, i) => (
                <Animated.View
                  key={i}
                  entering={
                    reduced
                      ? undefined
                      : FadeInDown.withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] })
                          .duration(250)
                          .delay(Math.min(i, 7) * 40)
                  }
                  style={{
                    paddingVertical: 10,
                    borderTopWidth: 1,
                    borderColor: theme.colors.border,
                  }}
                >
                  <Body>{line}</Body>
                </Animated.View>
              ))}
          </Card>
        )}
        {rx?.items.map((item) => (
          <Animated.View
            key={item.id}
            entering={
              reduced
                ? undefined
                : FadeInDown.withInitialValues({ opacity: 0, transform: [{ translateY: 24 }] })
                    .springify()
                    .duration(320)
            }
          >
            <Card style={{ gap: 12 }}>
              <Animated.View
                key={String(item.accepted)}
                entering={reduced ? undefined : FadeIn.duration(150)}
              >
                <Body>
                  {item.accepted && item.generic_offer ? item.generic_offer.name : item.name} ×{' '}
                  {item.qty}
                </Body>
              </Animated.View>
              {item.generic_offer && !rx.order_id && (
                <>
                  {item.price_paise > 0 && (
                    <CountUp
                      duration={400}
                      style={{ fontSize: 26, color: theme.colors.success, fontWeight: '800' }}
                      to={Math.round(100 * (1 - item.generic_offer.price_paise / item.price_paise))}
                      format={(n) => Math.round(n) + '%'}
                    />
                  )}
                  <Button
                    disabled={consent.isPending}
                    label={
                      (item.accepted ? t('rxChosen') + ' · ' : '') +
                      t('rxOffer', {
                        name: item.generic_offer.name,
                        price: formatPaise(item.generic_offer.price_paise),
                        saving: Math.round(
                          100 * (1 - item.generic_offer.price_paise / item.price_paise),
                        ),
                      })
                    }
                    onPress={() => consent.mutate({ item_id: item.id, accepted: true })}
                  />
                  <Button
                    disabled={consent.isPending}
                    label={(item.accepted === false ? t('rxChosen') + ' · ' : '') + t('rxKeep')}
                    onPress={() => consent.mutate({ item_id: item.id, accepted: false })}
                  />
                </>
              )}
            </Card>
          </Animated.View>
        ))}
        {consent.error && <Body>{t('rxConsentError')}</Body>}
        {rx?.status === 'approved' && !rx.order_id && (
          <Button
            label={t('rxAdd')}
            disabled={
              consent.isPending || rx.items.some((i) => i.generic_offer && i.accepted == null)
            }
            onPress={() => {
              for (const item of rx.items) {
                const choice = item.accepted && item.generic_offer ? item.generic_offer : item;
                setQty(item.product_id, 0);
                if (item.generic_offer) setQty(item.generic_offer.product_id, 0);
                addToCart(
                  {
                    product_id: choice.product_id,
                    name: choice.name,
                    price_paise: choice.price_paise,
                  },
                  item.qty,
                );
              }
              router.push('/cart');
            }}
          />
        )}
      </ScrollView>
    </Screen>
  );
}
