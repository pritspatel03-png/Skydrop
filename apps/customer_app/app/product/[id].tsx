import { useLocalSearchParams } from 'expo-router';
import { Stub } from '../../components/Stub';
export default function Product() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Stub title={`Product ${id ?? ''}`} />;
}
