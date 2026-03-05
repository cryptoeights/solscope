import OpenAI from 'openai';
import { config } from '../config/index.js';
import type { AIExplanation } from '../types/index.js';

export class AIService {
  private client: OpenAI;
  private model: string;

  constructor() {
    this.client = new OpenAI({
      baseURL: config.aiBaseUrl,
      apiKey: config.aiApiKey,
    });
    this.model = config.aiModel;
  }

  async generateExplanation(
    analysisData: Record<string, unknown>,
    userLevel: 'beginner' | 'intermediate' | 'advanced' = 'beginner',
  ): Promise<AIExplanation> {
    const systemPrompt = `You are SolScope AI, an expert Solana on-chain analyst. Explain analysis results clearly.

Adapt to user level:
- beginner: Simple language, explain crypto terms, focus on safety
- intermediate: More technical, include pattern analysis
- advanced: Full technical detail, statistical insights

ALWAYS respond in valid JSON with this exact structure:
{
  "summary": "2-3 sentence overview",
  "insights": ["insight 1", "insight 2"],
  "riskNarrative": "Explanation of risk assessment",
  "suggestedQuestions": ["follow-up question 1", "follow-up question 2"]
}`;

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 1024,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `Analyze this on-chain data (user level: ${userLevel}):\n\n${JSON.stringify(analysisData, null, 2)}`,
          },
        ],
      });

      const text = response.choices[0]?.message?.content || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);

      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as Omit<AIExplanation, 'level'>;
        return { ...parsed, level: userLevel };
      }

      return {
        summary: text.slice(0, 500),
        insights: ['Analysis generated — see summary for details'],
        riskNarrative: 'Unable to parse structured risk narrative',
        suggestedQuestions: ['What does the holder distribution look like?', 'Are there any suspicious patterns?'],
        level: userLevel,
      };
    } catch (error) {
      console.error('AI explanation error:', error);
      return {
        summary: 'AI analysis is temporarily unavailable. Please check the visual data for insights.',
        insights: ['AI service encountered an error'],
        riskNarrative: 'Risk narrative unavailable',
        suggestedQuestions: ['What is the holder concentration?', 'Are there any clusters?'],
        level: userLevel,
      };
    }
  }

  async chat(
    message: string,
    analysisContext: Record<string, unknown> | null,
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
  ): Promise<{ reply: string; suggestedQuestions: string[] }> {
    const systemPrompt = `You are SolScope AI, an expert Solana on-chain analyst helping users understand blockchain data.

${analysisContext ? `Current analysis context:\n${JSON.stringify(analysisContext, null, 2)}` : 'No analysis context available.'}

Be concise and helpful. At the end of your response, suggest 2-3 follow-up questions on new lines starting with "Q: ".`;

    try {
      const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: systemPrompt },
        ...history.map((h) => ({ role: h.role as 'user' | 'assistant', content: h.content })),
        { role: 'user', content: message },
      ];

      const response = await this.client.chat.completions.create({
        model: this.model,
        max_tokens: 1024,
        messages,
      });

      const text = response.choices[0]?.message?.content || '';
      const lines = text.split('\n');
      const suggestedQuestions: string[] = [];
      const replyLines: string[] = [];

      for (const line of lines) {
        if (line.trim().startsWith('Q: ')) {
          suggestedQuestions.push(line.trim().replace('Q: ', ''));
        } else {
          replyLines.push(line);
        }
      }

      return {
        reply: replyLines.join('\n').trim(),
        suggestedQuestions:
          suggestedQuestions.length > 0
            ? suggestedQuestions
            : ['Tell me more about the risk factors', 'What should I look out for?'],
      };
    } catch (error) {
      console.error('Chat error:', error);
      return {
        reply: 'I apologize, but I encountered an error processing your question. Please try again.',
        suggestedQuestions: ['What is the holder distribution?', 'Explain the risk score'],
      };
    }
  }
}

export const aiService = new AIService();
