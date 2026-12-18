import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, FadeInUp, LinearTransition } from 'react-native-reanimated';
import { useMotion } from '@skydrop/ui-native';
import { useQuery } from '@tanstack/react-query';
import { Body, Caption, Card, theme } from '@skydrop/ui-native';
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
            {estimate &&
            !held &&
            data.drone_range_min?.length &&
            data.bike_range_min?.length &&
            data.mode !== 'walk' ? (
              <View style={{ gap: 10 }}>
                <Body style={{ fontWeight: '700' }}>{t('deliveryOptions')}</Body>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  {(['drone', 'bike'] as const).map((mode) => {
                    const active = data.mode === mode;
                    const color = theme.modes[mode];
                    return (
                      <View
                        key={mode}
                        style={{
                          flex: 1,
                          padding: 12,
                          gap: 3,
                          borderRadius: 16,
                          borderWidth: 1.5,
                          borderColor: active ? color : theme.colors.sand,
                          backgroundColor: active ? color + '10' : theme.colors.surface,
                        }}
                      >
                        <Caption style={{ fontWeight: '700', color }}>
                          {t(mode === 'drone' ? 'droneOption' : 'bikeOption')}
                        </Caption>
                        <Body style={{ fontWeight: '700' }}>
                          {t('minuteRange', {
                            range:
                              (mode === 'drone' ? data.drone_range_min : data.bike_range_min)?.join(
                                '–',
                              ) ?? '',
                          })}
                        </Body>
                        <Caption>{t(mode === 'drone' ? 'autoDrone' : 'riderOption')}</Caption>
                      </View>
                    );
                  })}
                </View>
              </View>
            ) : (
              <Caption style={{ fontWeight: '700', color: theme.colors.ink }}>
                {held || data.mode === 'bike'
                  ? t('bikeEta', {
                      bike: data.bike_range_min?.join('–') || data.eta_range_min.join('–'),
                    })
                  : data.mode === 'walk' || !data.bike_range_min?.length
                    ? t('minuteRange', { range: data.eta_range_min.join('–') })
                    : t('compareEta', {
                        drone: (data.drone_range_min ?? data.eta_range_min).join('–'),
                        bike: data.bike_range_min.join('–'),
                      })}
              </Caption>
            )}
          </Animated.View>
        )}
      </Animated.View>
    </Card>
  );
}
