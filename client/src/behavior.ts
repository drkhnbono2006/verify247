import { BehaviorData } from './types.js';

const MAX_MOVEMENTS = 200;
const SAMPLE_INTERVAL = 50;

let movements: Array<{ x: number; y: number; t: number }> = [];
let clicks: Array<{ x: number; y: number; t: number; target: string }> = [];
let scrollEvents: Array<{ y: number; t: number }> = [];
let keystrokes: Array<{ t: number }> = [];
let hoverBeforeClick = 0;
let firstEvent = 0;
let lastEvent = 0;
let lastMoveTime = 0;
let lastMoveTarget: EventTarget | null = null;

function recordTimestamp(): void {
  const t = performance.now();
  if (!firstEvent) firstEvent = t;
  lastEvent = t;
}

function onMouseMove(e: MouseEvent): void {
  const t = performance.now();
  if (t - lastMoveTime < SAMPLE_INTERVAL) return;

  lastMoveTime = t;
  lastMoveTarget = e.target;
  recordTimestamp();

  movements.push({ x: e.clientX, y: e.clientY, t });
  if (movements.length > MAX_MOVEMENTS) {
    movements = movements.slice(-MAX_MOVEMENTS);
  }
}

function onClick(e: MouseEvent): void {
  const t = performance.now();
  recordTimestamp();

  const target = e.target as HTMLElement;
  const descriptor = target ? `${target.tagName}.${target.className}`.slice(0, 50) : 'unknown';
  clicks.push({ x: e.clientX, y: e.clientY, t, target: descriptor });

  if (lastMoveTarget === e.target && t - lastMoveTime < 500) {
    hoverBeforeClick++;
  }
}

function onScroll(): void {
  const t = performance.now();
  recordTimestamp();
  scrollEvents.push({ y: window.scrollY, t });
  if (scrollEvents.length > 100) {
    scrollEvents = scrollEvents.slice(-100);
  }
}

function onKeyDown(): void {
  const t = performance.now();
  recordTimestamp();
  keystrokes.push({ t });
  if (keystrokes.length > 100) {
    keystrokes = keystrokes.slice(-100);
  }
}

export function startBehaviorTracking(): void {
  document.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('click', onClick, { passive: true });
  document.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('keydown', onKeyDown, { passive: true });
}

export function getBehaviorData(): BehaviorData {
  return {
    mouseMovements: [...movements],
    clicks: [...clicks],
    scrollEvents: [...scrollEvents],
    keystrokes: [...keystrokes],
    hoverBeforeClick,
    totalInteractionTime: lastEvent - firstEvent,
  };
}

export function stopBehaviorTracking(): void {
  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('click', onClick);
  document.removeEventListener('scroll', onScroll);
  document.removeEventListener('keydown', onKeyDown);
}
