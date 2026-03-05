import { Hono } from 'hono';
import { cache } from '../services/cache.service.js';
import type { AnalysisResult } from '../types/index.js';

const exportRouter = new Hono();

exportRouter.get('/:address', async (c) => {
  const address = c.req.param('address');
  const format = c.req.query('format') || 'json';

  const analysis = cache.get<AnalysisResult>(`analysis:${address}`);
  if (!analysis) {
    return c.json({ error: 'No analysis found for this address. Run an analysis first.' }, 404);
  }

  if (format === 'csv') {
    const header = 'rank,address,balance,percentage,cluster,label';
    const rows = analysis.holders.map((h, i) => {
      const cluster = h.cluster ? `"${h.cluster}"` : '';
      const label = h.label ? `"${h.label}"` : '';
      return `${i + 1},${h.address},${h.balance},${h.percentage},${cluster},${label}`;
    });
    const csv = [header, ...rows].join('\n');

    c.header('Content-Type', 'text/csv');
    c.header('Content-Disposition', `attachment; filename="solscope-${address}.csv"`);
    return c.body(csv);
  }

  c.header('Content-Type', 'application/json');
  c.header('Content-Disposition', `attachment; filename="solscope-${address}.json"`);
  return c.body(JSON.stringify(analysis, null, 2));
});

export { exportRouter };
