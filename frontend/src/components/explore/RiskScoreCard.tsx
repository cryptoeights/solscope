'use client';

import { Card } from '@/components/ui/Card';
import { RiskBadge } from '@/components/ui/Badge';
import { RISK_LEVELS } from '@/lib/constants';
import CountUp from '@/components/reactbits/text/CountUp';
import type { RiskAssessment } from '@/types';

interface RiskScoreCardProps {
  risk: RiskAssessment;
}

const SEVERITY_COLORS: Record<string, string> = {
  low: '#00d4aa',
  medium: '#f0b429',
  high: '#ff4757',
};

export function RiskScoreCard({ risk }: RiskScoreCardProps) {
  const config = RISK_LEVELS[risk.level];
  const circumference = 2 * Math.PI * 45;
  const progress = (risk.score / 100) * circumference;

  return (
    <Card title="Risk Assessment">
      <div className="flex flex-col items-center mb-4">
        <div className="relative w-28 h-28">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#2a2a3e"
              strokeWidth="6"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={config.color}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${progress} ${circumference}`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-mono font-bold" style={{ color: config.color }}>
              <CountUp to={risk.score} from={0} duration={2} />
            </span>
          </div>
        </div>
        <div className="mt-3">
          <RiskBadge level={risk.level} />
        </div>
      </div>

      {risk.factors.length > 0 && (
        <div className="space-y-2 border-t border-border pt-3">
          <p className="text-xs text-text-secondary uppercase tracking-wider mb-2">Risk Factors</p>
          {risk.factors.map((factor, i) => (
            <div key={i} className="flex items-start gap-2">
              <div
                className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                style={{ backgroundColor: SEVERITY_COLORS[factor.severity] || '#8a8a9a' }}
              />
              <div className="min-w-0">
                <p className="text-sm text-text-primary font-medium">{factor.name}</p>
                <p className="text-xs text-text-secondary">{factor.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
