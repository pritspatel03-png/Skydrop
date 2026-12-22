import { Tabs } from 'expo-router';
import { TabBar } from '../../components/TabBar';

// S9-FE-01: Home, SOS, Rent, Profile. Orders and Prescriptions keep their routes without a tab.
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'fade' }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="sos" />
      <Tabs.Screen name="rent" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="orders" options={{ href: null }} />
      <Tabs.Screen name="prescriptions" options={{ href: null }} />
    </Tabs>
  );
}
