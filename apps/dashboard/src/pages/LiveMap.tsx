import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Free OpenStreetMap raster style — no API key needed. Swap in a MapTiler
// vector style (set VITE_MAPTILER_KEY) for production; see README.
const OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
};

const AHMEDABAD: [number, number] = [72.5714, 23.0225];

export function LiveMap() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = new maplibregl.Map({
      container: ref.current,
      style: OSM_STYLE,
      center: AHMEDABAD,
      zoom: 11,
    });
    return () => map.remove();
  }, []);

  return <div ref={ref} data-testid="live-map" className="h-full w-full" />;
}
