import { useLocalSearchParams } from 'expo-router';
import { Stub } from '../../../components/Stub';
export default function Collect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Stub title={`Collect ${id ?? ''}`} />;
}
