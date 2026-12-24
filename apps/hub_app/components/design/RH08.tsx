// RH-08 stock against time (tablet). Sizes and colours are the design's.
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { theme } from '@skydrop/ui-native';
import { StockArt } from './ProductArt';
import { scenes } from './scenes-rh08';

const c = theme.colors;
const f = theme.fonts;
// Grounds and inks of the design; no tokens for them.
const urgent = { fill: '#C62F3A', ink: '#A3222D' };
const panel = { ground: '#E4EDFB', rule: '#B9CBE8', blue: '#1659D6' };
const wood = '#CDBC9F';
const rule = '#D9D0BF';
const green = '#0B7A5A';

/** Where today and one day sit on the time line, in the design's pixels. */
const DAY = 32;
const END = 224;

export interface StockRow {
  id: string; name: string; detail: string; unit: string;
  /** Days of stock left; 7 or more draws "Enough". */
  lasts: number;
  runsOut: string;
  restock: number;
  checked: boolean;
}

export interface Why {
  qty: number; unit: string; item: string;
  week: number; spare: number; free: number; missing: number; pack: number;
  note: string;
}

export function HubStock(p: {
  rows: StockRow[];
  query: string; onQuery: (q: string) => void;
  lowOnly: boolean; onLowOnly: () => void;
  requests: number; onRequests: () => void;
  onExpiry?: () => void;
  deliveryDays: number; delivery: string; weekEnd: string;
  onToggle: (id: string) => void; onFocus: (id: string) => void;
  foot: string;
  onOrder: () => void; onClear: () => void;
  why?: Why; onFix: () => void;
}) {
  const gap = p.deliveryDays * DAY;
  const count = p.rows.filter((r) => r.checked).length;
  return (
    <View style={s.page}>
      <View style={s.left}>
        <View style={s.head}>
          <Text accessibilityRole="header" style={s.h1}>Stock</Text>
          <View style={s.search}>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth={2.2} strokeLinecap="round">
              <Circle cx={11} cy={11} r={7} /><Path d="M20 20l-4-4" />
            </Svg>
            <TextInput accessibilityLabel="Name or shelf" value={p.query} onChangeText={p.onQuery} placeholder="Name or shelf" placeholderTextColor="#5B6472" style={s.input} />
          </View>
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: p.lowOnly }} onPress={p.onLowOnly} style={s.switch}>
            <View style={[s.track, p.lowOnly && { backgroundColor: c.ink }]}><View style={[s.knob, p.lowOnly && { left: 24 }]} /></View>
            <Text style={s.switchText}>Low only</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={p.onRequests} style={s.link}>
            <Text style={s.linkText}>Requests {p.requests}</Text>
          </Pressable>
          {p.onExpiry && (
            <Pressable accessibilityRole="button" onPress={p.onExpiry} style={s.link}>
              <Text style={s.linkText}>Expiry</Text>
            </Pressable>
          )}
        </View>
        <View style={s.days}>
          <Text style={[s.day, { left: 306, fontFamily: f.semibold }]}>Today</Text>
          <Text style={[s.day, { left: 306 + gap + 30, width: 120, color: green, fontFamily: f.bold }]}>{p.delivery}</Text>
          <Text style={[s.day, { left: 530, color: c.muted }]}>{p.weekEnd}</Text>
        </View>
        <View style={s.table}>
          <ScrollView>
            {p.rows.map((r, i) => {
              const at = Math.min(r.lasts * DAY, END);
              const short = r.lasts < p.deliveryDays;
              const enough = r.lasts >= 7;
              const color = short ? urgent.fill : c.ink;
              return (
                <View key={r.id} style={[s.row, r.checked && { backgroundColor: c.surface }]}>
                  {i > 0 && <View style={s.sep} />}
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityLabel={`Order ${r.name}`}
                    accessibilityState={{ checked: r.checked, disabled: !r.restock }}
                    disabled={!r.restock}
                    onPress={() => p.onToggle(r.id)}
                    style={s.check}
                  >
                    {!!r.restock && (
                      <View style={[s.box, r.checked && { backgroundColor: c.ink }]}>
                        {r.checked && <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.surface} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>}
                      </View>
                    )}
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Why for ${r.name}`} onPress={() => p.onFocus(r.id)} style={s.who}>
                    <View style={s.art}><StockArt name={r.name} size={50} scenes={scenes} /></View>
                    <View style={s.names}>
                      <Text numberOfLines={1} style={s.name}>{r.name}</Text>
                      <Text numberOfLines={1} style={s.detail}>{r.detail}</Text>
                    </View>
                  </Pressable>
                  <View style={s.time}>
                    <Svg width={262} height={40} accessibilityLabel={`Lasts ${r.lasts} days`}>
                      {short && (
                        <>
                          <Rect x={at} y={11} width={gap - at} height={18} fill="none" stroke={urgent.fill} strokeWidth={1.5} />
                          {Array.from({ length: Math.ceil((gap - at + 18) / 10) }, (_, k) => {
                            const x = at - 18 + k * 10;
                            const a = Math.max(x, at);
                            const b = Math.min(x + 18, gap);
                            return b > a ? <Line key={k} x1={a} y1={29 - (a - x)} x2={b} y2={29 - (b - x)} stroke={urgent.fill} strokeWidth={2} /> : null;
                          })}
                        </>
                      )}
                      <Path d={`M0 20H${at}`} stroke={color} strokeWidth={6} />
                      {enough ? <Path d={`M${at - 2} 12l9 8-9 8z`} fill={color} /> : <Circle cx={at} cy={20} r={7} fill={color} />}
                    </Svg>
                    {!enough && (
                      <Text numberOfLines={1} style={[s.out, { left: Math.max(at, short ? gap : 0) + 14 }, short && { color: urgent.ink, fontFamily: f.bold }]}>{r.runsOut}</Text>
                    )}
                  </View>
                  {r.restock ? (
                    <View style={s.qty}>
                      <Text style={s.qtyText}>+{r.restock}</Text>
                      <Text style={s.unit}>{r.unit}</Text>
                    </View>
                  ) : (
                    <View style={[s.qty, { top: 33 }]}><Text style={s.unit}>Enough</Text></View>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
        {/* The time guides run over the rows. */}
        <View pointerEvents="none" style={s.guides}>
          <Svg width={262} height={570}>
            <Path d="M1 0V570" stroke={c.ink} strokeWidth={2} />
            <Path d={`M${gap + 1} 0V570`} stroke={green} strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" />
          </Svg>
        </View>
        <Text style={s.foot}>{p.foot}</Text>
        <View style={s.actions}>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: !count }} disabled={!count} onPress={p.onOrder} style={[s.order, !count && { opacity: 0.5 }]}>
            <Text style={s.orderText}>Check the order, {count} {count === 1 ? 'item' : 'items'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={p.onClear} style={s.clear}><Text style={s.clearText}>Clear</Text></Pressable>
        </View>
      </View>
      <View style={s.right}>{p.why && <WhyPanel why={p.why} onFix={p.onFix} />}</View>
    </View>
  );
}

function WhyPanel({ why: w, onFix }: { why: Why; onFix: () => void }) {
  return (
    <>
      <ScrollView style={{ flex: 1 }}>
        <Text accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit style={s.whyTitle}>Why {w.qty} {w.unit}?</Text>
        <Text numberOfLines={1} style={s.whyItem}>{w.item}</Text>
        <Text style={s.sells}>You sell about {w.week} in a week</Text>
        <Shelves have={w.free} need={w.week + w.spare} spare={w.spare} />
        <View style={{ height: 22 }} />
        {[['Sells this week', `${w.week}`], ['Spare for busy days', `+ ${w.spare}`], ['Free on the shelf', `\u2212 ${w.free}`]].map(([k, v]) => (
          <View key={k} style={s.sum}><Text style={s.sumText}>{k}</Text><Text style={s.sumText}>{v}</Text></View>
        ))}
        <View style={s.total}><Text style={s.totalText}>Missing</Text><Text style={s.totalText}>{w.missing}</Text></View>
        <Text style={s.para}>Packs hold {w.pack}, so order {w.qty}.</Text>
        <View style={s.hr} />
        <Text style={s.para}>{w.note}</Text>
        <Text style={[s.para, { marginTop: 34, fontFamily: f.bold }]}>A suggestion. You decide.</Text>
      </ScrollView>
      <Pressable accessibilityRole="button" onPress={onFix} style={s.fix}><Text style={s.clearText}>Fix the shelf count</Text></Pressable>
    </>
  );
}

const PER_ROW = 19;
/** A week of sales drawn as packs: solid on the shelf, dashed still to come. */
function Shelves({ have, need, spare }: { have: number; need: number; spare: number }) {
  // shortcut: draws at most three shelves (57 packs); scale one mark to several packs if sales grow past that.
  const shown = Math.min(need, PER_ROW * 3);
  const last = shown - (Math.ceil(shown / PER_ROW) - 1) * PER_ROW;
  return (
    <View style={s.shelves} accessible accessibilityLabel={`${have} on the shelf, ${Math.max(need - have, 0)} missing for the week and the spare`}>
      <Svg width={322} height={200}>
        {Array.from({ length: shown }, (_, i) => {
          const x = 3 + (i % PER_ROW) * 16.947;
          const y = 18 + Math.floor(i / PER_ROW) * 64;
          return i < have ? (
            <Rect key={i} x={x} y={y} width={11} height={38} rx={2} fill="#E3EAF2" stroke={c.ink} strokeWidth={1.8} />
          ) : (
            <Rect key={i} x={x} y={y + 1} width={11} height={37} rx={2} fill={c.surface} stroke={panel.blue} strokeWidth={2} strokeDasharray="2 4" />
          );
        })}
        {have > 0 && <Path d={Array.from({ length: Math.min(have, PER_ROW) }, (_, i) => `M${4.5 + i * 16.947} 49h8`).join('')} stroke={panel.blue} strokeWidth={3} />}
        {[56, 120, 184].map((y) => (
          <Rect key={y} x={0} y={y} width={322} height={9} fill={wood} />
        ))}
        <Path d="M0 56H322M0 65H322M0 120H322M0 129H322M0 184H322M0 193H322" stroke={c.ink} strokeWidth={2} />
      </Svg>
      {last <= 10 && <Text style={s.spare}>and keep {spare} spare</Text>}
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { ...text, fontVariant: ['tabular-nums' as const] };
const head = { ...text, fontFamily: f.heading };
const bold = { ...text, fontFamily: f.bold };

const s = StyleSheet.create({
  page: { flex: 1, flexDirection: 'row', backgroundColor: c.background },
  left: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', height: 80, paddingTop: 16, paddingBottom: 8, paddingLeft: 24, gap: 16 },
  h1: { ...head, width: 104, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  search: { flex: 1, maxWidth: 272, height: 56, borderWidth: 2, borderColor: '#8A93A1', borderRadius: 16, backgroundColor: c.surface, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  input: { ...text, flex: 1, fontSize: 17, padding: 0 },
  switch: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { width: 52, height: 32, borderRadius: 16, backgroundColor: '#7A8494' },
  knob: { position: 'absolute', left: 4, top: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: c.surface },
  switchText: { ...text, fontFamily: f.semibold, fontSize: 17 },
  link: { height: 56, justifyContent: 'center', paddingHorizontal: 12, marginLeft: -4 },
  linkText: { ...bold, fontSize: 17, lineHeight: 21, textDecorationLine: 'underline' },
  days: { height: 38 },
  day: { ...text, position: 'absolute', top: 0, width: 80, textAlign: 'center', fontSize: 16, lineHeight: 24 },
  table: { flex: 1, maxHeight: 552 },
  row: { height: 92 },
  sep: { position: 'absolute', left: 24, right: 24, top: 0, height: 1, backgroundColor: rule },
  check: { position: 'absolute', left: 16, top: 18, width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  box: { width: 36, height: 36, borderRadius: 10, borderWidth: 3, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  who: { position: 'absolute', left: 80, top: 8, width: 262, height: 76 },
  art: { position: 'absolute', left: 0, top: 12, width: 50, alignItems: 'center' },
  names: { position: 'absolute', left: 60, top: 10, width: 200 },
  name: { ...bold, fontSize: 18, lineHeight: 26 },
  detail: { ...text, color: c.muted, fontSize: 16, lineHeight: 24, marginTop: 2 },
  time: { position: 'absolute', left: 346, top: 26, width: 262, height: 40 },
  out: { ...text, position: 'absolute', top: 7, fontSize: 16, lineHeight: 24 },
  qty: { position: 'absolute', left: 596, width: 100, top: 16, alignItems: 'flex-end' },
  qtyText: { ...nums, fontFamily: f.heading, fontSize: 34, lineHeight: 40, letterSpacing: -0.68 },
  unit: { ...text, color: c.muted, fontSize: 16, lineHeight: 24 },
  guides: { position: 'absolute', left: 345, top: 106 },
  foot: { ...nums, marginLeft: 24, marginTop: 22, color: c.muted, fontSize: 16, lineHeight: 24 },
  actions: { flexDirection: 'row', gap: 12, marginHorizontal: 24, marginTop: 26, marginBottom: 24 },
  order: { flex: 1, height: 68, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  orderText: { ...bold, fontSize: 20, lineHeight: 25 },
  clear: { width: 136, height: 68, borderRadius: 18, borderWidth: 2, borderColor: c.ink, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  clearText: { ...bold, fontSize: 19, lineHeight: 24 },
  right: { width: 370, backgroundColor: panel.ground, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 24 },
  whyTitle: { ...head, fontSize: 34, lineHeight: 44, letterSpacing: -0.68 },
  whyItem: { ...text, fontSize: 17, lineHeight: 24, marginTop: 2 },
  sells: { ...bold, fontSize: 17, lineHeight: 24, marginTop: 16 },
  shelves: { height: 200, marginTop: -8 },
  spare: { ...bold, position: 'absolute', left: 152, top: 154, width: 170, paddingLeft: 8, backgroundColor: panel.ground, fontSize: 17, lineHeight: 24 },
  sum: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 40 },
  sumText: { ...nums, fontSize: 18 },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44, marginTop: 14, borderTopWidth: 2, borderColor: c.ink },
  totalText: { ...nums, fontFamily: f.bold, fontSize: 20 },
  para: { ...text, fontSize: 18, lineHeight: 26, marginTop: 4 },
  hr: { height: 1, backgroundColor: panel.rule, marginTop: 22, marginBottom: 11 },
  fix: { height: 68, borderRadius: 18, borderWidth: 2, borderColor: c.ink, alignItems: 'center', justifyContent: 'center' },
});
