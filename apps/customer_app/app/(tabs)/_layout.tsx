import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { House, ClipboardList, FileText, User, type LucideIcon } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';
import { theme } from '@skydrop/ui-native';

// Icon that springs up a touch when its tab is focused (motion.md #2). Still, honours reduce motion.
function TabIcon({ Icon, color, focused }: { Icon: LucideIcon; color: ColorValue; focused: boolean }) {
  const reduced = useReducedMotion();
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : withSpring(focused ? 1.18 : 1, { damping: 14, stiffness: 220 }) }],
  }));
  return (
    <Animated.View style={style}>
      <Icon size={22} color={color} strokeWidth={focused ? 2.4 : 2} />
    </Animated.View>
  );
}

// C06 bottom tab bar: Home, Orders, Prescriptions, Profile.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: { height: 72, paddingTop: 8, paddingBottom: 12, borderTopColor: theme.colors.border, backgroundColor: theme.colors.surface },
        tabBarLabelStyle: { fontFamily: theme.fonts.semibold, fontSize: 12 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: ({ color, focused }) => <TabIcon Icon={House} color={color} focused={focused} /> }} />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarIcon: ({ color, focused }) => <TabIcon Icon={ClipboardList} color={color} focused={focused} /> }} />
      <Tabs.Screen name="prescriptions" options={{ title: 'Prescriptions', tabBarIcon: ({ color, focused }) => <TabIcon Icon={FileText} color={color} focused={focused} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, focused }) => <TabIcon Icon={User} color={color} focused={focused} /> }} />
    </Tabs>
  );
}
