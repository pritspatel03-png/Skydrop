import { create } from 'zustand';

// Hub session. In-memory only: the access token is never persisted and the
// user is re-fetched on app start from the refresh token (see auth.ts). Mirrors
// the customer app's store, trimmed to what the hub needs (no cart / drop point).
export interface HubUser {
  id: string;
  phone: string;
  name: string | null;
  role: string;
  language: string;
  hub_id: string | null;
  is_pharmacist: boolean;
}

interface HubState {
  accessToken: string | null;
  user: HubUser | null;
  setSession: (token: string, user: HubUser) => void;
  setAccessToken: (token: string) => void;
  setUser: (user: HubUser) => void;
  clearSession: () => void;
}

export const useHubStore = create<HubState>((set) => ({
  accessToken: null,
  user: null,
  setSession: (accessToken, user) => set({ accessToken, user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  setUser: (user) => set({ user }),
  clearSession: () => set({ accessToken: null, user: null }),
}));
