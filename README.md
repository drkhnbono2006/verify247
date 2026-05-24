# Verify247

**Block AI agents from accessing your website. One script tag, nine detection layers, zero friction for real users.**

Verify247 is an open-source detection and blocking system that identifies AI agents (scrapers, bots, automated browsers) and prevents them from accessing your web content — while letting real humans pass through seamlessly without CAPTCHAs.

## How It Works

```
Your Page          Verify247 Server         Verdict
   |                     |                     |
   |-- loads av.js ----->|                     |
   |   (9KB script)      |                     |
   |                     |                     |
   |-- collects signals->|                     |
   |   fingerprint       |-- scores 9 layers ->|
   |   behavior          |   weighted 0-1      |
   |   challenges        |                     |
   |                     |   score < 0.7 ----> | ALLOW (JWT token)
   |                     |   score >= 0.7 ---> | BLOCK (403)
```

## Nine Detection Layers

| Layer | Weight | What it catches |
|-------|--------|-----------------|
| Browser Fingerprint | 10% | `navigator.webdriver`, automation globals, headless signals |
| Behavioral Analysis | 10% | Straight-line mouse paths, uniform click timing |
| Hash Challenge (PoW) | 10% | HTTP-only bots that can't execute JavaScript |
| DOM Challenge | 20% | Canvas rendering that bots cannot fake server-side |
| Honeypot Traps | 5% | Hidden elements only scrapers interact with |
| Header Analysis | 5% | Bot User-Agents, missing `Sec-Fetch-*` headers |
| Rate Limiting | 5% | Machine-gun request patterns |
| WebSocket Behavior | 20% | Server-verified real-time event stream |
| TLS Fingerprint | 15% | Non-browser cipher suites and TLS versions |

Hard-block overrides: honeypot triggered, challenge failed, DOM challenge failed, or no WebSocket behavior → instant 403.

## Quick Start

### Option 1: Docker

```bash
git clone https://github.com/your-username/verify247.git
cd verify247
docker compose up
# Open http://localhost:3000
```

### Option 2: Local Development

```bash
git clone https://github.com/your-username/verify247.git
cd verify247
npm install
cd web && npm install && npm run build && cd ..
npx tsx client/build.ts
npx tsx server/src/index.ts
# Open http://localhost:3000
```

## Integration

### 1. Add the script tag

```html
<script src="https://your-domain.com/av.js"
  data-endpoint="https://your-domain.com/api"
  data-block-action="redirect"
  data-block-url="/blocked.html">
</script>
```

### 2. Protect your API routes

```typescript
import { tokenGuard } from './server/src/middleware/tokenGuard';

app.get('/api/data', tokenGuard, (req, res) => {
  // Only verified humans reach here
  res.json({ data: 'protected' });
});
```

## Dashboard

Register at `/login` to access the dashboard:

- **Overview** — Total verifications, blocked %, risk score trends
- **Live Feed** — Real-time verification attempts with allow/block status
- **Breakdown** — Which detection layers trigger most
- **Sites** — Manage registered sites and API keys

## Architecture

```
verify247/
  client/           # Detection script (9KB IIFE bundle)
  server/           # Express API + WebSocket + SQLite
  web/              # React dashboard + landing page
  test/             # Vitest test suite (31 tests)
  docs/             # Integration guides
```

## Testing

```bash
npm test           # Run all 31 tests
npm run dev        # Start dev server with hot reload
```

## Tech Stack

- **Server**: Node.js, Express, WebSocket (`ws`), SQLite (`better-sqlite3`)
- **Client Script**: Vanilla JS, esbuild (IIFE, ES2015 target)
- **Frontend**: React, Vite, Tailwind CSS, Recharts, Framer Motion
- **Auth**: JWT (bcryptjs for password hashing)
- **Tests**: Vitest, Supertest

## License

MIT
