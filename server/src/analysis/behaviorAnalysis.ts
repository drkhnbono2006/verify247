import { BehaviorData } from '../types.js';

export function analyzeBehavior(behavior: BehaviorData): number {
  if (!behavior) return 0.8;

  const totalEvents =
    (behavior.mouseMovements?.length || 0) +
    (behavior.clicks?.length || 0) +
    (behavior.scrollEvents?.length || 0) +
    (behavior.keystrokes?.length || 0);

  if (totalEvents === 0) return 0.8;

  let score = 0;

  score += analyzeMouseLinearity(behavior.mouseMovements || []);
  score += analyzeMovementCount(behavior.mouseMovements || [], behavior.totalInteractionTime);
  score += analyzeClickTiming(behavior.clicks || []);
  score += analyzeHoverClickRatio(behavior.hoverBeforeClick, behavior.clicks?.length || 0);
  score += analyzeScrollNaturalness(behavior.scrollEvents || []);
  score += analyzeKeystrokeDynamics(behavior.keystrokes || []);

  return Math.min(1, score);
}

function analyzeMouseLinearity(movements: Array<{ x: number; y: number; t: number }>): number {
  if (movements.length < 3) return 0;

  let totalDeviation = 0;
  let triplets = 0;

  for (let i = 0; i < movements.length - 2; i++) {
    const a = movements[i];
    const b = movements[i + 1];
    const c = movements[i + 2];

    const ab = Math.atan2(b.y - a.y, b.x - a.x);
    const bc = Math.atan2(c.y - b.y, c.x - b.x);
    let deviation = Math.abs(bc - ab) * (180 / Math.PI);
    if (deviation > 180) deviation = 360 - deviation;

    totalDeviation += deviation;
    triplets++;
  }

  if (triplets === 0) return 0;

  const avgDeviation = totalDeviation / triplets;
  if (avgDeviation < 2) return 0.4;
  if (avgDeviation < 5) return 0.2;
  return 0;
}

function analyzeMovementCount(movements: Array<{ x: number; y: number; t: number }>, totalTime: number): number {
  if (totalTime > 3000 && movements.length < 5) return 0.2;
  return 0;
}

function analyzeClickTiming(clicks: Array<{ x: number; y: number; t: number; target: string }>): number {
  if (clicks.length < 3) return 0;

  const intervals: number[] = [];
  for (let i = 1; i < clicks.length; i++) {
    intervals.push(clicks[i].t - clicks[i - 1].t);
  }

  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / intervals.length;
  const stddev = Math.sqrt(variance);

  if (stddev < 20) return 0.3;
  if (stddev < 50) return 0.1;
  return 0;
}

function analyzeHoverClickRatio(hoverBeforeClick: number, clickCount: number): number {
  if (clickCount === 0) return 0;
  const ratio = hoverBeforeClick / clickCount;
  if (ratio < 0.3) return 0.2;
  return 0;
}

function analyzeScrollNaturalness(scrolls: Array<{ y: number; t: number }>): number {
  if (scrolls.length < 3) return 0;

  const intervals: number[] = [];
  for (let i = 1; i < scrolls.length; i++) {
    intervals.push(scrolls[i].t - scrolls[i - 1].t);
  }

  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / intervals.length;
  const stddev = Math.sqrt(variance);

  if (stddev < 10) return 0.1;
  return 0;
}

function analyzeKeystrokeDynamics(keystrokes: Array<{ t: number }>): number {
  if (keystrokes.length < 3) return 0;

  const intervals: number[] = [];
  for (let i = 1; i < keystrokes.length; i++) {
    intervals.push(keystrokes[i].t - keystrokes[i - 1].t);
  }

  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / intervals.length;
  const stddev = Math.sqrt(variance);

  if (stddev < 10) return 0.2;
  return 0;
}
