// S3-UI-01 HexDemandMap: H3 demand cells coloured by intensity on MapLibre.
// shortcut: renders h3 cells as a MapLibre GeoJSON fill layer (h3-js boundaries)
// instead of a deck.gl H3HexagonLayer — same visual, no extra deck.gl deps; swap
// to deck.gl MapboxOverlay if we need 3D/large-scale perf.
import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { cellToBoundary } from 'h3-js';
import { heatColor } from '../../lib/heatScale';

export interface HexCell { h3: string; orders: number; intensity: number; area?: string }

const STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

export function HexDemandMap({ cells, center = [72.57, 23.03] }: { cells: HexCell[]; center?: [number, number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!ref.current || map.current) return;
    map.current = new maplibregl.Map({ container: ref.current, style: STYLE, center, zoom: 11, attributionControl: false });
    return () => { map.current?.remove(); map.current = null; };
  }, [center]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const data: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: cells.map((c) => ({
        type: 'Feature',
        properties: { color: heatColor(c.intensity), label: `${c.area ?? c.h3} — ${c.orders}/h` },
        geometry: { type: 'Polygon', coordinates: [cellToBoundary(c.h3, true)] },
      })),
    };
    const apply = () => {
      const src = m.getSource('hexes') as maplibregl.GeoJSONSource | undefined;
      if (src) { src.setData(data); return; }
      m.addSource('hexes', { type: 'geojson', data });
      m.addLayer({ id: 'hexes-fill', type: 'fill', source: 'hexes', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.7 } });
      m.addLayer({ id: 'hexes-line', type: 'line', source: 'hexes', paint: { 'line-color': '#0A1320', 'line-width': 1 } });
      const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });
      m.on('mousemove', 'hexes-fill', (e) => {
        const f = e.features?.[0];
        if (f) popup.setLngLat(e.lngLat).setText(String(f.properties?.label ?? '')).addTo(m);
      });
      m.on('mouseleave', 'hexes-fill', () => popup.remove());
    };
    if (m.isStyleLoaded()) apply(); else m.once('load', apply);
  }, [cells]);

  return <div ref={ref} data-testid="map" className="h-full w-full rounded-card" />;
}
