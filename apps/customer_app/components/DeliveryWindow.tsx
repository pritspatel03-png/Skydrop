import Animated, { FadeIn, FadeOut, FadeInUp, LinearTransition } from 'react-native-reanimated';
import { useMotion } from '@skydrop/ui-native';
import { useQuery } from '@tanstack/react-query';
import { Caption, Card, theme } from '@skydrop/ui-native';
import { api } from '../lib/api';
import { useAppStore } from '../lib/store';
import { useT } from '../lib/i18n';
import type { Quote } from '../lib/catalog';

export function DeliveryWindow({ estimate }: { estimate?: Quote['estimate'] }) {
  const { reduced } = useMotion();
  const drop = useAppStore((s) => s.defaultDropPoint);
  const t = useT();
  const safety = useQuery({
    queryKey: ['safety', drop?.hub_id],
    enabled: !!drop,
    refetchInterval: 30000,
    queryFn: () =>
      api.get<{ flying_allowed: boolean; message: string }>(
        '/api/v1/safety/status?hub_id=' + drop!.hub_id,
      ),
  });
  const home = useQuery({
    queryKey: ['estimate', drop?.id],
    enabled: !!drop && !estimate,
    refetchInterval: 60000,
    queryFn: () => api.get<Quote['estimate']>('/api/v1/cart/estimate/' + drop!.id),
  });
  const data = estimate ?? home.data;
  const held = safety.data?.flying_allowed === false;
  if (!held && !data) return null;
  return (
    <Card style={{ gap: 8 }}>
      <Animated.View layout={reduced ? undefined : LinearTransition.duration(250)}>
        {held && (
          <Animated.View
            entering={reduced ? undefined : FadeInUp.duration(250)}
            exiting={reduced ? undefined : FadeOut.duration(250)}
            style={{
              backgroundColor: theme.colors.warningTint,
              padding: 12,
              borderRadius: 12,
              marginBottom: 8,
            }}
          >
            <Caption style={{ color: theme.colors.warningText, fontWeight: '700' }}>
              {safety.data?.message}
            </Caption>
          </Animated.View>
        )}
        {data?.eta_range_min && (
          <Animated.View
            key={String(held)}
            entering={reduced ? undefined : FadeIn.duration(250)}
            exiting={reduced ? undefined : FadeOut.duration(250)}
          >
            <Caption style={{ fontWeight: '700', color: theme.colors.ink }}>
              {t(held ? 'bikeEta' : 'compareEta', {
                drone: (data.drone_range_min ?? data.eta_range_min).join('–'),
                bike: data.bike_range_min?.join('–') ?? '',
              })}
            </Caption>
          </Animated.View>
        )}
      </Animated.View>
    </Card>
  );
}
