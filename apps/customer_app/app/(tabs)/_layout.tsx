import { Tabs } from 'expo-router';
import { House, ClipboardList, FileText, User } from 'lucide-react-native';
import { theme } from '@skydrop/ui-native';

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
      <Tabs.Screen name="home" options={{ title: 'Home', tabBarIcon: ({ color }) => <House size={22} color={color} strokeWidth={2} /> }} />
      <Tabs.Screen name="orders" options={{ title: 'Orders', tabBarIcon: ({ color }) => <ClipboardList size={22} color={color} strokeWidth={2} /> }} />
      <Tabs.Screen name="prescriptions" options={{ title: 'Prescriptions', tabBarIcon: ({ color }) => <FileText size={22} color={color} strokeWidth={2} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <User size={22} color={color} strokeWidth={2} /> }} />
    </Tabs>
  );
}
