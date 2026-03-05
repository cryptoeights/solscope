'use client';

import { Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useAnalysisStore } from '@/stores/analysis.store';
import ShinyText from '@/components/reactbits/text/ShinyText';
import type { AIExplanation } from '@/types';

interface AIExplainerPanelProps {
  explanation: AIExplanation;
}

export function AIExplainerPanel({ explanation }: AIExplainerPanelProps) {
  const { userLevel, setUserLevel } = useAnalysisStore();

  const levels: Array<'beginner' | 'intermediate' | 'advanced'> = ['beginner', 'intermediate', 'advanced'];

  return (
    <Card title="AI Analysis" variant="highlight">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-4 h-4 text-accent-purple" />
        <ShinyText
          text="AI-Powered Insights"
          speed={3}
          className="text-sm font-medium"
          color="#a855f7"
          shineColor="#d8b4fe"
        />
      </div>

      <div className="flex gap-1 mb-4">
        {levels.map((level) => (
          <button
            key={level}
            onClick={() => setUserLevel(level)}
            className={`px-3 py-1 text-xs rounded-md font-medium capitalize transition-colors ${
              userLevel === level
                ? 'bg-accent-purple/20 text-accent-purple'
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-xs text-text-secondary uppercase tracking-wider mb-2">Summary</h4>
          <p className="text-sm text-text-primary leading-relaxed">{explanation.summary}</p>
        </div>

        {explanation.insights.length > 0 && (
          <div>
            <h4 className="text-xs text-text-secondary uppercase tracking-wider mb-2">Key Insights</h4>
            <ul className="space-y-1.5">
              {explanation.insights.map((insight, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-text-primary">
                  <span className="text-accent-blue mt-0.5 flex-shrink-0">&#8226;</span>
                  <span className="leading-relaxed">{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {explanation.riskNarrative && (
          <div>
            <h4 className="text-xs text-text-secondary uppercase tracking-wider mb-2">Risk Narrative</h4>
            <p className="text-sm text-text-primary leading-relaxed">{explanation.riskNarrative}</p>
          </div>
        )}
      </div>
    </Card>
  );
}
