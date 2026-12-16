import { useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { SplashLiftOff } from '@skydrop/ui-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export default function RootLayout() {
  const reduced = useReducedMotion(); // M1: slide between screens; fade when reduce-motion is on.
  const [showSplash, setShowSplash] = useState(true);
  return (
    <QueryClientProvider client={queryClient}>
      <View style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: reduced ? 'fade' : 'slide_from_right',
            animationDuration: 250,
          }}
        />
        {/* B-M2: splash lift-off continues from the native splash (marigold). */}
        {showSplash && (
          <SplashLiftOff backgroundColor="#FF9F1C" dropColor="#0E1B2C" tone="dark" onDone={() => setShowSplash(false)} />
        )}
      </View>
    </QueryClientProvider>
  );
}
