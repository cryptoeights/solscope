'use client';

interface SuggestedQuestionsProps {
  questions: string[];
  onSelect: (question: string) => void;
}

export function SuggestedQuestions({ questions, onSelect }: SuggestedQuestionsProps) {
  if (questions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 pt-2">
      {questions.map((question, i) => (
        <button
          key={i}
          onClick={() => onSelect(question)}
          className="px-3 py-1.5 text-xs text-text-secondary bg-bg-primary border border-border rounded-full hover:text-text-primary hover:border-accent-blue/30 transition-colors"
        >
          {question}
        </button>
      ))}
    </div>
  );
}
