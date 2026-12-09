import { StyleSheet, Text, View } from 'react-native';
import { theme } from './theme';

export type OrderStatus = 'Placed' | 'Packing' | 'In flight' | 'Delivered' | 'On hold';

const color: Record<OrderStatus, string> = {
  Placed: theme.colors.primary,
  Packing: theme.colors.accent,
  'In flight': theme.colors.primary,
  Delivered: theme.colors.success,
  'On hold': theme.colors.warning,
};

export function StatusChip({ status }: { status: OrderStatus }) {
  const c = color[status];
  return (
    <View style={[styles.chip, { backgroundColor: `${c}22`, borderColor: c }]}>
      <Text style={[styles.text, { color: c }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: theme.space(1.5),
    paddingVertical: theme.space(0.5),
  },
  text: {
    fontSize: theme.font.sizes.caption.size,
    fontWeight: '600',
  },
});
