# SkyDrop hub app

React Native + Expo (expo-router) for hub / pharmacy staff. Supports tablet landscape and phone portrait. Shares `@skydrop/shared` and `@skydrop/ui-native`.

## Run

```bash
cd apps/hub_app
EXPO_PUBLIC_API_BASE_URL=http://<your-laptop-LAN-IP>:8000 npx expo start
```

Hidden debug screen: route **`/_debug`** (health via the shared client + `ApiError` samples).

> MapLibre (Sprint 1) and native scanning (Sprint 3) need a **development build** (EAS), not Expo Go.

## Build APKs (EAS)

```bash
eas build --profile preview --platform android
eas update --branch preview
```

Package id: `com.skydrop.hub`. See [`../../docs/deploy.md`](../../docs/deploy.md).
