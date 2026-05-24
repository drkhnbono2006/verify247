import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import crypto from 'crypto';
import { dashAuth, DashRequest } from '../middleware/dashAuth.js';
import { getOverview, getFeed, getBreakdown, getSitesByUser, createSite } from '../db/queries.js';

export const dashboardRoutes = Router();

dashboardRoutes.use(dashAuth);

dashboardRoutes.get('/overview', (req: DashRequest, res) => {
  const data = getOverview(req.userId!);
  res.json({
    total: data?.total || 0,
    allowed: data?.allowed || 0,
    blocked: data?.blocked || 0,
    avgRiskScore: data?.avgRiskScore || 0,
  });
});

dashboardRoutes.get('/feed', (req: DashRequest, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const entries = getFeed(req.userId!, limit).map((e) => ({
    ...e,
    allowed: Boolean(e.allowed),
    signals: JSON.parse(e.signals),
  }));
  res.json(entries);
});

dashboardRoutes.get('/breakdown', (req: DashRequest, res) => {
  const data = getBreakdown(req.userId!);
  res.json(data);
});

dashboardRoutes.get('/sites', (req: DashRequest, res) => {
  const sites = getSitesByUser(req.userId!);
  res.json(sites.map((s) => ({
    id: s.id,
    domain: s.domain,
    apiKey: s.api_key,
    name: s.name,
    createdAt: s.created_at,
  })));
});

dashboardRoutes.post('/sites', (req: DashRequest, res) => {
  const { domain, name } = req.body;
  if (!domain) return res.status(400).json({ error: 'Domain required' });

  const siteId = uuid();
  const apiKey = `av_${crypto.randomBytes(16).toString('hex')}`;
  createSite(siteId, req.userId!, domain, apiKey, name);

  res.json({ id: siteId, domain, apiKey, name, createdAt: Date.now() });
});
