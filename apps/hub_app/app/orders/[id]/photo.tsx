// S8-FE-04: delivery photo after handover. Box outline guide; photo, GPS and time go up together.
import { useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { theme, haptics } from '@skydrop/ui-native';
import { HubButton, HubAlert, HubScreenTopBar } from '../../../components/hub';
import { uploadDeliveryPhoto, type Shot } from '../../../lib/coldbox';
import { shortOrderId } from '../../../lib/hubOrders';

const h = theme.hub;

export default function DeliveryPhoto() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [shot, setShot] = useState<Shot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const take = () => run(async () => {
    const location = await Location.requestForegroundPermissionsAsync();
    if (!location.granted) throw new Error('Allow location so the photo can be matched to the drop point.');
    const photo = await camera.current?.takePictureAsync({ quality: 0.6 });
    if (!photo) throw new Error('The camera did not take a photo. Try again.');
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    setShot({ uri: photo.uri, lat: coords.latitude, lng: coords.longitude, captured_at: new Date().toISOString() });
  });

  const send = () => run(async () => {
    const out = await uploadDeliveryPhoto(id, shot!);
    haptics.success();
    setResult(out.result);
  });

  return (
    <View style={{ flex: 1, backgroundColor: h.bgScreen }}>
      <HubScreenTopBar title={`Photo ${shortOrderId(id ?? '')}`} sub="Put the package inside the outline" onBack={() => router.back()} />
      <View style={{ flex: 1, padding: 16, gap: 12 }}>
        {error ? <HubAlert kind="error">{error}</HubAlert> : null}
        {result ? (
          <>
            <Text style={styles.done}>✓ Photo sent</Text>
            <Text style={styles.note}>
              {result === 'REVIEW' ? 'Operations will take a look. Nothing else is needed from you.' : 'All checks passed.'}
            </Text>
            <HubButton label="Back to orders" xl onPress={() => router.replace('/orders')} />
          </>
        ) : !permission?.granted ? (
          <>
            <Text style={styles.note}>The camera is needed to photograph the delivered package. Faces are blurred before the photo is stored.</Text>
            <HubButton label="Allow camera" xl onPress={() => void requestPermission()} />
          </>
        ) : (
          <>
            <View testID="camera" style={styles.frame}>
              {shot ? (
                <Image source={{ uri: shot.uri }} style={StyleSheet.absoluteFill} />
              ) : (
                <CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" />
              )}
              {!shot ? <View testID="box-outline" style={styles.outline} /> : null}
            </View>
            {shot ? (
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><HubButton label="Retake" variant="outline" xl onPress={() => setShot(null)} /></View>
                <View style={{ flex: 2 }}><HubButton label={busy ? 'Sending…' : 'Send photo'} variant={busy ? 'disabled' : 'primary'} xl onPress={() => void send()} /></View>
              </View>
            ) : (
              <HubButton label={busy ? 'Taking photo…' : 'Take photo'} variant={busy ? 'disabled' : 'primary'} xl onPress={() => void take()} />
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, borderRadius: 16, overflow: 'hidden', backgroundColor: h.ink, alignItems: 'center', justifyContent: 'center' },
  outline: { width: '64%', aspectRatio: 1, maxHeight: '70%', borderWidth: 4, borderStyle: 'dashed', borderColor: h.marigold, borderRadius: 16 },
  done: { fontFamily: theme.fonts.heading, fontSize: 24, color: h.leaf, textAlign: 'center' },
  note: { fontFamily: theme.fonts.regular, fontSize: 16, lineHeight: 22, color: h.slate, textAlign: 'center' },
});
