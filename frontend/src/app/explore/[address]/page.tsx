'use client';

import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { Copy, CheckCheck, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useAnalysis } from '@/hooks/useAnalysis';
import { useAnalysisStore } from '@/stores/analysis.store';
import { useHistory } from '@/hooks/useHistory';
import { AnalyticsGrid } from '@/components/explore/AnalyticsGrid';
import { TokenInfoBar } from '@/components/explore/TokenInfoBar';
import { ShareExportBar } from '@/components/explore/ShareExportBar';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { shortenAddress } from '@/lib/utils';

export default function AnalysisPage() {
  const params = useParams<{ address: string }>();
  const address = params.address;
  const { data, isLoading, error } = useAnalysis(address);
  const { setAnalysis } = useAnalysisStore();
  const { addEntry } = useHistory();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (data) {
      setAnalysis(data);
      addEntry({
        address: data.address,
        type: data.type,
        riskLevel: data.risk.level,
        timestamp: Date.now(),
        holderCount: data.holders.length,
      });
    }
  }, [data, setAnalysis, addEntry]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="h-8 w-64 bg-bg-tertiary rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex flex-col items-center text-center">
          <AlertCircle className="w-12 h-12 text-accent-red mb-4" />
          <h2 className="text-xl font-bold mb-2">Analysis Failed</h2>
          <p className="text-text-secondary mb-4">
            Could not analyze address{' '}
            <span className="font-mono text-text-primary">{shortenAddress(address, 6)}</span>
          </p>
          <p className="text-sm text-text-secondary">
            {error instanceof Error ? error.message : 'An unexpected error occurred'}
          </p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-lg font-bold">Analysis</h1>
        <div className="flex items-center gap-2 bg-bg-secondary border border-border rounded-lg px-3 py-1.5">
          <span className="font-mono text-sm text-text-primary">{shortenAddress(address, 8)}</span>
          <button
            onClick={handleCopy}
            className="text-text-secondary hover:text-text-primary transition-colors"
            title="Copy address"
          >
            {copied ? (
              <CheckCheck className="w-3.5 h-3.5 text-accent-green" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
        <span className="px-2 py-0.5 text-xs font-mono bg-bg-tertiary text-text-secondary rounded">
          {data.type}
        </span>
      </div>

      <TokenInfoBar analysis={data} />
      <div className="mt-3" />
      <ShareExportBar analysis={data} />
      <div className="mt-4" />
      <AnalyticsGrid analysis={data} />
      <ChatPanel />
    </div>
  );
}
