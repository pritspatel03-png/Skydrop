import { RoutePreview } from '../components/RoutePreview';
import { HealthBadge } from '../components/HealthBadge';
import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { getFleetDrones, getFleetFlights, getNearbyDropPoints, type Drone } from '../lib/ops';
import { useAuth } from '../lib/auth';
import { useWs } from '../lib/useWs';

const OSM_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution:
        '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · <a href="https://carto.com/attributions">© CARTO</a>',
    },
  },
  layers: [
    { id: 'night', type: 'background', paint: { 'background-color': '#0e1828' } },
    { id: 'osm', type: 'raster', source: 'osm', paint: { 'raster-opacity': 0.54 } },
  ],
};
const AHMEDABAD: [number, number] = [72.5714, 23.0225];

// Live colour by flight phase (falls back to drone status on first load).
function phaseColor(phase: string | undefined, status: string | undefined): string {
  const p = phase ?? status ?? '';
  if (['takeoff', 'cruise_out', 'lowering', 'delivering', 'in_flight_out'].includes(p))
    return '#a799ff'; // blue
  if (['cruise_back', 'returning'].includes(p)) return '#7C3AED'; // purple
  if (['charging', 'landed'].includes(p)) return '#1F9D55'; // green
  if (['emergency_landing', 'fault', 'grounded'].includes(p)) return '#D64545'; // red
  return '#8A94A6'; // idle grey
}

interface Live {
  id: string;
  lat: number;
  lng: number;
  heading: number;
  battery: number | null;
  speed: number | null;
  alt: number | null;
  phase?: string;
  status?: string;
  order?: string | null;
  eta_s?: number | null;
}

