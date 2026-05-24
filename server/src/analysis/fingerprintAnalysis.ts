import { FingerprintData } from '../types.js';

export function analyzeFingerprint(fp: FingerprintData): number {
  if (!fp) return 0.8;

  let score = 0;

  if (fp.webdriverPresent) score += 0.5;

  if (fp.automationProperties && fp.automationProperties.length > 0) {
    score += Math.min(0.3, fp.automationProperties.length * 0.1);
  }

  if (fp.headlessSignals && fp.headlessSignals.length > 0) {
    score += Math.min(0.3, fp.headlessSignals.length * 0.1);
  }

  if (fp.pluginCount === 0 && !fp.touchSupport) score += 0.1;

  if (fp.webglRenderer && fp.webglRenderer.toLowerCase().includes('swiftshader')) {
    score += 0.2;
  }

  if (fp.screenResolution &&
      fp.screenResolution[0] === 800 &&
      fp.screenResolution[1] === 600) {
    score += 0.1;
  }

  if (!fp.languages || fp.languages.length === 0) score += 0.1;

  return Math.min(1, score);
}
