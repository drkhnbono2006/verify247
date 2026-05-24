export interface FingerprintData {
  webdriverPresent: boolean;
  pluginCount: number;
  languages: string[];
  screenResolution: [number, number];
  colorDepth: number;
  hardwareConcurrency: number;
  deviceMemory: number | undefined;
  timezoneOffset: number;
  touchSupport: boolean;
  webglRenderer: string;
  webglVendor: string;
  canvasHash: string;
  automationProperties: string[];
  headlessSignals: string[];
}

export interface BehaviorData {
  mouseMovements: Array<{ x: number; y: number; t: number }>;
  clicks: Array<{ x: number; y: number; t: number; target: string }>;
  scrollEvents: Array<{ y: number; t: number }>;
  keystrokes: Array<{ t: number }>;
  hoverBeforeClick: number;
  totalInteractionTime: number;
}

export interface HoneypotData {
  hiddenFieldFilled: boolean;
  invisibleLinkClicked: boolean;
  trapFormSubmitted: boolean;
}

export interface VerificationPayload {
  fingerprint: FingerprintData;
  behavior: BehaviorData;
  challengeProof: string;
  honeypot: HoneypotData;
  timestamp: number;
  sessionId: string;
  domChallengeId?: string;
  domChallengeHash?: string;
}

export interface SignalScores {
  fingerprint: number;
  behavior: number;
  challenge: number;
  honeypot: number;
  headers: number;
  rateLimit: number;
  domChallenge: number;
  serverBehavior: number;
  tls: number;
}

export interface VerificationResult {
  allowed: boolean;
  riskScore: number;
  signals: SignalScores;
  token?: string;
  reason?: string;
}

export interface SessionRecord {
  sessionId: string;
  ip: string;
  firstSeen: number;
  requestCount: number;
  lastRequest: number;
  verified: boolean;
  riskScore: number;
}

export interface RateRecord {
  count: number;
  windowStart: number;
  timestamps: number[];
}

export interface ChallengeRecord {
  prefix: string;
  createdAt: number;
}
