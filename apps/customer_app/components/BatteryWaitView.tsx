// S7-FE-05 · S7x-02 left: a packed order waiting for a charged drone. Motion S7-M5.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { BatteryWaiting } from './design/S7x02';
import { scenes } from './design/scenes-s7x02';
import type { BatteryWait } from '../lib/orders';
import { useT } from '../lib/i18n';

export const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });

export function BatteryWaitView({ id, wait, onBack }: { id: string; wait: BatteryWait; onBack: () => void }) {
  const t = useT();
  const [kept, setKept] = useState(false);

  return (
    <BatteryWaiting
      onBack={onBack}
      title={t('orderTitle', { id: id.slice(-6).toUpperCase() })}
      arrives={t('arrives')}
      window={`${clock(wait.arrive_from)}–${clock(wait.arrive_to)}`}
      sub={t('includesWait', { n: wait.wait_min })}
      art={
        <View>
          <Scene xml={scenes.charging} width={390} height={304} />
          <Text style={[styles.label, styles.drone]}>{t('droneCharging', { drone: wait.drone_name })}</Text>
          <Text style={[styles.label, styles.home]}>{t('yourHome')}</Text>
        </View>
      }
      battery={wait.battery_pct}
      needed={wait.needed_pct}
      charged={t('chargedPct', { have: wait.battery_pct })}
      leaves={t('leavesAt', { need: wait.needed_pct, time: clock(wait.takeoff_at) })}
      note={t('reserveNote')}
      bikeArt={<Scene xml={scenes.bike} width={92} height={73.274} />}
      bikeLabel={t('bikeWould')}
      bikeValue={t('minuteRange', { range: wait.bike_range_min.join('–') })}
      // There is no endpoint to switch a packed order to a bike, so the choice is only to keep the drone.
      action={kept ? undefined : { label: t('keepDrone'), onPress: () => setKept(true) }}
      footnote={t('simulatedData')}
    />
  );
}

const styles = StyleSheet.create({
  label: { position: 'absolute', includeFontPadding: false, color: theme.colors.ink, fontFamily: theme.fonts.semibold, fontSize: 15 },
  drone: { left: 20, top: 14 },
  home: { left: 283, top: 128, width: 110, textAlign: 'center' },
});
