// RH-14 the hub app on a phone: stock, check the order and prescription review. Sizes and colours are the design's.
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { Scene } from '@skydrop/ui-native/src/art';
import { Header, Link, Primary, type Press } from './RH13';
import type { StockRow } from './RH08';
import type { OrderLine } from './RH09';
import type { RxLine } from './RH11';
import { scenes } from './scenes-rh14';

const c = theme.colors;
const f = theme.fonts;
// Grounds and inks of the design; no tokens for them.
const urgent = { fill: '#C62F3A', ink: '#A3222D' };
const rule = '#D9D0BF';
const slate = '#4A5568';
const green = '#0B7A5A';

/** One day of stock on the line, in the design's pixels. */
const DAY = 26;

function Lasts({ row, delivery }: { row: StockRow; delivery: number }) {
  const x = Math.min(row.lasts, 6) * DAY;
  const gap = delivery * DAY;
  const short = x < gap;
  const ink = short ? urgent.fill : c.ink;
  return (
    <View style={s.lasts}>
      <Svg width={190} height={30}>
        {short && (
          <>
            <Defs><ClipPath id="gap"><Rect x={x} y={6} width={gap - x} height={18} /></ClipPath></Defs>
            <G clipPath="url(#gap)">{[0, 10, 20, 30, 40].map((d) => <Path key={d} d={`M${x + d} 6l-18 18`} stroke={ink} strokeWidth={2} />)}</G>
            <Rect x={x} y={6} width={gap - x} height={18} fill="none" stroke={ink} strokeWidth={1.5} />
          </>
        )}
        <Path d={`M0 15H${x}`} stroke={ink} strokeWidth={6} />
        <Circle cx={x} cy={15} r={7} fill={ink} />
      </Svg>
      <Text style={[s.day, { left: Math.max(x, gap * Number(short)) + 14 }, short && { fontFamily: f.semibold, color: urgent.ink }]}>{row.lasts >= 7 ? 'Enough' : row.runsOut}</Text>
    </View>
  );
}

export function PhoneStock(p: {
  hero?: { headline: string; urgent: boolean; name: string; free: string; qty: number; unit: string; inOrder: boolean; onToggle: () => void; why: string; delivery: string; onFix: () => void; art: ReactNode };
  rows: StockRow[];
  deliveryDays: number;
  search?: { query: string; onQuery: (q: string) => void };
  onSearch: () => void;
  requests: Press;
  onToggle: (id: string) => void;
  onFocus: (id: string) => void;
  extra?: ReactNode;
  order: Press;
}) {
  const h = p.hero;
  return (
    <View style={s.page}>
      <View style={s.head}>
        {p.search ? (
          <TextInput accessibilityLabel="Name or shelf" autoFocus value={p.search.query} onChangeText={p.search.onQuery} placeholder="Name or shelf" placeholderTextColor="#5B6472" style={s.input} />
        ) : <Text accessibilityRole="header" style={s.h1}>Stock</Text>}
        <Pressable accessibilityRole="button" accessibilityLabel={p.search ? 'Close search' : 'Search'} onPress={p.onSearch} style={s.icon}>
          <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2} strokeLinecap="round"><Path d={p.search ? 'M6 6l12 12M18 6L6 18' : 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5'} /></Svg>
        </Pressable>
        <View style={s.requests}><Link p={p.requests} /></View>
      </View>
      <ScrollView style={s.grow} keyboardShouldPersistTaps="handled">
        {h && (
          <View style={s.hero}>
            <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={[s.heroTitle, h.urgent && { color: urgent.ink }]}>{h.headline}</Text>
            <Text numberOfLines={1} style={s.heroName}>{h.name}</Text>
            <Text style={s.heroFree}>{h.free}</Text>
            <View style={s.heroArt}>{h.art}</View>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: h.inOrder }} accessibilityLabel={`Order ${h.qty} ${h.unit}, ${h.name}`} onPress={h.onToggle} style={s.heroQty}>
              <Text style={s.plus}>+{h.qty}</Text>
              <Text style={s.heroUnit}>{h.unit},{'\n'}{h.inOrder ? 'in the order' : 'tap to order'}</Text>
            </Pressable>
            <Text style={s.why}>{h.why}</Text>
            <View style={s.heroFoot}>
              <Text style={s.delivery}>{h.delivery}</Text>
              <View style={s.fix}><Link p={{ label: 'Fix count', onPress: h.onFix }} /></View>
            </View>
          </View>
        )}
        <View style={{ height: 8 }} />
        {p.rows.map((r) => (
          <View key={r.id} style={[s.row, r.checked && { backgroundColor: c.surface }]}>
            <View style={s.sep} />
            <Pressable accessibilityRole="checkbox" accessibilityLabel={`Order ${r.name}`} accessibilityState={{ checked: r.checked }} onPress={() => p.onToggle(r.id)} style={s.tick}>
              <View style={[s.box, r.checked && { backgroundColor: c.ink }]}>
                {r.checked && <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.surface} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>}
              </View>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityHint="Shows why" onPress={() => p.onFocus(r.id)} style={s.rowMain}>
              <Text numberOfLines={1} style={s.rowName}>{r.name}</Text>
              <Lasts row={r} delivery={p.deliveryDays} />
            </Pressable>
            <Text style={s.rowQty}>{r.restock ? `+${r.restock}` : ''}</Text>
          </View>
        ))}
        {p.extra}
      </ScrollView>
      <View style={s.order}><Primary p={p.order} size={20} /></View>
    </View>
  );
}

