import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import crypto from 'crypto';
import { createCanvas } from 'canvas';
import { app } from '../server/src/index.js';
import { config } from '../server/src/config.js';
import { store } from '../server/src/store/sessionStore.js';
import humanPayload from './fixtures/human-payload.json';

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

function solveDomChallengeServer(domChallenge: any): string {
  const canvas = createCanvas(domChallenge.width, domChallenge.height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, domChallenge.width, domChallenge.height);

  for (const step of domChallenge.steps) {
    ctx.fillStyle = step.color;
    ctx.strokeStyle = step.color;

    switch (step.type) {
      case 'rect':
        ctx.fillRect(step.x, step.y, step.w, step.h);
        break;
      case 'text':
        ctx.font = `${step.fontSize}px sans-serif`;
        ctx.fillText(step.text, step.x, step.y);
        break;
      case 'circle':
        ctx.beginPath();
        ctx.arc(step.x, step.y, step.r, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'line':
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(step.x, step.y);
        ctx.lineTo(step.x2, step.y2);
        ctx.stroke();
        break;
    }
  }

  const buffer = canvas.toBuffer('raw');
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function simulateWebSocketBehavior(sessionId: string) {
  store.storeServerBehavior(sessionId, {
    events: [
      { type: 'mouse', x: 100, y: 200, t: 100 },
      { type: 'mouse', x: 120, y: 230, t: 165 },
      { type: 'mouse', x: 145, y: 260, t: 230 },
      { type: 'mouse', x: 160, y: 290, t: 300 },
      { type: 'click', x: 160, y: 290, t: 350, target: 'BUTTON.btn' },
      { type: 'scroll', scrollY: 100, t: 500 },
    ],
    connectionTime: Date.now() - 5000,
    messageCount: 4,
    messageTimings: [
      Date.now() - 4500,
      Date.now() - 3800,
      Date.now() - 2500,
      Date.now() - 1200,
    ],
  });
}

async function getFullChallenge() {
  const challengeRes = await request(app).get('/api/challenge');
  const { challengeId, prefix, difficulty, domChallenge } = challengeRes.body;

  const nonce = solveChallenge(prefix, difficulty);
  const challengeProof = `${challengeId}:${nonce}`;

  const domHash = solveDomChallengeServer(domChallenge);

  return { challengeProof, domChallengeId: domChallenge.id, domChallengeHash: domHash };
}

describe('Integration: Full Verification Flow', () => {
  it('GET /api/challenge returns hash + DOM challenges', async () => {
    const res = await request(app).get('/api/challenge');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('challengeId');
    expect(res.body).toHaveProperty('prefix');
    expect(res.body).toHaveProperty('difficulty');
    expect(res.body).toHaveProperty('domChallenge');
    expect(res.body.domChallenge).toHaveProperty('id');
    expect(res.body.domChallenge).toHaveProperty('steps');
  });

  it('human-like payload with valid challenges gets allowed', async () => {
    const { challengeProof, domChallengeId, domChallengeHash } = await getFullChallenge();
    const sessionId = 'integration-test-human';
    simulateWebSocketBehavior(sessionId);

    const payload = {
      ...humanPayload,
      challengeProof,
      domChallengeId,
      domChallengeHash,
      sessionId,
    };

    const res = await request(app)
      .post('/api/verify')
      .set('User-Agent', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36')
      .set('Accept-Language', 'en-US,en;q=0.9')
      .set('Accept-Encoding', 'gzip, deflate, br')
      .set('Sec-Fetch-Mode', 'cors')
      .set('Sec-Fetch-Site', 'same-origin')
      .set('Sec-Fetch-Dest', 'empty')
      .set('Referer', 'http://localhost:3000/')
      .send(payload);

    expect(res.status).toBe(200);
    expect(res.body.allowed).toBe(true);
    expect(res.body.token).toBeTruthy();
  });

  it('bot-like payload without challenge proof gets blocked', async () => {
    const res = await request(app)
      .post('/api/verify')
      .set('User-Agent', 'python-requests/2.28.0')
      .send({
        fingerprint: {
          webdriverPresent: true, pluginCount: 0, languages: [],
          screenResolution: [800, 600], colorDepth: 24, hardwareConcurrency: 2,
          timezoneOffset: 0, touchSupport: false,
          webglRenderer: 'Google SwiftShader', webglVendor: 'Google Inc.',
          canvasHash: '', automationProperties: ['__playwright'],
          headlessSignals: ['swiftshader', 'no_languages'],
        },
        behavior: {
          mouseMovements: [], clicks: [], scrollEvents: [],
          keystrokes: [], hoverBeforeClick: 0, totalInteractionTime: 0,
        },
        honeypot: { hiddenFieldFilled: false, invisibleLinkClicked: false, trapFormSubmitted: false },
        challengeProof: '',
        timestamp: Date.now(),
        sessionId: 'bot-test-001',
      });

    expect(res.status).toBe(403);
    expect(res.body.allowed).toBe(false);
  });

  it('honeypot trigger causes immediate block', async () => {
    const { challengeProof, domChallengeId, domChallengeHash } = await getFullChallenge();
    simulateWebSocketBehavior('honeypot-test');

    const res = await request(app)
      .post('/api/verify')
      .send({
        ...humanPayload,
        challengeProof,
        domChallengeId,
        domChallengeHash,
        honeypot: { hiddenFieldFilled: true, invisibleLinkClicked: false, trapFormSubmitted: false },
        sessionId: 'honeypot-test',
      });

    expect(res.status).toBe(403);
    expect(res.body.allowed).toBe(false);
  });

  it('missing DOM challenge hash causes block', async () => {
    const challengeRes = await request(app).get('/api/challenge');
    const { challengeId, prefix, difficulty } = challengeRes.body;
    const nonce = solveChallenge(prefix, difficulty);

    const res = await request(app)
      .post('/api/verify')
      .set('User-Agent', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
      .set('Accept-Language', 'en-US')
      .set('Sec-Fetch-Mode', 'cors')
      .set('Referer', 'http://localhost:3000/')
      .send({
        ...humanPayload,
        challengeProof: `${challengeId}:${nonce}`,
        domChallengeId: '',
        domChallengeHash: '',
        sessionId: 'no-dom-test',
      });

    expect(res.status).toBe(403);
  });

  it('protected endpoint rejects requests without token', async () => {
    const res = await request(app).get('/api/protected-demo');
    expect(res.status).toBe(403);
  });

  it('protected endpoint accepts requests with valid token', async () => {
    const { challengeProof, domChallengeId, domChallengeHash } = await getFullChallenge();
    simulateWebSocketBehavior('token-test');

    const verifyRes = await request(app)
      .post('/api/verify')
      .set('User-Agent', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
      .set('Accept-Language', 'en-US')
      .set('Accept-Encoding', 'gzip')
      .set('Sec-Fetch-Mode', 'cors')
      .set('Sec-Fetch-Site', 'same-origin')
      .set('Sec-Fetch-Dest', 'empty')
      .set('Referer', 'http://localhost:3000/')
      .send({
        ...humanPayload,
        challengeProof,
        domChallengeId,
        domChallengeHash,
        sessionId: 'token-test',
      });

    expect(verifyRes.body.allowed).toBe(true);
    const token = verifyRes.body.token;

    const protectedRes = await request(app)
      .get('/api/protected-demo')
      .set('x-av-token', token);

    expect(protectedRes.status).toBe(200);
    expect(protectedRes.body.message).toBe('You are a verified human!');
  });

  it('rejects empty payload', async () => {
    const res = await request(app)
      .post('/api/verify')
      .send({});

    expect(res.status).toBe(400);
  });
});
