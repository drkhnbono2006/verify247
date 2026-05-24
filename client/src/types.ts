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
}

export interface ChallengeResponse {
  challengeId: string;
  difficulty: number;
  prefix: string;
}

export interface VerifyResponse {
  allowed: boolean;
  token?: string;
}
