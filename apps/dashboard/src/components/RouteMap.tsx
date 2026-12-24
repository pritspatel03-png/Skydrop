import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { scenes } from './design/scenes-ro02';

export const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
export interface Place {
  name?: string;
  location: { lat?: number; lng?: number };
}

const HUB = '<svg width="30" height="30" viewBox="0 0 30 30"><path d="M15 1l13 7.5v13L15 29 2 21.500v-13z" fill="#fff"/><rect x="11" y="11" width="8" height="8" rx="1" transform="rotate(45 15 15)" fill="#0E1B2C"/></svg>';

/** The straight line from a hub to a drop point, on the live base map. */
export function RouteMap({ hub, drop }: { hub: Place; drop: Place }) {
  const ref = useRef<HTMLDivElement>(null);
  const [a, b, c, d] = [hub.location.lng, hub.location.lat, drop.location.lng, drop.location.lat];
  const known = [a, b, c, d].every((n) => typeof n === 'number');
  useEffect(() => {
    if (!ref.current || !known) return;
    const [from, to] = [[a!, b!], [c!, d!]] as [number, number][];
    const map = new maplibregl.Map({ container: ref.current, style: MAP_STYLE, interactive: false, bounds: new maplibregl.LngLatBounds(from, from).extend(to), fitBoundsOptions: { padding: 80 } });
    for (const [at, svg, name] of [[from, HUB, hub.name], [to, scenes.locker, drop.name]] as const) {
      const el = document.createElement('div');
      el.style.cssText = 'display:grid;justify-items:center;gap:4px;color:#e8eef7;font:600 13px/18px Inter,sans-serif';
      el.innerHTML = svg;
      el.append(name ?? '');
      new maplibregl.Marker({ element: el }).setLngLat(at).addTo(map);
    }
    map.on('load', () => {
      map.addSource('line', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [from, to] } } });
      map.addLayer({ id: 'line', type: 'line', source: 'line', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#A99DFF', 'line-width': 3, 'line-dasharray': [0, 3] } });
    });
    return () => map.remove();
  }, [a, b, c, d, known, hub.name, drop.name]);
  return known ? (
    <div ref={ref} className="h-full w-full" role="img" aria-label={`Route from ${hub.name} to ${drop.name}`} />
  ) : (
    <p className="dm" style={{ padding: '60px 24px' }}>
      No route to show for this order.
    </p>
  );
}
