import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack, router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { registerPush } from '../lib/push';
import { useAppStore } from '../lib/store';
import { useReducedMotion } from 'react-native-reanimated';
import { SplashLiftOff } from '@skydrop/ui-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans';

const queryClient = new QueryClient();

export default function RootLayout() {
  // Brand fonts (Patang): Plus Jakarta Sans for headings, Inter for the rest.
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const reduced = useReducedMotion();
  const [showSplash, setShowSplash] = useState(true);
  const finishSplash = useCallback(() => setShowSplash(false), []);
  const userId = useAppStore((s) => s.user?.id);
  useEffect(() => { if (userId) void registerPush(); }, [userId]);
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const data = r.notification.request.content.data as { kind?: string; id?: string };
      if (data.kind === 'sos') router.push('/(tabs)/sos');
      if (data.kind === 'rental' && data.id) router.push(`/rentals/${data.id}`);
    });
    return () => sub.remove();
  }, []);
  if (!loaded) return null;
  if (__DEV__ && process.env.EXPO_PUBLIC_GALLERY === '1') {
    // Keep the local fixture driver out of production builds.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Gallery = require('../visual/Gallery').default;
    return <Gallery />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <View style={{ flex: 1 }}>
        {/* Motion #1: screens slide in + fade (250ms); fade only when reduce motion is on. */}
        <Stack
          screenOptions={{
            headerShown: false,
            statusBarStyle: 'dark',
            animation: reduced ? 'fade' : 'slide_from_right',
            animationDuration: reduced ? 150 : 250,
          }}
        />
        {/* B-M2: splash lift-off continues from the native splash. */}
        {showSplash && (
          <SplashLiftOff backgroundColor="#0E1B2C" tone="light" onDone={finishSplash} />
        )}
      </View>
    </QueryClientProvider>
  );
}
