'use client';

import { useRouter } from 'next/navigation';
import { Clock, Users, Shield, Trash2 } from 'lucide-react';
import DecryptedText from '@/components/reactbits/text/DecryptedText';
import SpotlightCard from '@/components/reactbits/components/SpotlightCard';
import { useHistory } from '@/hooks/useHistory';
import { shortenAddress, getRiskColor } from '@/lib/utils';

export default function DashboardPage() {
  const router = useRouter();
  const { history, removeEntry, clearHistory } = useHistory();

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">
          <DecryptedText
            text="Dashboard"
            speed={60}
            animateOn="view"
            sequential={true}
            className="text-text-primary"
          />
        </h1>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-xs text-text-secondary hover:text-accent-red transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Clock className="w-12 h-12 text-text-secondary/30 mb-4" />
          <p className="text-text-secondary text-sm">
            No analyses yet. Go to Explorer to analyze an address.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {history.map((entry) => (
            <SpotlightCard
              key={entry.address}
              className="cursor-pointer !p-5 !rounded-lg !bg-bg-secondary !border-border"
              spotlightColor="rgba(74, 158, 255, 0.08)"
            >
              <div
                onClick={() => router.push(`/explore/${entry.address}`)}
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm text-text-primary font-medium">
                    {shortenAddress(entry.address, 6)}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeEntry(entry.address);
                    }}
                    className="text-text-secondary/40 hover:text-accent-red transition-colors p-1"
                    title="Remove from history"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="px-2 py-0.5 bg-bg-tertiary text-text-secondary rounded font-mono">
                    {entry.type}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded font-mono font-medium"
                    style={{
                      color: getRiskColor(entry.riskLevel),
                      backgroundColor: `${getRiskColor(entry.riskLevel)}15`,
                    }}
                  >
                    {entry.riskLevel}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[10px] text-text-secondary">
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span>{entry.holderCount} holders</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(entry.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
