import { useLocalSearchParams } from 'expo-router';
import { Stub } from '../../../components/Stub';
export default function Load() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Stub title={`Load ${id ?? ''}`} />;
}
