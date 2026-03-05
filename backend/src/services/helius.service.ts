import { config } from '../config/index.js';

export class HeliusService {
  private rpcUrl: string;
  private apiKey: string;

  constructor() {
    this.apiKey = config.heliusApiKey;
    this.rpcUrl = `https://mainnet.helius-rpc.com/?api-key=${this.apiKey}`;
  }

  private async rpcCall(method: string, params: unknown[]): Promise<unknown> {
    const response = await fetch(this.rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    });

    if (!response.ok) {
      throw new Error(`Helius RPC error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as { result?: unknown; error?: { message: string } };
    if (data.error) {
      throw new Error(`Helius RPC error: ${data.error.message}`);
    }
    return data.result;
  }

  async getSignaturesForAddress(address: string, limit: number = 100, before?: string) {
    const params: Record<string, unknown> = { limit };
    if (before) params.before = before;
    return this.rpcCall('getSignaturesForAddress', [address, params]) as Promise<
      Array<{ signature: string; slot: number; blockTime: number | null; err: unknown }>
    >;
  }

  async getEnhancedTransactions(signatures: string[]) {
    const url = `https://api.helius.xyz/v0/transactions/?api-key=${this.apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transactions: signatures }),
    });

    if (!response.ok) {
      throw new Error(`Helius Enhanced TX error: ${response.status}`);
    }

    return (await response.json()) as EnhancedTransaction[];
  }

  async getAsset(assetId: string) {
    return this.rpcCall('getAsset', [{ id: assetId }]) as Promise<Record<string, unknown>>;
  }

  async getAssetsByOwner(ownerAddress: string, page: number = 1) {
    return this.rpcCall('getAssetsByOwner', [
      { ownerAddress, page, limit: 1000, displayOptions: { showFungible: true } },
    ]);
  }

  async detectAddressType(address: string): Promise<'wallet' | 'token'> {
    try {
      const asset = await this.getAsset(address);
      const iface = asset?.interface as string | undefined;
      if (iface && ['FungibleToken', 'FungibleAsset', 'ProgrammableNFT', 'V1_NFT'].includes(iface)) {
        return 'token';
      }
      return 'wallet';
    } catch {
      return 'wallet';
    }
  }

  async getAllTransactions(address: string, maxPages: number = 3): Promise<EnhancedTransaction[]> {
    const allTransactions: EnhancedTransaction[] = [];
    let lastSignature: string | undefined;

    for (let page = 0; page < maxPages; page++) {
      // 1. Get signatures
      const sigs = await this.getSignaturesForAddress(address, 100, lastSignature);
      if (!sigs || sigs.length === 0) break;

      // 2. Get enhanced (parsed) transaction data in batches of 100
      const sigStrings = sigs.map((s) => s.signature);
      const enhanced = await this.getEnhancedTransactions(sigStrings);
      allTransactions.push(...enhanced);

      lastSignature = sigs[sigs.length - 1].signature;
      if (sigs.length < 100) break;
    }

    return allTransactions;
  }
}

export interface EnhancedTransaction {
  signature: string;
  slot: number;
  timestamp: number;
  type: string;
  source: string;
  fee: number;
  feePayer: string;
  description: string;
  tokenTransfers: Array<{
    fromUserAccount: string;
    toUserAccount: string;
    tokenAmount: number;
    mint: string;
    fromTokenAccount?: string;
    toTokenAccount?: string;
  }>;
  nativeTransfers: Array<{
    fromUserAccount: string;
    toUserAccount: string;
    amount: number;
  }>;
  accountData: Array<{
    account: string;
    nativeBalanceChange: number;
    tokenBalanceChanges: Array<{
      mint: string;
      rawTokenAmount: { tokenAmount: string; decimals: number };
      userAccount: string;
    }>;
  }>;
}

export const heliusService = new HeliusService();
