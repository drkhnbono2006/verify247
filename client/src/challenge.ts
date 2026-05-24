import { ChallengeResponse } from './types.js';

export async function solveChallenge(endpoint: string): Promise<string> {
  const res = await fetch(`${endpoint}/challenge`);
  if (!res.ok) throw new Error('Failed to fetch challenge');

  const challenge: ChallengeResponse = await res.json();
  const { challengeId, difficulty, prefix } = challenge;

  const requiredFullBytes = Math.floor(difficulty / 8);
  const remainingBits = difficulty % 8;
  const mask = remainingBits > 0 ? (0xff << (8 - remainingBits)) : 0;
  const encoder = new TextEncoder();

  let nonce = 0;
  const BATCH_SIZE = 500;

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
      if (valid) {
        return `${challengeId}:${n.toString(36)}`;
      }
    }

    nonce += BATCH_SIZE;
    await new Promise((r) => setTimeout(r, 0));
  }
}
