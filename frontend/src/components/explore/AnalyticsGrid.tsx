'use client';

import { BubbleMap } from '@/components/explore/BubbleMap';
import { HolderTable } from '@/components/explore/HolderTable';
import { FlowDiagram } from '@/components/explore/FlowDiagram';
import { StatisticsCard } from '@/components/explore/StatisticsCard';
import { RiskScoreCard } from '@/components/explore/RiskScoreCard';
import { AIExplainerPanel } from '@/components/explore/AIExplainerPanel';
import type { AnalysisResult } from '@/types';

interface AnalyticsGridProps {
  analysis: AnalysisResult;
}

export function AnalyticsGrid({ analysis }: AnalyticsGridProps) {
  return (
    <div className="space-y-4">
      {/* Primary row: Bubble Map + Holder Table (Haradrim style) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3">
          <BubbleMap holders={analysis.holders} clusters={analysis.clusters} />
        </div>
        <div className="lg:col-span-2">
          <HolderTable holders={analysis.holders} clusters={analysis.clusters} />
        </div>
      </div>

      {/* Secondary row: Risk + Statistics + AI */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <RiskScoreCard risk={analysis.risk} />
        <StatisticsCard stats={analysis.stats} />
        <AIExplainerPanel explanation={analysis.aiExplanation} />
      </div>

      {/* Flows */}
      <FlowDiagram flows={analysis.flows} />
    </div>
  );
}
