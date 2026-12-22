// S3-UI-01 hub layout: HubShell, HubNavRail, HubHeader, OfflineBanner, HubEmptyState.
import { Image, Pressable, Text, View, useWindowDimensions, type ViewProps } from 'react-native';
import { SCENES, type SceneName } from '../scenes';
import { theme } from '@skydrop/ui-native';

const h = theme.hub;

export interface NavItem { key: string; label: string; icon: string }

export function HubShell({ nav, active, onNav, children }: {
  nav: NavItem[]; active: string; onNav: (k: string) => void; children: ViewProps['children'];
}) {
  const { width } = useWindowDimensions();
  const phone = width < 700; // portrait phone -> bottom bar
  return (
    <View style={{ flex: 1, flexDirection: phone ? 'column' : 'row', backgroundColor: h.bgScreen }}>
      <HubNavRail nav={nav} active={active} onNav={onNav} bottom={phone} />
      <View style={{ flex: 1, paddingVertical: 20, paddingHorizontal: 24, gap: 16 }}>{children}</View>
    </View>
  );
}

export function HubNavRail({ nav, active, onNav, bottom }: {
  nav: NavItem[]; active: string; onNav: (k: string) => void; bottom?: boolean;
}) {
  return (
    <View style={{
      backgroundColor: h.ink, flexDirection: bottom ? 'row' : 'column', gap: 8,
      width: bottom ? undefined : 104, paddingVertical: bottom ? 10 : 20, paddingHorizontal: bottom ? 20 : 10,
    }}>
      {nav.map((item) => {
        const on = item.key === active;
        return (
          <Pressable key={item.key} onPress={() => onNav(item.key)} style={{
            flex: bottom ? 1 : undefined, height: 72, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
            backgroundColor: on ? h.marigold : h.navInactive,
          }}>
            <Text style={{ fontSize: 24 }}>{item.icon}</Text>
            <Text style={{ fontSize: 13, fontWeight: on ? '700' : '600', color: on ? h.ink : h.slate }}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function HubHeader({ title, open, clock }: { title: string; open: boolean; clock: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ fontSize: 28, lineHeight: 34, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>{title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ height: 44, borderRadius: 22, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: open ? h.leafTint : h.bgSand }}>
          <Text style={{ fontWeight: '600', color: open ? h.leaf : h.slate }}>{open ? 'Open' : 'Offline'}</Text>
        </View>
        <Text style={{ fontSize: 18, fontWeight: '600', color: h.ink, fontVariant: ['tabular-nums'] }}>{clock}</Text>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: h.skyTint }} />
      </View>
    </View>
  );
}

export function OfflineBanner({ message = 'Offline — changes will sync when back online' }: { message?: string }) {
  return (
    <View style={{ height: 56, borderRadius: 16, backgroundColor: h.ink, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10 }}>
      <Text style={{ fontSize: 20 }}>📶</Text>
      <Text style={{ fontSize: 17, fontWeight: '600', color: '#FFFFFF' }}>{message}</Text>
    </View>
  );
}

export function HubEmptyState({ title, body, actionLabel, onAction, scene = 'carry-bag' }: {
  title: string; body: string; actionLabel?: string; onAction?: () => void; scene?: SceneName;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 12, paddingVertical: 48 }}>
      <View style={{ width: 188, height: 188, borderRadius: 24, backgroundColor: h.bgSand, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={SCENES[scene]} style={{ width: 150, height: 150 }} accessible={false} />
      </View>
      <Text style={{ fontSize: 26, lineHeight: 32, fontWeight: '700', color: h.ink, fontFamily: theme.fonts.heading }}>{title}</Text>
      <Text style={{ fontSize: 18, lineHeight: 26, color: h.slate, textAlign: 'center' }}>{body}</Text>
      {actionLabel && (
        <Pressable onPress={onAction} style={{ height: 56, borderRadius: 16, borderWidth: 2, borderColor: h.ink, paddingHorizontal: 20, justifyContent: 'center' }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: h.ink }}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}
