// RH-09 check the order and follow earlier requests (tablet). Sizes and colours are the design's.
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { StockArt } from './ProductArt';
import { scenes } from './scenes-rh09';

const c = theme.colors;
const f = theme.fonts;
// Inks of the design; no tokens for them.
const urgent = '#A3222D';
const sand = '#E9E0CF';
const step = '#F0E9DC';
const rule = '#D9D0BF';
const green = '#0B7A5A';
const amber = '#8A5300';

export interface OrderLine { id: string; name: string; note: string; urgent: boolean; qty: number; pack: number }
export interface SentRequest {
  id: string; items: string; when: string;
  status: 'submitted' | 'approved' | 'received' | 'cancelled';
  added?: string;
}

export function HubRestock(p: {
  lines: OrderLine[];
  onBack: () => void;
  onNote?: () => void;
  onQty: (id: string, delta: number) => void;
  arrives: string; arrivesSub: string;
  onSend: () => void;
  notice?: string;
  sent: SentRequest[];
  onReceived: (id: string) => void;
  onCancel: (id: string) => void;
}) {
  const units = p.lines.reduce((n, l) => n + l.qty, 0);
  return (
    <View style={s.page}>
      <View style={s.top}>
        <View style={s.left}>
          <View style={s.head}>
            <Pressable accessibilityRole="button" accessibilityLabel="Back to stock" onPress={p.onBack} style={s.back}>
              <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M15 5l-7 7 7 7" /></Svg>
            </Pressable>
            <Text accessibilityRole="header" style={s.h1}>Check the order</Text>
            {p.onNote && <Pressable accessibilityRole="button" onPress={p.onNote} style={s.note}><Text style={s.noteText}>Add a note</Text></Pressable>}
          </View>
          <ScrollView>
            {p.lines.map((l, i) => (
              <View key={l.id} style={s.line}>
                {i > 0 && <View style={s.sep} />}
                <View style={s.art}><StockArt name={l.name} size={76} scenes={scenes} /></View>
                <View style={s.names}>
                  <Text numberOfLines={1} style={s.name}>{l.name}</Text>
                  <Text numberOfLines={1} style={[s.why, l.urgent && { color: urgent, fontFamily: f.semibold }]}>{l.note}</Text>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={`Fewer ${l.name}`} onPress={() => p.onQty(l.id, -l.pack)} style={s.step}><Sign d="M5 12h14" /></Pressable>
                <Text accessibilityLabel={`${l.qty} ${l.name}`} style={s.qty}>{l.qty}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={`More ${l.name}`} onPress={() => p.onQty(l.id, l.pack)} style={s.step}><Sign d="M5 12h14M12 5v14" /></Pressable>
              </View>
            ))}
          </ScrollView>
        </View>
        <View style={s.right}>
          <View style={s.crate}><Scene xml={scenes.crate} width={252} height={230.553} /></View>
          <Text style={s.units}>{units}</Text>
          <Text style={s.unitsLabel}>units</Text>
          <Text accessibilityRole="header" numberOfLines={1} style={s.arrives}>{p.arrives}</Text>
          <Text style={s.arrivesSub}>{p.arrivesSub}</Text>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: !units }} disabled={!units} onPress={p.onSend} style={[s.send, !units && { opacity: 0.5 }]}>
            <Text style={s.sendText}>Send the request</Text>
          </Pressable>
        </View>
      </View>
      <View style={s.bottom}>
        <View style={s.sentHead}>
          <Text accessibilityRole="header" style={s.h2}>Already sent</Text>
          {!!p.notice && <Text accessibilityRole="alert" style={s.notice}>{p.notice}</Text>}
        </View>
        <ScrollView>
          {p.sent.map((r) => (
            <View key={r.id} style={s.req}>
              <View style={s.sep} />
              <Text style={s.reqId}>{r.id}</Text>
              <View style={s.reqText}>
                <Text numberOfLines={1} style={s.reqItems}>{r.items}</Text>
                <Text numberOfLines={1} style={s.reqWhen}>{r.when}</Text>
              </View>
              <Progress status={r.status} />
              <View style={s.crateSmall}>{r.status === 'approved' && <Scene xml={scenes.crate} width={84} height={76.85} />}</View>
              <View style={s.reqEnd}>
                {r.status === 'approved' && <Button label={'It\u2019s here'} onPress={() => p.onReceived(r.id)} />}
                {r.status === 'submitted' && <Button label="Cancel" onPress={() => p.onCancel(r.id)} />}
                {r.status === 'received' && <Text style={s.added}>{r.added ?? 'Added to stock'}</Text>}
                {r.status === 'cancelled' && <Text style={[s.reqWhen, { marginTop: 14, fontSize: 17 }]}>Nothing ordered</Text>}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const Sign = ({ d }: { d: string }) => (
  <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2.2} strokeLinecap="round"><Path d={d} /></Svg>
);

const Button = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={s.reqButton}><Text style={s.reqButtonText}>{label}</Text></Pressable>
);

function Progress({ status }: { status: SentRequest['status'] }) {
  const at = status === 'received' ? 300 : status === 'approved' ? 150 : 0;
  const color = status === 'received' ? green : c.ink;
  const done = (x: number) => x <= at;
  return (
    <View style={s.progress} accessible accessibilityLabel={status}>
      <Svg width={316} height={30} viewBox="-8 0 316 30">
        {status === 'cancelled' ? (
          <>
            <Path d="M0 14H64" stroke={c.muted} strokeWidth={4} />
            <Path d="M76 2v24" stroke={amber} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={0} cy={14} r={7} fill={c.muted} />
          </>
        ) : (
          <>
            <Path d="M0 14H300" stroke="#B7AD9B" strokeWidth={3} strokeDasharray="0 9" strokeLinecap="round" />
            {at > 0 && <Path d={`M0 14H${at}`} stroke={color} strokeWidth={5} strokeLinecap="round" />}
            {[0, 150, 300].map((x) => (
              <Circle key={x} cx={x} cy={14} r={7} fill={done(x) ? color : c.background} stroke={done(x) ? color : '#8A8273'} strokeWidth={3} />
            ))}
          </>
        )}
      </Svg>
      {status === 'cancelled' ? (
        <Text style={s.cancelled}>Cancelled</Text>
      ) : (
        ['Sent', 'Approved', 'Here'].map((label, i) => (
          <Text key={label} style={[s.stage, { left: -42 + i * 150 }, i * 150 === at && { fontFamily: f.bold }, !done(i * 150) && { color: c.muted }]}>{label}</Text>
        ))
      )}
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  top: { height: 436, flexDirection: 'row' },
  left: { flex: 660 },
  head: { height: 92, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 24 },
  back: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  h1: { ...head, flex: 1, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  note: { width: 128, height: 56, alignItems: 'center', justifyContent: 'center' },
  noteText: { ...bold, fontSize: 17, lineHeight: 21, textDecorationLine: 'underline' },
  line: { height: 112, flexDirection: 'row', alignItems: 'center', paddingLeft: 24, paddingRight: 24 },
  sep: { position: 'absolute', left: 24, right: 24, top: 0, height: 1, backgroundColor: rule },
  art: { width: 76, alignItems: 'center', marginRight: 18 },
  names: { flex: 1 },
  name: { ...bold, fontSize: 22, lineHeight: 30 },
  why: { ...text, color: c.muted, fontSize: 17, lineHeight: 24, marginTop: 2 },
  step: { width: 64, height: 64, borderRadius: 16, backgroundColor: step, alignItems: 'center', justifyContent: 'center' },
  qty: { ...nums, fontFamily: f.heading, width: 84, textAlign: 'center', fontSize: 40, lineHeight: 64, letterSpacing: -0.8 },
  right: { flex: 430, backgroundColor: sand },
  crate: { position: 'absolute', left: 36, top: 22 },
  units: { ...nums, fontFamily: f.heading, position: 'absolute', right: 24, top: 36, fontSize: 56, lineHeight: 60, letterSpacing: -1.12 },
  unitsLabel: { ...text, position: 'absolute', right: 24, top: 96, fontSize: 18, lineHeight: 26 },
  arrives: { ...head, position: 'absolute', left: 32, top: 268, right: 24, fontSize: 28, lineHeight: 36, letterSpacing: -0.56 },
  arrivesSub: { ...nums, position: 'absolute', left: 32, top: 304, right: 24, fontSize: 17, lineHeight: 24 },
  send: { position: 'absolute', left: 24, right: 24, top: 346, height: 72, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  sendText: { ...bold, fontSize: 21, lineHeight: 26 },
  bottom: { flex: 1, borderTopWidth: 2, borderColor: c.ink },
  sentHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, height: 68, paddingTop: 2 },
  h2: { ...head, fontSize: 26, lineHeight: 34, letterSpacing: -0.52 },
  notice: { ...bold, color: green, fontSize: 17 },
  req: { height: 104 },
  reqId: { ...bold, position: 'absolute', left: 24, top: 15, fontSize: 20, lineHeight: 28 },
  reqText: { position: 'absolute', left: 146, top: 13, width: 300 },
  reqItems: { ...text, fontFamily: f.semibold, fontSize: 18, lineHeight: 26 },
  reqWhen: { ...nums, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 2 },
  progress: { position: 'absolute', left: 448, top: 20, width: 316, height: 60 },
  stage: { ...text, position: 'absolute', top: 30, width: 100, textAlign: 'center', fontSize: 16, lineHeight: 24 },
  cancelled: { ...bold, position: 'absolute', left: 100, top: 2, color: amber, fontSize: 17, lineHeight: 24 },
  crateSmall: { position: 'absolute', left: 786, top: 8 },
  reqEnd: { position: 'absolute', right: 24, top: 12, width: 184 },
  reqButton: { height: 64, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  reqButtonText: { ...bold, fontSize: 19, lineHeight: 24 },
  added: { ...nums, fontFamily: f.semibold, color: green, fontSize: 17, lineHeight: 24, marginTop: 6 },
});
