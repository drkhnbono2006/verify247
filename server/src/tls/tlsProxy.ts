import tls from 'tls';
import net from 'net';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const KNOWN_BROWSER_JA3: Record<string, string> = {
  'chrome_120': '771,4865-4866-4867-49195-49199-49196-49200-52393-52392-49171-49172-156-157-47-53,0-23-65281-10-11-35-16-5-13-18-51-45-43-27-17513-21,29-23-24,0',
  'firefox_120': '771,4865-4867-4866-49195-49199-52393-52392-49196-49200-49171-49172-156-157-47-53,0-23-65281-10-11-35-16-5-34-51-43-13-45-28-21,29-23-24-25-256-257,0',
  'safari_17': '771,4865-4866-4867-49196-49195-52393-49200-49199-52392-49188-49187-49162-49161-49192-49191-49172-49171-157-156-61-60-53-47-49160-49170-10,0-23-65281-10-11-16-5-13-18-51-45-43-27-21,29-23-24-25,0',
};

export function computeJa3Hash(ja3String: string): string {
  return crypto.createHash('md5').update(ja3String).digest('hex');
}

export function extractTlsFingerprint(socket: tls.TLSSocket): {
  ja3Hash: string;
  cipherSuite: string;
  tlsVersion: string;
  isBrowserLike: boolean;
} {
  const cipher = socket.getCipher();
  const protocol = socket.getProtocol();

  const cipherName = cipher?.name || 'unknown';
  const tlsVersion = protocol || 'unknown';

  const ja3Components = [
    tlsVersion === 'TLSv1.3' ? '771' : tlsVersion === 'TLSv1.2' ? '771' : '770',
    cipherName,
    '', // extensions (not available from Node.js API)
    '', // elliptic curves
    '', // ec point formats
  ].join(',');

  const ja3Hash = computeJa3Hash(ja3Components);

  const isBrowserLike = tlsVersion === 'TLSv1.3' || tlsVersion === 'TLSv1.2';

  return { ja3Hash, cipherSuite: cipherName, tlsVersion, isBrowserLike };
}

export function analyzeTlsFingerprint(fingerprint: {
  ja3Hash: string;
  cipherSuite: string;
  tlsVersion: string;
  isBrowserLike: boolean;
} | null): number {
  if (!fingerprint) return 0;

  let score = 0;

  if (!fingerprint.isBrowserLike) {
    score += 0.4;
  }

  if (fingerprint.tlsVersion !== 'TLSv1.3' && fingerprint.tlsVersion !== 'TLSv1.2') {
    score += 0.3;
  }

  const knownBotCiphers = ['TLS_AES_128_GCM_SHA256'];
  if (knownBotCiphers.includes(fingerprint.cipherSuite)) {
    score += 0.1;
  }

  return Math.min(1, score);
}

export function generateSelfSignedCert(): { key: string; cert: string } {
  const certPath = path.join(__dirname, '../../certs');
  const keyFile = path.join(certPath, 'key.pem');
  const certFile = path.join(certPath, 'cert.pem');

  if (fs.existsSync(keyFile) && fs.existsSync(certFile)) {
    return {
      key: fs.readFileSync(keyFile, 'utf-8'),
      cert: fs.readFileSync(certFile, 'utf-8'),
    };
  }

  return { key: '', cert: '' };
}

export function createTlsProxy(targetPort: number, tlsPort: number): net.Server | null {
  const certs = generateSelfSignedCert();
  if (!certs.key || !certs.cert) {
    console.log('TLS proxy: No certificates found at server/certs/. TLS fingerprinting disabled.');
    console.log('To enable, generate certs: openssl req -x509 -newkey rsa:2048 -keyout server/certs/key.pem -out server/certs/cert.pem -days 365 -nodes');
    return null;
  }

  const server = tls.createServer({
    key: certs.key,
    cert: certs.cert,
  }, (socket) => {
    const fingerprint = extractTlsFingerprint(socket);

    const proxy = net.createConnection({ port: targetPort }, () => {
      socket.pipe(proxy);
      proxy.pipe(socket);
    });

    proxy.on('error', () => socket.destroy());
    socket.on('error', () => proxy.destroy());
  });

  server.listen(tlsPort, () => {
    console.log(`TLS proxy with fingerprinting running on port ${tlsPort}`);
  });

  return server;
}
