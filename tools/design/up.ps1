# Starts the SkyDrop emulator and Metro for one app. Local Windows setup in D:/SkyDropAndroid.
param([ValidateSet('customer','hub')][string]$App = 'customer')
. D:/SkyDropAndroid/env.ps1
$env:HOME=$env:USERPROFILE='D:/SkyDropAndroid/user'; $env:APPDATA='D:/SkyDropAndroid/user/roaming'; $env:LOCALAPPDATA='D:/SkyDropAndroid/user/local'
$env:EXPO_HOME='D:/SkyDropAndroid/expo'; $env:EXPO_OFFLINE='1'; $env:NODE_EXTRA_CA_CERTS='D:/Skydrop/.certs/win-ca-bundle.pem'; $env:EXPO_PUBLIC_API_BASE_URL='http://10.0.2.2:18080'
$port = if ($App -eq 'customer') { 18081 } else { 18082 }
if (!((adb devices) -match 'emulator-5580\s+device')) {
  Start-Process -WindowStyle Hidden D:/SkyDropAndroid/Sdk/emulator/emulator.exe -ArgumentList '-avd SkyDrop -port 5580 -no-window -no-audio -no-boot-anim -no-snapshot-save -gpu swiftshader_indirect' -RedirectStandardOutput D:/SkyDropAndroid/emu.log -RedirectStandardError D:/SkyDropAndroid/emu.err
  for ($i=0; $i -lt 100; $i++) { if ((adb -s emulator-5580 shell getprop sys.boot_completed 2>$null) -eq '1') { break }; Start-Sleep 3 }
}
$env:ANDROID_SERIAL='emulator-5580'
adb shell wm size 780x1832
adb shell settings put secure show_ime_with_hard_keyboard 0
adb shell settings put global hide_error_dialogs 1
if (!((curl.exe -s "http://127.0.0.1:$port/status") -match 'running')) {
  $m = Start-Process -WindowStyle Hidden -PassThru (Get-Command node.exe).Source -WorkingDirectory "D:/Skydrop/apps/${App}_app" -ArgumentList "D:/Skydrop/node_modules/expo/bin/cli start --localhost --dev-client --port $port --max-workers 1" -RedirectStandardOutput "D:/SkyDropAndroid/$App-metro.log" -RedirectStandardError "D:/SkyDropAndroid/$App-metro.err"
  "metro pid $($m.Id)"
  for ($i=0; $i -lt 60; $i++) { if ((curl.exe -s "http://127.0.0.1:$port/status") -match 'running') { break }; Start-Sleep 2 }
}
adb reverse tcp:$port tcp:$port | Out-Null
# The hub build has no dev client: it loads its bundle from the default port.
if ($App -eq 'hub') { adb reverse tcp:8081 tcp:$port | Out-Null }
adb shell am force-stop "com.skydrop.$App"
adb shell am start -a android.intent.action.VIEW -d "exp+skydrop-${App}://expo-development-client/?url=http%3A%2F%2F127.0.0.1%3A$port" -p "com.skydrop.$App" | Out-Null
Start-Sleep 60
