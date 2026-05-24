import { Router, Request, Response } from 'express';
import { generateChallenge } from '../analysis/challengeVerifier.js';
import { generateDomChallenge } from '../analysis/domChallenge.js';
import { computeRiskScore } from '../analysis/scoring.js';
import { store } from '../store/sessionStore.js';
import { logVerification } from '../db/queries.js';
import { getDb } from '../db/index.js';

export const verifyRoutes = Router();

verifyRoutes.get('/challenge', (_req: Request, res: Response) => {
  const hashChallenge = generateChallenge();
  const domChallenge = generateDomChallenge();

  res.json({
    ...hashChallenge,
    domChallenge: {
      id: domChallenge.id,
      width: domChallenge.width,
      height: domChallenge.height,
      steps: domChallenge.steps,
    },
  });
});

verifyRoutes.post('/verify', (req: Request, res: Response) => {
  const payload = req.body;

  if (!payload || !payload.sessionId) {
    res.status(400).json({ error: 'Invalid payload' });
    return;
  }

  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  store.recordRequest(ip);

  const tlsData = (req as any).tlsFingerprint;
  const result = computeRiskScore(payload, req.headers, ip, tlsData);

  try {
    getDb();
    logVerification(null, payload.sessionId, ip, result.allowed, result.riskScore, result.signals, result.reason);
  } catch {
    // DB not initialized (test env) — skip logging
  }

  if (result.allowed) {
    res.json({ allowed: true, token: result.token });
  } else {
    res.status(403).json({ allowed: false });
  }
});
