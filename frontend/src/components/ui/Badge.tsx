'use client';

import { RISK_LEVELS } from '@/lib/constants';

interface BadgeProps {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export function RiskBadge({ level }: BadgeProps) {
  const config = RISK_LEVELS[level];
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono font-medium"
      style={{ color: config.color, backgroundColor: config.bg }}
    >
      {config.label}
    </span>
  );
}