import { MapHolds, Supervisor } from './Fleet';
import { sandbox } from '../lib/sandbox';
export function LiveMap() {
  const [preview, setPreview] = useState(sandbox);
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const loaded = useRef(false);
  const drones = useRef<Map<string, Live>>(new Map());
  const hubId = useAuth((s) => s.hubId);
  const [droneIds, setDroneIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<Live | null>(null);

  function featureCollection(): GeoJSON.FeatureCollection {
    return {
      type: 'FeatureCollection',
      features: [...drones.current.values()].map((d) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [d.lng, d.lat] },
        properties: { id: d.id, heading: d.heading, color: phaseColor(d.phase, d.status) },
      })),
    };
  }
  function pushDrones() {
    const src = mapRef.current?.getSource('drones') as maplibregl.GeoJSONSource | undefined;
    src?.setData(featureCollection());
    // keep the open panel fresh
    setSelected((s) => (s ? (drones.current.get(s.id) ?? s) : s));
  }

  // One GeoJSON source for all drones (AC: 30 drones at 1 Hz, not 30 markers).
  useWs(['fleet'], (m) => {
    if (m.type !== 'telemetry') return;
    const id = m.drone_id as string;
    const prev = drones.current.get(id);
    drones.current.set(id, {
      id,
      lat: m.lat as number,
      lng: m.lng as number,
      heading: (m.heading_deg as number) ?? prev?.heading ?? 0,
      battery: (m.battery_pct as number) ?? prev?.battery ?? null,
      speed: (m.speed_mps as number) ?? null,
      alt: (m.alt_m as number) ?? null,
      phase: m.phase as string,
      status: prev?.status,
      order: prev?.order ?? null,
      eta_s: (m.eta_s as number) ?? null,
    });
    pushDrones();
  });

  useEffect(() => {
    if (!ref.current) return;
    const map = new maplibregl.Map({
      container: ref.current,
      style: OSM_STYLE,
      center: AHMEDABAD,
      zoom: 11,
    });
    mapRef.current = map;
    map.on('load', () => {
      loaded.current = true;
      map.addSource('routes', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'routes',
        type: 'line',
        source: 'routes',
        paint: {
          'line-color': '#a799ff',
          'line-width': 3,
          'line-opacity': 0.95,
          'line-dasharray': [3, 2],
        },
      });
      map.addSource('drops', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      map.addLayer({
        id: 'drops',
        type: 'circle',
        source: 'drops',
        paint: { 'circle-radius': 4, 'circle-color': '#1F9D55' },
      });
      map.addSource('drones', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });
      // Circle (not a text symbol): the inline raster style ships no glyphs, so a
      // text-field layer is rejected. Phase colour is carried on each feature.
      map.addLayer({
        id: 'drones',
        type: 'circle',
        source: 'drones',
        paint: {
          'circle-radius': 7,
          'circle-color': ['get', 'color'],
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
        },
      });
      map.on('click', 'drones', (e) => {
        const id = e.features?.[0]?.properties?.id as string | undefined;
        if (id) setSelected(drones.current.get(id) ?? null);
      });
      map.getCanvas().style.cursor = '';
      map.on('mouseenter', 'drones', () => (map.getCanvas().style.cursor = 'pointer'));
      map.on('mouseleave', 'drones', () => (map.getCanvas().style.cursor = ''));
    });
    return () => {
      map.remove();
      mapRef.current = null;
      loaded.current = false;
    };
  }, []);

  // Initial + hub-filtered load of drones, active flights (routes) and drop points.
  useEffect(() => {
    setSelected(null);
    setDroneIds([]);
    let cancelled = false;
    async function load() {
      try {
        await loadInner();
      } catch {
        /* network/offline: map still renders, retries on next hub change */
      }
    }
    async function loadInner() {
      const [dr, fl, dp] = await Promise.all([
        getFleetDrones(hubId),
        getFleetFlights(hubId),
        getNearbyDropPoints(AHMEDABAD[1], AHMEDABAD[0], 50).catch(() => ({ items: [] })),
      ]);
      if (cancelled) return;
      drones.current.clear();
      for (const d of dr.items as Drone[]) {
        if (!d.location) continue;
        drones.current.set(d.id, {
          id: d.id,
          lat: d.location.lat,
          lng: d.location.lng,
          heading: 0,
          battery: d.battery_pct,
          speed: null,
          alt: d.alt_m,
          status: d.status,
          order: d.current_order_id,
        });
      }
      setDroneIds([...drones.current.keys()]);
      const waitLoad = () =>
        new Promise<void>((res) =>
          loaded.current ? res() : mapRef.current?.once('load', () => res()),
        );
      await waitLoad();
      if (cancelled || !mapRef.current) return;
      pushDrones();
      (mapRef.current.getSource('routes') as maplibregl.GeoJSONSource | undefined)?.setData({
        type: 'FeatureCollection',
        features: fl.items
          .filter((f) => f.route)
          .map((f) => ({ type: 'Feature', geometry: f.route!, properties: {} })),
      });
      (mapRef.current.getSource('drops') as maplibregl.GeoJSONSource | undefined)?.setData({
        type: 'FeatureCollection',
        features: dp.items.map((p) => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [p.location.lng, p.location.lat] },
          properties: { name: p.name },
        })),
      });
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [hubId]);

  return (
    <div className="relative h-full w-full">
      <div
        ref={ref}
        style={{ visibility: preview ? 'hidden' : 'visible' }}
        data-testid="live-map"
        className="h-full w-full"
      />
      {preview && <RoutePreview />}
      <MapHolds />
      <div className="absolute bottom-14 left-4 flex items-center gap-3">
        <button
          className={preview ? 'action' : 'tab-on'}
          aria-pressed={preview}
          onClick={() => {
            setSelected(null);
            setPreview(!preview);
          }}
        >
          {preview
            ? sandbox
              ? 'Inspect test fleet'
              : 'Simulated preview · Return to live map'
            : 'Preview routes'}
        </button>
        {!preview && <HealthBadge />}
      </div>
      {preview ? (
        <div className="absolute bottom-3 left-4 tab-on">
          <span className="text-d-flight">◆ Drone</span> ·{' '}
          <span className="text-d-packing">● Bike</span> ·{' '}
          <span className="text-d-delivered">■ Walk</span>
        </div>
      ) : (
        <>
          <div className="absolute bottom-3 left-4 flex gap-4 rounded-xl border border-d-line bg-d-panel px-3 py-2 text-xs font-semibold">
            <span className="text-d-flight">● Outbound</span>
            <span className="text-violet-400">● Returning</span>
            <span className="text-d-delivered">● Drop point</span>
            <span className="text-d-hold">● Grounded / fault</span>
          </div>
          <select
            aria-label="Inspect drone"
            className="absolute left-4 bottom-28 rounded-xl border border-d-line bg-d-panel p-3 text-sm text-d-text"
            value={selected?.id ?? ''}
            onChange={(e) => setSelected(drones.current.get(e.target.value) ?? null)}
          >
            <option value="">Inspect drone</option>
            {droneIds.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </select>
        </>
      )}
      {selected && (
        <div className="drawer-in absolute z-10 right-4 top-4 max-h-[95%] overflow-auto w-[340px] rounded-2xl border border-d-line bg-d-panel p-[14px] shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="font-head font-bold text-d-text">{selected.id}</h2>
            <button className="text-d-muted" onClick={() => setSelected(null)}>
              ✕
            </button>
          </div>
          <p className="mt-1 text-xs text-d-muted">
            Autonomous · {selected.phase ?? selected.status ?? '—'}{' '}
            {selected.speed != null ? ' · ' + selected.speed.toFixed(1) + ' m/s' : ''}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <Row label="Battery" value={selected.battery == null ? '—' : selected.battery + '%'} />
            <Row label="Order" value={selected.order ?? '—'} />
            <Row
              label="Altitude"
              value={selected.alt != null ? selected.alt.toFixed(0) + ' m' : '—'}
            />
            <Row
              label="Arrives"
              value={selected.eta_s != null ? Math.ceil(selected.eta_s / 60) + ' min' : '—'}
            />
          </div>
          <Supervisor key={selected.id} id={selected.id} />
          <p className="mt-3 text-[11px] text-d-muted/70">Simulated data</p>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col rounded-[10px] bg-d-raised p-2.5 text-[13px] leading-4">
      <span className="text-d-muted">{label}</span>
      <span className="font-bold text-base leading-5 text-d-text break-all">{value}</span>
    </div>
  );
}