export function PhoneRestock(p: {
  onBack: () => void;
  units: number;
  arrives: string;
  date: string;
  lines: (OrderLine & { runsOut: string })[];
  onQty: (id: string, delta: number) => void;
  link?: Press;
  send: Press;
}) {
  return (
    <View style={s.page}>
      <Header title="Check the order" onBack={p.onBack} />
      <ScrollView style={s.grow}>
        <View style={s.crate}>
          <View style={s.crateArt}><Scene xml={scenes.crate} width={238} height={217.75} /></View>
          <Text style={s.units}>{p.units}</Text>
          <Text style={s.unitsNote}>units</Text>
          <Text accessibilityRole="header" style={s.arrives}>{p.arrives}</Text>
          <Text style={s.date}>{p.date}</Text>
        </View>
        {p.lines.map((l) => (
          <View key={l.id} style={s.line}>
            <View style={s.sep} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={2} style={s.lineName}>{l.name}</Text>
              <Text style={[s.lineNote, l.urgent && { fontFamily: f.semibold, color: urgent.ink }]}>{l.runsOut}</Text>
            </View>
            <View accessibilityLabel={l.name} style={s.stepper}>
              <Step label={`Fewer ${l.name}`} d="M5 12h14" onPress={() => p.onQty(l.id, -l.pack)} />
              <Text style={s.qty}>{l.qty}</Text>
              <Step label={`More ${l.name}`} d="M12 5v14M5 12h14" onPress={() => p.onQty(l.id, l.pack)} />
            </View>
          </View>
        ))}
        {p.link && <View style={{ marginTop: 4 }}><Link p={p.link} /></View>}
      </ScrollView>
      <View style={s.send}><Primary p={p.send} height={76} /></View>
    </View>
  );
}

const Step = ({ label, d, onPress }: { label: string; d: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.step}>
    <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2} strokeLinecap="round"><Path d={d} /></Svg>
  </Pressable>
);

