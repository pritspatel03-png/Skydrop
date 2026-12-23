import type { ArtName } from '@skydrop/shared/art';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';

export type Lang = 'en';

export interface SessionUser {
  id: string;
  phone: string;
  name: string | null;
  role: string;
  language: Lang;
  hub_id: string | null;
  is_pharmacist: boolean;
  default_drop_point_id: string | null;
  is_new?: boolean;
}

export interface DropPointRef {
  id: string;
  name: string;
  hub_id: string;
}

// Denormalised so the cart bar and cart screen show totals without a lookup;
// the quote/order APIs only read product_id + qty.
export interface CartItem {
  product_id: string;
  name: string;
  price_paise: number;
  qty: number;
  /** Pack drawing chosen when the item was added. */
  art?: ArtName;
}

interface AppState {
  // Persisted (secure-store).
  lang: Lang;
  defaultDropPoint: DropPointRef | null;
  cart: CartItem[];
  hydrated: boolean;
  // In-memory only (access token never persisted; user re-fetched on refresh).
  accessToken: string | null;
  user: SessionUser | null;

  rxId: string | null;
  setRxId: (rxId: string | null) => void;
  setDefaultDropPoint: (d: DropPointRef | null) => void;
  addToCart: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  clearCart: () => void;

  setSession: (token: string, user: SessionUser) => void;
  setAccessToken: (token: string) => void;
  setUser: (user: SessionUser) => void;
  clearSession: () => void;
}

const secureStorage = createJSONStorage<Partial<AppState>>(() => ({
  getItem: SecureStore.getItemAsync,
  setItem: SecureStore.setItemAsync,
  removeItem: SecureStore.deleteItemAsync,
}));

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      lang: 'en',
      defaultDropPoint: null,
      cart: [],
      hydrated: false,
      accessToken: null,
      user: null,

      rxId: null,
      setRxId: (rxId) => set({ rxId }),
      setDefaultDropPoint: (defaultDropPoint) => set({ defaultDropPoint }),
      addToCart: (item, qty = 1) => {
        const cart = [...get().cart];
        const i = cart.findIndex((c) => c.product_id === item.product_id);
        if (i >= 0) cart[i] = { ...cart[i], qty: cart[i].qty + qty };
        else cart.push({ ...item, qty });
        set({ cart });
      },
      setQty: (productId, qty) =>
        set({
          cart:
            qty <= 0
              ? get().cart.filter((c) => c.product_id !== productId)
              : get().cart.map((c) => (c.product_id === productId ? { ...c, qty } : c)),
        }),
      clearCart: () => set({ cart: [], rxId: null }),

      setSession: (accessToken, user) => set({ accessToken, user, lang: 'en' }),
      setAccessToken: (accessToken) => set({ accessToken }),
      setUser: (user) => set({ user }),
      clearSession: () => set({ rxId: null, accessToken: null, user: null }),
    }),
    {
      name: __DEV__ && process.env.EXPO_PUBLIC_GALLERY === '1' ? 'skydrop_gallery' : 'skydrop_state',
      storage: secureStorage,
      partialize: (s) => ({ rxId: s.rxId, defaultDropPoint: s.defaultDropPoint, cart: s.cart }),
      onRehydrateStorage: () => () => useAppStore.setState({ hydrated: true }),
    },
  ),
);

export const cartCount = (cart: CartItem[]) => cart.reduce((n, c) => n + c.qty, 0);
export const cartSubtotalPaise = (cart: CartItem[]) => cart.reduce((n, c) => n + c.qty * c.price_paise, 0);
