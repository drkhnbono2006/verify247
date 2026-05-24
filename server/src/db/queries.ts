import { getDb } from './index.js';

export function createUser(id: string, email: string, passwordHash: string) {
  const db = getDb();
  db.prepare('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)').run(
    id, email, passwordHash, Date.now()
  );
}

export function getUserByEmail(email: string) {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any | undefined;
}

export function getUserById(id: string) {
  const db = getDb();
  return db.prepare('SELECT id, email, created_at FROM users WHERE id = ?').get(id) as any | undefined;
}

export function createSite(id: string, userId: string, domain: string, apiKey: string, name?: string) {
  const db = getDb();
  db.prepare('INSERT INTO sites (id, user_id, domain, api_key, name, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, userId, domain, apiKey, name || null, Date.now()
  );
}

export function getSitesByUser(userId: string) {
  const db = getDb();
  return db.prepare('SELECT * FROM sites WHERE user_id = ? ORDER BY created_at DESC').all(userId) as any[];
}

export function getSiteByApiKey(apiKey: string) {
  const db = getDb();
  return db.prepare('SELECT * FROM sites WHERE api_key = ?').get(apiKey) as any | undefined;
}

export function logVerification(
  siteId: string | null, sessionId: string, ip: string,
  allowed: boolean, riskScore: number, signals: object, reason?: string
) {
  const db = getDb();
  db.prepare(
    'INSERT INTO verifications (site_id, session_id, ip, allowed, risk_score, signals, reason, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(siteId, sessionId, ip, allowed ? 1 : 0, riskScore, JSON.stringify(signals), reason || null, Date.now());
}

export function getOverview(userId: string) {
  const db = getDb();
  const row = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN v.allowed = 1 THEN 1 ELSE 0 END) as allowed,
      SUM(CASE WHEN v.allowed = 0 THEN 1 ELSE 0 END) as blocked,
      AVG(v.risk_score) as avgRiskScore
    FROM verifications v
    JOIN sites s ON v.site_id = s.id
    WHERE s.user_id = ?
  `).get(userId) as any;
  return row;
}

export function getFeed(userId: string, limit: number) {
  const db = getDb();
  return db.prepare(`
    SELECT v.id, v.session_id as sessionId, v.ip, v.allowed, v.risk_score as riskScore,
           v.signals, v.reason, v.created_at as createdAt
    FROM verifications v
    JOIN sites s ON v.site_id = s.id
    WHERE s.user_id = ?
    ORDER BY v.created_at DESC
    LIMIT ?
  `).all(userId, limit) as any[];
}

export function getBreakdown(userId: string) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT v.signals
    FROM verifications v
    JOIN sites s ON v.site_id = s.id
    WHERE s.user_id = ?
    ORDER BY v.created_at DESC
    LIMIT 1000
  `).all(userId) as any[];

  const layers = ['fingerprint', 'behavior', 'challenge', 'domChallenge', 'honeypot', 'headers', 'rateLimit', 'serverBehavior', 'tls'];
  const totals: Record<string, { sum: number; triggerCount: number; count: number }> = {};
  layers.forEach(l => { totals[l] = { sum: 0, triggerCount: 0, count: 0 }; });

  for (const row of rows) {
    const signals = JSON.parse(row.signals);
    for (const layer of layers) {
      if (signals[layer] !== undefined) {
        totals[layer].sum += signals[layer];
        totals[layer].count++;
        if (signals[layer] > 0.3) totals[layer].triggerCount++;
      }
    }
  }

  return layers.map(layer => ({
    layer,
    avgScore: totals[layer].count > 0 ? totals[layer].sum / totals[layer].count : 0,
    triggerCount: totals[layer].triggerCount,
  }));
}
