import Constants from 'expo-constants';
import { ApiClient } from '@skydrop/shared';
import { useHubStore } from './store';
import { refreshSession, onUnauthorized } from './auth';

const baseUrl =
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? 'http://localhost:8000';
export const apiBaseUrl = baseUrl;

export const api = new ApiClient({
  baseUrl,
  getToken: () => useHubStore.getState().accessToken,
  refresh: () => refreshSession(),
  onUnauthorized,
});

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
