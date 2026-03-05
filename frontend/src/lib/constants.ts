export const CLUSTER_COLORS = [
  '#4a9eff', '#00d4aa', '#f0b429', '#ff6b35', '#a855f7',
  '#ff4757', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9',
];

export const RISK_LEVELS: Record<string, { label: string; color: string; bg: string }> = {
  LOW: { label: 'Low Risk', color: '#00d4aa', bg: 'rgba(0, 212, 170, 0.1)' },
  MEDIUM: { label: 'Medium Risk', color: '#f0b429', bg: 'rgba(240, 180, 41, 0.1)' },
  HIGH: { label: 'High Risk', color: '#ff6b35', bg: 'rgba(255, 107, 53, 0.1)' },
  CRITICAL: { label: 'Critical Risk', color: '#ff4757', bg: 'rgba(255, 71, 87, 0.1)' },
};
