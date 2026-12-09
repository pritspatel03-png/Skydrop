import { useLocalSearchParams } from 'expo-router';
import { Stub } from '../../components/Stub';
export default function Prescription() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Stub title={`Prescription ${id ?? ''}`} />;
}
