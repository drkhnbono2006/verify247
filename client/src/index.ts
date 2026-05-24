import { generateSessionId } from './utils.js';
import { collectFingerprint } from './fingerprint.js';
import { startBehaviorTracking, getBehaviorData, stopBehaviorTracking } from './behavior.js';
import { startBehaviorStream, stopBehaviorStream } from './behaviorStream.js';
import { solveDomChallenge } from './domChallenge.js';
import { injectHoneypots, getHoneypotData } from './honeypot.js';
import { VerifyResponse } from './types.js';

interface AVConfig {
  endpoint: string;
  delay: number;
  blockAction: 'redirect' | 'hide' | 'none';
  blockUrl: string;
}

interface AIVerificationAPI {
  getToken(): string | null;
  verified: boolean;
}

declare global {
  interface Window {
    __aiVerification: AIVerificationAPI;
  }
}

(async function () {
  const scriptEl = document.currentScript as HTMLScriptElement | null;
  const cfg: AVConfig = {
    endpoint: scriptEl?.getAttribute('data-endpoint') || `${location.origin}/api`,
    delay: Number(scriptEl?.getAttribute('data-delay')) || 3000,
    blockAction: (scriptEl?.getAttribute('data-block-action') as AVConfig['blockAction']) || 'none',
    blockUrl: scriptEl?.getAttribute('data-block-url') || '/blocked.html',
  };

  let token: string | null = null;

  window.__aiVerification = {
    getToken: () => token,
    verified: false,
  };

  const sessionId = generateSessionId();

  startBehaviorTracking();
  startBehaviorStream(cfg.endpoint, sessionId);

  if (document.readyState === 'loading') {
    await new Promise<void>((r) => document.addEventListener('DOMContentLoaded', () => r()));
  }

  injectHoneypots();

  let challengeProof = '';
  let domChallengeId = '';
  let domChallengeHash = '';

  try {
    const res = await fetch(`${cfg.endpoint}/challenge`);
    if (!res.ok) throw new Error('Challenge fetch failed');
    const challengeData = await res.json();

    const [proof, domResult] = await Promise.all([
      solveHashChallenge(challengeData),
      solveDomChallenge(challengeData.domChallenge),
    ]);

    challengeProof = proof;
    domChallengeId = domResult.id;
    domChallengeHash = domResult.hash;
  } catch {
    // Challenge failed — will be caught as hard-block server-side
  }

  await new Promise((r) => setTimeout(r, cfg.delay));

  const fingerprint = await collectFingerprint();
  const behavior = getBehaviorData();
  const honeypot = getHoneypotData();

  stopBehaviorTracking();
  stopBehaviorStream();

  const payload = {
    fingerprint,
    behavior,
    challengeProof,
    honeypot,
    domChallengeId,
    domChallengeHash,
    timestamp: Date.now(),
    sessionId,
  };

  try {
    const res = await fetch(`${cfg.endpoint}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'include',
    });

    const result: VerifyResponse = await res.json();

    if (result.allowed && result.token) {
      token = result.token;
      window.__aiVerification.verified = true;
      document.cookie = `__av_token=${token};path=/;max-age=3600;SameSite=Lax`;
    } else {
      handleBlock(cfg);
    }
  } catch {
    // Network error — fail open
  }
})();

async function solveHashChallenge(challengeData: any): Promise<string> {
  const { challengeId, prefix, difficulty } = challengeData;
  const requiredFullBytes = Math.floor(difficulty / 8);
  const remainingBits = difficulty % 8;
  const mask = remainingBits > 0 ? (0xff << (8 - remainingBits)) : 0;
  const encoder = new TextEncoder();
  const BATCH_SIZE = 500;
  let nonce = 0;

  while (true) {
    const promises: Promise<{ nonce: number; buffer: ArrayBuffer }>[] = [];
    for (let i = 0; i < BATCH_SIZE; i++) {
      const n = nonce + i;
      const input = encoder.encode(prefix + n.toString(36));
      promises.push(
        crypto.subtle.digest('SHA-256', input).then((buffer) => ({ nonce: n, buffer }))
      );
    }
    const results = await Promise.all(promises);
    for (const { nonce: n, buffer } of results) {
      const bytes = new Uint8Array(buffer);
      let valid = true;
      for (let i = 0; i < requiredFullBytes; i++) {
        if (bytes[i] !== 0) { valid = false; break; }
      }
      if (valid && remainingBits > 0) {
        if ((bytes[requiredFullBytes] & mask) !== 0) valid = false;
      }
      if (valid) return `${challengeId}:${n.toString(36)}`;
    }
    nonce += BATCH_SIZE;
    await new Promise((r) => setTimeout(r, 0));
  }
}

function handleBlock(cfg: AVConfig): void {
  switch (cfg.blockAction) {
    case 'redirect':
      window.location.href = cfg.blockUrl;
      break;
    case 'hide':
      document.body.style.display = 'none';
      break;
    case 'none':
    default:
      break;
  }
}
