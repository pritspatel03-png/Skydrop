# SkyDrop customer app

React Native + Expo (expo-router). Shares `@skydrop/shared` (API client, types, errors) and `@skydrop/ui-native` (theme, components).

## Run

```bash
# From the repo root, install once: npm install
cd apps/customer_app
EXPO_PUBLIC_API_BASE_URL=http://<your-laptop-LAN-IP>:8000 npx expo start
```

Open on a real Android phone with **Expo Go** (same Wi-Fi as the laptop) for now. The hidden debug screen is at route **`/_debug`** — it calls `/api/v1/health` through the shared client and shows the result plus `ApiError` message samples.

> **Development build needed later:** MapLibre (Sprint 1) and Stripe (Sprint 5) use native modules that Expo Go cannot load. From then on, build a dev client with EAS (`eas build --profile development`) instead of Expo Go.

## Generate API types

After the API is running: `npm run gen:api -w packages/shared` (shared types are imported from `@skydrop/shared`).

## Build APKs (EAS)

```bash
npm i -g eas-cli && eas login
eas build --profile preview --platform android   # installable APK (internal)
eas update --branch preview                       # OTA JS update
```

Package id: `com.skydrop.customer`. See [`../../docs/deploy.md`](../../docs/deploy.md).
