import { create } from 'zustand';

export type Lang = 'gu' | 'hi' | 'en';

// Minimal client state for the demo flow. Persistence (mmkv/secure-store) and
// real cart/auth wiring land in Sprint 1.
interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  dropPoint: string | null;
  setDropPoint: (d: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  lang: 'en',
  setLang: (lang) => set({ lang }),
  dropPoint: null,
  setDropPoint: (dropPoint) => set({ dropPoint }),
}));
