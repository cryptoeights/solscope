import { Hono } from 'hono';
import { cache } from '../services/cache.service.js';
import type { AnalysisResult } from '../types/index.js';

const historyRouter = new Hono();

historyRouter.get('/', async (c) => {
  const keys = cache.keys('analysis:');
  const analyses: AnalysisResult[] = [];

  for (const key of keys) {
    const entry = cache.get<AnalysisResult>(key);
    if (entry) {
      analyses.push(entry);
    }
  }

  analyses.sort((a, b) => b.timestamp - a.timestamp);
  const limited = analyses.slice(0, 20);

  return c.json({ history: limited, total: limited.length });
});

historyRouter.delete('/:id', async (c) => {
  const id = c.req.param('id');
  const key = `analysis:${id}`;

  if (!cache.has(key)) {
    return c.json({ error: 'Analysis not found' }, 404);
  }

  cache.delete(key);
  return c.json({ message: 'Analysis removed', id });
});

export { historyRouter };
