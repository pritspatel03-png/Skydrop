import { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, ActivityIndicator, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface Point { id: string; lat: number; lng: number }
interface Props {
  lat: number;
  lng: number;
  // Called (debounced) with the map's new centre after a pan/zoom.
  onCenterChange: (lat: number, lng: number) => void;
  // Drop points to draw as pins on the map.
  points?: Point[];
  // When this changes, the map pans to it (e.g. the card the user tapped).
  focus?: { lat: number; lng: number } | null;
}

// Interactive OpenStreetMap (Leaflet) inside a WebView — works in Expo Go, no
// native map module. A fixed pin is drawn by the parent over the screen centre;
// this map reports map.getCenter() on moveend so the parent recomputes distances.
// Drop points are injected as circle pins; focusOn pans the map to a tapped one.
export function MapPicker({ lat, lng, onCenterChange, points, focus }: Props) {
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
  var pins = L.layerGroup().addTo(map);
  window.setPoints = function(arr){
    pins.clearLayers();
    arr.forEach(function(p){
      L.circleMarker([p.lat,p.lng],{radius:7,weight:2,color:'#fff',fillColor:'#4C6EF5',fillOpacity:1}).addTo(pins);
    });
  };
  window.focusOn = function(la,ln,dur){ if(dur>0){ map.flyTo([la,ln], map.getZoom(), {animate:true, duration:dur}); } else { map.setView([la,ln], map.getZoom()); } };
  var t;
  function report(){ var c=map.getCenter(); window.ReactNativeWebView.postMessage(JSON.stringify({lat:c.lat,lng:c.lng})); }
  map.on('moveend', function(){ clearTimeout(t); t=setTimeout(report,200); });
</script>
</body></html>`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const ref = useRef<WebView<unknown>>(null);
  const ready = useRef(false);
  const pointsJson = JSON.stringify(points ?? []);
  const latestPoints = useRef(pointsJson);
  latestPoints.current = pointsJson;

  const inject = (js: string) => ref.current?.injectJavaScript(`${js};true;`);

  // Honour the OS "reduce motion" setting: instant jump instead of a glide.
  const reduceMotion = useRef(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { reduceMotion.current = v; });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => { reduceMotion.current = v; });
    return () => sub.remove();
  }, []);

  // Re-draw pins when the nearby list changes (only once the map has loaded).
  useEffect(() => {
    if (ready.current) inject(`window.setPoints(${pointsJson})`);
  }, [pointsJson]);

  // Pan to the tapped drop point.
  useEffect(() => {
    if (ready.current && focus) inject(`window.focusOn(${focus.lat},${focus.lng},${reduceMotion.current ? 0 : 0.8})`);
  }, [focus?.lat, focus?.lng]);

  const last = useRef(0);
  return (
    <WebView<unknown>
      ref={ref}
      source={{ html }}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      mixedContentMode="always"
      startInLoadingState
      onLoadEnd={() => {
        ready.current = true;
        inject(`window.setPoints(${latestPoints.current})`);
      }}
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
