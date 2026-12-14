import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { apiBaseUrl } from './api';
import { useHubStore } from './store';

export interface HubMsg {
  type?: string;
  event?: string; // new | cancelled | drone_assigned | drone_returned
  order?: { id: string; priority?: boolean; [k: string]: unknown };
  [k: string]: unknown;
}

// Live hub channel: subscribes hub:{hubId}, reconnects with 1/2/4/8s backoff and
// on app foreground. Adapted from the customer app's useOrderSocket.
export function useHubSocket(hubId: string | null, onMessage: (m: HubMsg) => void, onForeground?: () => void) {
  const cb = useRef(onMessage);
  cb.current = onMessage;
  const fg = useRef(onForeground);
  fg.current = onForeground;
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = useHubStore.getState().accessToken;
    if (!token || !hubId) return;
    let closed = false;
    let backoff = 1000;
    let ws: WebSocket;
    const url = apiBaseUrl.replace(/^http/, 'ws') + '/api/v1/ws?token=' + encodeURIComponent(token);

    function connect() {
      ws = new WebSocket(url);
      ws.onopen = () => {
        backoff = 1000;
        setConnected(true);
        ws.send(JSON.stringify({ type: 'subscribe', channel: `hub:${hubId}` }));
      };
      ws.onmessage = (e) => {
        try {
          cb.current(JSON.parse(e.data as string) as HubMsg);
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
  }, [hubId]);

  return { connected };
}
