import { useState } from 'react';
import { Image, View, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Pill } from 'lucide-react-native';
import { theme } from '@skydrop/ui-native';
import { apiBaseUrl } from '../lib/api';

// Relative seed paths like "/images/catalog/x.png" are served by the API host.
function resolve(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  if (url.startsWith('/')) return apiBaseUrl + url;
  return null;
}

// Product thumbnail: the photo when the SKU has a reachable one, otherwise a
// tinted capsule icon — so cards never show an empty box (or a broken image).
export function ProductImage({ url, style, iconSize = 28 }: { url?: string | null; style?: StyleProp<ViewStyle>; iconSize?: number }) {
  const [failed, setFailed] = useState(false);
  const src = failed ? null : resolve(url);
  return (
    <View style={[styles.base, style]}>
      {src ? (
        <Image source={{ uri: src }} style={StyleSheet.absoluteFill} resizeMode="cover" onError={() => setFailed(true)} />
      ) : (
        <Pill size={iconSize} color={theme.colors.primary} strokeWidth={2} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: theme.colors.surfaceAlt, borderRadius: 12, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
