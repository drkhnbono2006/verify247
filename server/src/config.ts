export const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  challengeSecret: process.env.CHALLENGE_SECRET || 'challenge-secret',
  corsOrigin: process.env.CORS_ORIGIN || '*',

  blockThreshold: Number(process.env.BLOCK_THRESHOLD) || 0.7,

  weights: {
    fingerprint: 0.10,
    behavior: 0.10,
    challenge: 0.10,
    honeypot: 0.05,
    headers: 0.05,
    rateLimit: 0.05,
    domChallenge: 0.20,
    serverBehavior: 0.20,
    tls: 0.15,
  },

  hardBlocks: {
    honeypotTriggered: true,
    challengeFailed: true,
    domChallengeFailed: true,
    noWebSocketBehavior: true,
  },

  rateLimit: {
    windowMs: 60_000,
    maxRequests: 30,
    suspiciousThreshold: 20,
  },

  tokenExpiry: '1h',

  challengeDifficulty: 12,
  challengeExpiry: 120_000,
};
