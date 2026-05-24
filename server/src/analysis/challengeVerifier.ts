import crypto from 'crypto';
import { config } from '../config.js';
import { store } from '../store/sessionStore.js';

export function generateChallenge(): { challengeId: string; difficulty: number; prefix: string } {
  const prefix = crypto.randomBytes(16).toString('hex');
  const challengeId = crypto
    .createHmac('sha256', config.challengeSecret)
    .update(prefix)
    .digest('hex');

  store.storeChallenge(challengeId, prefix);

  return {
    challengeId,
    difficulty: config.challengeDifficulty,
    prefix,
  };
}

export function verifyChallenge(proof: string): number {
  if (!proof || typeof proof !== 'string') return 1;

  const parts = proof.split(':');
  if (parts.length !== 2) return 1;

  const [challengeId, nonce] = parts;
  const record = store.getChallenge(challengeId);

  if (!record) return 1;

  if (Date.now() - record.createdAt > config.challengeExpiry) {
    store.removeChallenge(challengeId);
    return 1;
  }

  const hash = crypto
    .createHash('sha256')
    .update(record.prefix + nonce)
    .digest();

  const requiredZeroBits = config.challengeDifficulty;
  const requiredFullBytes = Math.floor(requiredZeroBits / 8);
  const remainingBits = requiredZeroBits % 8;

  for (let i = 0; i < requiredFullBytes; i++) {
    if (hash[i] !== 0) return 1;
  }

  if (remainingBits > 0) {
    const mask = 0xff << (8 - remainingBits);
    if ((hash[requiredFullBytes] & mask) !== 0) return 1;
  }

  store.removeChallenge(challengeId);
  return 0;
}
