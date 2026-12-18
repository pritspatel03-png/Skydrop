import { useState, useEffect, type ComponentType } from 'react';
import { View, Text, LogBox, Keyboard, StatusBar, useWindowDimensions } from 'react-native';
import { QueryClient, QueryClientProvider, useIsFetching } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

LogBox.ignoreLogs(['[Reanimated] Reduced motion setting is enabled on this device.']);
const host = 'http://10.0.2.2:18080';
type Target = { name: string; index: number; width: number; height: number };
type Props = { screens: Record<string, ComponentType>; prepare: (name: string) => void };
function Scene({ target, screens }: { target: Target; screens: Props['screens'] }) {
  const busy = useIsFetching();
  const Screen = screens[target.name];
  const { width, height } = useWindowDimensions();
  useEffect(() => {
    if (
      !Screen ||
      (busy && target.name !== 'S1x-07') ||
      Math.abs(width - target.width) > 1 ||
      Math.abs(height - target.height) > 1
    )
      return;
    const timer = setTimeout(() => {
      void fetch(host + '/ready/' + target.index).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [busy, Screen, target, width, height]);
  return Screen ? <Screen /> : <Text>Missing screen {target.name}</Text>;
}
export default function Gallery({ screens, prepare }: Props) {
  const [scene, setScene] = useState<{ target: Target; client: QueryClient }>();
  useEffect(() => {
    let running = true,
      current = -1;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const target: Target = await (await fetch(host + '/scene')).json();
        if (running && target.index !== current) {
          Keyboard.dismiss();
          current = target.index;
          prepare(target.name);
          setScene({
            target,
            client: new QueryClient({
              defaultOptions: { queries: { retry: false, staleTime: Infinity, gcTime: 15000 } },
            }),
          });
        }
      } catch {
        /* The local runner can be restarted without reloading Metro. */
      }
      if (running) timer = setTimeout(poll, 450);
    }
    void poll();
    return () => {
      running = false;
      clearTimeout(timer);
    };
  }, [prepare]);
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1 }}>
        <StatusBar hidden />
        {scene && (
          <QueryClientProvider key={scene.target.index} client={scene.client}>
            <Scene screens={screens} target={scene.target} />
          </QueryClientProvider>
        )}
      </View>
    </SafeAreaProvider>
  );
}
