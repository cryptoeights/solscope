'use client';

import { useState } from 'react';
import { Bell, Trash2, ToggleLeft, ToggleRight, Plus } from 'lucide-react';
import DecryptedText from '@/components/reactbits/text/DecryptedText';
import Particles from '@/components/reactbits/backgrounds/Particles';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAlerts } from '@/hooks/useAlerts';
import { shortenAddress } from '@/lib/utils';
import { isValidSolanaAddress } from '@/lib/utils';

const ALERT_TYPES = [
  { value: 'whale_movement', label: 'Whale Movement' },
  { value: 'concentration_change', label: 'Concentration Change' },
] as const;

export default function AlertsPage() {
  const { alerts, addAlert, removeAlert, toggleAlert } = useAlerts();
  const [address, setAddress] = useState('');
  const [alertType, setAlertType] = useState<'whale_movement' | 'concentration_change'>('whale_movement');
  const [threshold, setThreshold] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!address.trim()) {
      setError('Address is required');
      return;
    }

    if (!isValidSolanaAddress(address.trim())) {
      setError('Invalid Solana address');
      return;
    }

    const thresholdNum = parseFloat(threshold);
    if (isNaN(thresholdNum) || thresholdNum <= 0) {
      setError('Threshold must be a positive number');
      return;
    }

    addAlert({
      address: address.trim(),
      type: alertType,
      threshold: thresholdNum,
    });

    setAddress('');
    setThreshold('');
  };

  return (
    <div className="relative max-w-4xl mx-auto px-4 py-10">
      {/* Particles Background */}
      <div className="absolute inset-0 -z-10 opacity-30 pointer-events-none overflow-hidden">
        <Particles
          particleColors={['#4a9eff', '#a855f7']}
          particleCount={40}
          particleSpread={10}
          speed={0.3}
          particleBaseSize={1}
          moveParticlesOnHover={false}
          alphaParticles={true}
          disableRotation={false}
        />
      </div>

      <h1 className="text-2xl font-bold mb-8">
        <DecryptedText
          text="Alerts"
          speed={60}
          animateOn="view"
          sequential={true}
          className="text-text-primary"
        />
      </h1>

      {/* Create Alert Form */}
      <Card className="mb-8">
        <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-4">
          Create Alert
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-text-secondary mb-1.5">Solana Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter wallet or token address..."
              className="w-full bg-bg-primary border border-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent-blue/50 transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-secondary mb-1.5">Alert Type</label>
              <select
                value={alertType}
                onChange={(e) => setAlertType(e.target.value as typeof alertType)}
                className="w-full bg-bg-primary border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-blue/50 transition-colors appearance-none cursor-pointer"
              >
                {ALERT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-text-secondary mb-1.5">
                Threshold {alertType === 'whale_movement' ? '(SOL)' : '(%)'}
              </label>
              <input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder={alertType === 'whale_movement' ? 'e.g. 1000' : 'e.g. 5'}
                min="0"
                step="any"
                className="w-full bg-bg-primary border border-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent-blue/50 transition-colors"
              />
            </div>
          </div>

          {error && <p className="text-xs text-accent-red">{error}</p>}

          <Button type="submit" variant="primary" size="sm" className="flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Create Alert
          </Button>
        </form>
      </Card>

      {/* Active Alerts */}
      <div>
        <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-4">
          Active Alerts ({alerts.length})
        </h3>

        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Bell className="w-10 h-10 text-text-secondary/30 mb-3" />
            <p className="text-text-secondary text-sm">
              No alerts configured yet. Create one above to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-center justify-between bg-bg-secondary border rounded-lg px-4 py-3 transition-colors ${
                  alert.active ? 'border-border' : 'border-border/50 opacity-50'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-sm text-text-primary">
                    {shortenAddress(alert.address, 6)}
                  </span>
                  <span className="px-2 py-0.5 bg-bg-tertiary text-text-secondary rounded text-xs font-mono">
                    {alert.type === 'whale_movement' ? 'Whale Movement' : 'Concentration Change'}
                  </span>
                  <span className="text-xs text-text-secondary">
                    Threshold: <span className="font-mono text-text-primary">{alert.threshold}</span>
                    {alert.type === 'whale_movement' ? ' SOL' : '%'}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => toggleAlert(alert.id)}
                    className="text-text-secondary hover:text-text-primary transition-colors"
                    title={alert.active ? 'Disable alert' : 'Enable alert'}
                  >
                    {alert.active ? (
                      <ToggleRight className="w-5 h-5 text-accent-green" />
                    ) : (
                      <ToggleLeft className="w-5 h-5" />
                    )}
                  </button>
                  <button
                    onClick={() => removeAlert(alert.id)}
                    className="text-text-secondary hover:text-accent-red transition-colors"
                    title="Delete alert"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
