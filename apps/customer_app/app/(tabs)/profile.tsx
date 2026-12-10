import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, H1, Body, Caption, Card, Button } from '@skydrop/ui-native';
import { useAppStore } from '../../lib/store';
import { logout } from '../../lib/auth';

export default function Profile() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    setBusy(true);
    await logout();
    router.replace('/login');
  };

  return (
    <Screen>
      <H1>Profile</H1>
      {user ? (
        <Card style={{ gap: 4, marginTop: 12 }}>
          <Body style={{ fontWeight: '700', fontSize: 18 }}>{user.name ?? 'SkyDrop customer'}</Body>
          <Caption>{user.phone}</Caption>
        </Card>
      ) : null}

      <View style={{ flex: 1 }} />
      <Button label="Log out" variant="secondary" loading={busy} disabled={busy} onPress={signOut} />
    </Screen>
  );
}
