import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import crypto from 'crypto';
import { createUser, getUserByEmail, createSite } from '../db/queries.js';
import { signDashToken } from '../middleware/dashAuth.js';

export const authRoutes = Router();

authRoutes.post('/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password || password.length < 8) {
      return res.status(400).json({ error: 'Email and password (min 8 chars) required' });
    }

    const existing = getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const userId = uuid();
    const passwordHash = await bcrypt.hash(password, 10);
    createUser(userId, email, passwordHash);

    const siteId = uuid();
    const apiKey = `av_${crypto.randomBytes(16).toString('hex')}`;
    createSite(siteId, userId, 'localhost', apiKey, 'Default Site');

    const token = signDashToken(userId);
    res.json({ token, user: { id: userId, email } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

authRoutes.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signDashToken(user.id);
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
