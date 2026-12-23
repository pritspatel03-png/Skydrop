// The phone's own position, or nothing: a refusal or a weak signal must never stop an SOS.
import * as Location from 'expo-location';

export interface Position { lat: number; lng: number; accuracy_m?: number }

export async function currentPosition(): Promise<Position | null> {
  try {
    if (!(await Location.requestForegroundPermissionsAsync()).granted) return null;
    const fix = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
      new Promise<null>((done) => setTimeout(() => done(null), 8000)),
    ]);
    if (!fix) return null;
    const { latitude, longitude, accuracy } = fix.coords;
    return { lat: latitude, lng: longitude, accuracy_m: accuracy == null ? undefined : Math.min(100_000, Math.round(accuracy)) };
  } catch {
    return null;
  }
}
