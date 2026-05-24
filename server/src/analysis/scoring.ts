import { config } from '../config.js';
import { VerificationPayload, SignalScores, VerificationResult } from '../types.js';
import { analyzeFingerprint } from './fingerprintAnalysis.js';
import { analyzeBehavior } from './behaviorAnalysis.js';
import { verifyChallenge } from './challengeVerifier.js';
import { verifyDomChallenge } from './domChallenge.js';
import { analyzeHoneypot } from './honeypotAnalysis.js';
import { analyzeHeaders } from './headerAnalysis.js';
import { analyzeRate } from './rateAnalysis.js';
import { analyzeServerBehavior } from './serverBehaviorAnalysis.js';
import { analyzeTlsFingerprint, TlsFingerprintData } from '../middleware/tlsFingerprint.js';
import { signToken } from '../token.js';

export function computeRiskScore(
  payload: VerificationPayload,
  headers: Record<string, string | string[] | undefined>,
  ip: string,
  tlsData?: TlsFingerprintData,
): VerificationResult {
  const domScore = verifyDomChallenge(
    payload.domChallengeId || '',
    payload.domChallengeHash || '',
  );

  const signals: SignalScores = {
    fingerprint: analyzeFingerprint(payload.fingerprint),
    behavior: analyzeBehavior(payload.behavior),
    challenge: verifyChallenge(payload.challengeProof),
    honeypot: analyzeHoneypot(payload.honeypot),
    headers: analyzeHeaders(headers),
    rateLimit: analyzeRate(ip),
    domChallenge: domScore,
    serverBehavior: analyzeServerBehavior(payload.sessionId),
    tls: analyzeTlsFingerprint(tlsData),
  };

  if (config.hardBlocks.honeypotTriggered && signals.honeypot >= 1.0) {
    return { allowed: false, riskScore: 1.0, signals, reason: 'honeypot_triggered' };
  }

  if (config.hardBlocks.challengeFailed && signals.challenge >= 1.0) {
    return { allowed: false, riskScore: 1.0, signals, reason: 'challenge_failed' };
  }

  if (config.hardBlocks.domChallengeFailed && signals.domChallenge >= 1.0) {
    return { allowed: false, riskScore: 1.0, signals, reason: 'dom_challenge_failed' };
  }

  if (config.hardBlocks.noWebSocketBehavior && signals.serverBehavior >= 1.0) {
    return { allowed: false, riskScore: 1.0, signals, reason: 'no_websocket_behavior' };
  }

  const riskScore =
    signals.fingerprint * config.weights.fingerprint +
    signals.behavior * config.weights.behavior +
    signals.challenge * config.weights.challenge +
    signals.honeypot * config.weights.honeypot +
    signals.headers * config.weights.headers +
    signals.rateLimit * config.weights.rateLimit +
    signals.domChallenge * config.weights.domChallenge +
    signals.serverBehavior * config.weights.serverBehavior +
    signals.tls * config.weights.tls;

  const allowed = riskScore < config.blockThreshold;

  return {
    allowed,
    riskScore,
    signals,
    token: allowed ? signToken(payload.sessionId, ip) : undefined,
    reason: allowed ? undefined : `risk_score_${riskScore.toFixed(2)}`,
  };
}
