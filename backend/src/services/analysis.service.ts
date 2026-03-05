import type { Holder, Cluster, TransactionFlow, AnalysisStats, RiskAssessment, RiskFactor } from '../types/index.js';

interface EnhancedTx {
  signature?: string;
  slot?: number;
  blockTime?: number;
  meta?: {
    preBalances?: number[];
    postBalances?: number[];
    preTokenBalances?: Array<{ accountIndex: number; mint: string; uiTokenAmount: { uiAmount: number } }>;
    postTokenBalances?: Array<{ accountIndex: number; mint: string; uiTokenAmount: { uiAmount: number } }>;
  };
  transaction?: {
    message?: {
      accountKeys?: Array<string | { pubkey: string }>;
    };
  };
  // Enhanced format fields
  tokenTransfers?: Array<{
    fromUserAccount: string;
    toUserAccount: string;
    tokenAmount: number;
    mint: string;
  }>;
  nativeTransfers?: Array<{
    fromUserAccount: string;
    toUserAccount: string;
    amount: number;
  }>;
  type?: string;
  timestamp?: number;
}

export class AnalysisService {
  analyzeTransactions(address: string, transactions: EnhancedTx[], addressType: 'wallet' | 'token') {
    const holders = this.buildHolderDistribution(transactions, addressType);
    const clusters = this.detectClusters(holders, transactions);
    const flows = this.buildTransactionFlows(transactions);
    const stats = this.calculateStats(transactions);
    const risk = this.calculateRiskScore(holders, clusters, stats);

    // Tag holders with cluster membership
    for (const cluster of clusters) {
      for (const wallet of cluster.wallets) {
        const holder = holders.find((h) => h.address === wallet);
        if (holder) holder.cluster = cluster.id;
      }
    }

    return { holders, clusters, flows, stats, risk };
  }

  buildHolderDistribution(transactions: EnhancedTx[], _addressType: string): Holder[] {
    const balances = new Map<string, number>();

    for (const tx of transactions) {
      // Enhanced format
      if (tx.tokenTransfers) {
        for (const t of tx.tokenTransfers) {
          if (t.toUserAccount) {
            balances.set(t.toUserAccount, (balances.get(t.toUserAccount) || 0) + t.tokenAmount);
          }
          if (t.fromUserAccount) {
            balances.set(t.fromUserAccount, (balances.get(t.fromUserAccount) || 0) - t.tokenAmount);
          }
        }
      }

      if (tx.nativeTransfers) {
        for (const t of tx.nativeTransfers) {
          const solAmount = t.amount / 1e9;
          if (t.toUserAccount) {
            balances.set(t.toUserAccount, (balances.get(t.toUserAccount) || 0) + solAmount);
          }
          if (t.fromUserAccount) {
            balances.set(t.fromUserAccount, (balances.get(t.fromUserAccount) || 0) - solAmount);
          }
        }
      }

      // Standard RPC format
      if (tx.transaction?.message?.accountKeys && tx.meta) {
        const keys = tx.transaction.message.accountKeys;
        const pre = tx.meta.preBalances || [];
        const post = tx.meta.postBalances || [];
        for (let i = 0; i < keys.length; i++) {
          const rawKey = keys[i];
          const key: string = typeof rawKey === 'string' ? rawKey : rawKey.pubkey;
          const diff = ((post[i] || 0) - (pre[i] || 0)) / 1e9;
          if (diff !== 0) {
            balances.set(key, (balances.get(key) || 0) + diff);
          }
        }
      }
    }

    // Filter out negative/zero, calculate percentages
    const positiveHolders = Array.from(balances.entries())
      .filter(([, bal]) => bal > 0)
      .sort((a, b) => b[1] - a[1]);

    const totalSupply = positiveHolders.reduce((sum, [, bal]) => sum + bal, 0);

    return positiveHolders.slice(0, 100).map(([address, balance]) => ({
      address,
      balance,
      percentage: totalSupply > 0 ? (balance / totalSupply) * 100 : 0,
    }));
  }

