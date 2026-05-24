import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const DASH_SECRET = process.env.DASH_JWT_SECRET || 'dashboard-secret-change-me';

export interface DashRequest extends Request {
  userId?: string;
}

export function dashAuth(req: DashRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, DASH_SECRET) as { userId: string };
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function signDashToken(userId: string): string {
  return jwt.sign({ userId }, DASH_SECRET, { expiresIn: '7d' });
}
