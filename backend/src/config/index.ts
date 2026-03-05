import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 8787,
  heliusApiKey: process.env.HELIUS_API_KEY || '',
  // AI config — supports OpenRouter, OpenAI, Anthropic, or any OpenAI-compatible API
  aiApiKey: process.env.AI_API_KEY || process.env.OPENROUTER_API_KEY || process.env.ANTHROPIC_API_KEY || '',
  aiBaseUrl: process.env.AI_BASE_URL || 'https://openrouter.ai/api/v1',
  aiModel: process.env.AI_MODEL || 'anthropic/claude-sonnet-4',
  redisUrl: process.env.REDIS_URL || '',
  databaseUrl: process.env.DATABASE_URL || '',
  cacheTtlMs: Number(process.env.CACHE_TTL_MS) || 5 * 60 * 1000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};
