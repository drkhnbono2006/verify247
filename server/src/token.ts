import jwt from 'jsonwebtoken';
import { config } from './config.js';

export function signToken(sessionId: string, ip: string): string {
  return jwt.sign({ sessionId, ip, verified: true }, config.jwtSecret, {
    expiresIn: config.tokenExpiry as string,
  } as jwt.SignOptions);
}

export function verifyToken(token: string): { sessionId: string; ip: string; verified: boolean } | null {
  try {
    return jwt.verify(token, config.jwtSecret) as { sessionId: string; ip: string; verified: boolean };
  } catch {
    return null;
  }
}
