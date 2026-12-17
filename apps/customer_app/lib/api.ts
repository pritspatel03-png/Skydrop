import Constants from 'expo-constants';
import { ApiClient } from '@skydrop/shared';
import { useAppStore } from './store';
import { refreshSession, onUnauthorized } from './auth';

const baseUrl =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? 'http://localhost:8000';
export const apiBaseUrl = baseUrl;

export const api = new ApiClient({
  baseUrl,
  getToken: () => useAppStore.getState().accessToken,
  refresh: () => refreshSession(),
  onUnauthorized,
});

// English only. The shared client no longer sends a language preference.
export const lang = () => 'en' as const;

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
