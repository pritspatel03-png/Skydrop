import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { scenes } from './design/scenes-s9x11';
import { MAP_STYLE } from './RouteMap';

type Point = { lat: number; lng: number };
export interface SosVehicle { kind: 'drone' | 'rider'; name: string; note?: string; position: Point | null; destination: Point }

// The kit draws both vehicles into its map picture; the art is lifted out and placed on the live map.
const art = (from: string, to: string, box: string, size: number) => {
  const at = scenes.map.indexOf(from);
  const body = scenes.map.slice(scenes.map.indexOf('>', at) + 1, scenes.map.indexOf(to, at));
  return `<svg width="${size}" height="${size}" viewBox="${box}" style="overflow:visible"><g>${body}</svg>`;
};
const DRONE = art('<g transform="translate(368.5', '<g transform="translate(289.9', '0 0 200 200', 72);
const RIDER = art('<g transform="translate(289.9', '<text', '22 76 200 200', 84);
const ME = '<svg width="52" height="52"><circle cx="26" cy="26" r="26" fill="#5B9BFF" opacity=".22"/><circle cx="26" cy="26" r="10" fill="#5B9BFF" stroke="#fff" stroke-width="3"/></svg>';
const GOAL = '<svg width="18" height="18"><rect x="1.5" y="1.5" width="15" height="15" rx="5" fill="#3DD68C" stroke="#0A1320" stroke-width="3"/></svg>';

function mark(svg: string, name: string, note?: string, side: 'left' | 'right' = 'right') {
  const el = document.createElement('div');
  el.innerHTML = svg;
  el.style.cssText = 'display:grid;place-items:center';
  const label = document.createElement('div');
  label.style.cssText = `position:absolute;${side === 'left' ? 'right' : 'left'}:calc(100% + 8px);text-align:${side === 'left' ? 'right' : 'left'};white-space:nowrap;color:#e8eef7;font:600 15px/20px Inter,sans-serif;text-shadow:0 0 4px #0c1626,0 0 4px #0c1626`;
  label.append(name);
  if (note) {
    const small = document.createElement('div');
    small.style.cssText = 'color:#9fb0c7;font:400 13px/19px Inter,sans-serif';
    small.append(note);
    label.append(small);
  }
  el.append(label);
  return el;
}

/** One request and its vehicles. Give it a `key` per request: the view is fitted once, then only the vehicles move. */
export function SosMap({ place, name, note, vehicles }: { place: Point; name: string; note?: string; vehicles: SosVehicle[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const live = useRef<{ map: maplibregl.Map; marks: maplibregl.Marker[] }>();
  const start = useRef({ place, vehicles });
  const data = JSON.stringify({ place, name, note, vehicles });

  useEffect(() => {
    if (!ref.current) return;
    const { place: p, vehicles: vs } = start.current;
    const bounds = new maplibregl.LngLatBounds([p.lng, p.lat], [p.lng, p.lat]);
    for (const v of vs) for (const q of [v.destination, v.position]) if (q) bounds.extend([q.lng, q.lat]);
    const map = new maplibregl.Map({ container: ref.current, style: MAP_STYLE, interactive: false, bounds, fitBoundsOptions: { padding: { top: 90, bottom: 70, left: 150, right: 190 }, maxZoom: 15.5 } });
    map.on('load', () => {
      map.addLayer({ id: 'night-tint', type: 'background', paint: { 'background-color': '#102643', 'background-opacity': 0.42 } });
      map.addSource('ways', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'ways', type: 'line', source: 'ways', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['match', ['get', 'kind'], 'drone', '#A99DFF', '#FFC53D'], 'line-width': 4 } });
      map.fire('ways');
    });
    live.current = { map, marks: [] };
    return () => {
      live.current = undefined;
      map.remove();
    };
  }, []);

  useEffect(() => {
    const now = live.current;
    if (!now) return;
    const d = JSON.parse(data) as { place: Point; name: string; note?: string; vehicles: SosVehicle[] };
    const add = (el: HTMLElement, at: Point) => now.marks.push(new maplibregl.Marker({ element: el }).setLngLat(at).addTo(now.map));
    now.marks.splice(0).forEach((m) => m.remove());
    add(mark(ME, d.name, d.note, 'left'), d.place);
    for (const v of d.vehicles) {
      if (v.kind === 'drone') add(mark(GOAL, 'Drop point'), v.destination);
      if (v.position) add(mark(v.kind === 'drone' ? DRONE : RIDER, v.name, v.note, v.kind === 'drone' ? 'right' : 'left'), v.position);
    }
    const draw = () =>
      (now.map.getSource('ways') as maplibregl.GeoJSONSource | undefined)?.setData({
        type: 'FeatureCollection',
        features: d.vehicles.flatMap((v) =>
          v.position ? [{ type: 'Feature' as const, properties: { kind: v.kind }, geometry: { type: 'LineString' as const, coordinates: [v.position, v.destination].map((q) => [q.lng, q.lat]) } }] : [],
        ),
      });
    draw();
    now.map.on('ways', draw);
    return () => void now.map.off('ways', draw);
  }, [data]);

  return <div ref={ref} className="absolute inset-0" role="img" aria-label={`Approximate map: ${vehicles.map((v) => v.name).join(' and ') || 'nothing'} on the way to ${name}`} />;
}
