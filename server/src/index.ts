import express from 'express';
import cors from 'cors';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import { verifyRoutes } from './routes/verify.js';
import { authRoutes } from './routes/auth.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { tokenGuard } from './middleware/tokenGuard.js';
import { setupBehaviorStream } from './ws/behaviorStream.js';
import { tlsFingerprint } from './middleware/tlsFingerprint.js';
import { initDb } from './db/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const server = http.createServer(app);

app.use(cors({ origin: config.corsOrigin, credentials: true }));
app.use(express.json());
app.use(tlsFingerprint);

app.use('/av.js', express.static(path.join(__dirname, '../../dist/client/av.js')));

app.use('/api', verifyRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dash', dashboardRoutes);

app.get('/api/protected-demo', tokenGuard, (_req, res) => {
  res.json({ message: 'You are a verified human!', timestamp: Date.now() });
});

const webDist = path.join(__dirname, '../../web/dist');
app.use(express.static(webDist));

app.use(express.static(path.join(__dirname, '../../integration-example')));

app.get(/^\/(?!api|ws|av\.js).*/, (_req, res) => {
  res.sendFile(path.join(webDist, 'index.html'));
});

const isTestEnv = process.env.NODE_ENV === 'test' || process.env.VITEST;

if (!isTestEnv) {
  initDb();
  setupBehaviorStream(server);
  server.listen(config.port, () => {
    console.log(`Verify247 server running on port ${config.port}`);
  });
}

export { app };