export function PhoneRx(p: {
  code: string;
  phone?: string;
  onBack: () => void;
  photo: ReactNode;
  onOpenPhoto?: () => void;
  notes?: ReactNode;
  lines: RxLine[];
  extra?: ReactNode;
  who: ReactNode;
  status: string;
  approve: Press;
  onAsk: () => void;
  onReject: () => void;
}) {
  const open = p.lines.findIndex((l) => l.question);
  const asked = p.lines[open];
  return (
    <View style={s.page}>
      <Header title={p.code} onBack={p.onBack} height={56} right={!!p.phone && <Text style={s.phone}>{p.phone}</Text>} />
      <ScrollView style={s.grow} keyboardShouldPersistTaps="handled">
        <View style={s.photo}>
          {p.photo}
          {p.onOpenPhoto && (
            <Pressable accessibilityRole="button" accessibilityLabel="Open the photo full screen" onPress={p.onOpenPhoto} style={s.full}>
              <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={c.surface} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><Path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" /></Svg>
            </Pressable>
          )}
        </View>
        {p.notes}
        {asked?.question && (
          <View style={s.ask}>
            <Text accessibilityRole="header" style={s.askTitle}>What does line {open + 1} say?</Text>
            <Text style={s.guess}>{asked.question.guess}</Text>
            <View style={s.choices}>
              {asked.question.confirm && <Choice p={asked.question.confirm} />}
              <Choice p={{ label: 'Another\nmedicine', onPress: asked.question.other }} />
            </View>
            {asked.editor}
          </View>
        )}
        <View style={{ height: 2 }} />
        {p.lines.map((l, i) => i !== open && (
          <View key={i} style={s.rx}>
            {i > 0 && !(i === 1 && open === 0) && <View style={s.sep} />}
            <Text style={s.rxNo}>{i + 1}</Text>
            <View style={s.grow}>
              <Text numberOfLines={1} style={s.rxName}>{l.name}</Text>
              <Text numberOfLines={1} style={s.rxQty}>{l.qty}, {l.confidence}% sure</Text>
              {l.generic && (
                <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: l.generic.on }} onPress={l.generic.onToggle} style={s.generic}>
                  <View style={[s.genericBox, l.generic.on && { backgroundColor: green, borderColor: green }]} />
                  <Text style={s.rxQty}>{l.generic.label} {l.generic.bold}</Text>
                </Pressable>
              )}
              {l.editor}
            </View>
            {l.onEdit && <View accessibilityLabel={`Edit line ${i + 1}`} style={s.edit}><Link p={{ label: 'Edit', onPress: l.onEdit }} /></View>}
          </View>
        ))}
        {p.extra}
      </ScrollView>
      <View style={s.foot}>
        <View style={s.signed}>
          <View style={s.grow}>{p.who}</View>
          <Text accessibilityRole="alert" style={s.status}>{p.status}</Text>
        </View>
        <View style={s.actions}>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: p.approve.disabled }} disabled={p.approve.disabled} onPress={p.approve.onPress} style={[s.action, { flex: 136, backgroundColor: c.accent, borderWidth: 0 }, p.approve.disabled && { backgroundColor: '#EAE2D4' }]}>
            <Text style={[s.actionText, p.approve.disabled && { color: '#5B6472' }]}>{p.approve.label}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Ask the customer" onPress={p.onAsk} style={[s.action, { flex: 106 }]}><Text style={s.actionText}>Ask</Text></Pressable>
          <Pressable accessibilityRole="button" onPress={p.onReject} style={[s.action, { flex: 96, borderColor: urgent.fill }]}><Text style={[s.actionText, { color: urgent.ink }]}>Reject</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

const Choice = ({ p }: { p: Press }) => (
  <Pressable accessibilityRole="button" onPress={p.onPress} style={s.choice}><Text numberOfLines={3} style={s.choiceText}>{p.label}</Text></Pressable>
);

export const BinArt = () => <Scene xml={scenes.bin} width={146} height={147.76} />;

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const headNums = { ...nums, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };
const semi = { ...text, fontFamily: f.semibold };

