'use client';

import { formatNumber } from '@/lib/utils';
import { getRiskColor } from '@/lib/utils';
import type { AnalysisResult } from '@/types';

interface TokenInfoBarProps {
  analysis: AnalysisResult;
}

export function TokenInfoBar({ analysis }: TokenInfoBarProps) {
  const { holders, stats, risk } = analysis;
  const top10 = holders.slice(0, 10).reduce((sum, h) => sum + h.percentage, 0);

  const items = [
    { label: 'Holders', value: holders.length.toString() },
    { label: 'Top 10%', value: `${top10.toFixed(1)}%`, color: top10 > 50 ? '#ff6b35' : '#00d4aa' },
    { label: 'Total Txns', value: formatNumber(stats.totalTransactions) },
    { label: 'SOL Volume', value: `${formatNumber(stats.totalVolume)} SOL` },
    { label: 'Risk', value: risk.level, color: getRiskColor(risk.level) },
  ];

  return (
    <div className="flex items-center gap-6 bg-bg-secondary/60 border border-border rounded-lg px-4 py-2 backdrop-blur-sm overflow-x-auto">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2 whitespace-nowrap">
          <span className="text-[10px] text-text-secondary uppercase tracking-wider">{item.label}</span>
          <span
            className="text-xs font-mono font-medium"
            style={{ color: item.color || '#e0e0e0' }}
          >
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}
