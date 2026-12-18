# Android kit checks

Start the Android emulator at density 320 and install each Expo debug client. Run from the repository root. The local Windows setup in D:/SkyDropAndroid starts Metro on 18081 for Customer or 18082 for Hub, then starts the driver.

```powershell
. D:/SkyDropAndroid/env.ps1
$env:SKY_FILTER = '.*'
& D:/SkyDropAndroid/gallery.ps1 -App customer
& D:/SkyDropAndroid/gallery.ps1 -App hub
node tools/visual/android.mjs D:/SkyDropAndroid/gallery
```

For a separate animation run, use motionCheck.ps1 in place of gallery.ps1. The motion directory contains Android gfxinfo output for each scene, including setup and rendering. The first scene includes startup. These measurements reflect a debug emulator under load. They do not isolate an individual transition.

The development gallery requires EXPO_PUBLIC_GALLERY=1 and EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:18080. Run one app at a time. The driver binds to loopback and serves synthetic responses. The driver accepts the app name, output directory and an optional regular expression matching the reference basename. Set SKY_FRAMES=1 to save frame statistics. Use a fresh directory for independent full runs. Check the log for UNREADY before comparing a directory used for targeted reruns.

Open index.html in the output directory to review each kit image, unmodified emulator capture and diff. Missing images or out-of-tolerance results cause a nonzero exit. The comparison includes system bars, development overlays, dynamic content and keyboards. Nine Customer states use preview components from visual/Additional.tsx. All states use synthetic data. Capturing a screen does not test live payments, prescription approval, dispatch or backend access.
