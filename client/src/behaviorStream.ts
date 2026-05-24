let ws: WebSocket | null = null;
let eventBuffer: any[] = [];
let flushInterval: ReturnType<typeof setInterval> | null = null;

export function startBehaviorStream(endpoint: string, sessionId: string): void {
  const wsUrl = endpoint.replace(/^http/, 'ws').replace(/\/api$/, '') + '/ws/behavior';

  try {
    ws = new WebSocket(wsUrl);

    ws.addEventListener('open', () => {
      ws!.send(JSON.stringify({ type: 'init', sessionId }));
      startListeners();
      flushInterval = setInterval(flushEvents, 200);
    });

    ws.addEventListener('error', () => {
      startListeners();
    });
  } catch {
    startListeners();
  }
}

function startListeners(): void {
  document.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('click', onClick, { passive: true });
  document.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('keydown', onKeyDown, { passive: true });
}

let lastMoveTime = 0;

function onMouseMove(e: MouseEvent): void {
  const t = performance.now();
  if (t - lastMoveTime < 50) return;
  lastMoveTime = t;
  eventBuffer.push({ type: 'mouse', x: e.clientX, y: e.clientY, t });
}

function onClick(e: MouseEvent): void {
  const target = e.target as HTMLElement;
  const desc = target ? `${target.tagName}.${target.className}`.slice(0, 50) : '';
  eventBuffer.push({ type: 'click', x: e.clientX, y: e.clientY, t: performance.now(), target: desc });
}

function onScroll(): void {
  eventBuffer.push({ type: 'scroll', scrollY: window.scrollY, t: performance.now() });
}

function onKeyDown(): void {
  eventBuffer.push({ type: 'key', t: performance.now() });
}

function flushEvents(): void {
  if (eventBuffer.length === 0 || !ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify({ type: 'batch', events: eventBuffer }));
  eventBuffer = [];
}

export function stopBehaviorStream(): void {
  if (flushInterval) clearInterval(flushInterval);
  flushEvents();

  document.removeEventListener('mousemove', onMouseMove);
  document.removeEventListener('click', onClick);
  document.removeEventListener('scroll', onScroll);
  document.removeEventListener('keydown', onKeyDown);

  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.close();
  }
}
