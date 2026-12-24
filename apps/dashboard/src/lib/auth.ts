import { create } from 'zustand';
import { ApiClient } from '@skydrop/shared';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';
const REFRESH_KEY = 'skydrop_refresh';

// Access token lives in memory only; refresh token in sessionStorage (per tab).
let accessToken: string | null = null;
function getRefresh(): string | null {
  try {
    return sessionStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}
function setRefresh(t: string | null) {
  try {
    if (t) sessionStorage.setItem(REFRESH_KEY, t);
    else sessionStorage.removeItem(REFRESH_KEY);
  } catch {
    /* sessionStorage unavailable */
  }
}

export interface Me {
  id: string;
  phone: string;
  name: string | null;
  role: string;
  hub_id: string | null;
}

interface AuthState {
  user: Me | null;
  ready: boolean; // bootstrap finished
  hubId: string | null; // top-bar hub filter
  setUser: (u: Me | null) => void;
  setReady: (r: boolean) => void;
  setHub: (h: string | null) => void;
}
export const useAuth = create<AuthState>((set) => ({
  user: null,
  ready: false,
  hubId: null,
  setUser: (user) => set({ user }),
  setReady: (ready) => set({ ready }),
  setHub: (hubId) => set({ hubId }),
}));

import {sandbox,SampleClient} from "./sandbox";
async function refreshSession(): Promise<boolean> {
    const rt = getRefresh();
    if (!rt) return false;
    try {
      const r = await api.request<{ access_token: string; refresh_token: string }>('/api/v1/auth/refresh', {
        method: 'POST',
        body: { refresh_token: rt },
        skipRefresh: true,
      });
      accessToken = r.access_token;
      setRefresh(r.refresh_token);
      return true;
    } catch {
      accessToken = null;
      setRefresh(null);
      return false;
    }
  }

export const api = sandbox ? new SampleClient() : new ApiClient({
  baseUrl,
  getToken: () => accessToken,
  refresh: refreshSession,
  onUnauthorized: () => {
    accessToken = null;
    setRefresh(null);
    useAuth.getState().setUser(null);
  },
});

export const accessToken_ = () => accessToken;

export async function otpRequest(phone: string) {
  return api.request<{ request_id: string; dev_otp?: string; resend_after?: number }>('/api/v1/auth/otp/request', {
    method: 'POST',
    body: { phone, app: 'dashboard' },
    skipRefresh: true,
  });
}

export async function otpVerify(request_id: string, phone: string, otp: string) {
  const r = await api.request<{ access_token: string; refresh_token: string; user: Me }>('/api/v1/auth/otp/verify', {
    method: 'POST',
    body: {
      request_id,
      phone,
      otp,
      device: { platform: 'web', app: 'dashboard', app_version: '0.1.0', device_name: 'Dashboard' },
    },
    skipRefresh: true,
  });
  accessToken = r.access_token;
  setRefresh(r.refresh_token);
  useAuth.getState().setUser(r.user);
  return r;
}

export async function logout() {
 if(sandbox){window.location.assign("/");return}
  try {
    await api.request('/api/v1/auth/logout', { method: 'POST', body: { refresh_token: getRefresh() }, skipRefresh: true });
  } catch {
    /* best effort */
  }
  accessToken = null;
  setRefresh(null);
  useAuth.getState().setUser(null);
}

// On page load: if a refresh token exists, renew the session and load the user.
export async function bootstrap() {
 if(sandbox){useAuth.setState({ready:true,user:{id:'test-operator',role:'admin',name:'Test operator',phone:'',hub_id:null}});return}
  const { setUser, setReady } = useAuth.getState();
  if (getRefresh() && (accessToken || await refreshSession())) {
    try {
      const me = await api.get<Me>('/api/v1/me');
      setUser(me);
    } catch {
      setUser(null);
    }
  }
  setReady(true);
}
