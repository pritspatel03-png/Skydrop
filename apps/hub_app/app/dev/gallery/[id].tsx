// S3-UI-01 dev component gallery for the hub app. Harness opens /dev/gallery/:id.
// Unknown ids render a not-built marker; screen ids come from the screen tickets.
import { useState } from 'react';
import { ScrollView, Text, View, type ViewProps } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { theme } from '@skydrop/ui-native';
import {
  HubButton, HubAlert, StatusCounter, ModeTag, WaitingChip, WeightOkChip, PackProgress, PayloadBar,
  OrderCard, PickRow, NumPad, WeightField, StepList, ResultPanel,
  HubHeader, OfflineBanner, HubEmptyState, CenterDialog, ReasonRadio, HubToast, CameraScanner,
  DroneCard, HubLoginLayout,
} from '../../../components/hub';

const h = theme.hub;

function Row({ title, children }: { title: string; children: ViewProps['children'] }) {
  return (
    <View style={{ gap: 10, padding: 16, borderRadius: 16, backgroundColor: h.bgCard, borderWidth: 1, borderColor: h.lineCard }}>
      <Text style={{ fontSize: 15, fontWeight: '700', color: h.slate }}>{title}</Text>
      {children}
    </View>
  );
}

function HubComponents() {
  const [kg, setKg] = useState('1.25');
  const [reason, setReason] = useState('oos');
  const [dialog, setDialog] = useState(false);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: h.bgScreen }} contentContainerStyle={{ padding: 20, gap: 16 }}>
      <HubHeader title="Hub components · Sprint 3" open clock="14:05" />
      <Row title="HubButton"><View style={{ gap: 10 }}>
        <HubButton label="Primary" /><HubButton label="Outline" variant="outline" />
        <HubButton label="Reject" variant="destructive" /><HubButton label="Disabled" variant="disabled" />
        <HubButton label="Confirm load" xl />
      </View></Row>
      <Row title="StatusCounter"><View style={{ flexDirection: 'row', gap: 12 }}>
        <StatusCounter label="New" value={3} selected /><StatusCounter label="Packing" value={2} /><StatusCounter label="Ready" value={1} />
      </View></Row>
      <Row title="Tags / chips"><View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        <ModeTag mode="drone" /><ModeTag mode="bike" /><WaitingChip label="waiting 4 min" /><WeightOkChip />
      </View></Row>
      <Row title="OrderCard"><View style={{ gap: 10 }}>
        <OrderCard id="ord_01" meta="2 items" lines={['Paracetamol 500mg ×2']} variant="new" />
        <OrderCard id="ord_02" meta="Rx" lines={['Insulin pen']} variant="priority" />
        <OrderCard id="ord_03" meta="1 item" lines={['Band-aid']} />
      </View></Row>
      <Row title="PickRow / PackProgress"><View style={{ gap: 10 }}>
        <PickRow label="Paracetamol 500mg" shelf="A3" ticked />
        <PickRow label="ORS sachet" shelf="B1" current />
        <PickRow label="Thermometer" shelf="C2" />
        <PackProgress picked={2} total={3} />
      </View></Row>
      <Row title="WeightField / NumPad / PayloadBar"><View style={{ gap: 12 }}>
        <WeightField label="Weigh the box" value={kg} expectedG={1200} />
        <NumPad value={kg} onChange={setKg} />
        <PayloadBar weightG={1250} maxG={2000} />
      </View></Row>
      <Row title="StepList / ResultPanel"><View style={{ gap: 12 }}>
        <StepList steps={['Scan box', 'Confirm drone', 'Load bay', 'Done']} current={1} />
        <ResultPanel kind="success" title="Loaded" body="Drone drn_12 is ready to fly." />
      </View></Row>
      <Row title="Alerts / banner"><View style={{ gap: 10 }}>
        <HubAlert kind="error">Weight is over the limit.</HubAlert>
        <HubAlert kind="warning">Prescription needs pharmacist approval.</HubAlert>
        <HubAlert kind="info">Drone returning to bay 2.</HubAlert>
        <OfflineBanner />
      </View></Row>
      <Row title="ReasonRadio / CenterDialog"><View style={{ gap: 10 }}>
        <ReasonRadio label="Out of stock" selected={reason === 'oos'} onPress={() => setReason('oos')} />
        <ReasonRadio label="Customer cancelled" selected={reason === 'cx'} onPress={() => setReason('cx')} />
        <HubButton label="Open dialog" variant="outline" onPress={() => setDialog(true)} />
        <CenterDialog visible={dialog} title="Reject order?" onClose={() => setDialog(false)}>
          <Text style={{ fontSize: 17, color: h.slate }}>This cannot be undone.</Text>
          <HubButton label="Close" onPress={() => setDialog(false)} />
        </CenterDialog>
      </View></Row>
      <Row title="DroneCard / CameraScanner"><View style={{ gap: 12 }}>
        <DroneCard name="DRN-12" bay="Bay 2" batteryPct={96} state="idle" />
        <CameraScanner />
      </View></Row>
      <Row title="HubEmptyState"><HubEmptyState title="No orders yet" body="New orders will appear here." actionLabel="Refresh" /></Row>
      <View style={{ height: 420 }}>
        <HubLoginLayout slogan="Pack it. Fly it. Done." subtitle="For hub staff and pharmacists">
          <Text style={{ fontSize: 28, fontWeight: '700', color: h.ink }}>Sign in</Text>
          <HubButton label="Send code" />
        </HubLoginLayout>
      </View>
      <HubToast title="New order" note="ord_99 · now" />
    </ScrollView>
  );
}

export default function Gallery() {
  const { id, state } = useLocalSearchParams<{ id: string; state?: string }>();
  if (id === 'hub-components') return <HubComponents />;
  // Design pages, in development only; required here so release builds do not bundle the fixtures.
  if (__DEV__) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const view = require('../../../components/design/fixtures').render(id, state);
    if (view) return view;
  }
  return (
    <View testID="not-built" style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: h.bgScreen }}>
      <Text style={{ color: h.slate }}>Gallery “{id}” not built yet</Text>
    </View>
  );
}
