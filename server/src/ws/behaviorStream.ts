import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { store } from '../store/sessionStore.js';

interface BehaviorEvent {
  type: 'mouse' | 'click' | 'scroll' | 'key';
  x?: number;
  y?: number;
  scrollY?: number;
  target?: string;
  t: number;
}

export interface ServerCollectedBehavior {
  events: BehaviorEvent[];
  connectionTime: number;
  messageCount: number;
  messageTimings: number[];
}

export function setupBehaviorStream(server: Server): void {
  const wss = new WebSocketServer({ server, path: '/ws/behavior' });

  wss.on('connection', (ws: WebSocket) => {
    const sessionData: ServerCollectedBehavior = {
      events: [],
      connectionTime: Date.now(),
      messageCount: 0,
      messageTimings: [],
    };

    let sessionId: string | null = null;

    ws.on('message', (raw: Buffer) => {
      try {
        const msg = JSON.parse(raw.toString());
        sessionData.messageCount++;
        sessionData.messageTimings.push(Date.now());

        if (msg.type === 'init' && msg.sessionId) {
          sessionId = msg.sessionId;
          return;
        }

        if (msg.type === 'batch' && Array.isArray(msg.events)) {
          for (const evt of msg.events) {
            if (sessionData.events.length < 500) {
              sessionData.events.push({
                type: evt.type,
                x: evt.x,
                y: evt.y,
                scrollY: evt.scrollY,
                target: typeof evt.target === 'string' ? evt.target.slice(0, 50) : undefined,
                t: evt.t,
              });
            }
          }
        }

        if (sessionId) {
          store.storeServerBehavior(sessionId, sessionData);
        }
      } catch {
        // Ignore malformed messages
      }
    });

    ws.on('close', () => {
      if (sessionId) {
        store.storeServerBehavior(sessionId, sessionData);
      }
    });
  });
}
