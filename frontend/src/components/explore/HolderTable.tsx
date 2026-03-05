'use client';

import { ExternalLink } from 'lucide-react';
import { CLUSTER_COLORS } from '@/lib/constants';
import { shortenAddress, formatNumber } from '@/lib/utils';
import type { Holder, Cluster } from '@/types';

interface HolderTableProps {
  holders: Holder[];
  clusters: Cluster[];
}

export function HolderTable({ holders, clusters }: HolderTableProps) {
  const clusterMap = new Map<string, number>();
  clusters.forEach((c, i) => {
    c.wallets.forEach((w) => clusterMap.set(w, i));
  });

  return (
    <div className="bg-bg-secondary border border-border rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <p className="text-[10px] font-mono text-text-secondary uppercase tracking-widest">
          Top Holders
        </p>
      </div>
      <div className="overflow-y-auto" style={{ maxHeight: 472 }}>
        <table className="w-full text-xs">
          <thead>
            <tr className="text-text-secondary border-b border-border/50">
              <th className="text-left px-4 py-2 font-normal w-8">#</th>
              <th className="text-left px-2 py-2 font-normal">Holder</th>
              <th className="text-right px-2 py-2 font-normal">Amount</th>
              <th className="text-right px-4 py-2 font-normal w-16">%</th>
            </tr>
          </thead>
          <tbody>
            {holders.slice(0, 50).map((h, i) => {
              const clusterIdx = clusterMap.get(h.address) ?? -1;
              const color = clusterIdx >= 0 ? CLUSTER_COLORS[clusterIdx % CLUSTER_COLORS.length] : undefined;
              return (
                <tr
                  key={h.address}
                  className="border-b border-border/30 hover:bg-bg-tertiary/50 transition-colors"
                >
                  <td className="px-4 py-2 text-text-secondary font-mono">{i + 1}</td>
                  <td className="px-2 py-2">
                    <div className="flex items-center gap-2">
                      {color && (
                        <div
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: color }}
                        />
                      )}
                      <a
                        href={`https://solscan.io/account/${h.address}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-text-primary hover:text-accent-blue transition-colors inline-flex items-center gap-1"
                      >
                        {shortenAddress(h.address, 4)}
                        <ExternalLink className="w-2.5 h-2.5 opacity-40" />
                      </a>
                      {h.label && (
                        <span className="text-[10px] text-accent-blue truncate max-w-[80px]">
                          {h.label}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-2 py-2 text-right font-mono text-text-primary">
                    {formatNumber(h.balance)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono" style={{ color: color || '#e0e0e0' }}>
                    {h.percentage.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
