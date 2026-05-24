import { HoneypotData } from '../types.js';

export function analyzeHoneypot(honeypot: HoneypotData): number {
  if (!honeypot) return 0;

  if (honeypot.hiddenFieldFilled || honeypot.invisibleLinkClicked || honeypot.trapFormSubmitted) {
    return 1.0;
  }

  return 0;
}