const s = StyleSheet.create({
  grow: { flex: 1 },
  page: { flex: 1, backgroundColor: c.background },
  sep: { position: 'absolute', left: 16, right: 16, top: 0, height: 1, backgroundColor: rule },

  head: { height: 68, paddingLeft: 16, paddingRight: 8, flexDirection: 'row' },
  h1: { ...head, flex: 1, marginTop: 12, fontSize: 30, lineHeight: 40, letterSpacing: -0.6 },
  input: { ...text, flex: 1, height: 52, marginTop: 6, borderRadius: 16, paddingHorizontal: 14, backgroundColor: theme.hub.bgSand, fontSize: 17 },
  icon: { width: 56, height: 56, marginTop: 4, alignItems: 'center', justifyContent: 'center' },
  requests: { width: 120, marginLeft: 6, marginTop: 2 },
  hero: { height: 310, paddingTop: 14, paddingHorizontal: 16, backgroundColor: '#E4EDFB' },
  heroTitle: { ...head, fontSize: 36, lineHeight: 44, letterSpacing: -0.72 },
  heroName: { ...bold, marginTop: 4, marginRight: 100, fontSize: 20, lineHeight: 28 },
  heroFree: { ...nums, marginTop: 2, fontSize: 17, lineHeight: 24 },
  heroArt: { position: 'absolute', left: 228, top: 52 },
  heroQty: { flexDirection: 'row', height: 82, marginTop: 10, marginLeft: -4 },
  plus: { ...headNums, fontSize: 68, lineHeight: 76, letterSpacing: -1.36 },
  heroUnit: { ...semi, marginTop: 12, marginLeft: 8, fontSize: 17, lineHeight: 24 },
  why: { ...nums, height: 50, fontSize: 17, lineHeight: 25 },
  heroFoot: { flexDirection: 'row', justifyContent: 'space-between', marginRight: -8 },
  delivery: { ...semi, color: green, marginTop: 12, fontSize: 17, lineHeight: 26 },
  fix: { width: 118, marginTop: -8 },
  row: { height: 70, flexDirection: 'row' },
  tick: { width: 56, height: 56, marginLeft: 4, marginTop: 7, alignItems: 'center', justifyContent: 'center' },
  box: { width: 32, height: 32, borderRadius: 9, borderWidth: 3, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  rowMain: { flex: 1, marginLeft: 6, paddingTop: 9 },
  rowName: { ...bold, fontSize: 17, lineHeight: 24 },
  lasts: { height: 30, marginTop: -1 },
  day: { ...text, position: 'absolute', top: 3, fontSize: 16, lineHeight: 24 },
  rowQty: { ...headNums, marginRight: 16, marginTop: 17, fontSize: 28, lineHeight: 36, letterSpacing: -0.56 },
  order: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16 },

  crate: { height: 250, paddingRight: 16, alignItems: 'flex-end', backgroundColor: '#E9E0CF' },
  crateArt: { position: 'absolute', left: 8, top: 16 },
  units: { ...headNums, marginTop: 20, fontSize: 62, lineHeight: 68, letterSpacing: -1.24 },
  unitsNote: { ...text, marginTop: -2, fontSize: 18, lineHeight: 26 },
  arrives: { ...head, width: 120, marginTop: 30, textAlign: 'right', fontSize: 22, lineHeight: 28, letterSpacing: -0.44 },
  date: { ...nums, marginTop: 6, fontSize: 18, lineHeight: 26 },
  line: { minHeight: 112, paddingHorizontal: 16, flexDirection: 'row' },
  lineName: { ...bold, marginTop: 22, fontSize: 17.5, lineHeight: 26 },
  lineNote: { ...text, color: slate, marginTop: 6, marginBottom: 8, fontSize: 17, lineHeight: 24 },
  stepper: { flexDirection: 'row', marginTop: 28 },
  step: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#F0E9DC', alignItems: 'center', justifyContent: 'center' },
  qty: { ...headNums, width: 50, textAlign: 'center', fontSize: 32, lineHeight: 56, letterSpacing: -0.64 },
  send: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 34 },

  phone: { ...text, color: slate, marginTop: 18, fontSize: 16, lineHeight: 20 },
  photo: { height: 250, overflow: 'hidden', backgroundColor: theme.hub.bgSand },
  full: { position: 'absolute', right: 12, top: 182, width: 56, height: 56, borderRadius: 16, backgroundColor: c.ink, alignItems: 'center', justifyContent: 'center' },
  ask: { minHeight: 218, paddingTop: 12, paddingBottom: 18, paddingHorizontal: 16, backgroundColor: '#FFF0D3' },
  askTitle: { ...head, fontSize: 26, lineHeight: 34, letterSpacing: -0.52 },
  guess: { ...nums, marginTop: 2, minHeight: 48, fontSize: 17, lineHeight: 24 },
  choices: { flexDirection: 'row', gap: 12, marginTop: 12 },
  choice: { flex: 1, height: 92, paddingHorizontal: 8, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  choiceText: { ...bold, textAlign: 'center', fontSize: 19, lineHeight: 24 },
  rx: { minHeight: 58, paddingTop: 4, paddingLeft: 16, paddingRight: 8, flexDirection: 'row' },
  rxNo: { ...bold, color: slate, width: 24, marginTop: 1, fontSize: 18, lineHeight: 26 },
  rxName: { ...bold, fontSize: 18, lineHeight: 26 },
  rxQty: { ...nums, marginTop: -1, fontSize: 16, lineHeight: 22 },
  generic: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10 },
  genericBox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: c.ink },
  edit: { width: 76, marginTop: -5 },
  foot: { paddingHorizontal: 16, paddingBottom: 16 },
  signed: { minHeight: 44, borderTopWidth: 2, borderColor: c.ink, paddingTop: 6, flexDirection: 'row', gap: 18 },
  status: { ...semi, color: urgent.ink, maxWidth: 190, textAlign: 'right', fontSize: 16, lineHeight: 24 },
  actions: { flexDirection: 'row', gap: 10 },
  action: { height: 72, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  actionText: { ...bold, fontSize: 18, lineHeight: 22 },
});
