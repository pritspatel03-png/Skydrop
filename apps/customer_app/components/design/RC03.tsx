// RC-03 search results, product and no result. Sizes and colours are the ones in the RC-03 design.
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { theme } from '@skydrop/ui-native';
import { Art, Icon, Scene } from '@skydrop/ui-native/src/art';
import type { ArtName } from '@skydrop/shared/art';
import { useT } from '../../lib/i18n';
import { TabBar, TABS } from '../TabBar';
import { Back } from './RC01';
import { scenes } from './scenes-rc03';

const c = theme.colors;
const f = theme.fonts;
// Colours of the drawn shop shelf in the design; they are art, not UI tokens.
const shelf = {
  blue: '#E7EDF4',
  floor: '#D8E1EC',
  board: '#CDBC9F',
  wall: '#F0E7D8',
  line: '#E6DFD3',
};

export type ShopItem = {
  id: string;
  name: string;
  art: ArtName;
  pack?: string;
  price: string;
  mrp?: string;
  out?: boolean;
  rx?: boolean;
};
type Kind = { id: string; name: string };
type SearchProps = {
  query: string;
  onQuery: (value: string) => void;
  kinds: Kind[];
  kind: string;
  onKind: (id: string) => void;
};

function Tabs() {
  const router = useRouter();
  return (
    <TabBar
      state={{ index: 0, routes: TABS.map((x) => ({ name: x.name, key: x.name })) }}
      navigateToTab={(name) => router.push(`/(tabs)/${name}` as never)}
    />
  );
}

function SearchPage({ children, ...p }: SearchProps & { children: ReactNode }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.page, { paddingTop: insets.top }]}>
      <View style={s.box}>
        <Icon name="search" />
        <TextInput
          accessibilityLabel={t('searchLabel')}
          placeholder={t('searchPlaceholder')}
          value={p.query}
          onChangeText={p.onQuery}
          returnKeyType="search"
          selectionColor={c.primary}
          style={s.input}
        />
        {p.query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('clear')}
            onPress={() => p.onQuery('')}
            style={s.square}
          >
            <Icon name="close" />
          </Pressable>
        ) : null}
      </View>
      <View style={s.kindRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.kinds}
        >
          {p.kinds.map((k) => {
            const on = k.id === p.kind;
            return (
              <Pressable
                key={k.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => p.onKind(k.id)}
                style={s.kind}
              >
                <View>
                  <Text style={[s.kindText, on && s.bold]}>{k.name}</Text>
                  {on && <View style={s.kindLine} />}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <ScrollView style={s.fill} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      <Tabs />
    </View>
  );
}

function AddSquare({ name, onPress }: { name: string; onPress: () => void }) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('addNamed', { name })}
      onPress={onPress}
      style={s.addSquare}
    >
      <Icon name="plus" />
    </Pressable>
  );
}

const Board = () => <View style={s.board} />;

