import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../token.js';

export function tokenGuard(req: Request, res: Response, next: NextFunction): void {
  const token =
    (req.headers['x-av-token'] as string) ||
    extractCookieToken(req.headers['cookie'] as string);

  if (!token) {
    res.status(403).json({ error: 'Verification required' });
    return;
  }

  const decoded = verifyToken(token);
  if (!decoded || !decoded.verified) {
    res.status(403).json({ error: 'Invalid or expired verification' });
    return;
  }

  (req as any).verification = decoded;
  next();
}

function extractCookieToken(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/__av_token=([^;]+)/);
  return match ? match[1] : null;
}
