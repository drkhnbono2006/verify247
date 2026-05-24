import { Request, Response, NextFunction } from 'express';
import tls from 'tls';

export interface TlsFingerprintData {
  tlsVersion: string;
  cipherSuite: string;
  isTls: boolean;
}

export function tlsFingerprint(req: Request, _res: Response, next: NextFunction): void {
  const socket = req.socket;
  const tlsSocket = socket as tls.TLSSocket;

  if (tlsSocket.encrypted && typeof tlsSocket.getCipher === 'function') {
    const cipher = tlsSocket.getCipher();
    const protocol = tlsSocket.getProtocol();

    (req as any).tlsFingerprint = {
      tlsVersion: protocol || 'unknown',
      cipherSuite: cipher?.name || 'unknown',
      isTls: true,
    };
  } else {
    (req as any).tlsFingerprint = {
      tlsVersion: 'none',
      cipherSuite: 'none',
      isTls: false,
    };
  }

  next();
}

export function analyzeTlsFingerprint(data: TlsFingerprintData | undefined): number {
  if (!data || !data.isTls) return 0;

  let score = 0;

  if (data.tlsVersion !== 'TLSv1.3' && data.tlsVersion !== 'TLSv1.2') {
    score += 0.4;
  }

  return Math.min(1, score);
}
