// S3-UI-01 HexDemandMap: H3 demand cells coloured by intensity on MapLibre.
// shortcut: renders h3 cells as a MapLibre GeoJSON fill layer (h3-js boundaries)
// instead of a deck.gl H3HexagonLayer — same visual, no extra deck.gl deps; swap
// to deck.gl MapboxOverlay if we need 3D/large-scale perf.
import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import { cellToBoundary } from 'h3-js';
import { heatColor } from '../../lib/heatScale';

export interface HexCell { h3: string; orders: number; intensity: number; area?: string }
export interface MapCluster { id: number; center: { lat: number; lng: number }; radius_m: number; orders: number }

const DEFAULT_CENTER: [number,number] = [72.57,23.03];
const STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

export function HexDemandMap({
  cells, clusters = [], showClusters = false, center = DEFAULT_CENTER,
}: {
  cells: HexCell[];
  clusters?: MapCluster[];
  showClusters?: boolean;
  center?: [number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!ref.current || map.current) return;
    map.current = new maplibregl.Map({ container: ref.current, style: STYLE, center, zoom: 12, attributionControl: {compact:true} });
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
      m.addLayer({ id: 'hexes-fill', type: 'fill', source: 'hexes', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.83 } });
      m.addLayer({ id: 'hexes-line', type: 'line', source: 'hexes', paint: { 'line-color': '#0A1320', 'line-width': 1 } });
      const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false });
      m.on('mousemove', 'hexes-fill', (e) => {
        const f = e.features?.[0];
        if (f) popup.setLngLat(e.lngLat).setText(String(f.properties?.label ?? '')).addTo(m);
      });
      m.on('mouseleave', 'hexes-fill', () => popup.remove());
    };
    if (m.isStyleLoaded()) apply(); else m.once('idle', apply);
    return () => { m.off('idle', apply); };
  }, [cells]);

  // Clusters as circles (radius scaled by order volume). Toggleable.
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const data: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: clusters.map((c) => ({
        type: 'Feature',
        properties: { orders: c.orders, label: `Cluster — ${c.orders} orders` },
        geometry: { type: 'Point', coordinates: [c.center.lng, c.center.lat] },
      })),
    };
    const maxOrders = Math.max(1, ...clusters.map((c) => c.orders));
    const apply = () => {
      const src = m.getSource('clusters') as maplibregl.GeoJSONSource | undefined;
      if (src) { src.setData(data); }
      else {
        m.addSource('clusters', { type: 'geojson', data });
        m.addLayer({
          id: 'clusters-circle', type: 'circle', source: 'clusters',
          paint: {
            'circle-radius': ['interpolate', ['linear'], ['get', 'orders'], 0, 8, maxOrders, 34],
            'circle-color': '#FFC24D', 'circle-opacity': 0.25,
            'circle-stroke-color': '#FFC24D', 'circle-stroke-width': 2,
          },
        });
      }
      const vis = showClusters ? 'visible' : 'none';
      if (m.getLayer('clusters-circle')) m.setLayoutProperty('clusters-circle', 'visibility', vis);
    };
    if (m.isStyleLoaded()) apply(); else m.once('idle', apply);
    return () => { m.off('idle', apply); };
  }, [clusters, showClusters]);

  return <div ref={ref} data-testid="map" className="h-full w-full rounded-card" />;
}
