import { SessionRecord, RateRecord, ChallengeRecord } from '../types.js';

class SessionStore {
  sessions = new Map<string, SessionRecord>();
  rateCounts = new Map<string, RateRecord>();
  challenges = new Map<string, ChallengeRecord>();
  assetLoads = new Map<string, Set<string>>();
  domChallenges = new Map<string, { expectedHash: string; createdAt: number }>();
  serverBehavior = new Map<string, any>();

  private cleanupInterval: ReturnType<typeof setInterval>;

  constructor() {
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  recordRequest(ip: string): RateRecord {
    const now = Date.now();
    let record = this.rateCounts.get(ip);

    if (!record || now - record.windowStart > 60_000) {
      record = { count: 0, windowStart: now, timestamps: [] };
    }

    record.count++;
    record.timestamps.push(now);
    if (record.timestamps.length > 100) {
      record.timestamps = record.timestamps.slice(-100);
    }

    this.rateCounts.set(ip, record);
    return record;
  }

  storeChallenge(challengeId: string, prefix: string): void {
    this.challenges.set(challengeId, { prefix, createdAt: Date.now() });
  }

  getChallenge(challengeId: string): ChallengeRecord | undefined {
    return this.challenges.get(challengeId);
  }

  removeChallenge(challengeId: string): void {
    this.challenges.delete(challengeId);
  }

  storeDomChallenge(id: string, expectedHash: string): void {
    this.domChallenges.set(id, { expectedHash, createdAt: Date.now() });
  }

  getDomChallenge(id: string): { expectedHash: string; createdAt: number } | undefined {
    const record = this.domChallenges.get(id);
    if (record && Date.now() - record.createdAt > 120_000) {
      this.domChallenges.delete(id);
      return undefined;
    }
    return record;
  }

  removeDomChallenge(id: string): void {
    this.domChallenges.delete(id);
  }

  storeServerBehavior(sessionId: string, data: any): void {
    this.serverBehavior.set(sessionId, data);
  }

  getServerBehavior(sessionId: string): any | undefined {
    return this.serverBehavior.get(sessionId);
  }

  getRateRecord(ip: string): RateRecord | undefined {
    const record = this.rateCounts.get(ip);
    if (record && Date.now() - record.windowStart > 60_000) {
      this.rateCounts.delete(ip);
      return undefined;
    }
    return record;
  }

  private cleanup(): void {
    const now = Date.now();

    for (const [id, challenge] of this.challenges) {
      if (now - challenge.createdAt > 120_000) {
        this.challenges.delete(id);
      }
    }

    for (const [id, dc] of this.domChallenges) {
      if (now - dc.createdAt > 120_000) {
        this.domChallenges.delete(id);
      }
    }

    for (const [ip, record] of this.rateCounts) {
      if (now - record.windowStart > 120_000) {
        this.rateCounts.delete(ip);
      }
    }

    for (const [sid, session] of this.sessions) {
      if (now - session.lastRequest > 3600_000) {
        this.sessions.delete(sid);
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupInterval);
  }
}

export const store = new SessionStore();
