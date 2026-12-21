import { config } from './config.js';
import { AppError } from './errors.js';

const TIMEOUT_MS = 5000;

export interface FlightRequest {
  flight_id: string;
  drone_id: string;
  start: { lat: number; lng: number };
  waypoints: { lat: number; lng: number; alt_m?: number }[];
  return_waypoints?: { lat: number; lng: number; alt_m?: number }[];
  cruise_speed_mps?: number;
  lower_seconds?: number;
  range_km?: number;
  battery_pct?: number;
  payload_kg?: number;
  battery_wh?: number;
}

async function simFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${config.SIM_SERVICE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'X-Service-Token': config.SIM_SERVICE_TOKEN,
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
    if (!res.ok) {
      // Pass simulator business errors (409 busy, 422 bad route) through.
      let code = 'SIM_SERVICE_ERROR';
      try {
        const body = (await res.json()) as { error?: { code?: string } };
        if (body.error?.code) code = body.error.code;
      } catch {
        /* non-JSON */
      }
      throw new AppError(res.status === 409 || res.status === 422 ? res.status : 502, code, `Simulator returned ${res.status}`);
    }
    return (res.status === 202 ? ({ accepted: true } as T) : ((await res.json()) as T));
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(502, 'SIM_SERVICE_ERROR', 'Simulator unreachable', { cause: String((err as Error).message ?? err) });
  } finally {
    clearTimeout(timer);
  }
}

// Injectable so dispatch can be integration-tested without the Python service.
export interface SimDriver {
  startFlight(req: FlightRequest): Promise<void>;
  command(droneId: string, action: string): Promise<void>;
  setWeather?(gustMps: number): Promise<void>;
  replan?(droneId: string, waypoints: FlightRequest['waypoints']): Promise<void>;
}

export const simClient: SimDriver & Required<Pick<SimDriver, 'replan'>> = {
  async startFlight(req) {
    await simFetch('/sim/v1/flights', { method: 'POST', body: JSON.stringify(req) });
  },
  async command(droneId, action) {
    await simFetch(`/sim/v1/drones/${droneId}/command`, { method: 'POST', body: JSON.stringify({ action }) });
  },
  async replan(droneId, waypoints) {
    await simFetch(`/sim/v1/drones/${droneId}/replan`, { method: 'POST', body: JSON.stringify({ waypoints }) });
  },
  // S5-BE-01: set the fleet-wide gust so the simulator's >16 m/s failsafe can fire.
  async setWeather(gustMps) {
    await simFetch('/sim/v1/weather', { method: 'POST', body: JSON.stringify({ gust_ms: gustMps }) });
  },
};
