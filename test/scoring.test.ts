import { describe, it, expect } from 'vitest';
import { analyzeFingerprint } from '../server/src/analysis/fingerprintAnalysis.js';
import { analyzeBehavior } from '../server/src/analysis/behaviorAnalysis.js';
import { analyzeHoneypot } from '../server/src/analysis/honeypotAnalysis.js';
import { analyzeHeaders } from '../server/src/analysis/headerAnalysis.js';
import { config } from '../server/src/config.js';
import humanPayload from './fixtures/human-payload.json';
import botPayload from './fixtures/bot-payload.json';

describe('Fingerprint Analysis', () => {
  it('scores a human fingerprint near 0', () => {
    const score = analyzeFingerprint(humanPayload.fingerprint);
    expect(score).toBeLessThan(0.2);
  });

  it('scores a bot fingerprint high', () => {
    const score = analyzeFingerprint(botPayload.fingerprint as any);
    expect(score).toBeGreaterThan(0.7);
  });

  it('detects webdriver flag', () => {
    const score = analyzeFingerprint({ ...humanPayload.fingerprint, webdriverPresent: true });
    expect(score).toBeGreaterThanOrEqual(0.5);
  });

  it('detects SwiftShader', () => {
    const score = analyzeFingerprint({ ...humanPayload.fingerprint, webglRenderer: 'Google SwiftShader' });
    expect(score).toBeGreaterThanOrEqual(0.2);
  });

  it('handles null fingerprint', () => {
    const score = analyzeFingerprint(null as any);
    expect(score).toBe(0.8);
  });
});

describe('Behavior Analysis', () => {
  it('scores natural human behavior low', () => {
    const score = analyzeBehavior(humanPayload.behavior);
    expect(score).toBeLessThan(0.3);
  });

  it('scores empty behavior high', () => {
    const score = analyzeBehavior(botPayload.behavior);
    expect(score).toBe(0.8);
  });

  it('handles null behavior', () => {
    const score = analyzeBehavior(null as any);
    expect(score).toBe(0.8);
  });

  it('detects perfectly linear mouse movements', () => {
    const linearBehavior = {
      mouseMovements: [
        { x: 0, y: 0, t: 0 },
        { x: 100, y: 100, t: 50 },
        { x: 200, y: 200, t: 100 },
        { x: 300, y: 300, t: 150 },
        { x: 400, y: 400, t: 200 },
      ],
      clicks: [],
      scrollEvents: [],
      keystrokes: [],
      hoverBeforeClick: 0,
      totalInteractionTime: 200,
    };
    const score = analyzeBehavior(linearBehavior);
    expect(score).toBeGreaterThan(0.3);
  });
});

describe('Honeypot Analysis', () => {
  it('returns 0 for no interaction', () => {
    const score = analyzeHoneypot({
      hiddenFieldFilled: false,
      invisibleLinkClicked: false,
      trapFormSubmitted: false,
    });
    expect(score).toBe(0);
  });

  it('returns 1 for hidden field interaction', () => {
    const score = analyzeHoneypot({
      hiddenFieldFilled: true,
      invisibleLinkClicked: false,
      trapFormSubmitted: false,
    });
    expect(score).toBe(1);
  });

  it('returns 1 for invisible link click', () => {
    const score = analyzeHoneypot({
      hiddenFieldFilled: false,
      invisibleLinkClicked: true,
      trapFormSubmitted: false,
    });
    expect(score).toBe(1);
  });
});

describe('Header Analysis', () => {
  it('scores normal browser headers low', () => {
    const headers = {
      'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'accept-language': 'en-US,en;q=0.9',
      'accept-encoding': 'gzip, deflate, br',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'same-origin',
      'sec-fetch-dest': 'document',
      'referer': 'https://example.com',
      'accept': 'text/html,application/xhtml+xml',
    };
    const score = analyzeHeaders(headers);
    expect(score).toBeLessThan(0.2);
  });

  it('scores curl-like headers high', () => {
    const headers = {
      'user-agent': 'curl/7.88.1',
      'accept': '*/*',
    };
    const score = analyzeHeaders(headers);
    expect(score).toBeGreaterThan(0.5);
  });

  it('detects bot user-agents', () => {
    const headers = { 'user-agent': 'python-requests/2.28.0' };
    const score = analyzeHeaders(headers);
    expect(score).toBeGreaterThanOrEqual(0.4);
  });
});

describe('Scoring Weights', () => {
  it('weights sum to 1.0', () => {
    const sum = Object.values(config.weights).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 10);
  });
});
