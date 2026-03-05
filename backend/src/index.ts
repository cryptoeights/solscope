import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { serve } from '@hono/node-server';
import { config } from './config/index.js';
import { analyzeRouter } from './routes/analyze.js';
import { chatRouter } from './routes/chat.js';
import { shareRouter } from './routes/share.js';
import { exportRouter } from './routes/export.js';
import { historyRouter } from './routes/history.js';
import { alertsRouter } from './routes/alerts.js';

const app = new Hono();

app.use('*', logger());
app.use('*', cors({
  origin: (origin) => origin || '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.get('/', (c) =>
  c.json({
    name: 'SolScope API',
    version: '1.0.0',
    status: 'healthy',
  }),
);

app.route('/api/analyze', analyzeRouter);
app.route('/api/chat', chatRouter);
app.route('/api/share', shareRouter);
app.route('/api/export', exportRouter);
app.route('/api/history', historyRouter);
app.route('/api/alerts', alertsRouter);

console.log(`SolScope API running on port ${config.port}`);
serve({ fetch: app.fetch, port: config.port });
