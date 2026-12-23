import { unregisterPush } from './push';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { ApiError } from '@skydrop/shared';
import { api, lang } from './api';
import { useAppStore, type SessionUser } from './store';

const REFRESH_KEY = 'skydrop_refresh';

export interface OtpRequest {
  request_id: string;
  expires_in: number;
  resend_after: number;
  dev_otp?: string;
}
interface VerifyResponse {
  access_token: string;
  refresh_token: string;
  user: SessionUser;
}
interface RefreshResponse {
  access_token: string;
  refresh_token: string;
}

export function requestOtp(phone: string) {
  return api.post<OtpRequest>('/api/v1/auth/otp/request', { phone, app: 'customer' }, { lang: lang() });
}

export async function verifyOtp(requestId: string, phone: string, otp: string): Promise<SessionUser> {
  const res = await api.post<VerifyResponse>(
    '/api/v1/auth/otp/verify',
    {
      request_id: requestId,
      phone,
      otp,
      device: {
        platform: Platform.OS,
        app: 'customer',
        app_version: Constants.expoConfig?.version ?? '0.1.0',
        device_name: Constants.deviceName ?? 'phone',
      },
    },
    { lang: lang() },
  );
  await SecureStore.setItemAsync(REFRESH_KEY, res.refresh_token);
  useAppStore.getState().setSession(res.access_token, res.user);
  return res.user;
}

// Called by the API client on a 401; returns true if the token was renewed.
export async function refreshSession(): Promise<boolean> {
  const refresh = await SecureStore.getItemAsync(REFRESH_KEY);
  if (!refresh) return false;
  try {
    const res = await api.post<RefreshResponse>(
      '/api/v1/auth/refresh',
      { refresh_token: refresh },
      { skipRefresh: true }, // never recurse into refresh on the refresh call
    );
    await SecureStore.setItemAsync(REFRESH_KEY, res.refresh_token);
    useAppStore.getState().setAccessToken(res.access_token);
    return true;
  } catch (err) {
    // REFRESH_INVALID / REFRESH_REUSED (family revoked) -> force a fresh login.
    if (err instanceof ApiError) await clearRefresh();
    return false;
  }
}

async function clearRefresh() {
  await SecureStore.deleteItemAsync(REFRESH_KEY);
  useAppStore.getState().clearSession();
}

export function onUnauthorized() {
  void clearRefresh();
}

// App start: restore a session from the stored refresh token. Returns the user
// if still logged in, else null.
export async function bootstrap(): Promise<SessionUser | null> {
  const ok = await refreshSession();
  if (!ok) return null;
  const user = await api.get<SessionUser>('/api/v1/me', { lang: lang() });
  useAppStore.getState().setUser(user);
  return user;
}

export async function logout() {
  await unregisterPush();
  const refresh = await SecureStore.getItemAsync(REFRESH_KEY);
  if (refresh) {
    try {
      await api.post('/api/v1/auth/logout', { refresh_token: refresh });
    } catch {
      // best effort; clear locally regardless
    }
  }
  await clearRefresh();
}

export function patchMe(patch: { name?: string; default_drop_point_id?: string }) {
  return api.patch<SessionUser>('/api/v1/me', patch, { lang: lang() });
}
