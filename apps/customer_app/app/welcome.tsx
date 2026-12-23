import { useRouter } from 'expo-router';
import { Welcome } from '../components/design/RC01';

export default function WelcomeScreen() {
  const router = useRouter();
  return <Welcome onStart={() => router.push('/login')} />;
}
