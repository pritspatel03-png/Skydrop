import type { ExpoConfig } from 'expo/config';

// API base URL comes from EXPO_PUBLIC_API_BASE_URL. On a real phone use your
// laptop's LAN IP (e.g. http://192.168.1.20:8000), not localhost — see README.
const config: ExpoConfig = {
  name: 'SkyDrop',
  slug: 'skydrop-customer',
  scheme: 'skydrop',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  android: {
    package: 'com.skydrop.customer',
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
