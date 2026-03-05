import { Hono } from 'hono';
import { aiService } from '../services/ai.service.js';
import { cache } from '../services/cache.service.js';
import type { AnalysisResult, ChatRequest } from '../types/index.js';

const chatRouter = new Hono();

chatRouter.post('/', async (c) => {
  const body = (await c.req.json()) as ChatRequest;
  const { message, analysisId, history = [] } = body;

  if (!message) return c.json({ error: 'Message is required' }, 400);

  let analysisContext: Record<string, unknown> | null = null;
  if (analysisId) {
    analysisContext = cache.get<AnalysisResult>(`analysis:${analysisId}`) as Record<string, unknown> | null;
  }

  const result = await aiService.chat(
    message,
    analysisContext,
    history.map((h) => ({ role: h.role, content: h.content })),
  );

  return c.json(result);
});

export { chatRouter };
