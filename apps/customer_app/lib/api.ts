import Constants from 'expo-constants';
import { ApiClient } from '@skydrop/shared';

const baseUrl =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? 'http://localhost:8000';

// Token wiring (expo-secure-store) arrives with OTP login in Sprint 1 (S1-FE-01).
export const api = new ApiClient({ baseUrl, getToken: () => null });

export interface Health {
  status: string;
  version: string;
  db: string;
  redis: string;
  ml: string;
  time: string;
}

export function getHealth() {
  return api.get<Health>('/api/v1/health');
}
