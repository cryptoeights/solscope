'use client';

import { Card } from '@/components/ui/Card';
import CountUp from '@/components/reactbits/text/CountUp';
import type { AnalysisStats } from '@/types';

interface StatisticsCardProps {
  stats: AnalysisStats;
}

function formatCompact(num: number): { display: number; suffix: string; decimals: number } {
  if (num >= 1_000_000_000) return { display: num / 1_000_000_000, suffix: 'B', decimals: 2 };
  if (num >= 1_000_000) return { display: num / 1_000_000, suffix: 'M', decimals: 2 };
  if (num >= 1_000) return { display: num / 1_000, suffix: 'K', decimals: 1 };
  if (num >= 1) return { display: num, suffix: '', decimals: 0 };
  return { display: num, suffix: '', decimals: 4 };
}

function formatDateTime(timestamp: number): string {
  if (!timestamp) return 'N/A';
  const d = new Date(timestamp * 1000);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getAge(firstTx: number): string {
  if (!firstTx) return 'N/A';
  const diffMs = Date.now() - firstTx * 1000;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function StatisticsCard({ stats }: StatisticsCardProps) {
  const txCount = formatCompact(stats.totalTransactions);
  const volume = formatCompact(stats.totalVolume);
  const uniqueAddr = formatCompact(stats.uniqueCounterparties);
  const avgSize = formatCompact(stats.averageTxSize);

  return (
    <Card title="Statistics">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-text-secondary mb-1">Total Transactions</p>
          <p className="text-base font-mono font-medium text-text-primary">
            <CountUp to={parseFloat(txCount.display.toFixed(txCount.decimals))} from={0} duration={1.5} />
            {txCount.suffix}
          </p>
        </div>

        <div>
          <p className="text-xs text-text-secondary mb-1">SOL Volume</p>
          <p className="text-base font-mono font-medium text-text-primary">
            <CountUp to={parseFloat(volume.display.toFixed(volume.decimals))} from={0} duration={1.5} />
            {volume.suffix} SOL
          </p>
        </div>

        <div>
          <p className="text-xs text-text-secondary mb-1">Unique Addresses</p>
          <p className="text-base font-mono font-medium text-text-primary">
            <CountUp to={parseFloat(uniqueAddr.display.toFixed(uniqueAddr.decimals))} from={0} duration={1.5} />
            {uniqueAddr.suffix}
          </p>
        </div>

        <div>
          <p className="text-xs text-text-secondary mb-1">Avg Tx Size</p>
          <p className="text-base font-mono font-medium text-text-primary">
            <CountUp to={parseFloat(avgSize.display.toFixed(avgSize.decimals))} from={0} duration={1.5} />
            {avgSize.suffix} SOL
          </p>
        </div>

        <div>
          <p className="text-xs text-text-secondary mb-1">First Seen</p>
          <p className="text-sm font-mono font-medium text-text-primary">{formatDateTime(stats.firstTransaction)}</p>
          <p className="text-xs text-accent-blue">{getAge(stats.firstTransaction)}</p>
        </div>

        <div>
          <p className="text-xs text-text-secondary mb-1">Last Active</p>
          <p className="text-sm font-mono font-medium text-text-primary">{formatDateTime(stats.lastTransaction)}</p>
          <p className="text-xs text-accent-green">{getAge(stats.lastTransaction)}</p>
        </div>

        <div className="col-span-2">
          <p className="text-xs text-text-secondary mb-1">Most Active Day</p>
          <p className="text-sm font-mono font-medium text-text-primary">{stats.mostActiveDay || 'N/A'}</p>
        </div>
      </div>
    </Card>
  );
}
