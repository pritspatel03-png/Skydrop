import type { ExpoConfig } from 'expo/config';

// Hub app. Orientation 'default' so it works in tablet landscape and phone
// portrait (staff may use a tablet at the counter).
// cast: newArchEnabled is valid at runtime but missing from this @expo/config-types version.
const config = {
  name: 'SkyDrop Hub',
  slug: 'skydrop-hub',
  scheme: 'skydrophub',
  version: '0.1.0',
  orientation: 'default',
  userInterfaceStyle: 'light',
  newArchEnabled: true,
  icon: './assets/icon.png',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#FF9F1C',
  },
  android: {
    package: 'com.skydrop.hub',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      monochromeImage: './assets/monochrome-icon.png',
      backgroundColor: '#FF9F1C',
    },
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-secure-store',
    ['expo-camera', { cameraPermission: 'SkyDrop Hub uses the camera to scan the box QR code when loading a drone and to photograph delivered packages.' }],
    ['expo-location', { locationWhenInUsePermission: 'SkyDrop Hub records where a delivery photo was taken.' }],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8000',
    eas: { projectId: 'beeae823-5228-4fe0-b079-763f3db9533b' },
  },
} as ExpoConfig;

export default config;
