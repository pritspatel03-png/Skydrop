import { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Screen, theme, Card } from '@skydrop/ui-native';

const TABS = ['New', 'Packing', 'Ready', 'In flight'] as const;

// Orders board stub. Tabs for the four states; two columns on a wide (tablet)
// screen, one column on a phone.
export default function Orders() {
  const [active, setActive] = useState<(typeof TABS)[number]>('New');
  const { width } = useWindowDimensions();
  const twoCols = width >= 700;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
        {TABS.map((t) => (
          <Pressable
            key={t}
            onPress={() => setActive(t)}
            style={{
              minHeight: 56,
              justifyContent: 'center',
              paddingHorizontal: 16,
              borderRadius: theme.radius.button,
              backgroundColor: active === t ? theme.colors.primary : 'transparent',
            }}
          >
            <Text style={{ color: active === t ? '#fff' : theme.colors.text, fontWeight: '600' }}>
              {t}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: twoCols ? 'row' : 'column', gap: 12, flexWrap: 'wrap' }}>
        <Card style={twoCols ? { flex: 1, minWidth: 280 } : undefined}>
          <Text>{active}: no orders yet (Sprint 3)</Text>
        </Card>
      </View>
    </Screen>
  );
}
