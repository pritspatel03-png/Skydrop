import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import Constants from 'expo-constants';
import { useAppStore } from './store';

const baseUrl = (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ?? 'http://localhost:8000';

export interface OrderMsg {
  type?: string;
  status?: string;
  phase?: string;
  eta_s?: number | null;
  lat?: number;
  lng?: number;
  heading_deg?: number;
  [k: string]: unknown;
}

// Live order channel: subscribes order:{id}, reconnects with 1/2/4/8s backoff
// and on app foreground. onForeground lets the screen refetch missed status.
export function useOrderSocket(orderId: string, onMessage: (m: OrderMsg) => void, onForeground?: () => void) {
  const cb = useRef(onMessage);
  cb.current = onMessage;
  const fg = useRef(onForeground);
  fg.current = onForeground;
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = useAppStore.getState().accessToken;
    if (!token || !orderId) return;
    let closed = false;
    let backoff = 1000;
    let ws: WebSocket;
    const url = baseUrl.replace(/^http/, 'ws') + '/api/v1/ws?token=' + encodeURIComponent(token);

    function connect() {
      ws = new WebSocket(url);
      ws.onopen = () => {
        backoff = 1000;
        setConnected(true);
        ws.send(JSON.stringify({ type: 'subscribe', channel: `order:${orderId}` }));
      };
      ws.onmessage = (e) => {
        try {
          cb.current(JSON.parse(e.data as string));
        } catch {
          /* ignore */
        }
      };
      ws.onclose = () => {
        setConnected(false);
        if (!closed) {
          setTimeout(connect, backoff);
          backoff = Math.min(backoff * 2, 8000);
        }
      };
      ws.onerror = () => ws.close();
    }
    connect();

    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') {
        fg.current?.();
        if (ws.readyState !== WebSocket.OPEN && ws.readyState !== WebSocket.CONNECTING) connect();
      }
    });

    return () => {
      closed = true;
      sub.remove();
      ws?.close();
    };
  }, [orderId]);

  return { connected };
}
