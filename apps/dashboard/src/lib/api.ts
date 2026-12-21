import { ApiClient } from '@skydrop/shared';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

// No auth in Sprint 0 (real login arrives in S2-FE-01).
import {sandbox,SampleClient} from "./sandbox";
export const api = sandbox ? new SampleClient() : new ApiClient({ baseUrl, getToken: () => null });

export interface Health {
  status: 'ok' | 'degraded';
  version: string;
  db: string;
  redis: string;
  ml: string;
  time: string;
}

export function getHealth() {
  return api.get<Health>('/api/v1/health');
}
