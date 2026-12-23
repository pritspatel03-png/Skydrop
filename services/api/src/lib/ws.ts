import type { Server } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { verifyAccess } from './jwt.js';
import { validToken } from '../services/sos.js';
import { prisma } from './prisma.js';
import { onEvent, startEventBridge } from './events.js';

interface WsUser {
  id: string;
  role: string;
  hubId: string | null;
}
interface Client {
  ws: WebSocket;
  user: WsUser;
  channels: Set<string>;
  alive: boolean;
}

// Who may subscribe to which channel.
async function canSubscribe(user: WsUser, channel: string): Promise<boolean> {
  const staff = user.role === 'dispatcher' || user.role === 'admin';
  if (channel === 'fleet' || channel === 'ops') return staff;
  if (channel.startsWith('sos:')) {
    // Signed-out token clients may follow their one request; accounts only their own.
    if (user.role === 'sos') return channel === `sos:${user.id}`;
    const r = await prisma.sosRequest.findUnique({ where: { id: channel.slice(4) }, select: { userId: true } });
    return r?.userId === user.id;
  }
  if (channel.startsWith('order:')) {
    if (staff) return true;
    const order = await prisma.order.findUnique({ where: { id: channel.slice(6) }, select: { userId: true, hubId: true } });
    if (!order) return false;
    if (user.role === 'customer') return order.userId === user.id;
    if (user.role === 'hub_staff') return order.hubId === user.hubId;
    return false;
  }
  if (channel.startsWith('hub:')) {
    if (staff) return true;
    return user.role === 'hub_staff' && user.hubId === channel.slice(4);
  }
  return false;
}

export function attachWebSocket(server: Server): WebSocketServer {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024 });
  const clients = new Set<Client>();

  server.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url ?? '', 'http://localhost');
    if (url.pathname !== '/api/v1/ws') return;
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, url.searchParams.get('token') ?? ''));
  });

  wss.on('connection', (ws: WebSocket, token: string) => {
    let user: WsUser;
    try {
      const [kind, id, exp, sig] = token.split('.');
      if (kind === 'sos' && validToken(id, `${exp}.${sig}`)) user = { id, role: 'sos', hubId: null };
      else {
        const c = verifyAccess(token);
        user = { id: c.sub, role: c.role, hubId: c.hub_id };
      }
    } catch {
      ws.close(4401, 'invalid token');
      return;
    }
    const client: Client = { ws, user, channels: new Set(), alive: true };
    clients.add(client);
    ws.send(JSON.stringify({ type: 'hello', role: user.role }));

    ws.on('pong', () => (client.alive = true));
    ws.on('message', (raw) => {
      let msg: { type?: string; action?: string; channel?: string };
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      const kind = msg.type ?? msg.action; // contract uses "type"; accept "action" too
      if (kind === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
      } else if (kind === 'subscribe' && msg.channel) {
        void canSubscribe(user, msg.channel).then((ok) => {
          if (ok) {
            client.channels.add(msg.channel!);
            ws.send(JSON.stringify({ type: 'subscribed', channel: msg.channel }));
          } else {
            ws.send(JSON.stringify({ type: 'error', code: 'FORBIDDEN_CHANNEL', channel: msg.channel }));
          }
        });
      } else if (kind === 'unsubscribe' && msg.channel) {
        client.channels.delete(msg.channel);
      }
    });
    ws.on('close', () => clients.delete(client));
  });

  // Fan bus events out to subscribed sockets.
  onEvent((channel, message) => {
    const data = JSON.stringify({ channel, ...message });
    for (const c of clients) {
      if (c.channels.has(channel) && c.ws.readyState === WebSocket.OPEN) c.ws.send(data);
    }
  });
  void startEventBridge();

  // Heartbeat: drop sockets that stop answering pings.
  const hb = setInterval(() => {
    for (const c of clients) {
      if (!c.alive) {
        c.ws.terminate();
        clients.delete(c);
        continue;
      }
      c.alive = false;
      c.ws.ping();
    }
  }, 25_000);
  wss.on('close', () => clearInterval(hb));

  return wss;
}
