import { useLocalSearchParams } from 'expo-router';
import { Stub } from '../../../components/Stub';
export default function Pack() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Stub title={`Pack ${id ?? ''}`} />;
}
