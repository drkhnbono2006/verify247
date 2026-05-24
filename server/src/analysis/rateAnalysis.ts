import { config } from '../config.js';
import { store } from '../store/sessionStore.js';

export function analyzeRate(ip: string): number {
  const record = store.getRateRecord(ip);
  if (!record) return 0;

  let score = 0;

  if (record.count > config.rateLimit.maxRequests) {
    return 1.0;
  }

  if (record.count > config.rateLimit.suspiciousThreshold) {
    score += (record.count - config.rateLimit.suspiciousThreshold) /
      (config.rateLimit.maxRequests - config.rateLimit.suspiciousThreshold);
  }

  if (record.timestamps.length >= 5) {
    const recent = record.timestamps.slice(-5);
    const intervals: number[] = [];
    for (let i = 1; i < recent.length; i++) {
      intervals.push(recent[i] - recent[i - 1]);
    }
    const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    if (avgInterval < 500) score += 0.3;
  }

  return Math.min(1, score);
}
