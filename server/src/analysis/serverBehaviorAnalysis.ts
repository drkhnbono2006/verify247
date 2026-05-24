import { store } from '../store/sessionStore.js';
import type { ServerCollectedBehavior } from '../ws/behaviorStream.js';

export function analyzeServerBehavior(sessionId: string): number {
  const data: ServerCollectedBehavior | undefined = store.getServerBehavior(sessionId);

  // No WebSocket connection at all — very strong bot signal.
  // Real browsers running av.js always connect the WebSocket.
  if (!data) return 1.0;

  let score = 0;

  if (data.events.length === 0) {
    return 0.8;
  }

  const mouseEvents = data.events.filter((e) => e.type === 'mouse');
  if (mouseEvents.length < 3) {
    score += 0.3;
  } else {
    let totalDeviation = 0;
    let triplets = 0;
    for (let i = 0; i < mouseEvents.length - 2; i++) {
      const a = mouseEvents[i];
      const b = mouseEvents[i + 1];
      const c = mouseEvents[i + 2];
      const ab = Math.atan2((b.y || 0) - (a.y || 0), (b.x || 0) - (a.x || 0));
      const bc = Math.atan2((c.y || 0) - (b.y || 0), (c.x || 0) - (b.x || 0));
      let deviation = Math.abs(bc - ab) * (180 / Math.PI);
      if (deviation > 180) deviation = 360 - deviation;
      totalDeviation += deviation;
      triplets++;
    }
    if (triplets > 0 && totalDeviation / triplets < 2) {
      score += 0.3;
    }
  }

  if (data.messageTimings.length >= 3) {
    const intervals: number[] = [];
    for (let i = 1; i < data.messageTimings.length; i++) {
      intervals.push(data.messageTimings[i] - data.messageTimings[i - 1]);
    }
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / intervals.length;
    const stddev = Math.sqrt(variance);
    if (stddev < 5) score += 0.3;
  }

  const connectionDuration = Date.now() - data.connectionTime;
  if (connectionDuration < 1000 && data.events.length > 0) {
    score += 0.2;
  }

  const clientVsServer = compareClientServerBehavior(sessionId);
  score += clientVsServer;

  return Math.min(1, score);
}

function compareClientServerBehavior(sessionId: string): number {
  const serverData: ServerCollectedBehavior | undefined = store.getServerBehavior(sessionId);
  if (!serverData) return 0;

  const serverEventCount = serverData.events.length;

  if (serverEventCount === 0) return 0.2;

  return 0;
}
