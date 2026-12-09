import { useLocalSearchParams } from 'expo-router';
import { Stub } from '../../../components/Stub';
export default function Track() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Stub title={`Track ${id ?? ''}`} />;
}
