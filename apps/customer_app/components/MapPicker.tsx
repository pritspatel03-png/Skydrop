import { useMemo, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface Props {
  lat: number;
  lng: number;
  // Called (debounced) with the map's new centre after a pan/zoom.
  onCenterChange: (lat: number, lng: number) => void;
}

// Interactive OpenStreetMap (Leaflet) inside a WebView — works in Expo Go, no
// native map module. A fixed pin is drawn by the parent over the screen centre;
// this map reports map.getCenter() on moveend so the parent recomputes distances.
export function MapPicker({ lat, lng, onCenterChange }: Props) {
  // Build once with the initial centre; later centre changes come FROM the map,
  // so we must not rebuild the HTML (that would reload/recentre the map).
  const html = useMemo(
    () => `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<style>html,body,#map{height:100%;margin:0;background:#F3EFE7}</style>
</head><body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var map = L.map('map',{zoomControl:false,attributionControl:false}).setView([${lat},${lng}],15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);
  var t;
  function report(){ var c=map.getCenter(); window.ReactNativeWebView.postMessage(JSON.stringify({lat:c.lat,lng:c.lng})); }
  map.on('moveend', function(){ clearTimeout(t); t=setTimeout(report,200); });
</script>
</body></html>`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const last = useRef(0);
  return (
    <WebView
      source={{ html }}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      mixedContentMode="always"
      startInLoadingState
      renderLoading={() => (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#4C6EF5" />
        </View>
      )}
      onError={(e) => console.log('[MapPicker] load error', e.nativeEvent)}
      onHttpError={(e) => console.log('[MapPicker] http error', e.nativeEvent.statusCode)}
      onMessage={(e) => {
        const now = Date.now();
        if (now - last.current < 150) return; // coalesce bursts
        last.current = now;
        try {
          const c = JSON.parse(e.nativeEvent.data) as { lat: number; lng: number };
          if (typeof c.lat === 'number' && typeof c.lng === 'number') onCenterChange(c.lat, c.lng);
        } catch {
          /* ignore */
        }
      }}
      style={{ flex: 1, backgroundColor: '#F3EFE7' }}
    />
  );
}
