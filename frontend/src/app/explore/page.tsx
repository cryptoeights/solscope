'use client';

import { Search } from 'lucide-react';
import { AddressInput } from '@/components/explore/AddressInput';
import DecryptedText from '@/components/reactbits/text/DecryptedText';
import Particles from '@/components/reactbits/backgrounds/Particles';

export default function ExplorePage() {
  return (
    <div className="relative max-w-3xl mx-auto px-4 py-20">
      {/* Subtle Particles Background */}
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

      <div className="flex flex-col items-center text-center">
        <h1 className="text-2xl font-bold mb-2">
          <DecryptedText
            text="Explore"
            speed={60}
            animateOn="view"
            sequential={true}
            className="text-text-primary"
          />
        </h1>
        <p className="text-text-secondary mb-8">
          Enter a Solana address to begin analysis
        </p>
        <AddressInput size="large" />
        <div className="mt-16 flex flex-col items-center text-text-secondary">
          <Search className="w-12 h-12 mb-4 opacity-20" />
          <p className="text-sm">
            Paste a wallet address or token mint to get started
          </p>
        </div>
      </div>
    </div>
  );
}
