import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { SplashLiftOff } from '@skydrop/ui-native';
import { SosAlarm } from '../components/SosAlarm';
import { registerPush } from '../lib/push';
import { useHubStore } from '../lib/store';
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
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const reduced = useReducedMotion(); // M1: slide between screens; fade when reduce-motion is on.
  const [showSplash, setShowSplash] = useState(true);
  const finishSplash = useCallback(() => setShowSplash(false), []);
  const userId = useHubStore((s) => s.user?.id);
  useEffect(() => { if (userId) void registerPush(); }, [userId]);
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
        <Stack
          screenOptions={{
            headerShown: false,
            statusBarStyle: 'dark',
            animation: reduced ? 'fade' : 'slide_from_right',
            animationDuration: reduced ? 150 : 250,
          }}
        >
          <Stack.Screen name="login" options={{ statusBarStyle: 'light' }} />
        </Stack>
        {/* S9-FE-06: over everything; the screen underneath stays mounted, so packing resumes where it was. */}
        <SosAlarm />
        {/* B-M2: splash lift-off continues from the native splash (marigold). */}
        {showSplash && (
          <SplashLiftOff backgroundColor="#FF9F1C" dropColor="#0E1B2C" tone="dark" onDone={finishSplash} />
        )}
      </View>
    </QueryClientProvider>
  );
}
