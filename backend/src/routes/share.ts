import { Hono } from 'hono';
import { cache } from '../services/cache.service.js';
import type { AnalysisResult } from '../types/index.js';

const shareRouter = new Hono();

shareRouter.post('/', async (c) => {
  const { analysisId, address } = (await c.req.json()) as { analysisId?: string; address?: string };
  if (!analysisId && !address) return c.json({ error: 'analysisId or address is required' }, 400);

  const shareId = crypto.randomUUID().slice(0, 8);
  const analysis = (analysisId ? cache.get<AnalysisResult>(`analysis:${analysisId}`) : null)
    || (address ? cache.get<AnalysisResult>(`analysis:${address}`) : null);

  if (analysis) {
    cache.set(`share:${shareId}`, analysis, 24 * 60 * 60 * 1000);
  }

  return c.json({
    shareUrl: `/share/${shareId}`,
    embedCode: `<iframe src="/embed/${shareId}" width="100%" height="600"></iframe>`,
  });
});

shareRouter.get('/:id', async (c) => {
  const id = c.req.param('id');
  const analysis = cache.get<AnalysisResult>(`share:${id}`);
  if (!analysis) return c.json({ error: 'Share not found or expired' }, 404);
  return c.json(analysis);
});

export { shareRouter };
