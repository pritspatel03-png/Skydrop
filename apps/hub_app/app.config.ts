import type { ExpoConfig } from 'expo/config';

// Hub app. Orientation 'default' so it works in tablet landscape and phone
// portrait (staff may use a tablet at the counter).
const config: ExpoConfig = {
  name: 'SkyDrop Hub',
  slug: 'skydrop-hub',
  scheme: 'skydrophub',
  version: '0.1.0',
  orientation: 'default',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  android: {
    package: 'com.skydrop.hub',
  },
  plugins: ['expo-router', 'expo-font', 'expo-secure-store'],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8000',
  },
};

export default config;
