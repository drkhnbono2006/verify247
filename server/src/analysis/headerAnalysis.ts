const BOT_UA_PATTERNS = [
  /bot/i, /crawler/i, /spider/i, /headless/i, /phantomjs/i,
  /selenium/i, /python-requests/i, /axios/i, /node-fetch/i,
  /go-http-client/i, /libwww/i, /curl/i, /wget/i, /scrapy/i,
  /httpclient/i, /java\//i, /okhttp/i,
];

const EXPECTED_BROWSER_HEADERS = [
  'accept-language',
  'accept-encoding',
  'sec-fetch-mode',
  'sec-fetch-site',
  'sec-fetch-dest',
];

export function analyzeHeaders(headers: Record<string, string | string[] | undefined>): number {
  if (!headers) return 0.5;

  let score = 0;

  const ua = String(headers['user-agent'] || '');
  if (ua) {
    for (const pattern of BOT_UA_PATTERNS) {
      if (pattern.test(ua)) {
        score += 0.4;
        break;
      }
    }
  } else {
    score += 0.3;
  }

  let missingCount = 0;
  for (const header of EXPECTED_BROWSER_HEADERS) {
    if (!headers[header]) missingCount++;
  }
  score += Math.min(0.3, missingCount * 0.06);

  if (!headers['referer'] && !headers['origin']) {
    score += 0.1;
  }

  const accept = String(headers['accept'] || '');
  if (ua && /mozilla/i.test(ua) && accept && !accept.includes('text/html') && !accept.includes('application/json')) {
    score += 0.1;
  }

  return Math.min(1, score);
}