export function Results(
  p: SearchProps & {
    count?: string;
    items: ShopItem[];
    onOpen: (id: string) => void;
    onAdd: (id: string) => void;
    onNotify?: (id: string) => void;
    onPharmacist?: () => void;
    footer?: ReactNode;
  },
) {
  const t = useT();
  const [best, ...rest] = p.items;
  const pair = rest.slice(0, 2);
  const others = rest.slice(2);
  const sub = (x: ShopItem) => (x.pack ? `${x.pack}, ` : '');
  return (
    <SearchPage {...p}>
      {best && (
        <View style={s.best}>
          <Text style={s.count}>{p.count ?? ' '}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={best.name}
            onPress={() => p.onOpen(best.id)}
            style={s.bestArt}
          >
            <Art name={best.art} width={156.8} />
          </Pressable>
          <View style={s.bestText}>
            <Text textBreakStrategy="balanced" style={s.bestName} onPress={() => p.onOpen(best.id)}>
              {best.name}
            </Text>
            <Text style={s.bestPack}>{best.pack}</Text>
            {best.mrp ? (
              <Text style={s.mrp}>
                {t('mrp')} <Text style={s.struck}>{best.mrp}</Text>
              </Text>
            ) : null}
          </View>
          <Text style={s.bestPrice}>{best.price}</Text>
          {best.out ? (
            <Text style={s.bestOut}>{t('outOfStock')}</Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('addNamed', { name: best.name })}
              onPress={() => p.onAdd(best.id)}
              style={s.add}
            >
              <Text style={s.addText}>{t('add')}</Text>
            </Pressable>
          )}
        </View>
      )}
      {best && <Board />}
      {pair.length > 0 && (
        <>
          <View style={s.wall}>
            {pair.map((x, i) => (
              <Pressable
                key={x.id}
                accessibilityLabel={x.name}
                onPress={() => p.onOpen(x.id)}
                style={[s.wallArt, { left: i ? 204 : 22, top: i ? 24.9 : 35.3 }]}
              >
                <Art
                  name={x.art}
                  width={x.art === 'syrup-carton' ? 92.5 : x.art === 'prescription-page' ? 80 : 104}
                />
              </Pressable>
            ))}
          </View>
          <Board />
          <View style={s.pair}>
            {pair.map((x, i) => (
              <View key={x.id} style={[s.half, i === 1 && s.halfRight]}>
                <Pressable style={s.halfText} onPress={() => p.onOpen(x.id)}>
                  <Text style={s.itemName}>{x.name}</Text>
                  <Text style={[s.itemLine, x.out && s.amber]}>
                    {sub(x)}
                    {x.out ? t('outOfStockLower') : <Text style={s.bold}>{x.price}</Text>}
                  </Text>
                </Pressable>
                {!x.out ? (
                  <AddSquare name={x.name} onPress={() => p.onAdd(x.id)} />
                ) : p.onNotify ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('notifyMe', { name: x.name })}
                    onPress={() => p.onNotify!(x.id)}
                    style={[s.square, s.bell]}
                  >
                    <Icon name="bell" />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>
        </>
      )}
      {others.map((x) => (
        <View key={x.id} style={s.row}>
          <Pressable accessibilityLabel={x.name} onPress={() => p.onOpen(x.id)}>
            <Art name={x.art} width={62} />
          </Pressable>
          <Pressable style={s.rowText} onPress={() => p.onOpen(x.id)}>
            <Text style={s.rowName}>{x.name}</Text>
            <Text style={s.rowLine}>
              {sub(x)}
              {x.out ? (
                <Text style={s.amber}>{t('outOfStockLower')}</Text>
              ) : (
                <Text style={s.bold}>{x.price}</Text>
              )}
            </Text>
            {x.rx ? <Text style={s.rx}>{t('needsRx')}</Text> : null}
          </Pressable>
          {!x.out && (
            <View style={s.rowAdd}>
              <AddSquare name={x.name} onPress={() => p.onAdd(x.id)} />
            </View>
          )}
        </View>
      ))}
      {p.footer}
      {p.onPharmacist && (
        <View style={s.ask}>
          <Text style={s.askText}>{t('notSure')}</Text>
          <Pressable accessibilityRole="link" onPress={p.onPharmacist} style={s.askLink}>
            <Text style={s.linkText}>{t('talkAskPharmacist')}</Text>
          </Pressable>
        </View>
      )}
    </SearchPage>
  );
}

// Drawings on the two shelves, placed as in the design: [name, left, width].
const tiles: { art: [ArtName, number, number][]; top: number }[] = [
  {
    art: [
      ['syrup-carton', 26, 85.9],
      ['strip', 94, 96],
    ],
    top: 54,
  },
  { art: [['bandages', 35, 89.5]], top: 62 },
  { art: [['baby-care', 26, 90.7]], top: 46 },
  {
    art: [
      ['water-bottle', 21, 55.3],
      ['water-bottle', 71, 55.3],
    ],
    top: 44,
  },
];

export function NoResult(p: SearchProps & { onCategory: (id: string) => void }) {
  const t = useT();
  const { width } = useWindowDimensions();
  const categories = p.kinds.filter((k) => k.id !== 'all').slice(0, 4);
  return (
    <SearchPage {...p}>
      <Scene xml={scenes.shelfGap} width={width} height={190} fit="slice" />
      <Text accessibilityRole="header" style={s.noTitle}>
        {t('notOnShelves', { q: p.query })}
      </Text>
      <Text style={s.noBody}>{t('notOnShelvesHint')}</Text>
      <View style={s.shelves}>
        {categories.map((k, i) => (
          <Pressable
            key={k.id}
            accessibilityRole="button"
            onPress={() => p.onCategory(k.id)}
            style={[s.tile, i % 2 === 0 ? s.tileLeft : s.tileRight]}
          >
            <View style={[s.tileWall, i > 1 && s.tileWallLow]} />
            <View style={[s.tileBoard, i > 1 && s.tileBoardLow]} />
            {tiles[i]!.art.map(([name, left, w], n) => (
              <View key={n} style={{ position: 'absolute', left, bottom: i > 1 ? 34 : 23.5 }}>
                <Art name={name} width={w} />
              </View>
            ))}
            <View style={[s.tileLabel, i > 1 && s.tileLabelLow]}>
              <Text style={s.tileText}>{k.name}</Text>
              <Icon name="forward" size={20} />
            </View>
          </Pressable>
        ))}
      </View>
    </SearchPage>
  );
}

export function Product(p: {
  name: string;
  art: ArtName;
  price: string;
  mrp?: string;
  rows: [string, string][];
  label?: string | null;
  qty: number;
  onQty: (delta: number) => void;
  cta: { label: string; disabled?: boolean; onPress: () => void };
  onPharmacist?: () => void;
  onBack: () => void;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <View style={[s.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView style={s.fill}>
        <View>
          {p.art === 'tablet-strip-15' ? (
            <Scene
              xml={scenes.productHero}
              width={width}
              height={372}
              fit="slice"
              label={t('packDrawing')}
            />
          ) : (
            <View style={s.hero} accessibilityLabel={t('packDrawing')}>
              <View style={s.heroFloor} />
              <Art name={p.art} width={222} />
            </View>
          )}
          <Text style={s.disclaimer}>{t('packMayDiffer')}</Text>
        </View>
        <Text accessibilityRole="header" style={s.productName}>
          {p.name}
        </Text>
        <View style={s.priceRow}>
          <Text style={s.productPrice}>{p.price}</Text>
          {p.mrp ? (
            <Text style={s.productMrp}>
              {t('mrp')} <Text style={s.struck}>{p.mrp}</Text>
            </Text>
          ) : null}
        </View>
        <View style={s.facts}>
          {p.rows.map(([name, value]) => (
            <View key={name} style={s.fact}>
              <Text style={s.factName}>{name}</Text>
              <Text style={s.factValue}>{value}</Text>
            </View>
          ))}
        </View>
        {p.label ? <Text style={s.label}>{p.label}</Text> : null}
        {p.onPharmacist && (
          <Pressable accessibilityRole="link" onPress={p.onPharmacist} style={s.productAsk}>
            <Text style={s.linkText}>{t('talkAskPharmacist')}</Text>
          </Pressable>
        )}
      </ScrollView>
      <Pressable
        accessibilityLabel={t('back')}
        style={[s.backBox, { top: insets.top }]}
        onPress={p.onBack}
      >
        <Back onPress={p.onBack} />
      </Pressable>
      <View style={s.buy}>
        <View style={s.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('oneLess', { name: p.name })}
            onPress={() => p.onQty(-1)}
            style={s.square}
          >
            <Icon name="minus" />
          </Pressable>
          <Text style={s.qty}>{p.qty}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('oneMore', { name: p.name })}
            onPress={() => p.onQty(1)}
            style={s.square}
          >
            <Icon name="plus" />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={p.cta.disabled}
          onPress={p.cta.onPress}
          style={[s.buyButton, p.cta.disabled && s.off]}
        >
          <Text style={s.addText}>{p.cta.label}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const text = { includeFontPadding: false, color: c.ink, fontFamily: f.regular } as const;
const nums = { fontVariant: ['tabular-nums' as const] };
const display = { ...text, fontFamily: f.heading };

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.background },
  fill: { flex: 1 },
  bold: { fontFamily: f.bold },
  amber: { color: c.warningText },
  struck: { textDecorationLine: 'line-through' },
  off: { opacity: 0.5 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    marginTop: 12,
    marginHorizontal: 20,
    paddingLeft: 14,
    paddingRight: 4,
    borderWidth: 2,
    borderColor: c.ink,
    borderRadius: 16,
    backgroundColor: c.surface,
  },
  input: { ...text, flex: 1, fontSize: 17, padding: 0 },
  bell: { position: 'absolute', right: 14, top: 8 },
  square: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  kindRow: { height: 44, marginTop: 4, marginLeft: 11 },
  kinds: { flexGrow: 1 },
  kind: {
    height: 44,
    minWidth: 44,
    paddingHorizontal: 8.6,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  kindText: { ...text, fontSize: 15, lineHeight: 22 },
  kindLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -11,
    height: 3,
    backgroundColor: c.ink,
  },
  best: { height: 240, backgroundColor: shelf.blue },
  count: { ...text, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 10, marginLeft: 20 },
  bestArt: { position: 'absolute', left: 18, top: 55.8 },
  bestText: { position: 'absolute', left: 194, width: 190, top: 52 },
  bestName: { ...display, fontSize: 22, lineHeight: 27, minHeight: 58, letterSpacing: -0.44 },
  bestPack: { ...text, ...nums, color: c.muted, fontSize: 16, lineHeight: 22 },
  mrp: { ...text, ...nums, color: c.muted, fontSize: 15, lineHeight: 22, marginTop: 8 },
  bestPrice: {
    ...display,
    ...nums,
    position: 'absolute',
    left: 194,
    top: 178,
    fontSize: 32,
    lineHeight: 40,
  },
  bestOut: {
    ...text,
    color: c.warningText,
    fontFamily: f.semibold,
    fontSize: 15,
    position: 'absolute',
    right: 20,
    top: 190,
  },
  add: {
    position: 'absolute',
    right: 20,
    top: 176,
    width: 88,
    height: 48,
    borderRadius: 14,
    backgroundColor: c.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { ...text, fontFamily: f.bold, fontSize: 17 },
  board: {
    height: 10,
    backgroundColor: shelf.board,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: c.ink,
  },
  wall: { height: 130, backgroundColor: shelf.wall },
  wallArt: { position: 'absolute' },
  pair: {
    flexDirection: 'row',
    minHeight: 90,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: shelf.line,
  },
  half: {
    width: 204,
    paddingLeft: 20,
    paddingRight: 28,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  halfRight: { width: 186, paddingLeft: 0, paddingRight: 14 },
  halfText: { flex: 1 },
  itemName: { ...text, fontFamily: f.bold, fontSize: 16, lineHeight: 21, minHeight: 42 },
  itemLine: { ...text, ...nums, fontSize: 15, lineHeight: 21, marginTop: 2 },
  addSquare: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: c.ink,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowAdd: { position: 'absolute', right: 20, top: 40 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 16,
    minHeight: 112,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: shelf.line,
  },
  rowText: { flex: 1, marginLeft: 16, marginRight: -2 },
  rowName: { ...text, fontFamily: f.bold, fontSize: 16, lineHeight: 22 },
  rowLine: { ...text, ...nums, fontSize: 15, lineHeight: 22 },
  rx: {
    ...text,
    color: c.warningText,
    fontFamily: f.semibold,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 2,
  },
  ask: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 8,
  },
  askText: { ...text, color: c.muted, fontSize: 16, lineHeight: 24 },
  askLink: { minHeight: 44, justifyContent: 'center' },
  linkText: { ...text, color: c.primary, fontFamily: f.semibold, fontSize: 16 },
  noTitle: {
    ...display,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.48,
    marginTop: 12,
    marginHorizontal: 20,
  },
  noBody: {
    ...text,
    color: c.muted,
    fontSize: 16,
    lineHeight: 24,
    marginTop: 2,
    marginHorizontal: 20,
  },
  shelves: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  tile: { height: 182, width: '50%' },
  tileLeft: { width: 205 },
  tileRight: { width: 185 },
  tileWallLow: { height: 144 },
  tileBoardLow: { top: 142 },
  tileLabelLow: { bottom: 4 },
  tileWall: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 154,
    backgroundColor: shelf.wall,
  },
  tileBoard: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 152,
    height: 36,
    backgroundColor: shelf.board,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: c.ink,
  },
  tileLabel: {
    position: 'absolute',
    left: 20,
    bottom: -6,
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tileText: { ...text, fontFamily: f.semibold, fontSize: 16 },
  hero: {
    height: 372,
    backgroundColor: shelf.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroFloor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 54,
    backgroundColor: shelf.floor,
  },
  disclaimer: { ...text, position: 'absolute', left: 20, bottom: 8, fontSize: 14, lineHeight: 20 },
  productName: {
    ...display,
    ...nums,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    marginTop: 14,
    marginHorizontal: 20,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
    marginTop: 2,
    marginHorizontal: 20,
  },
  productPrice: { ...display, ...nums, fontSize: 34, lineHeight: 40 },
  productMrp: { ...text, ...nums, color: c.muted, fontSize: 16 },
  facts: { marginTop: 10, marginHorizontal: 20, borderTopWidth: 1, borderTopColor: shelf.line },
  fact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10.5,
    borderBottomWidth: 1,
    borderBottomColor: shelf.line,
  },
  factName: { ...text, color: c.muted, fontSize: 16, lineHeight: 22 },
  factValue: {
    ...text,
    ...nums,
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: f.semibold,
    fontSize: 16,
    lineHeight: 22,
  },
  label: { ...text, fontSize: 15, lineHeight: 22, marginTop: 11, marginHorizontal: 20 },
  productAsk: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    marginTop: 2,
    marginLeft: 20,
  },
  backBox: { position: 'absolute', left: 0, width: 68, height: 68 },
  buy: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 22 },
  stepper: {
    width: 134,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: c.ink,
    borderRadius: 16,
    backgroundColor: c.surface,
  },
  qty: { ...text, ...nums, fontFamily: f.bold, fontSize: 17, width: 20, textAlign: 'center' },
  buyButton: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: c.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
