# API Reference

## Verification Endpoints

### GET /api/challenge

Returns a new verification challenge (hash-cash + DOM rendering).

**Response:**
```json
{
  "challengeId": "abc123",
  "prefix": "av_1234567890_",
  "difficulty": 12,
  "domChallenge": {
    "id": "dom_abc123",
    "width": 200,
    "height": 200,
    "steps": [
      { "type": "rect", "x": 10, "y": 10, "w": 50, "h": 50, "color": "#ff0000" },
      { "type": "text", "x": 30, "y": 100, "fontSize": 16, "text": "abc", "color": "#000" }
    ]
  }
}
```

### POST /api/verify

Submit verification data. Returns JWT token if allowed.

**Request:**
```json
{
  "sessionId": "sess_abc123",
  "fingerprint": { ... },
  "behavior": { ... },
  "honeypot": { "hiddenFieldFilled": false, "invisibleLinkClicked": false, "trapFormSubmitted": false },
  "challengeProof": "challengeId:nonce",
  "domChallengeId": "dom_abc123",
  "domChallengeHash": "sha256hex...",
  "timestamp": 1234567890
}
```

**Response (allowed):**
```json
{ "allowed": true, "token": "eyJhbGciOiJIUzI1NiJ9..." }
```

**Response (blocked):**
```json
{ "allowed": false }
```

### GET /api/protected-demo

Example protected endpoint. Requires valid token.

**Headers:** `x-av-token: <jwt>` or Cookie: `__av_token=<jwt>`

**Response:** `{ "message": "You are a verified human!", "timestamp": 1234567890 }`

---

## Auth Endpoints

### POST /api/auth/register

Create a new dashboard account.

**Request:** `{ "email": "user@example.com", "password": "min8chars" }`

**Response:** `{ "token": "eyJ...", "user": { "id": "uuid", "email": "user@example.com" } }`

### POST /api/auth/login

Sign in to dashboard.

**Request:** `{ "email": "user@example.com", "password": "password" }`

**Response:** `{ "token": "eyJ...", "user": { "id": "uuid", "email": "user@example.com" } }`

---

## Dashboard Endpoints

All require `Authorization: Bearer <dashboard-jwt>` header.

### GET /api/dash/overview

**Response:**
```json
{ "total": 1500, "allowed": 1350, "blocked": 150, "avgRiskScore": 0.23 }
```

### GET /api/dash/feed?limit=50

**Response:** Array of recent verifications.

### GET /api/dash/breakdown

**Response:** Array of per-layer statistics.

### GET /api/dash/sites

**Response:** Array of registered sites with API keys.

### POST /api/dash/sites

**Request:** `{ "domain": "example.com", "name": "My Site" }`

**Response:** `{ "id": "uuid", "domain": "example.com", "apiKey": "av_...", "name": "My Site" }`
