'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ClipboardPaste } from 'lucide-react';
import { isValidSolanaAddress } from '@/lib/utils';

interface AddressInputProps {
  size?: 'default' | 'large';
}

export function AddressInput({ size = 'default' }: AddressInputProps) {
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = () => {
    const trimmed = address.trim();
    if (!trimmed) {
      setError('Please enter an address');
      return;
    }
    if (!isValidSolanaAddress(trimmed)) {
      setError('Invalid Solana address');
      return;
    }
    setError('');
    router.push(`/explore/${trimmed}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setAddress(text.trim());
      setError('');
    } catch {
      // Clipboard access denied
    }
  };

  const isLarge = size === 'large';

  return (
    <div className="w-full max-w-2xl">
      <div className={`relative flex items-center bg-bg-secondary border rounded-lg transition-colors ${error ? 'border-accent-red' : 'border-border focus-within:border-accent-blue/50'}`}>
        <Search className={`absolute left-4 text-text-secondary ${isLarge ? 'w-5 h-5' : 'w-4 h-4'}`} />
        <input
          type="text"
          value={address}
          onChange={(e) => {
            setAddress(e.target.value);
            if (error) setError('');
          }}
          onKeyDown={handleKeyDown}
          placeholder="Paste Solana address or token mint..."
          className={`w-full bg-transparent text-text-primary placeholder-text-secondary outline-none font-mono ${isLarge ? 'pl-12 pr-24 py-4 text-base' : 'pl-10 pr-20 py-3 text-sm'}`}
        />
        <div className="absolute right-2 flex items-center gap-1">
          <button
            onClick={handlePaste}
            className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-tertiary rounded-md transition-colors"
            title="Paste from clipboard"
          >
            <ClipboardPaste className="w-4 h-4" />
          </button>
          <button
            onClick={handleSubmit}
            className="px-3 py-1.5 bg-accent-blue text-white text-sm font-medium rounded-md hover:bg-accent-blue/80 transition-colors"
          >
            Analyze
          </button>
        </div>
      </div>
      {error && (
        <p className="mt-2 text-sm text-accent-red">{error}</p>
      )}
    </div>
  );
}
