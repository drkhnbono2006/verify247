import { describe, it, expect, afterEach } from 'vitest';
import { generateChallenge, verifyChallenge } from '../server/src/analysis/challengeVerifier.js';
import crypto from 'crypto';
import { config } from '../server/src/config.js';
import { store } from '../server/src/store/sessionStore.js';

function solveChallenge(prefix: string, difficulty: number): string {
  const requiredFullBytes = Math.floor(difficulty / 8);
  const remainingBits = difficulty % 8;
  const mask = remainingBits > 0 ? (0xff << (8 - remainingBits)) : 0;

  let nonce = 0;
  while (true) {
    const input = prefix + nonce.toString(36);
    const hash = crypto.createHash('sha256').update(input).digest();

    let valid = true;
    for (let i = 0; i < requiredFullBytes; i++) {
      if (hash[i] !== 0) { valid = false; break; }
    }
    if (valid && remainingBits > 0) {
      if ((hash[requiredFullBytes] & mask) !== 0) valid = false;
    }

    if (valid) return nonce.toString(36);
    nonce++;
  }
}

describe('Challenge System', () => {
  afterEach(() => {
    // Clean up challenges after each test
    for (const [id] of (store as any).challenges) {
      store.removeChallenge(id);
    }
  });

  it('generates a valid challenge structure', () => {
    const challenge = generateChallenge();
    expect(challenge).toHaveProperty('challengeId');
    expect(challenge).toHaveProperty('difficulty');
    expect(challenge).toHaveProperty('prefix');
    expect(typeof challenge.challengeId).toBe('string');
    expect(challenge.difficulty).toBe(config.challengeDifficulty);
    expect(challenge.prefix.length).toBe(32);
  });

  it('accepts a valid proof', () => {
    const challenge = generateChallenge();
    const nonce = solveChallenge(challenge.prefix, challenge.difficulty);
    const proof = `${challenge.challengeId}:${nonce}`;
    const score = verifyChallenge(proof);
    expect(score).toBe(0);
  });

  it('rejects an invalid nonce', () => {
    const challenge = generateChallenge();
    const proof = `${challenge.challengeId}:invalid-nonce`;
    const score = verifyChallenge(proof);
    expect(score).toBe(1);
  });

  it('rejects empty proof', () => {
    expect(verifyChallenge('')).toBe(1);
  });

  it('rejects null proof', () => {
    expect(verifyChallenge(null as any)).toBe(1);
  });

  it('rejects unknown challenge id', () => {
    const proof = 'nonexistent-challenge-id:12345';
    const score = verifyChallenge(proof);
    expect(score).toBe(1);
  });

  it('rejects malformed proof without colon', () => {
    expect(verifyChallenge('no-colon-here')).toBe(1);
  });
});