  detectClusters(holders: Holder[], transactions: EnhancedTx[]): Cluster[] {
    // Build funding source map: who funded whom
    const fundedBy = new Map<string, Set<string>>();

    for (const tx of transactions) {
      if (tx.nativeTransfers) {
        for (const t of tx.nativeTransfers) {
          if (t.fromUserAccount && t.toUserAccount && t.amount > 0) {
            if (!fundedBy.has(t.toUserAccount)) fundedBy.set(t.toUserAccount, new Set());
            fundedBy.get(t.toUserAccount)!.add(t.fromUserAccount);
          }
        }
      }
      if (tx.tokenTransfers) {
        for (const t of tx.tokenTransfers) {
          if (t.fromUserAccount && t.toUserAccount && t.tokenAmount > 0) {
            if (!fundedBy.has(t.toUserAccount)) fundedBy.set(t.toUserAccount, new Set());
            fundedBy.get(t.toUserAccount)!.add(t.fromUserAccount);
          }
        }
      }
    }

    // Group wallets that share a common funding source
    const holderAddresses = new Set(holders.map((h) => h.address));
    const sourceToWallets = new Map<string, string[]>();

    for (const [wallet, sources] of fundedBy.entries()) {
      if (!holderAddresses.has(wallet)) continue;
      for (const source of sources) {
        if (!sourceToWallets.has(source)) sourceToWallets.set(source, []);
        const list = sourceToWallets.get(source)!;
        if (!list.includes(wallet)) list.push(wallet);
      }
    }

    const clusters: Cluster[] = [];
    let clusterIdx = 0;

    for (const [source, wallets] of sourceToWallets.entries()) {
      if (wallets.length < 2) continue;

      const totalPercentage = wallets.reduce((sum, w) => {
        const holder = holders.find((h) => h.address === w);
        return sum + (holder?.percentage || 0);
      }, 0);

      clusters.push({
        id: `cluster-${clusterIdx++}`,
        wallets,
        totalPercentage,
        fundingSource: source,
      });
    }

    return clusters.sort((a, b) => b.totalPercentage - a.totalPercentage).slice(0, 10);
  }

