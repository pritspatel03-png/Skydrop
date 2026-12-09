import { useQuery } from '@tanstack/react-query';
import { ScrollView, Text, View } from 'react-native';
import { Screen, theme, Button } from '@skydrop/ui-native';
import { ApiError, friendlyMessage } from '@skydrop/shared';
import { getHealth } from '../lib/api';

// Hidden debug screen (route /_debug): shows the /health result through the
// shared client, plus a demo of ApiError -> friendly message mapping.
export default function Debug() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
  });

  const demoCodes = ['VALIDATION_ERROR', 'ML_SERVICE_ERROR', 'SOMETHING_UNKNOWN'];

  return (
    <Screen>
      <ScrollView>
        <Text style={{ fontSize: theme.font.sizes.h2.size, fontWeight: '600' }}>Health</Text>
        <Text style={{ marginVertical: 8 }}>
          {isLoading
            ? 'checking…'
            : isError
              ? `error: ${error instanceof ApiError ? error.friendly() : String(error)}`
              : `status: ${data?.status}  (db ${data?.db}, redis ${data?.redis}, ml ${data?.ml})`}
        </Text>
        <Button label="Refresh" onPress={() => refetch()} />

        <Text style={{ fontSize: theme.font.sizes.h2.size, fontWeight: '600', marginTop: 24 }}>
          ApiError messages
        </Text>
        {demoCodes.map((code) => (
          <View key={code} style={{ marginTop: 8 }}>
            <Text style={{ fontWeight: '600' }}>{code}</Text>
            <Text>{friendlyMessage(code)}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
