import { Request, Response, NextFunction } from 'express';
import { store } from '../store/sessionStore.js';

export function headerCapture(req: Request, _res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  store.recordRequest(ip);
  next();
}
