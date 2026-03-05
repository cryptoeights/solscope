import type { AnalysisResult, ChatMessage } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8787';

export async function analyzeAddress(address: string): Promise<AnalysisResult> {
  const res = await fetch(`${API_URL}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address }),
  });
  if (!res.ok) throw new Error('Analysis failed');
  return res.json();
}

export async function getAnalysis(address: string): Promise<AnalysisResult> {
  const res = await fetch(`${API_URL}/api/analyze/${address}`);
  if (!res.ok) throw new Error('Not found');
  return res.json();
}

export async function sendChatMessage(
  message: string,
  analysisId: string,
  history: ChatMessage[],
): Promise<{ reply: string; suggestedQuestions: string[] }> {
  const res = await fetch(`${API_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, analysisId, history }),
  });
  if (!res.ok) throw new Error('Chat failed');
  return res.json();
}
