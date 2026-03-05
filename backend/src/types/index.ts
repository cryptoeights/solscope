export interface AnalysisRequest {
  address: string;
  type: 'wallet' | 'token';
  timeRange?: { from: number; to: number };
  depth?: number;
}

export interface Holder {
  address: string;
  balance: number;
  percentage: number;
  label?: string;
  cluster?: string;
}

export interface Cluster {
  id: string;
  wallets: string[];
  totalPercentage: number;
  fundingSource?: string;
  label?: string;
}

export interface TransactionFlow {
  from: string;
  to: string;
  amount: number;
  token: string;
  timestamp: number;
  type: 'transfer' | 'swap' | 'stake' | 'mint';
}

export interface AnalysisStats {
  totalTransactions: number;
  totalVolume: number;
  uniqueCounterparties: number;
  firstTransaction: number;
  lastTransaction: number;
  mostActiveDay: string;
  averageTxSize: number;
}

export interface RiskFactor {
  name: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
}

export interface RiskAssessment {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  score: number;
  factors: RiskFactor[];
}

export interface AIExplanation {
  summary: string;
  insights: string[];
  riskNarrative: string;
  suggestedQuestions: string[];
  level: 'beginner' | 'intermediate' | 'advanced';
}

export interface AnalysisResult {
  id: string;
  address: string;
  type: 'wallet' | 'token';
  timestamp: number;
  holders: Holder[];
  clusters: Cluster[];
  flows: TransactionFlow[];
  stats: AnalysisStats;
  risk: RiskAssessment;
  aiExplanation: AIExplanation;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  analysisContext?: string;
}

export interface ChatRequest {
  message: string;
  analysisId: string;
  history: ChatMessage[];
}

export interface ChatResponse {
  reply: string;
  suggestedQuestions: string[];
}
