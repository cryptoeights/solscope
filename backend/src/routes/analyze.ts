import { Hono } from 'hono';
import { heliusService } from '../services/helius.service.js';
import { analysisService } from '../services/analysis.service.js';
import { aiService } from '../services/ai.service.js';
import { cache } from '../services/cache.service.js';
import type { AnalysisResult } from '../types/index.js';

const analyzeRouter = new Hono();

analyzeRouter.post('/', async (c) => {
  const body = (await c.req.json()) as { address?: string; depth?: number; userLevel?: string };
  const { address, depth = 2, userLevel = 'beginner' } = body;

  if (!address || typeof address !== 'string') {
    return c.json({ error: 'Valid address is required' }, 400);
  }

  const cached = cache.get<AnalysisResult>(`analysis:${address}`);
  if (cached) return c.json(cached);

  try {
    const type = await heliusService.detectAddressType(address);
    const transactions = await heliusService.getAllTransactions(address, depth);
    const analysis = analysisService.analyzeTransactions(address, transactions as never[], type);

    let aiExplanation;
    try {
      aiExplanation = await aiService.generateExplanation(
        {
          address,
          type,
          holders: analysis.holders.slice(0, 20),
          clusters: analysis.clusters,
          stats: analysis.stats,
          risk: analysis.risk,
        },
        userLevel as 'beginner' | 'intermediate' | 'advanced',
      );
    } catch (aiError) {
      console.error('AI explanation failed (non-fatal):', aiError);
      aiExplanation = {
        summary: 'AI analysis unavailable. Review the visual data below for insights.',
        insights: [`Risk level: ${analysis.risk.level}`, `${analysis.holders.length} holders detected`, `${analysis.clusters.length} cluster(s) found`],
        riskNarrative: `Risk score: ${analysis.risk.score}/100 (${analysis.risk.level})`,
        suggestedQuestions: ['What does the holder distribution show?', 'Are there any suspicious clusters?'],
        level: userLevel as 'beginner' | 'intermediate' | 'advanced',
      };
    }

    const result: AnalysisResult = {
      id: `${address}-${Date.now()}`,
      address,
      type,
      timestamp: Date.now(),
      ...analysis,
      aiExplanation,
    };

    cache.set(`analysis:${address}`, result);
    return c.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Analysis error:', message, error);
    return c.json({ error: `Analysis failed: ${message}` }, 500);
  }
});

analyzeRouter.get('/:address', async (c) => {
  const address = c.req.param('address');
  const cached = cache.get<AnalysisResult>(`analysis:${address}`);
  if (cached) return c.json(cached);
  return c.json({ error: 'No cached analysis found. Use POST /api/analyze to generate.' }, 404);
});

export { analyzeRouter };
