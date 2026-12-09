import { Text } from 'react-native';
import { Screen, theme } from '@skydrop/ui-native';

// Empty screen with a title. Real screens replace these in Sprint 1+.
export function Stub({ title }: { title: string }) {
  return (
    <Screen>
      <Text style={{ fontSize: theme.font.sizes.h1.size, fontWeight: '700', color: theme.colors.text }}>
        {title}
      </Text>
    </Screen>
  );
}
