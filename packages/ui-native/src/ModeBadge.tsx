import { StyleSheet, Text, View } from 'react-native';
import { theme, type DeliveryMode } from './theme';

// Every delivery mode is shown by colour + shape + word (CLAUDE safety rule):
// drone = violet diamond, bike = amber circle, walk = mint square.
const LABEL: Record<DeliveryMode, string> = { drone: 'Drone', bike: 'Bike', walk: 'Walk' };
const TINT: Record<DeliveryMode, string> = {
  drone: '#F3F1FE',
  bike: '#FFF1D6',
  walk: '#E3F5EE',
};

export function ModeBadge({ mode, note }: { mode: DeliveryMode; note?: string }) {
  const color = theme.modes[mode];
  return (
    <View style={[styles.pill, { backgroundColor: TINT[mode] }]}>
      <Shape mode={mode} color={color} />
      <Text style={[styles.label, { color }]}>
        {LABEL[mode]}
        {note ? <Text style={styles.note}> · {note}</Text> : null}
      </Text>
    </View>
  );
}

function Shape({ mode, color }: { mode: DeliveryMode; color: string }) {
  if (mode === 'drone')
    return <View style={[styles.shape, { backgroundColor: color, transform: [{ rotate: '45deg' }] }]} />;
  if (mode === 'bike')
    return <View style={[styles.shape, { backgroundColor: color, borderRadius: 999 }]} />;
  return <View style={[styles.shape, { backgroundColor: color, borderRadius: 2 }]} />;
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  shape: { width: 12, height: 12 },
  label: { fontSize: 13, fontWeight: '700' },
  note: { fontWeight: '600' },
});
