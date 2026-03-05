import { useState } from 'react';
import { sendChatMessage } from '@/lib/api';
import { useAnalysisStore } from '@/stores/analysis.store';
import type { ChatMessage } from '@/types';

export function useChat() {
  const [isLoading, setIsLoading] = useState(false);
  const { currentAnalysis, chatMessages, addChatMessage } = useAnalysisStore();

  const send = async (message: string) => {
    if (!message.trim()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: Date.now(),
    };
    addChatMessage(userMsg);
    setIsLoading(true);

    try {
      const result = await sendChatMessage(
        message,
        currentAnalysis?.address || '',
        chatMessages,
      );

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: result.reply,
        timestamp: Date.now(),
      };
      addChatMessage(assistantMsg);
      return result.suggestedQuestions;
    } catch {
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: Date.now(),
      };
      addChatMessage(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return { send, isLoading, messages: chatMessages };
}
