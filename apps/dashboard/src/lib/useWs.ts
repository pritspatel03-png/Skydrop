import { useEffect, useRef } from 'react';
import { accessToken_ } from './auth';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

// Subscribe to WS channels; calls onMessage for each server message.
// Reconnects with 1/2/4/8s backoff. onMessage is held in a ref so changing it
// does not tear down the socket.
export function useWs(channels: string[], onMessage: (m: Record<string, unknown>) => void) {
  const cb = useRef(onMessage);
  cb.current = onMessage;
  const key = channels.join(',');

  useEffect(() => {
    const token = accessToken_();
    if (!token || channels.length === 0) return;
    let closed = false;
    let backoff = 1000;
    let ws: WebSocket;
    const url = baseUrl.replace(/^http/, 'ws') + '/api/v1/ws?token=' + encodeURIComponent(token);

    function connect() {
      ws = new WebSocket(url);
      ws.onopen = () => {
        backoff = 1000;
        for (const c of channels) ws.send(JSON.stringify({ type: 'subscribe', channel: c }));
      };
      ws.onmessage = (e) => {
        try {
          cb.current(JSON.parse(e.data));
        } catch {
          /* ignore */
        }
      };
      ws.onclose = () => {
        if (!closed) {
          setTimeout(connect, backoff);
          backoff = Math.min(backoff * 2, 8000);
        }
      };
      ws.onerror = () => ws.close();
    }
    connect();
    return () => {
      closed = true;
      ws?.close();
    };
  }, [key]);
}
