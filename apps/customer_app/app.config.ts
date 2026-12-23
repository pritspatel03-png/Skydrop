import type { ExpoConfig } from 'expo/config';

// API base URL comes from EXPO_PUBLIC_API_BASE_URL. On a real phone use your
// laptop's LAN IP (e.g. http://192.168.1.20:8000), not localhost — see README.
// cast: newArchEnabled is valid at runtime but missing from this @expo/config-types version.
const config = {
  name: 'SkyDrop',
  slug: 'skydrop-customer',
  scheme: 'skydrop',
  version: '0.1.0',
  runtimeVersion: { policy: 'appVersion' },
  orientation: 'portrait',
  userInterfaceStyle: 'light',
  // Reanimated 4 requires the New Architecture (Fabric); without this, animations silently don't run.
  newArchEnabled: true,
  icon: './assets/icon.png',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0E1B2C',
  },
  updates: {
    url: 'https://u.expo.dev/ce0f75de-7ace-4ff2-afb2-e9ae077fb3e4',
  },
  android: {
    package: 'com.skydrop.customer',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      monochromeImage: './assets/monochrome-icon.png',
      backgroundColor: '#0E1B2C',
    },
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: ['./withStripeRules.js', ['@stripe/stripe-react-native', { enableGooglePay: false }], 'expo-router', 'expo-font', 'expo-secure-store', ['expo-notifications', { sounds: ['./assets/alarm.wav'] }], ['expo-location', { locationWhenInUsePermission: 'SkyDrop uses your position so help is sent to where you are.' }], ['expo-audio', { microphonePermission: 'SkyDrop listens only while you hold the mic, to add what you say to your cart.' }]],
  experiments: {
    typedRoutes: true,
    // tsconfig paths point react at its types for tsc only; Metro must not follow them.
    tsconfigPaths: false,
  },
  extra: {
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8000',
    eas: { projectId: 'ce0f75de-7ace-4ff2-afb2-e9ae077fb3e4' },
  },
} as ExpoConfig;

export default config;
