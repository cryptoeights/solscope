'use client';

import { useState } from 'react';
import { MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { MessageList } from '@/components/chat/MessageList';
import { ChatInput } from '@/components/chat/ChatInput';
import { SuggestedQuestions } from '@/components/chat/SuggestedQuestions';
import { useChat } from '@/hooks/useChat';

export function ChatPanel() {
  const { send, isLoading, messages } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);

  const handleSend = async (message: string) => {
    const questions = await send(message);
    if (questions) {
      setSuggestedQuestions(questions);
    }
  };

  const handleSelectQuestion = (question: string) => {
    handleSend(question);
  };

  return (
    <Card className="mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-accent-blue" />
          <span className="text-sm font-medium text-text-primary">Ask about this analysis</span>
          {messages.length > 0 && (
            <span className="px-1.5 py-0.5 text-xs font-mono bg-accent-blue/20 text-accent-blue rounded">
              {messages.length}
            </span>
          )}
        </div>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-text-secondary" />
        ) : (
          <ChevronUp className="w-4 h-4 text-text-secondary" />
        )}
      </button>

      {isOpen && (
        <div className="mt-4 space-y-3">
          <MessageList messages={messages} />
          <SuggestedQuestions questions={suggestedQuestions} onSelect={handleSelectQuestion} />
          <ChatInput onSend={handleSend} isLoading={isLoading} />
        </div>
      )}
    </Card>
  );
}
