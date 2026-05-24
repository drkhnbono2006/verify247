# Integration Guide

## HTML

Add the script tag before `</body>`:

```html
<script src="https://your-domain.com/av.js"
  data-endpoint="https://your-domain.com/api"
  data-block-action="redirect"
  data-block-url="/blocked.html">
</script>
```

### Configuration Attributes

| Attribute | Default | Description |
|-----------|---------|-------------|
| `data-endpoint` | `/api` | Base URL for the verification API |
| `data-block-action` | `redirect` | Action on block: `redirect`, `hide`, or `none` |
| `data-block-url` | `/blocked.html` | URL to redirect to when blocked |
| `data-delay` | `3000` | Milliseconds to collect behavioral data before verifying |

## React / Next.js

```tsx
import { useEffect } from 'react';

function App() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://your-domain.com/av.js';
    script.dataset.endpoint = 'https://your-domain.com/api';
    script.dataset.blockAction = 'redirect';
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, []);

  return <div>Your app content</div>;
}
```

## Server-Side Token Validation

After the client passes verification, it stores a JWT token in a cookie (`__av_token`) and includes it in the `x-av-token` header.

### Express Middleware

```typescript
import { tokenGuard } from './server/src/middleware/tokenGuard';

// Protect specific routes
app.get('/api/premium-content', tokenGuard, handler);

// Protect all API routes
app.use('/api', tokenGuard);
```

### Manual Verification

```typescript
import jwt from 'jsonwebtoken';

function verifyAvToken(token: string): boolean {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    return payload.verified === true;
  } catch {
    return false;
  }
}
```

## Self-Hosted Deployment

```bash
# Clone and build
git clone https://github.com/your-username/verify247.git
cd verify247

# Set environment variables
export JWT_SECRET="your-secret-key"
export DASH_JWT_SECRET="your-dashboard-secret"
export PORT=3000

# Option A: Docker
docker compose up -d

# Option B: Node.js
npm install && cd web && npm install && npm run build && cd ..
npx tsx client/build.ts
NODE_ENV=production node dist/server/src/index.js
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `JWT_SECRET` | `change-me-in-production` | Secret for verification JWTs |
| `DASH_JWT_SECRET` | `dashboard-secret-change-me` | Secret for dashboard auth JWTs |
| `CHALLENGE_SECRET` | `challenge-secret` | HMAC secret for challenge generation |
| `BLOCK_THRESHOLD` | `0.7` | Risk score threshold (0-1) |
| `DB_PATH` | `./data/av.db` | SQLite database file path |
| `CORS_ORIGIN` | `*` | Allowed CORS origins |