  buildTransactionFlows(transactions: EnhancedTx[]): TransactionFlow[] {
    const flowMap = new Map<string, TransactionFlow>();

    for (const tx of transactions) {
      const timestamp = tx.blockTime || tx.timestamp || 0;

      if (tx.tokenTransfers) {
        for (const t of tx.tokenTransfers) {
          if (!t.fromUserAccount || !t.toUserAccount) continue;
          const key = `${t.fromUserAccount}->${t.toUserAccount}:${t.mint}`;
          const existing = flowMap.get(key);
          if (existing) {
            existing.amount += t.tokenAmount;
          } else {
            flowMap.set(key, {
              from: t.fromUserAccount,
              to: t.toUserAccount,
              amount: t.tokenAmount,
              token: t.mint,
              timestamp,
              type: 'transfer',
            });
          }
        }
      }

      if (tx.nativeTransfers) {
        for (const t of tx.nativeTransfers) {
          if (!t.fromUserAccount || !t.toUserAccount) continue;
          const key = `${t.fromUserAccount}->${t.toUserAccount}:SOL`;
          const existing = flowMap.get(key);
          if (existing) {
            existing.amount += t.amount / 1e9;
          } else {
            flowMap.set(key, {
              from: t.fromUserAccount,
              to: t.toUserAccount,
              amount: t.amount / 1e9,
              token: 'SOL',
              timestamp,
              type: 'transfer',
            });
          }
        }
      }

      // Classify swap vs transfer based on tx type
      if (tx.type === 'SWAP') {
        for (const flow of flowMap.values()) {
          if (flow.timestamp === timestamp) flow.type = 'swap';
        }
      }
    }

    return Array.from(flowMap.values())
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 50);
  }

  calculateStats(transactions: EnhancedTx[]): AnalysisStats {
    const totalTransactions = transactions.length;
    let solVolume = 0;
    const counterparties = new Set<string>();
    let firstTransaction = Infinity;
    let lastTransaction = 0;
    const dayCounts = new Map<string, number>();

    for (const tx of transactions) {
      const timestamp = tx.blockTime || tx.timestamp || 0;
      if (timestamp > 0 && timestamp < firstTransaction) firstTransaction = timestamp;
      if (timestamp > lastTransaction) lastTransaction = timestamp;

      const day = new Date(timestamp * 1000).toISOString().split('T')[0];
      dayCounts.set(day, (dayCounts.get(day) || 0) + 1);

      // Only count SOL transfers for volume (we don't have token price data)
      if (tx.nativeTransfers) {
        for (const t of tx.nativeTransfers) {
          solVolume += t.amount / 1e9;
          if (t.fromUserAccount) counterparties.add(t.fromUserAccount);
          if (t.toUserAccount) counterparties.add(t.toUserAccount);
        }
      }
      if (tx.tokenTransfers) {
        for (const t of tx.tokenTransfers) {
          if (t.fromUserAccount) counterparties.add(t.fromUserAccount);
          if (t.toUserAccount) counterparties.add(t.toUserAccount);
        }
      }
    }

    let mostActiveDay = '';
    let maxCount = 0;
    for (const [day, count] of dayCounts) {
      if (count > maxCount) {
        maxCount = count;
        mostActiveDay = day;
      }
    }

    return {
      totalTransactions,
      totalVolume: solVolume,
      uniqueCounterparties: counterparties.size,
      firstTransaction: firstTransaction === Infinity ? 0 : firstTransaction,
      lastTransaction,
      mostActiveDay,
      averageTxSize: totalTransactions > 0 ? solVolume / totalTransactions : 0,
    };
  }

  calculateRiskScore(holders: Holder[], clusters: Cluster[], stats: AnalysisStats): RiskAssessment {
    let score = 0;
    const factors: RiskFactor[] = [];

    // --- Holder Concentration (max 30 pts) ---
    // Graduated scoring instead of binary thresholds
    if (holders.length > 0) {
      const topPct = holders[0].percentage;
      if (topPct > 50) {
        score += 25;
        factors.push({ name: 'Extreme Top Holder', severity: 'high', description: `Top holder owns ${topPct.toFixed(1)}% of supply` });
      } else if (topPct > 30) {
        score += 15;
        factors.push({ name: 'High Top Holder', severity: 'medium', description: `Top holder owns ${topPct.toFixed(1)}% of supply` });
      } else if (topPct > 15) {
        score += 5;
        factors.push({ name: 'Top Holder', severity: 'low', description: `Top holder owns ${topPct.toFixed(1)}% of supply` });
      }
    }

    const top10Pct = holders.slice(0, 10).reduce((s, h) => s + h.percentage, 0);
    if (top10Pct > 80) {
      score += 10;
      factors.push({ name: 'Top 10 Dominance', severity: 'high', description: `Top 10 holders control ${top10Pct.toFixed(1)}% of supply` });
    } else if (top10Pct > 60) {
      score += 5;
      factors.push({ name: 'Top 10 Concentration', severity: 'medium', description: `Top 10 holders control ${top10Pct.toFixed(1)}% of supply` });
    }

    // --- Cluster Detection (max 25 pts) ---
    const totalClusterPct = clusters.reduce((s, c) => s + c.totalPercentage, 0);
    if (totalClusterPct > 40) {
      score += 20;
      factors.push({ name: 'Cluster Control', severity: 'high', description: `Detected clusters control ${totalClusterPct.toFixed(1)}% of supply` });
    } else if (totalClusterPct > 20) {
      score += 10;
      factors.push({ name: 'Cluster Activity', severity: 'medium', description: `Detected clusters control ${totalClusterPct.toFixed(1)}% of supply` });
    } else if (totalClusterPct > 5) {
      score += 3;
      factors.push({ name: 'Minor Clustering', severity: 'low', description: `Detected clusters control ${totalClusterPct.toFixed(1)}% of supply` });
    }

    // Common funding — only flag if multiple large clusters share funders
    const largeFundedClusters = clusters.filter((c) => c.fundingSource && c.wallets.length >= 3);
    if (largeFundedClusters.length >= 3) {
      score += 10;
      factors.push({ name: 'Multiple Funded Clusters', severity: 'high', description: `${largeFundedClusters.length} clusters with 3+ wallets share common funding` });
    } else if (largeFundedClusters.length >= 1) {
      score += 3;
      factors.push({ name: 'Common Funding Detected', severity: 'low', description: `${largeFundedClusters.length} cluster(s) share common funding source` });
    }

    // --- Distribution inequality (max 10 pts) ---
    if (holders.length > 1) {
      const n = holders.length;
      const sortedPcts = holders.map((h) => h.percentage).sort((a, b) => a - b);
      let giniSum = 0;
      for (let i = 0; i < n; i++) {
        giniSum += (2 * (i + 1) - n - 1) * sortedPcts[i];
      }
      const mean = sortedPcts.reduce((a, b) => a + b, 0) / n;
      const gini = mean > 0 ? giniSum / (n * n * mean) : 0;
      if (gini > 0.95) {
        score += 10;
        factors.push({ name: 'Extreme Inequality', severity: 'high', description: `Gini coefficient: ${gini.toFixed(2)}` });
      } else if (gini > 0.9) {
        score += 5;
        factors.push({ name: 'High Inequality', severity: 'medium', description: `Gini coefficient: ${gini.toFixed(2)}` });
      }
    }

    // --- Age & Activity (max 15 pts) ---
    if (stats.firstTransaction > 0) {
      const ageDays = (Date.now() / 1000 - stats.firstTransaction) / 86400;
      if (ageDays < 1) {
        score += 15;
        factors.push({ name: 'Extremely New', severity: 'high', description: `Created less than 24 hours ago` });
      } else if (ageDays < 3) {
        score += 8;
        factors.push({ name: 'Very New', severity: 'medium', description: `First activity ${ageDays.toFixed(0)} days ago` });
      } else if (ageDays < 7) {
        score += 3;
        factors.push({ name: 'New Token', severity: 'low', description: `First activity ${ageDays.toFixed(0)} days ago` });
      }
    }

    // --- Low holder count (max 10 pts) ---
    if (holders.length < 10) {
      score += 10;
      factors.push({ name: 'Very Few Holders', severity: 'medium', description: `Only ${holders.length} holders detected` });
    } else if (holders.length < 25) {
      score += 3;
      factors.push({ name: 'Low Holder Count', severity: 'low', description: `${holders.length} holders detected` });
    }

    // Cap score at 100
    score = Math.min(score, 100);

    let level: RiskAssessment['level'];
    if (score <= 20) level = 'LOW';
    else if (score <= 45) level = 'MEDIUM';
    else if (score <= 70) level = 'HIGH';
    else level = 'CRITICAL';

    return { level, score, factors };
  }
}

export const analysisService = new AnalysisService();
